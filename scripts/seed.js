import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { connectToDb, disconnectDb, transaction } from '../src/db/mongo.js'
import { User, Association, ApplicantProfile, Application, Interview, Notification } from '../src/models/index.js'
import { ACTIVE, validPassword } from '../src/services/recruitmentRules.js'
import { catalog, catalogFields } from './association-catalog.js'
const day = 86400000
async function main () {
  const uri = process.env.MONGO_URI || ''
  const password = process.env.DEMO_PASSWORD
  // Atlas seeding must be explicitly requested and use a separate demo database.
  const atlas = process.argv.includes('--atlas')
  const localUri = /^mongodb:\/\/(127\.0\.0\.1|localhost):27017\/myasso_dev(?:\?|$)/
  const atlasUri = /^mongodb\+srv:\/\/[^/]+\/myasso_demo(?:\?|$)/
  const allowed = atlas ? atlasUri.test(uri) : localUri.test(uri)
  if (process.env.NODE_ENV === 'production' || !allowed) throw new Error('Use local myasso_dev or explicitly selected Atlas myasso_demo')
  if (!validPassword(password)) throw new Error('Set DEMO_PASSWORD in .env to a strong fictional account password')
  await connectToDb(uri)
  if (mongoose.connection.name !== (atlas ? 'myasso_demo' : 'myasso_dev')) throw new Error('Unexpected database')
  const passwordHash = await bcrypt.hash(password, 12)
  await transaction(async session => {
    if (await User.exists({ email: 'demo.student@edu.devinci.fr' }).session(session)) {
      // Upgrade only original demo records, not user-created associations.
      // Keep IDs, account passwords, applications, interview slots and ranking.
      let updated = 0
      for (const entry of catalog) {
        const owner = await User.findOne({ email: 'demo.' + entry.slug + '@example.invalid', role: 'ASSOCIATION' }).session(session)
        if (!owner) continue
        const original = await Association.findOne({ ownerUserId: owner._id, slug: 'demo-' + entry.slug, name: entry.oldName }).session(session)
        if (!original) continue
        await Association.updateOne({ _id: original._id }, { $set: { ...catalogFields(entry), departments: [], desiredProfiles: [] } }, { session, runValidators: true })
        const applications = await Application.find({ associationId: original._id }).select('_id').session(session)
        const messages = [...ACTIVE, 'ACCEPTED', 'REJECTED', 'WITHDRAWN'].map(status => entry.oldName + ' : ' + status)
        const notifications = await Notification.find({ applicationId: { $in: applications.map(app => app._id) }, message: { $in: messages } }).session(session)
        if (notifications.length) {
          await Notification.bulkWrite(notifications.map(notification => ({
            updateOne: {
              filter: { _id: notification._id },
              update: { $set: { message: entry.name + notification.message.slice(entry.oldName.length) } }
            }
          })), { session })
        }
        updated++
      }
      console.log('Catalogue updated: ' + updated + ' associations. Existing demo accounts and applications preserved.')
      return
    }
    const associations = []
    for (const [index, entry] of catalog.entries()) {
      const { slug } = entry
      const [owner] = await User.create([{ email: 'demo.' + slug + '@example.invalid', passwordHash, role: 'ASSOCIATION' }], { session })
      const [association] = await Association.create([{
        ownerUserId: owner._id,
        slug: 'demo-' + slug,
        ...catalogFields(entry),
        applicationFormUrl: 'https://example.com/',
        recruitmentOpen: index < 10,
        applicationDeadline: new Date(Date.now() + (14 + index) * day)
      }], { session })
      associations.push(association)
    }
    const [student, second] = await User.create([
      { email: 'demo.student@edu.devinci.fr', passwordHash, role: 'APPLICANT' },
      { email: 'demo.second@edu.devinci.fr', passwordHash, role: 'APPLICANT' }
    ], { session, ordered: true })
    await ApplicantProfile.create([{ userId: student._id, firstName: 'Camille', lastName: 'Démo', promotion: 'A4', specialization: 'Data', bio: 'Profil entièrement fictif.', currentAssociations: [associations[7]._id] }, { userId: second._id, firstName: 'Alex', lastName: 'Démo', promotion: 'A3' }], { session, ordered: true })
    const normal = ['SUBMITTED', 'UNDER_REVIEW', 'FORM_VALIDATED', 'INTERVIEW_PROPOSED', 'INTERVIEW_SCHEDULED']
    const histories = [normal.slice(0, 1), normal.slice(0, 2), normal.slice(0, 3), normal.slice(0, 4), normal, [...normal, 'WAITLISTED'], [...normal, 'ACCEPTED'], ['SUBMITTED', 'UNDER_REVIEW', 'REJECTED'], ['SUBMITTED', 'WITHDRAWN']]
    let rank = 0
    for (const [index, history] of histories.entries()) {
      const status = history.at(-1)
      const submittedAt = new Date(Date.now() - 12 * day)
      const [app] = await Application.create([{ applicantId: student._id, associationId: associations[index]._id, status, submittedAt, preferenceRank: ACTIVE.includes(status) ? ++rank : null, statusHistory: history.map((value, i) => ({ status: value, changedAt: new Date(submittedAt.getTime() + i * day) })) }], { session })
      if (history.includes('INTERVIEW_PROPOSED')) {
        const start = new Date(Date.now() + (index === 3 || index === 4 ? index + 1 : -2 - index) * day)
        const slot = { start, end: new Date(start.getTime() + 1800000), duration: 30, location: 'Salle de démonstration', instructions: 'Rendez-vous fictif' }
        await Interview.create([{ applicationId: app._id, applicantId: student._id, associationId: associations[index]._id, proposedSlots: [slot], confirmedSlot: status === 'INTERVIEW_PROPOSED' ? null : slot, status: status === 'INTERVIEW_PROPOSED' ? 'PROPOSED' : 'CONFIRMED' }], { session })
      }
      await Notification.create([{ recipientId: student._id, type: 'STATUS', message: associations[index].name + ' : ' + status, applicationId: app._id, readAt: index % 2 ? new Date() : null }], { session })
    }
    const [newApp] = await Application.create([{ applicantId: second._id, associationId: associations[0]._id, preferenceRank: 1, statusHistory: [{ status: 'SUBMITTED', changedAt: new Date() }] }], { session })
    await Notification.create([{ recipientId: associations[0].ownerUserId, type: 'APPLICATION', message: 'Nouvelle candidature fictive', applicationId: newApp._id }], { session })
  })
  console.log('Fictional demo accounts: demo.student@edu.devinci.fr, demo.second@edu.devinci.fr, demo.robotique@example.invalid (password in local .env)')
}
try { await main() } catch { console.error('Demo seed failed. Verify the selected demo database and DEMO_PASSWORD. No reset performed.'); process.exitCode = 1 } finally { await disconnectDb() }

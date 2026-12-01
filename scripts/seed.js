import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { connectToDb, disconnectDb, transaction } from '../src/db/mongo.js'
import { User, Association, ApplicantProfile, Application, Interview, Notification } from '../src/models/index.js'
import { ACTIVE, validPassword } from '../src/services/recruitmentRules.js'
const demos = [
  ['Atelier Robotique', 'robotique', 'Technologie'],
  ['Campus Solidaire', 'solidarite', 'Solidarité'],
  ['Studio Créatif', 'creatif', 'Culture'],
  ['Terre & Avenir', 'terre', 'Environnement'],
  ['Cercle Finance', 'finance', 'Économie'],
  ['Club Outdoor', 'outdoor', 'Sport'],
  ['Scène Étudiante', 'scene', 'Culture'],
  ['Data Explorers', 'data', 'Technologie'],
  ['Voix du Campus', 'voix', 'Média'],
  ['Projet Horizon', 'horizon', 'International'],
  ['Campus Jeux', 'jeux', 'Loisirs'],
  ['Sport Collectif', 'sport', 'Sport']
]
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
      console.log('Demo already exists. No data or credentials changed.')
      return
    }
    const associations = []
    for (const [index, [name, slug, category]] of demos.entries()) {
      const [owner] = await User.create([{ email: 'demo.' + slug + '@example.invalid', passwordHash, role: 'ASSOCIATION' }], { session })
      const [association] = await Association.create([{
        ownerUserId: owner._id,
        name,
        slug: 'demo-' + slug,
        category,
        shortDescription: 'Association fictive de démonstration — ' + category,
        description: 'Un collectif étudiant fictif créé pour présenter le parcours de recrutement MyAsso.',
        mission: 'Développer des projets collaboratifs et accueillir de nouveaux membres.',
        activities: ['Ateliers', 'Projets étudiants'],
        departments: ['Communication', 'Événements'],
        desiredProfiles: ['Étudiants motivés'],
        recruitmentInfo: 'Démonstration académique : le lien externe est un exemple.',
        applicationFormUrl: 'https://example.com/',
        published: index !== 11,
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

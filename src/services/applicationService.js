import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { User, Association, Application, Interview, Notification, ApplicantProfile } from '../models/index.js'
import { transaction } from '../db/mongo.js'
import { ACTIVE, canTransition, recruiting, validOrder } from './recruitmentRules.js'
import { check, fail, found, id } from '../utils/http.js'

// Updating a shared applicant document creates a write conflict between concurrent
// submissions, ranking, deletion and interview bookings. Mongo retries transactions.
export async function lockApplicant (applicantId, session) {
  return found(await User.findOneAndUpdate({ _id: applicantId, role: 'APPLICANT', deletedAt: null }, { $inc: { revision: 1 } }, { returnDocument: 'after', session }).select('+rankGeneration'))
}
export async function notify (recipientId, type, message, applicationId, session) {
  await Notification.create([{ recipientId, type, message, applicationId }], { session })
}
export async function associationFor (owner, session) {
  return found(await Association.findOne({ ownerUserId: owner }).session(session || null).select('+ownerUserId'))
}
export async function scopedApplication (user, applicationId, session) {
  const filter = { _id: id(applicationId) }
  if (user.role === 'APPLICANT') filter.applicantId = user._id
  else filter.associationId = (await associationFor(user._id, session))._id
  return found(await Application.findOne(filter).session(session || null))
}
export async function writeOrder (applicantId, rows, session) {
  const generation = randomUUID()
  await Application.updateMany({ applicantId }, { $set: { preferenceRank: null, rankGeneration: generation } }, { session })
  for (const [i, row] of rows.entries()) {
    await Application.updateOne({ _id: row._id, applicantId }, { $set: { preferenceRank: i + 1, rankGeneration: generation } }, { session, runValidators: true })
  }
  await User.updateOne({ _id: applicantId }, { $set: { rankGeneration: generation } }, { session })
}
export async function compact (applicantId, session) {
  const rows = await Application.find({ applicantId, status: { $in: ACTIVE } }).sort({ preferenceRank: 1, submittedAt: 1, _id: 1 }).session(session)
  await writeOrder(applicantId, rows, session)
}
export async function reorder (user, order) {
  return transaction(async session => {
    await lockApplicant(user._id, session)
    const rows = await Application.find({ applicantId: user._id, status: { $in: ACTIVE } }).session(session)
    check(validOrder(order, rows.map(row => row.id)), 'Order must include every eligible application exactly once')
    const byId = new Map(rows.map(row => [row.id, row]))
    await writeOrder(user._id, order.map(key => byId.get(key)), session)
    return order
  })
}
export async function submit (user, associationId, confirmed) {
  check(confirmed === true, 'Explicit external form submission confirmation required')
  return transaction(async session => {
    const applicant = await lockApplicant(user._id, session)
    const association = found(await Association.findOneAndUpdate({ _id: id(associationId), published: true }, { $inc: { revision: 1 } }, { returnDocument: 'after', session }).select('+ownerUserId'))
    if (!recruiting(association) || !association.applicationFormUrl) fail(409, 'RECRUITMENT_CLOSED', 'Recruitment is closed or no form is configured')
    if (await Application.exists({ applicantId: user._id, associationId }).session(session)) fail(409, 'DUPLICATE_APPLICATION', 'You already applied to this association')
    const rank = 1 + await Application.countDocuments({ applicantId: user._id, preferenceRank: { $ne: null } }).session(session)
    const now = new Date()
    const [application] = await Application.create([{ applicantId: user._id, associationId, submittedAt: now, preferenceRank: rank, rankGeneration: applicant.rankGeneration, statusHistory: [{ status: 'SUBMITTED', changedAt: now }] }], { session })
    await notify(user._id, 'APPLICATION', 'Application submitted to ' + association.name, application._id, session)
    await notify(association.ownerUserId, 'APPLICATION', 'A new candidate submitted an application', application._id, session)
    return application.id
  })
}
export async function changeStatus (app, to, actor, session) {
  if (!canTransition(app.status, to, actor)) fail(409, 'INVALID_TRANSITION', 'This status transition is not permitted')
  if (actor === 'ASSOCIATION' && app.status === 'INTERVIEW_SCHEDULED' && ['ACCEPTED', 'WAITLISTED', 'REJECTED'].includes(to)) {
    if (!await Interview.exists({ applicationId: app._id, status: 'CONFIRMED' }).session(session)) fail(409, 'INTERVIEW_REQUIRED', 'A confirmed interview is required')
  }
  app.status = to
  app.statusHistory.push({ status: to, changedAt: new Date() })
  if (!ACTIVE.includes(to)) app.preferenceRank = null
  await app.save({ session })
  if (!ACTIVE.includes(to)) {
    await compact(app.applicantId, session)
    // Keep completed interview history for final decisions, but remove a
    // withdrawn or rejected candidate's pending/future appointment.
    if (['WITHDRAWN', 'REJECTED'].includes(to)) {
      await Interview.updateOne({ applicationId: app._id, $or: [{ status: 'PROPOSED' }, { status: 'CONFIRMED', 'confirmedSlot.start': { $gt: new Date() } }] }, { $set: { status: 'CANCELLED', confirmedSlot: null } }, { session })
    }
  }
  const assoc = found(await Association.findById(app.associationId).select('+ownerUserId').session(session))
  const type = ['ACCEPTED', 'WAITLISTED', 'REJECTED'].includes(to) ? 'DECISION' : 'STATUS'
  await notify(app.applicantId, type, assoc.name + ': ' + to, app._id, session)
  await notify(assoc.ownerUserId, type, 'Application status: ' + to, app._id, session)
}
export async function transition (user, applicationId, to, externalVerified) {
  return transaction(async session => {
    const app = await scopedApplication(user, applicationId, session)
    await lockApplicant(app.applicantId, session)
    if (to === 'FORM_VALIDATED') check(externalVerified === true, 'Recruitment team must confirm its external form review')
    await changeStatus(app, to, user.role, session)
    return app.id
  })
}
export async function anonymize (user) {
  return transaction(async session => {
    await lockApplicant(user._id, session)
    const rows = await Application.find({ applicantId: user._id, status: { $in: ACTIVE } }).session(session)
    for (const app of rows) await changeStatus(app, 'WITHDRAWN', 'APPLICANT', session)
    await ApplicantProfile.updateOne({ userId: user._id }, { $set: { firstName: 'Deleted', lastName: 'Applicant', promotion: '', specialization: '', bio: '', currentAssociations: [] } }, { session })
    await Notification.deleteMany({ recipientId: user._id }, { session })
    await User.updateOne({ _id: user._id }, { $set: { email: 'deleted-' + randomUUID() + '@invalid.example', passwordHash: await bcrypt.hash(randomUUID(), 12), deletedAt: new Date() }, $inc: { sessionVersion: 1 } }, { session })
  })
}
export const nextAction = status => ({
  SUBMITTED: 'Await review',
  UNDER_REVIEW: 'Await form verification',
  FORM_VALIDATED: 'Await interview slots',
  INTERVIEW_PROPOSED: 'Choose a slot',
  INTERVIEW_SCHEDULED: 'Attend interview',
  WAITLISTED: 'Await final decision',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn'
})[status] || ''
export async function applicationView (app, candidate = false) {
  const row = app.toObject ? app.toObject() : { ...app }
  const association = await Association.findById(row.associationId).select('name slug category').lean()
  const interview = await Interview.findOne({ applicationId: row._id }).select('status confirmedSlot proposedSlots changesAllowed changeRequestedAt').lean()
  const result = { _id: row._id, association, status: row.status, submittedAt: row.submittedAt, preferenceRank: row.preferenceRank, statusHistory: row.statusHistory, nextAction: nextAction(row.status), interview }
  if (candidate) {
    const profile = await ApplicantProfile.findOne({ userId: row.applicantId }).select('firstName lastName promotion specialization bio currentAssociations').populate('currentAssociations', 'name category').lean()
    result.candidate = profile
  }
  return result
}

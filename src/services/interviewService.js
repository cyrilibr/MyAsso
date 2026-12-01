import { Association, Interview } from '../models/index.js'
import { transaction } from '../db/mongo.js'
import { check, fail, found, fields, list, date, string, url, bool, id } from '../utils/http.js'
import { scopedApplication, lockApplicant, changeStatus, notify, associationFor } from './applicationService.js'
export function validateSlots (input) {
  const slots = list(input, value => {
    fields(value, ['start', 'duration', 'location', 'room', 'meetingUrl', 'instructions'])
    const start = date(value.start)
    check(start > new Date(), 'Interview must be in the future')
    const duration = value.duration
    check(Number.isInteger(duration) && duration >= 5 && duration <= 240, 'Duration must be between 5 and 240 minutes')
    return {
      start,
      end: new Date(start.getTime() + duration * 60000),
      duration,
      location: string(value.location ?? '', 300),
      room: string(value.room ?? '', 100),
      meetingUrl: url(value.meetingUrl ?? ''),
      instructions: string(value.instructions ?? '', 1000)
    }
  }, 20)
  check(slots.length > 0, 'At least one slot is required')
  check(new Set(slots.map(x => x.start.getTime())).size === slots.length, 'Duplicate slots')
  return slots
}
export async function propose (user, appId, input, changesAllowed = true) {
  const slots = validateSlots(input)
  bool(changesAllowed)
  return transaction(async session => {
    const app = await scopedApplication(user, appId, session)
    await lockApplicant(app.applicantId, session)
    const previous = await Interview.findOne({ applicationId: app._id }).session(session)
    if (app.status === 'FORM_VALIDATED') await changeStatus(app, 'INTERVIEW_PROPOSED', 'PROPOSAL', session)
    else if (!['INTERVIEW_PROPOSED', 'INTERVIEW_SCHEDULED'].includes(app.status) || (previous?.status === 'CONFIRMED' && !previous.changeRequestedAt)) fail(409, 'INVALID_TRANSITION', 'Interview proposals are unavailable')
    const interview = await Interview.findOneAndUpdate({ applicationId: app._id }, { $set: { proposedSlots: slots, changesAllowed, status: 'PROPOSED', confirmedSlot: null, changeRequestedAt: null }, $setOnInsert: { applicantId: app.applicantId, associationId: app.associationId } }, { upsert: true, returnDocument: 'after', runValidators: true, session })
    await notify(app.applicantId, 'INTERVIEW', 'New interview slots available', app._id, session)
    return interview.id
  })
}
export async function confirm (user, appId, slotId) {
  id(slotId)
  return transaction(async session => {
    const app = await scopedApplication(user, appId, session)
    await lockApplicant(user._id, session)
    if (!['INTERVIEW_PROPOSED', 'INTERVIEW_SCHEDULED'].includes(app.status)) fail(409, 'INVALID_TRANSITION', 'Interview cannot be confirmed')
    const interview = found(await Interview.findOne({ applicationId: app._id, status: 'PROPOSED' }).session(session))
    const slot = found(interview.proposedSlots.id(slotId))
    check(slot.start > new Date(), 'Interview slot has expired')
    if (await Interview.exists({ applicantId: user._id, _id: { $ne: interview._id }, status: 'CONFIRMED', 'confirmedSlot.start': { $lt: slot.end }, 'confirmedSlot.end': { $gt: slot.start } }).session(session)) fail(409, 'INTERVIEW_OVERLAP', 'This slot overlaps a confirmed interview')
    interview.confirmedSlot = slot.toObject()
    interview.status = 'CONFIRMED'
    interview.changeRequestedAt = null
    await interview.save({ session })
    if (app.status === 'INTERVIEW_PROPOSED') await changeStatus(app, 'INTERVIEW_SCHEDULED', 'CONFIRMATION', session)
    const association = await associationForOwner(app.associationId, session)
    await notify(user._id, 'INTERVIEW', 'Interview confirmed', app._id, session)
    await notify(association.ownerUserId, 'INTERVIEW', 'Candidate confirmed an interview', app._id, session)
    return interview.id
  })
}
async function associationForOwner (associationId, session) {
  return found(await Association.findById(associationId).select('+ownerUserId').session(session))
}
export async function requestChange (user, appId, cancel) {
  return transaction(async session => {
    const app = await scopedApplication(user, appId, session)
    await lockApplicant(user._id, session)
    if (app.status !== 'INTERVIEW_SCHEDULED') fail(409, 'INVALID_TRANSITION', 'No scheduled interview')
    const interview = found(await Interview.findOne({ applicationId: app._id, status: 'CONFIRMED' }).session(session))
    if (!interview.changesAllowed || interview.confirmedSlot.start <= new Date()) fail(409, 'CHANGES_DISABLED', 'Changes are not permitted')
    if (interview.changeRequestedAt && !cancel) fail(409, 'ALREADY_REQUESTED', 'Change already requested')
    interview.changeRequestedAt = new Date()
    if (cancel) {
      interview.status = 'CANCELLED'
      interview.confirmedSlot = null
    }
    await interview.save({ session })
    const association = await associationForOwner(app.associationId, session)
    await notify(association.ownerUserId, 'INTERVIEW', cancel ? 'Candidate cancelled interview' : 'Candidate requests new slots', app._id, session)
    await notify(user._id, 'INTERVIEW', cancel ? 'Interview cancelled' : 'Change requested', app._id, session)
    return interview.id
  })
}
export async function listInterviews (user) {
  const filter = user.role === 'APPLICANT' ? { applicantId: user._id } : { associationId: (await associationFor(user._id))._id }
  return Interview.find(filter).populate('associationId', 'name').sort({ 'confirmedSlot.start': 1 }).lean()
}

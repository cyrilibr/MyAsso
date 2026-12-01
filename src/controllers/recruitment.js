import { Router } from 'express'
import { Application, ApplicantProfile, Association, Interview, Notification } from '../models/index.js'
import { authenticate, role, clearSession } from '../middleware/security.js'
import { fields, check, id, found, asyncRoute, searchRegex, pagination } from '../utils/http.js'
import { ACTIVE, STATUSES } from '../services/recruitmentRules.js'
import { associationFor, scopedApplication, submit, transition, reorder, applicationView, anonymize } from '../services/applicationService.js'
import { propose, confirm, requestChange, listInterviews } from '../services/interviewService.js'
export const applications = Router()
applications.use(authenticate)
applications.post('/', role('APPLICANT'), asyncRoute(async (req, res) => {
  fields(req.body, ['associationId', 'confirmed'])
  const key = await submit(req.user, id(req.body.associationId), req.body.confirmed)
  res.status(201).json(await applicationView(await scopedApplication(req.user, key)))
}))
applications.put('/preferences', role('APPLICANT'), asyncRoute(async (req, res) => {
  fields(req.body, ['order'])
  res.json({ order: await reorder(req.user, req.body.order) })
}))
async function queryApplications (user, query) {
  fields(query, ['q', 'status', 'sort', 'page', 'limit'])
  const candidate = user.role === 'ASSOCIATION'
  const filter = candidate ? { associationId: (await associationFor(user._id))._id } : { applicantId: user._id }
  if (query.status !== undefined) {
    check(STATUSES.includes(query.status), 'Invalid status')
    filter.status = query.status
  }
  if (query.q !== undefined) {
    const regex = searchRegex(query.q)
    if (candidate) {
      const profiles = await ApplicantProfile.find({ $or: [{ firstName: regex }, { lastName: regex }] }).select('userId').lean()
      filter.applicantId = { $in: profiles.map(row => row.userId) }
    } else {
      const associations = await Association.find({ name: regex }).select('_id').lean()
      filter.associationId = { $in: associations.map(row => row._id) }
    }
  }
  const sorts = { date: { submittedAt: -1 }, status: { status: 1 }, rank: { preferenceRank: 1 } }
  check(query.sort === undefined || Object.hasOwn(sorts, query.sort), 'Invalid sort')
  const { skip, limit } = pagination(query)
  const rows = await Application.find(filter).sort({ ...(sorts[query.sort] || sorts.date), _id: 1 }).skip(skip).limit(limit)
  const total = await Application.countDocuments(filter)
  return { items: await Promise.all(rows.map(row => applicationView(row, candidate))), total }
}
applications.get('/', asyncRoute(async (req, res) => res.json(await queryApplications(req.user, req.query))))
applications.get('/:id', asyncRoute(async (req, res) => res.json(await applicationView(await scopedApplication(req.user, req.params.id), req.user.role === 'ASSOCIATION'))))
applications.patch('/:id/status', role('ASSOCIATION'), asyncRoute(async (req, res) => {
  fields(req.body, ['status', 'externalVerified'])
  check(STATUSES.includes(req.body.status), 'Invalid status')
  await transition(req.user, req.params.id, req.body.status, req.body.externalVerified)
  res.json(await applicationView(await scopedApplication(req.user, req.params.id), true))
}))
applications.post('/:id/withdraw', role('APPLICANT'), asyncRoute(async (req, res) => {
  fields(req.body, [])
  await transition(req.user, req.params.id, 'WITHDRAWN')
  res.json(await applicationView(await scopedApplication(req.user, req.params.id)))
}))
export const interviews = Router()
interviews.use(authenticate)
interviews.get('/', asyncRoute(async (req, res) => res.json(await listInterviews(req.user))))
interviews.post('/:id/propose', role('ASSOCIATION'), asyncRoute(async (req, res) => {
  fields(req.body, ['slots', 'changesAllowed'])
  res.status(201).json({ id: await propose(req.user, req.params.id, req.body.slots, req.body.changesAllowed) })
}))
interviews.post('/:id/confirm', role('APPLICANT'), asyncRoute(async (req, res) => {
  fields(req.body, ['slotId'])
  res.json({ id: await confirm(req.user, req.params.id, req.body.slotId) })
}))
for (const action of ['change', 'cancel']) {
  interviews.post('/:id/' + action, role('APPLICANT'), asyncRoute(async (req, res) => {
    fields(req.body, [])
    res.json({ id: await requestChange(req.user, req.params.id, action === 'cancel') })
  }))
}
export const notifications = Router()
notifications.use(authenticate)
notifications.get('/', asyncRoute(async (req, res) => {
  fields(req.query, ['page', 'limit'])
  const { skip, limit } = pagination(req.query)
  const filter = { recipientId: req.user._id }
  const [items, unread, total] = await Promise.all([Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Notification.countDocuments({ ...filter, readAt: null }), Notification.countDocuments(filter)])
  res.json({ items, unread, total })
}))
notifications.patch('/read-all', asyncRoute(async (req, res) => {
  await Notification.updateMany({ recipientId: req.user._id, readAt: null }, { $set: { readAt: new Date() } })
  res.sendStatus(204)
}))
notifications.patch('/:id/read', asyncRoute(async (req, res) => {
  const result = await Notification.updateOne({ _id: id(req.params.id), recipientId: req.user._id }, { $set: { readAt: new Date() } })
  found(result.matchedCount)
  res.sendStatus(204)
}))
export const dashboard = Router()
dashboard.get('/', authenticate, asyncRoute(async (req, res) => {
  const candidate = req.user.role === 'ASSOCIATION'
  const association = candidate ? await associationFor(req.user._id) : null
  const filter = candidate ? { associationId: association._id } : { applicantId: req.user._id }
  const rows = await Application.find(filter).select('status')
  const counts = Object.fromEntries(STATUSES.map(s => [s, rows.filter(x => x.status === s).length]))
  const recent = await queryApplications(req.user, { limit: '5' })
  const upcoming = await Interview.find({ ...filter, status: 'CONFIRMED', 'confirmedSlot.start': { $gte: new Date() } }).populate('associationId', 'name').sort({ 'confirmedSlot.start': 1 }).limit(10).lean()
  const recentNotifications = await Notification.find({ recipientId: req.user._id }).sort({ createdAt: -1 }).limit(5).lean()
  const unread = await Notification.countDocuments({ recipientId: req.user._id, readAt: null })
  const preferences = candidate ? [] : await queryApplications(req.user, { sort: 'rank', limit: '100' })
  const recruitingAssociations = candidate ? [] : await Association.find({ published: true, recruitmentOpen: true, $or: [{ applicationDeadline: null }, { applicationDeadline: { $gt: new Date() } }] }).select('name category applicationDeadline').sort({ applicationDeadline: 1 }).limit(10).lean()
  res.json({ counts, total: rows.length, active: rows.filter(x => ACTIVE.includes(x.status)).length, recent: recent.items, upcoming, unread, recentNotifications, preferences: candidate ? [] : preferences.items.filter(x => ACTIVE.includes(x.status)), recruitingAssociations, recruitment: association ? { open: association.recruitmentOpen, deadline: association.applicationDeadline } : null })
}))
export const account = Router()
account.delete('/', authenticate, role('APPLICANT'), asyncRoute(async (req, res) => {
  fields(req.body, ['confirmed'])
  check(req.body.confirmed === true, 'Explicit account deletion confirmation required')
  await anonymize(req.user)
  clearSession(res)
  res.sendStatus(204)
}))

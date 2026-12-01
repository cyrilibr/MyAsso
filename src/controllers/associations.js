import { Router } from 'express'
import { Association, ApplicantProfile } from '../models/index.js'
import { authenticate, role } from '../middleware/security.js'
import { asyncRoute, fields, string, list, url, date, bool, found, searchRegex, pagination, id, check } from '../utils/http.js'
import { recruiting } from '../services/recruitmentRules.js'
export const ownAssociation = userId => Association.findOne({ ownerUserId: userId })
export const associationView = doc => {
  const row = doc.toObject ? doc.toObject() : { ...doc }
  delete row.ownerUserId
  delete row.revision
  delete row.__v
  return { ...row, isRecruiting: recruiting(row) }
}
const router = Router()
router.get('/', asyncRoute(async (req, res) => {
  fields(req.query, ['q', 'category', 'open', 'page', 'limit'])
  const filter = { published: true }
  if (req.query.q !== undefined) {
    const regex = searchRegex(req.query.q)
    filter.$or = ['name', 'shortDescription', 'description', 'mission', 'activities', 'departments'].map(key => ({ [key]: regex }))
  }
  if (req.query.category !== undefined) filter.category = string(req.query.category, 100)
  if (req.query.open !== undefined) {
    check(['true', 'false'].includes(req.query.open))
    const open = { recruitmentOpen: true, $or: [{ applicationDeadline: null }, { applicationDeadline: { $gt: new Date() } }] }
    filter.$and = [req.query.open === 'true' ? open : { $nor: [open] }]
  }
  const { skip, limit } = pagination(req.query)
  const [rows, total] = await Promise.all([Association.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(), Association.countDocuments(filter)])
  res.json({ items: rows.map(associationView), total })
}))
router.get('/mine', authenticate, role('ASSOCIATION'), asyncRoute(async (req, res) => {
  res.json(associationView(found(await ownAssociation(req.user._id))))
}))
router.get('/:id', asyncRoute(async (req, res) => {
  res.json(associationView(found(await Association.findOne({ _id: id(req.params.id), published: true }))))
}))
const texts = { name: 150, category: 100, shortDescription: 300, description: 4000, mission: 2000, recruitmentInfo: 2000 }
const arrays = ['activities', 'departments', 'desiredProfiles']
const links = ['contactLinks', 'socialLinks']
router.patch('/mine', authenticate, role('ASSOCIATION'), asyncRoute(async (req, res) => {
  fields(req.body, [...Object.keys(texts), ...arrays, ...links, 'applicationFormUrl', 'published', 'recruitmentOpen', 'applicationDeadline'])
  const patch = {}
  for (const [key, val] of Object.entries(req.body)) {
    if (key in texts) patch[key] = string(val, texts[key], ['name', 'category'].includes(key))
    else if (arrays.includes(key)) patch[key] = list(val, x => string(x, 500, true))
    else if (links.includes(key)) patch[key] = list(val, url)
    else if (key === 'applicationFormUrl') patch[key] = url(val)
    else if (key === 'applicationDeadline') patch[key] = val === null ? null : date(val)
    else patch[key] = bool(val)
  }
  const row = found(await Association.findOneAndUpdate({ ownerUserId: req.user._id }, { $set: patch, $inc: { revision: 1 } }, { returnDocument: 'after', runValidators: true }))
  res.json(associationView(row))
}))
export const profileRouter = Router()
profileRouter.use(authenticate, role('APPLICANT'))
profileRouter.get('/', asyncRoute(async (req, res) => {
  res.json(found(await ApplicantProfile.findOne({ userId: req.user._id }).populate('currentAssociations', 'name category')))
}))
profileRouter.patch('/', asyncRoute(async (req, res) => {
  const sizes = { firstName: 100, lastName: 100, promotion: 100, specialization: 150, bio: 2000 }
  fields(req.body, [...Object.keys(sizes), 'currentAssociations'])
  const patch = {}
  for (const [key, value] of Object.entries(req.body)) {
    if (key === 'currentAssociations') {
      const ids = [...new Set(list(value, id))]
      check(await Association.countDocuments({ _id: { $in: ids } }) === ids.length, 'Unknown association')
      patch[key] = ids
    } else patch[key] = string(value, sizes[key])
  }
  res.json(found(await ApplicantProfile.findOneAndUpdate({ userId: req.user._id }, { $set: patch }, { returnDocument: 'after', runValidators: true })))
}))
export default router

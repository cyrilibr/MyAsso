import mongoose from 'mongoose'
import { STATUSES } from '../services/recruitmentRules.js'
const { Schema } = mongoose
const ref = (model, extra = {}) => ({ type: Schema.Types.ObjectId, ref: model, required: true, ...extra })
const text = (max = 200) => ({ type: String, trim: true, maxlength: max, default: '' })
const urls = [{ type: String, maxlength: 2000, match: /^https?:\/\/[^\s]+$/i }]
const strings = [{ type: String, trim: true, maxlength: 500 }]
const userSchema = new Schema({
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['APPLICANT', 'ASSOCIATION'], required: true, immutable: true },
  sessionVersion: { type: Number, default: 0, select: false },
  revision: { type: Number, default: 0, select: false },
  rankGeneration: { type: String, default: 'initial', select: false },
  deletedAt: { type: Date, default: null }
}, { timestamps: true })
userSchema.pre('validate', function () { if (this.email) this.email = this.email.trim().toLowerCase() })
const profileSchema = new Schema({
  userId: ref('User', { unique: true, immutable: true }),
  firstName: text(100),
  lastName: text(100),
  promotion: text(100),
  specialization: text(150),
  bio: text(2000),
  currentAssociations: [{ type: Schema.Types.ObjectId, ref: 'Association' }]
}, { timestamps: true })
const associationSchema = new Schema({
  ownerUserId: ref('User', { unique: true, immutable: true, select: false }),
  name: { type: String, required: true, unique: true, trim: true, maxlength: 150 },
  slug: { type: String, required: true, unique: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  category: { type: String, required: true, trim: true, maxlength: 100 },
  logoPath: text(200),
  shortDescription: text(300),
  description: text(4000),
  mission: text(2000),
  activities: strings,
  departments: strings,
  desiredProfiles: strings,
  contactLinks: urls,
  socialLinks: urls,
  recruitmentInfo: text(2000),
  applicationFormUrl: text(2000),
  published: { type: Boolean, default: false },
  recruitmentOpen: { type: Boolean, default: false },
  applicationDeadline: { type: Date, default: null },
  revision: { type: Number, default: 0, select: false }
}, { timestamps: true })
associationSchema.index({ published: 1, category: 1, recruitmentOpen: 1, applicationDeadline: 1 })
associationSchema.query.published = function () { return this.where({ published: true }) }
const historySchema = new Schema({
  status: { type: String, enum: STATUSES, required: true },
  changedAt: { type: Date, required: true }
}, { _id: false })
const applicationSchema = new Schema({
  applicantId: ref('User', { immutable: true }),
  associationId: ref('Association', { immutable: true }),
  status: { type: String, enum: STATUSES, required: true, default: 'SUBMITTED' },
  submittedAt: { type: Date, default: Date.now },
  preferenceRank: { type: Number, default: null, min: 1, validate: v => v == null || Number.isInteger(v) },
  rankGeneration: { type: String, default: 'initial', select: false },
  statusHistory: { type: [historySchema], required: true }
}, { timestamps: true })
applicationSchema.index({ applicantId: 1, associationId: 1 }, { unique: true })
// Every ranking write locks its applicant and changes the entire rank generation
// atomically, avoiding reuse of unique index keys during a transaction.
applicationSchema.index({ applicantId: 1, rankGeneration: 1, preferenceRank: 1 }, {
  unique: true, partialFilterExpression: { preferenceRank: { $type: 'number' } }
})
applicationSchema.index({ associationId: 1, status: 1, submittedAt: -1 })
applicationSchema.index({ applicantId: 1, status: 1 })
applicationSchema.query.forApplicant = function (id) { return this.where({ applicantId: id }) }
const slotSchema = new Schema({
  start: { type: Date, required: true },
  end: { type: Date, required: true },
  duration: { type: Number, required: true, min: 5, max: 240 },
  location: text(300),
  room: text(100),
  meetingUrl: text(2000),
  instructions: text(1000)
})
const interviewSchema = new Schema({
  applicationId: ref('Application', { unique: true, immutable: true }),
  applicantId: ref('User', { immutable: true }),
  associationId: ref('Association', { immutable: true }),
  proposedSlots: [slotSchema],
  confirmedSlot: { type: slotSchema, default: null },
  status: { type: String, enum: ['PROPOSED', 'CONFIRMED', 'CANCELLED'], default: 'PROPOSED' },
  changesAllowed: { type: Boolean, default: true },
  changeRequestedAt: { type: Date, default: null }
}, { timestamps: true })
interviewSchema.index({ applicantId: 1, status: 1, 'confirmedSlot.start': 1, 'confirmedSlot.end': 1 })
interviewSchema.index({ associationId: 1, status: 1, 'confirmedSlot.start': 1 })
const notificationSchema = new Schema({
  recipientId: ref('User'),
  type: { type: String, enum: ['APPLICATION', 'STATUS', 'INTERVIEW', 'DECISION'], required: true },
  message: { type: String, required: true, maxlength: 500 },
  applicationId: ref('Application', { required: false }),
  readAt: { type: Date, default: null }
}, { timestamps: true })
notificationSchema.index({ recipientId: 1, createdAt: -1 })
notificationSchema.index({ recipientId: 1, readAt: 1 })
export const User = mongoose.model('User', userSchema)
export const ApplicantProfile = mongoose.model('ApplicantProfile', profileSchema)
export const Association = mongoose.model('Association', associationSchema)
export const Application = mongoose.model('Application', applicationSchema)
export const Interview = mongoose.model('Interview', interviewSchema)
export const Notification = mongoose.model('Notification', notificationSchema)
export const models = [User, ApplicantProfile, Association, Application, Interview, Notification]

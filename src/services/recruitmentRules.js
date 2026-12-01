// SRS section 3.3 and normative state machine, page 12.
export const ACTIVE = ['SUBMITTED', 'UNDER_REVIEW', 'FORM_VALIDATED', 'INTERVIEW_PROPOSED', 'INTERVIEW_SCHEDULED', 'WAITLISTED']
export const STATUSES = [...ACTIVE, 'ACCEPTED', 'REJECTED', 'WITHDRAWN']
const associationTransitions = {
  SUBMITTED: ['UNDER_REVIEW'],
  UNDER_REVIEW: ['FORM_VALIDATED', 'REJECTED'],
  FORM_VALIDATED: [],
  INTERVIEW_PROPOSED: [],
  INTERVIEW_SCHEDULED: ['ACCEPTED', 'WAITLISTED', 'REJECTED'],
  WAITLISTED: ['ACCEPTED', 'REJECTED']
}
export function canTransition (from, to, actor) {
  if (actor === 'APPLICANT') return to === 'WITHDRAWN' && ACTIVE.includes(from)
  if (actor === 'PROPOSAL') return from === 'FORM_VALIDATED' && to === 'INTERVIEW_PROPOSED'
  if (actor === 'CONFIRMATION') return from === 'INTERVIEW_PROPOSED' && to === 'INTERVIEW_SCHEDULED'
  return actor === 'ASSOCIATION' && (associationTransitions[from] || []).includes(to)
}

export function recruiting (association, now = new Date()) {
  return association.published === true && association.recruitmentOpen === true &&
    (!association.applicationDeadline || new Date(association.applicationDeadline) > now)
}

export function overlaps (start, end, otherStart, otherEnd) {
  return new Date(start) < new Date(otherEnd) && new Date(end) > new Date(otherStart)
}

// Require the complete eligible set, not just an arbitrary subset of IDs.
export function validOrder (ids, eligibleIds) {
  return Array.isArray(ids) && ids.length === eligibleIds.length &&
    new Set(ids).size === ids.length && ids.every(id => typeof id === 'string' && eligibleIds.includes(id))
}

export function normalizeEmail (email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

export function eligibleEmail (email) {
  return /^[a-z0-9][a-z0-9._%+-]*@edu\.devinci\.fr$/.test(normalizeEmail(email))
}

export function validPassword (password) {
  return typeof password === 'string' && password.length >= 12 && Buffer.byteLength(password) <= 72
}

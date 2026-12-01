import mongoose from 'mongoose'
export function fail (status, code, message) {
  throw Object.assign(new Error(message), { status, code })
}
export function check (condition, message = 'Invalid request') {
  if (!condition) fail(400, 'VALIDATION_ERROR', message)
}
export const asyncRoute = fn => (req, res, next) => Promise.resolve().then(() => fn(req, res, next)).catch(next)
export function id (value) {
  check(typeof value === 'string' && mongoose.isObjectIdOrHexString(value), 'Invalid resource ID')
  return value
}
export function fields (body, allowed) {
  check(body && typeof body === 'object' && !Array.isArray(body))
  check(Object.keys(body).every(key => allowed.includes(key)), 'Unexpected field')
  return body
}
export function string (value, max = 200, required = false) {
  check(typeof value === 'string' && value.trim().length <= max && (!required || value.trim().length > 0), 'Invalid text field')
  return value.trim()
}
export function list (value, convert, max = 50) {
  check(Array.isArray(value) && value.length <= max, 'Invalid list')
  return value.map(convert)
}
export function url (value) {
  if (value === '') return ''
  try {
    const parsed = new URL(string(value, 2000, true))
    check(['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password, 'Invalid URL')
    return parsed.href
  } catch {
    fail(400, 'VALIDATION_ERROR', 'Invalid URL')
  }
}
export function date (value) {
  check(typeof value === 'string' && Number.isFinite(Date.parse(value)) && /(?:Z|[+-]\d\d:\d\d)$/.test(value), 'ISO datetime with timezone required')
  return new Date(value)
}
export function bool (value) {
  check(typeof value === 'boolean', 'Boolean required')
  return value
}
export function found (value) {
  if (!value) fail(404, 'NOT_FOUND', 'Resource not found')
  return value
}
export function searchRegex (value) {
  return new RegExp(string(value, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
}
export function pagination (query) {
  const page = query.page === undefined ? 1 : Number(query.page)
  const limit = query.limit === undefined ? 50 : Number(query.limit)
  check(Number.isSafeInteger(page) && page >= 1 && page <= 10000 && Number.isSafeInteger(limit) && limit >= 1 && limit <= 100, 'Invalid pagination')
  return { skip: (page - 1) * limit, limit }
}

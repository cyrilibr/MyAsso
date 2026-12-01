import jwt from 'jsonwebtoken'
import { User } from '../models/index.js'
import { asyncRoute, fail } from '../utils/http.js'
const cookieName = 'myasso_session'
const maxAge = 8 * 60 * 60 * 1000
const secret = () => {
  const value = process.env.JWT_SECRET
  if (!value || value.length < 32) fail(503, 'CONFIGURATION_ERROR', 'Authentication unavailable')
  return value
}
const options = () => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' })
export function startSession (res, user) {
  const token = jwt.sign({ version: user.sessionVersion }, secret(), { algorithm: 'HS256', subject: String(user._id), expiresIn: '8h', issuer: 'myasso', audience: 'myasso-web' })
  res.cookie(cookieName, token, { ...options(), maxAge })
}
export function clearSession (res) { res.clearCookie(cookieName, options()) }
export const authenticate = asyncRoute(async (req, _res, next) => {
  const pair = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith(cookieName + '='))
  if (!pair) fail(401, 'UNAUTHENTICATED', 'Login required')
  const key = secret()
  let payload
  try {
    payload = jwt.verify(pair.slice(cookieName.length + 1), key, { algorithms: ['HS256'], issuer: 'myasso', audience: 'myasso-web' })
  } catch {
    fail(401, 'UNAUTHENTICATED', 'Invalid or expired session')
  }
  const user = await User.findOne({ _id: payload.sub, deletedAt: null }).select('+sessionVersion')
  if (!user || user.sessionVersion !== payload.version) fail(401, 'UNAUTHENTICATED', 'Session revoked')
  req.user = user
  next()
})
export const role = expected => (req, _res, next) => {
  if (req.user.role !== expected) return next(Object.assign(new Error('Forbidden'), { status: 403, code: 'FORBIDDEN' }))
  next()
}
export function browserSecurity (req, res, next) {
  const origin = req.get('origin')
  const allowed = process.env.APP_ORIGIN || 'http://localhost:5173'
  if (origin && origin !== allowed) return next(Object.assign(new Error('Origin not allowed'), { status: 403, code: 'ORIGIN_FORBIDDEN' }))
  if (origin === allowed) {
    res.set('Access-Control-Allow-Origin', allowed)
    res.set('Access-Control-Allow-Credentials', 'true')
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
    res.set('Access-Control-Allow-Headers', 'Content-Type, X-MyAsso-Request')
    res.vary('Origin')
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  if (!['GET', 'HEAD'].includes(req.method) && req.get('X-MyAsso-Request') !== '1') {
    return next(Object.assign(new Error('Missing request protection header'), { status: 403, code: 'CSRF_REJECTED' }))
  }
  next()
}

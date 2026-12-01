import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { authenticate, startSession, clearSession } from '../middleware/security.js'
import { register, login, publicUser } from '../services/authService.js'
import { User } from '../models/index.js'
import { asyncRoute, fields } from '../utils/http.js'
const router = Router()
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: true, code: 'RATE_LIMIT', message: 'Too many requests' } })
router.post('/register', limiter, asyncRoute(async (req, res) => {
  fields(req.body, ['email', 'password'])
  const user = await register(req.body.email, req.body.password)
  startSession(res, user)
  res.status(201).json(publicUser(user))
}))
router.post('/login', limiter, asyncRoute(async (req, res) => {
  fields(req.body, ['email', 'password'])
  const user = await login(req.body.email, req.body.password)
  startSession(res, user)
  res.json(publicUser(user))
}))
router.get('/me', authenticate, (req, res) => res.json(publicUser(req.user)))
router.post('/logout', authenticate, asyncRoute(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $inc: { sessionVersion: 1 } })
  clearSession(res)
  res.sendStatus(204)
}))
export default router

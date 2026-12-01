import express from 'express'
import helmet from 'helmet'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { errorHandler } from './utils/errorHandler.js'
import { browserSecurity } from './middleware/security.js'
import { ready } from './db/mongo.js'
import auth from './controllers/auth.js'
import associations, { profileRouter } from './controllers/associations.js'
import { applications, interviews, notifications, dashboard, account } from './controllers/recruitment.js'
import version from './routes/auto/version.route.js'
import info from './routes/auto/info.route.js'
import boom from './routes/auto/boom.route.js'
const app = express()
app.disable('x-powered-by')
app.use(helmet())
app.use(express.json({ limit: '100kb' }))
app.get('/health', (_req, res) => res.status(200).send('OK'))
app.get('/api/health', (_req, res) => res.status(ready() ? 200 : 503).json({ ready: ready() }))
app.use(version, info)
if (['development', 'test'].includes(process.env.NODE_ENV)) app.use(boom)
app.use('/api', browserSecurity)
app.use('/api', (_req, res, next) => ready() ? next() : res.status(503).json({ error: true, code: 'DB_UNAVAILABLE', message: 'Database unavailable' }))
app.use('/api/auth', auth)
app.use('/api/associations', associations)
app.use('/api/profile', profileRouter)
app.use('/api/applications', applications)
app.use('/api/interviews', interviews)
app.use('/api/notifications', notifications)
app.use('/api/dashboard', dashboard)
app.use('/api/account', account)
app.use('/api', (_req, res) => res.status(404).json({ error: true, code: 'NOT_FOUND', message: 'Resource not found' }))
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../client/dist')
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist))
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
} else app.get('/', (_req, res) => res.json({ ok: true, message: 'MyAsso API' }))
app.use((_req, res) => res.status(404).json({ error: true, code: 'NOT_FOUND', message: 'Resource not found' }))
app.use(errorHandler)
export default app

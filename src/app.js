import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { errorHandler } from './utils/errorHandler.js'

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '100kb' }))
app.get('/', (_req, res) => res.json({ ok: true, message: 'MyAsso API' }))
app.get('/health', (_req, res) => res.status(200).send('OK'))

const autoDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'routes', 'auto')
for (const file of fs.readdirSync(autoDir).filter(f => f.endsWith('.route.js')).sort()) {
  if (file === 'boom.route.js' && !['development', 'test'].includes(process.env.NODE_ENV)) continue
  const { default: router } = await import(pathToFileURL(path.join(autoDir, file)).href)
  app.use('/', router)
}
app.use((_req, res) => res.status(404).json({ error: true, code: 'NOT_FOUND', message: 'Resource not found' }))
app.use(errorHandler)
export default app

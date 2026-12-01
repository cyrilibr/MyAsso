import 'dotenv/config'
import app from './app.js'
import { connectToDb, disconnectDb } from './db/mongo.js'
async function main () {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters')
  await connectToDb()
  const server = app.listen(process.env.PORT || 3000, () => console.log('MyAsso API listening'))
  const shutdown = () => server.close(() => disconnectDb().then(() => process.exit(0)))
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}
main().catch(async () => {
  console.error('Unable to start MyAsso; check database and environment configuration')
  await disconnectDb()
  process.exitCode = 1
})

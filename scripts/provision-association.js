import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { connectToDb, disconnectDb, transaction } from '../src/db/mongo.js'
import { User, Association } from '../src/models/index.js'
import { normalizeEmail, validPassword } from '../src/services/recruitmentRules.js'
async function main () {
  const [email, name, slug, category] = process.argv.slice(2)
  const password = process.env.PROVISION_PASSWORD
  if (!email || !name || !slug || !category || !validPassword(password)) throw new Error('Usage: PROVISION_PASSWORD=<secure password> node scripts/provision-association.js EMAIL NAME SLUG CATEGORY')
  await connectToDb()
  const passwordHash = await bcrypt.hash(password, 12)
  await transaction(async session => {
    const [user] = await User.create([{ email: normalizeEmail(email), passwordHash, role: 'ASSOCIATION' }], { session })
    await Association.create([{ ownerUserId: user._id, name, slug, category }], { session })
  })
  console.log('Association account provisioned')
}
try { await main() } catch { console.error('Provisioning failed; check configuration and duplicate records'); process.exitCode = 1 } finally { await disconnectDb() }

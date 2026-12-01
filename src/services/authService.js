import bcrypt from 'bcryptjs'
import { User, ApplicantProfile } from '../models/index.js'
import { transaction } from '../db/mongo.js'
import { eligibleEmail, normalizeEmail, validPassword } from './recruitmentRules.js'
import { check, fail } from '../utils/http.js'
export async function register (email, password) {
  check(eligibleEmail(email), 'An ESILV email is required')
  check(validPassword(password), 'Password must be at least 12 characters and at most 72 bytes')
  const passwordHash = await bcrypt.hash(password, 12)
  return transaction(async session => {
    const user = new User({ email: normalizeEmail(email), passwordHash, role: 'APPLICANT' })
    await user.save({ session })
    await ApplicantProfile.create([{ userId: user._id }], { session })
    return user
  })
}
export async function login (email, password) {
  check(typeof email === 'string' && typeof password === 'string' && Buffer.byteLength(password) <= 72, 'Invalid credentials')
  const user = await User.findOne({ email: normalizeEmail(email), deletedAt: null }).select('+passwordHash +sessionVersion')
  if (!user || !await bcrypt.compare(password, user.passwordHash)) fail(401, 'INVALID_CREDENTIALS', 'Invalid credentials')
  return user
}
export const publicUser = user => ({ id: user.id, role: user.role, email: user.email })

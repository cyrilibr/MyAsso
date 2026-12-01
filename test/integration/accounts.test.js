import { beforeAll, afterAll, describe, it, expect } from 'vitest'
import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import request from 'supertest'
import app from '../../src/app.js'
import { connectToDb, disconnectDb } from '../../src/db/mongo.js'
import { User, Association, ApplicantProfile } from '../../src/models/index.js'

const uri = process.env.MONGO_TEST_URI
const suite = uri ? describe : describe.skip
const headers = { 'X-MyAsso-Request': '1' }
const password = 'fictional-test-password'

suite('accounts, profiles and association directory', () => {
  const student = request.agent(app)
  const recruiter = request.agent(app)
  const suffix = randomUUID()
  const email = 'student-' + suffix + '@edu.devinci.fr'
  const recruiterEmail = 'recruiter-' + suffix + '@example.invalid'
  let association
  let studentId

  beforeAll(async () => {
    if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):27017\/myasso_test(?:\?|$)/.test(uri)) throw new Error('Tests require an isolated local database')
    process.env.JWT_SECRET = 'test-secret-not-for-production-1234567890'
    await connectToDb(uri)
    const owner = await User.create({ email: recruiterEmail, passwordHash: await bcrypt.hash(password, 4), role: 'ASSOCIATION' })
    association = await Association.create({ ownerUserId: owner._id, name: 'Student club ' + suffix, slug: 'test-' + suffix, category: 'Test', published: true, recruitmentOpen: true, applicationFormUrl: 'https://example.invalid/form' })
    const hiddenOwner = await User.create({ email: 'hidden-' + suffix + '@example.invalid', passwordHash: owner.passwordHash, role: 'ASSOCIATION' })
    await Association.create({ ownerUserId: hiddenOwner._id, name: 'Hidden ' + suffix, slug: 'hidden-' + suffix, category: 'Test', published: false })
  }, 30000)

  afterAll(async () => { await disconnectDb() })

  it('validates registration and revokes sessions on logout', async () => {
    expect((await student.post('/api/auth/register').set(headers).send({ email: 'invalid@example.invalid', password })).status).toBe(400)
    expect((await student.post('/api/auth/register').set(headers).send({ email, password: 'short' })).status).toBe(400)
    expect((await student.post('/api/auth/register').set(headers).send({ email, password, role: 'ASSOCIATION' })).status).toBe(400)
    const registered = await student.post('/api/auth/register').set(headers).send({ email, password })
    expect(registered.status).toBe(201)
    expect(registered.body).not.toHaveProperty('passwordHash')
    studentId = registered.body.id
    expect((await student.post('/api/auth/register').set(headers).send({ email, password })).status).toBe(409)
    expect((await student.get('/api/auth/me')).body.role).toBe('APPLICANT')
    expect((await student.post('/api/auth/logout').set(headers).send({})).status).toBe(204)
    expect((await student.get('/api/auth/me')).status).toBe(401)
    expect((await student.post('/api/auth/login').set(headers).send({ email, password: 'wrong-password' })).status).toBe(401)
    expect((await student.post('/api/auth/login').set(headers).send({ email, password })).status).toBe(200)
    expect((await recruiter.post('/api/auth/login').set(headers).send({ email: recruiterEmail, password })).status).toBe(200)
  })

  it('lists only published associations and applies filters', async () => {
    const result = await request(app).get('/api/associations').query({ q: suffix, category: 'Test', open: 'true', page: 1, limit: 10 })
    expect(result.status).toBe(200)
    expect(result.body.total).toBe(1)
    expect(result.body.items[0]._id).toBe(association.id)
    expect(result.body.items[0]).not.toHaveProperty('ownerUserId')
    expect((await request(app).get('/api/associations').query({ q: 'Hidden ' + suffix })).body.total).toBe(0)
    expect((await request(app).get('/api/associations/' + association.id)).status).toBe(200)
    expect((await request(app).get('/api/associations/invalid')).status).toBe(400)
    expect((await request(app).get('/api/associations?open=invalid')).status).toBe(400)
    expect((await request(app).get('/api/associations?limit=101')).status).toBe(400)
  })

  it('allows students to edit only their profile', async () => {
    expect((await request(app).get('/api/profile')).status).toBe(401)
    expect((await recruiter.get('/api/profile')).status).toBe(403)
    expect((await student.get('/api/profile')).status).toBe(200)
    const patch = { firstName: 'Camille', lastName: 'Demo', promotion: 'A4', specialization: 'Data', bio: 'Test profile', currentAssociations: [association.id] }
    expect((await student.patch('/api/profile').set(headers).send(patch)).status).toBe(200)
    const saved = await student.get('/api/profile')
    expect(saved.body.firstName).toBe('Camille')
    expect(saved.body.currentAssociations[0]._id).toBe(association.id)
    expect((await student.patch('/api/profile').set(headers).send({ userId: studentId })).status).toBe(400)
    expect((await student.patch('/api/profile').set(headers).send({ currentAssociations: ['000000000000000000000001'] })).status).toBe(400)
  })

  it('allows only the recruiter to edit its page and blocks closed recruitment', async () => {
    expect((await student.get('/api/associations/mine')).status).toBe(403)
    expect((await recruiter.get('/api/associations/mine')).body._id).toBe(association.id)
    const patch = {
      shortDescription: 'Student project',
      activities: ['Workshops'],
      socialLinks: ['https://example.invalid/'],
      applicationFormUrl: 'https://example.invalid/form',
      applicationDeadline: new Date(Date.now() + 86400000).toISOString(),
      recruitmentOpen: false
    }
    expect((await recruiter.patch('/api/associations/mine').set(headers).send(patch)).status).toBe(200)
    expect((await request(app).get('/api/associations/' + association.id)).body.isRecruiting).toBe(false)
    expect((await student.post('/api/applications').set(headers).send({ associationId: association.id, confirmed: true })).status).toBe(409)
    expect((await recruiter.patch('/api/associations/mine').set(headers).send({ applicationFormUrl: 'javascript:alert(1)' })).status).toBe(400)
    expect((await recruiter.patch('/api/associations/mine').set(headers).send({ recruitmentOpen: true, applicationDeadline: new Date(Date.now() - 86400000).toISOString() })).status).toBe(200)
    expect((await student.post('/api/applications').set(headers).send({ associationId: association.id, confirmed: true })).status).toBe(409)
    expect((await recruiter.patch('/api/associations/mine').set(headers).send({ applicationDeadline: null })).status).toBe(200)
    expect((await student.post('/api/applications').set(headers).send({ associationId: association.id, confirmed: true })).status).toBe(201)
  })

  it('shows scoped candidates, dashboard and notifications', async () => {
    const candidates = await recruiter.get('/api/applications').query({ q: 'Camille', status: 'SUBMITTED', sort: 'rank' })
    expect(candidates.body.total).toBe(1)
    expect(candidates.body.items[0].candidate.firstName).toBe('Camille')
    expect((await student.get('/api/applications').query({ q: suffix, sort: 'date' })).body.total).toBe(1)
    expect((await student.get('/api/applications?sort=bad')).status).toBe(400)
    expect((await student.get('/api/dashboard')).body.total).toBe(1)
    expect((await recruiter.get('/api/dashboard')).body.counts.SUBMITTED).toBe(1)
    expect((await student.get('/api/interviews')).body).toEqual([])
    expect((await recruiter.get('/api/interviews')).body).toEqual([])
    const notifications = await student.get('/api/notifications')
    expect(notifications.body.unread).toBeGreaterThan(0)
    expect((await student.patch('/api/notifications/' + notifications.body.items[0]._id + '/read').set(headers).send({})).status).toBe(204)
    expect((await student.patch('/api/notifications/read-all').set(headers).send({})).status).toBe(204)
    expect((await student.get('/api/notifications')).body.unread).toBe(0)
  })

  it('anonymizes the student and blocks the old session', async () => {
    expect((await student.delete('/api/account').set(headers).send({ confirmed: false })).status).toBe(400)
    expect((await student.delete('/api/account').set(headers).send({ confirmed: true })).status).toBe(204)
    expect((await student.get('/api/auth/me')).status).toBe(401)
    expect((await ApplicantProfile.findOne({ userId: studentId })).firstName).toBe('Deleted')
    expect((await User.findById(studentId)).deletedAt).toBeTruthy()
  })
})

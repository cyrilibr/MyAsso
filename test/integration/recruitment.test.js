import { beforeAll, afterAll, describe, it, expect } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import app from '../../src/app.js'
import { connectToDb, disconnectDb } from '../../src/db/mongo.js'
import { User, Association, Application, Interview } from '../../src/models/index.js'
const uri = process.env.MONGO_TEST_URI
const suite = uri ? describe : describe.skip
suite('database-backed recruitment', () => {
  const student = request.agent(app)
  const recruiter = request.agent(app)
  const headers = { 'X-MyAsso-Request': '1' }
  const pass = 'fictional-test-password'
  let association
  let application
  beforeAll(async () => {
    if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):27017\/myasso_test(?:\?|$)/.test(uri)) throw new Error('Tests require an isolated myasso_test database')
    process.env.JWT_SECRET = 'test-secret-not-for-production-1234567890'
    await connectToDb(uri)
    const email = 'recruiter-' + Date.now() + '@example.invalid'
    const owner = await User.create({ email, passwordHash: await bcrypt.hash(pass, 4), role: 'ASSOCIATION' })
    association = await Association.create({ ownerUserId: owner._id, name: 'Fictional ' + Date.now(), slug: 'test-' + Date.now(), category: 'Tech', published: true, recruitmentOpen: true, applicationFormUrl: 'https://example.invalid/form' })
    expect((await recruiter.post('/api/auth/login').set(headers).send({ email, password: pass })).status).toBe(200)
  }, 30000)
  afterAll(async () => { await disconnectDb() })
  it('registers, submits and refuses duplicates and anonymous private access', async () => {
    expect((await student.post('/api/auth/register').set(headers).send({ email: 'student-' + Date.now() + '@edu.devinci.fr', password: pass })).status).toBe(201)
    expect((await request(app).get('/api/applications')).status).toBe(401)
    const data = { associationId: association.id, confirmed: true }
    expect((await student.post('/api/applications').set(headers).send({ ...data, confirmed: false })).status).toBe(400)
    const res = await student.post('/api/applications').set(headers).send(data)
    expect(res.status).toBe(201)
    application = res.body._id
    expect((await student.post('/api/applications').set(headers).send(data)).status).toBe(409)
    expect(await Application.countDocuments({ _id: application })).toBe(1)
  })
  it('enforces manual review, proposes and confirms a real interview', async () => {
    const path = '/api/applications/' + application + '/status'
    expect((await recruiter.patch(path).set(headers).send({ status: 'ACCEPTED' })).status).toBe(409)
    expect((await student.patch(path).set(headers).send({ status: 'UNDER_REVIEW' })).status).toBe(403)
    expect((await recruiter.patch(path).set(headers).send({ status: 'UNDER_REVIEW' })).status).toBe(200)
    expect((await recruiter.patch(path).set(headers).send({ status: 'FORM_VALIDATED' })).status).toBe(400)
    expect((await recruiter.patch(path).set(headers).send({ status: 'FORM_VALIDATED', externalVerified: true })).status).toBe(200)
    const proposePath = '/api/interviews/' + application + '/propose'
    expect((await recruiter.post(proposePath).set(headers).send({ slots: [] })).status).toBe(400)
    expect((await recruiter.post(proposePath).set(headers).send({ slots: [{ start: new Date(Date.now() - 86400000).toISOString(), duration: 30 }] })).status).toBe(400)
    const slot = { start: new Date(Date.now() + 86400000).toISOString(), duration: 30 }
    expect((await recruiter.post(proposePath).set(headers).send({ slots: [slot, slot] })).status).toBe(400)
    expect((await recruiter.post(proposePath).set(headers).send({ slots: [slot] })).status).toBe(201)
    const interview = await Interview.findOne({ applicationId: application })
    expect((await student.post('/api/interviews/' + application + '/confirm').set(headers).send({ slotId: String(interview.proposedSlots[0]._id) })).status).toBe(200)
    expect((await Application.findById(application)).status).toBe('INTERVIEW_SCHEDULED')
    expect((await student.post('/api/interviews/' + application + '/change').set(headers).send({})).status).toBe(200)
    expect((await student.post('/api/interviews/' + application + '/change').set(headers).send({})).status).toBe(409)
    expect((await student.post('/api/interviews/' + application + '/cancel').set(headers).send({})).status).toBe(200)
    expect((await recruiter.patch(path).set(headers).send({ status: 'ACCEPTED' })).status).toBe(409)
    expect((await recruiter.post(proposePath).set(headers).send({ slots: [slot], changesAllowed: false })).status).toBe(201)
    const replacement = await Interview.findOne({ applicationId: application })
    expect((await student.post('/api/interviews/' + application + '/confirm').set(headers).send({ slotId: String(replacement.proposedSlots[0]._id) })).status).toBe(200)
    expect((await student.post('/api/interviews/' + application + '/cancel').set(headers).send({})).status).toBe(409)
    expect((await recruiter.patch(path).set(headers).send({ status: 'ACCEPTED' })).status).toBe(200)
    expect((await Application.findById(application)).preferenceRank).toBeNull()
  })
})

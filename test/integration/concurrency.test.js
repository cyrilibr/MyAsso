import { beforeAll, afterAll, describe, it, expect } from 'vitest'
import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import request from 'supertest'
import app from '../../src/app.js'
import { connectToDb, disconnectDb } from '../../src/db/mongo.js'
import { User, Association, Application, Interview, Notification } from '../../src/models/index.js'
const uri = process.env.MONGO_TEST_URI
const suite = uri ? describe : describe.skip
const headers = { 'X-MyAsso-Request': '1' }
const password = 'fictional-test-password'
suite('isolated database concurrency and ownership', () => {
  beforeAll(async () => {
    if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):27017\/myasso_test(?:\?|$)/.test(uri)) throw new Error('Tests require local isolated myasso_test database')
    process.env.JWT_SECRET = 'test-secret-not-for-production-1234567890'
    await connectToDb(uri)
  }, 30000)
  afterAll(async () => { await disconnectDb() })
  it('prevents cross-association reads, duplicate applications and overlapping concurrent bookings', async () => {
    const suffix = randomUUID()
    const student = request.agent(app)
    const email = 'student-' + suffix + '@edu.devinci.fr'
    const registered = await student.post('/api/auth/register').set(headers).send({ email, password })
    expect(registered.status).toBe(201)
    const passwordHash = await bcrypt.hash(password, 4)
    const records = []
    for (let i = 0; i < 2; i++) {
      const ownerEmail = 'recruiter-' + i + '-' + suffix + '@example.invalid'
      const owner = await User.create({ email: ownerEmail, passwordHash, role: 'ASSOCIATION' })
      const association = await Association.create({ ownerUserId: owner._id, name: 'Fictional ' + i + ' ' + suffix, slug: 'test-' + i + '-' + suffix, category: 'Test', published: true, recruitmentOpen: true, applicationFormUrl: 'https://example.invalid/form' })
      const recruiter = request.agent(app)
      expect((await recruiter.post('/api/auth/login').set(headers).send({ email: ownerEmail, password })).status).toBe(200)
      records.push({ owner, association, recruiter })
    }
    const duplicate = await Promise.all([1, 2].map(() => student.post('/api/applications').set(headers).send({ associationId: records[0].association.id, confirmed: true })))
    expect(duplicate.map(x => x.status).sort()).toEqual([201, 409])
    records[0].appId = duplicate.find(x => x.status === 201).body._id
    const second = await student.post('/api/applications').set(headers).send({ associationId: records[1].association.id, confirmed: true })
    expect(second.status).toBe(201)
    records[1].appId = second.body._id
    const order = [records[1].appId, records[0].appId]
    expect((await student.put('/api/applications/preferences').set(headers).send({ order })).status).toBe(200)
    expect((await Application.findById(order[0])).preferenceRank).toBe(1)
    expect((await Application.findById(order[1])).preferenceRank).toBe(2)
    expect((await student.put('/api/applications/preferences').set(headers).send({ order: [order[0], order[0]] })).status).toBe(400)
    expect((await Application.findById(order[0])).preferenceRank).toBe(1)
    expect((await Application.findById(order[1])).preferenceRank).toBe(2)
    expect((await records[0].recruiter.get('/api/applications/' + records[1].appId)).status).toBe(404)
    const own = await records[0].recruiter.get('/api/applications/' + records[0].appId)
    expect(own.status).toBe(200)
    expect(own.body.preferenceRank).toBe(2)
    expect(own.body).not.toHaveProperty('preferences')
    expect((await records[0].recruiter.patch('/api/applications/' + records[1].appId + '/status').set(headers).send({ status: 'UNDER_REVIEW' })).status).toBe(404)
    const notification = await Notification.findOne({ recipientId: records[1].owner._id })
    expect((await records[0].recruiter.patch('/api/notifications/' + notification.id + '/read').set(headers).send({})).status).toBe(404)
    const start = new Date(Date.now() + 86400000).toISOString()
    for (const record of records) {
      const path = '/api/applications/' + record.appId + '/status'
      expect((await record.recruiter.patch(path).set(headers).send({ status: 'UNDER_REVIEW' })).status).toBe(200)
      expect((await record.recruiter.patch(path).set(headers).send({ status: 'FORM_VALIDATED', externalVerified: true })).status).toBe(200)
      expect((await record.recruiter.post('/api/interviews/' + record.appId + '/propose').set(headers).send({ slots: [{ start, duration: 30 }] })).status).toBe(201)
      const interview = await Interview.findOne({ applicationId: record.appId })
      record.slotId = String(interview.proposedSlots[0]._id)
    }
    const confirmations = await Promise.all(records.map(record => student.post('/api/interviews/' + record.appId + '/confirm').set(headers).send({ slotId: record.slotId })))
    expect(confirmations.map(x => x.status).sort()).toEqual([200, 409])
    expect(await Interview.countDocuments({ applicationId: { $in: records.map(x => x.appId) }, status: 'CONFIRMED' })).toBe(1)
    const loser = records[confirmations.findIndex(x => x.status === 409)]
    expect((await Application.findById(loser.appId)).status).toBe('INTERVIEW_PROPOSED')
    expect((await student.post('/api/applications/' + loser.appId + '/withdraw').set(headers).send({})).status).toBe(200)
    expect((await Application.findById(loser.appId)).preferenceRank).toBeNull()
    const winner = records[confirmations.findIndex(x => x.status === 200)]
    expect((await Application.findById(winner.appId)).preferenceRank).toBe(1)
  }, 60000)
})

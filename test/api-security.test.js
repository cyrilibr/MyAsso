import { describe, expect, it } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
describe('API safety without database', () => {
  it('distinguishes liveness from database readiness', async () => {
    expect((await request(app).get('/health')).status).toBe(200)
    expect((await request(app).get('/api/health')).status).toBe(503)
  })
  it('rejects cross-origin writes', async () => {
    expect((await request(app).post('/api/auth/register').set('Origin', 'https://other.invalid').send({})).status).toBe(403)
  })
  it('rejects missing CSRF header', async () => {
    expect((await request(app).post('/api/auth/register').send({})).status).toBe(403)
  })
  it('never fabricates records during database failure', async () => {
    expect((await request(app).get('/api/associations')).status).toBe(503)
  })
})

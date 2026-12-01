import { describe, it, expect } from 'vitest'
import { errorHandler } from '../../src/utils/errorHandler.js'

function makeRes () {
  return {
    statusCode: 0,
    body: null,
    status (code) { this.statusCode = code; return this },
    json (obj) { this.body = obj; return this }
  }
}

describe('errorHandler', () => {
  it('hides internal details', () => {
    const res = makeRes()
    errorHandler(new Error('private database details'), {}, res, () => {})
    expect(res.statusCode).toBe(500)
    expect(res.body).toEqual({ error: true, code: 'INTERNAL_ERROR', message: 'Internal Server Error' })
  })
  it('preserves public client errors', () => {
    const res = makeRes()
    errorHandler({ status: 418, message: 'teapot', code: 'TEAPOT' }, {}, res, () => {})
    expect(res.statusCode).toBe(418)
    expect(res.body).toEqual({ error: true, code: 'TEAPOT', message: 'teapot' })
  })
  it('rejects invalid HTTP codes', () => {
    const res = makeRes()
    errorHandler({ status: 200 }, {}, res, () => {})
    expect(res.statusCode).toBe(500)
  })
})

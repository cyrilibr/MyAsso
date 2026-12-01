import { describe, it, expect } from 'vitest'
import { id, fields, string, list, url, date, bool, found, searchRegex, pagination } from '../../src/utils/http.js'

describe('request validation', () => {
  it('validates IDs and allowed fields', () => {
    expect(id('507f1f77bcf86cd799439011')).toBe('507f1f77bcf86cd799439011')
    for (const invalid of [null, 1, 'bad', { $ne: null }]) expect(() => id(invalid)).toThrow()
    expect(fields({ name: 'Club' }, ['name'])).toEqual({ name: 'Club' })
    for (const invalid of [null, [], 'bad', { role: 'ASSOCIATION' }]) expect(() => fields(invalid, ['name'])).toThrow()
  })

  it('validates text, lists and booleans', () => {
    expect(string(' Club ')).toBe('Club')
    expect(string('')).toBe('')
    expect(() => string('', 10, true)).toThrow()
    expect(() => string('too long', 2)).toThrow()
    expect(() => string(null)).toThrow()
    expect(list([' a ', 'b'], x => string(x))).toEqual(['a', 'b'])
    expect(() => list('a', string)).toThrow()
    expect(() => list([1, 2], x => x, 1)).toThrow()
    expect(bool(false)).toBe(false)
    expect(() => bool('true')).toThrow()
  })

  it('validates URLs, dates and pagination', () => {
    expect(url('')).toBe('')
    expect(url('https://example.invalid')).toBe('https://example.invalid/')
    for (const value of ['javascript:alert(1)', 'not-url', 'https://user:pass@example.invalid']) expect(() => url(value)).toThrow()
    expect(date('2027-01-01T10:00:00Z').toISOString()).toBe('2027-01-01T10:00:00.000Z')
    for (const value of [null, '2027-01-01', 'bad']) expect(() => date(value)).toThrow()
    expect(pagination({})).toEqual({ skip: 0, limit: 50 })
    expect(pagination({ page: '2', limit: '10' })).toEqual({ skip: 10, limit: 10 })
    for (const query of [{ page: 0 }, { page: 10001 }, { limit: 0 }, { limit: 101 }, { page: 'bad' }, { limit: 1.5 }]) expect(() => pagination(query)).toThrow()
    expect(searchRegex('a.b').test('a.b')).toBe(true)
    expect(searchRegex('a.b').test('axb')).toBe(false)
    expect(found('value')).toBe('value')
    expect(() => found(null)).toThrow()
  })
})

import { describe, expect, it } from 'vitest'
import { DB_ERROR, dbError, pgErrorCode } from './db-errors'

describe('pgErrorCode', () => {
	it('reads a string code from error-like objects', () => {
		expect(
			pgErrorCode(Object.assign(new Error('dup'), { code: '23505' })),
		).toBe('23505')
	})

	it('returns null for non-errors or missing codes', () => {
		expect(pgErrorCode(null)).toBeNull()
		expect(pgErrorCode('23505')).toBeNull()
		expect(pgErrorCode(new Error('plain'))).toBeNull()
		expect(pgErrorCode({ code: 23505 })).toBeNull()
	})
})

describe('dbError', () => {
	it('maps constraint and input errors to client errors', () => {
		expect(dbError({ code: '23505' })).toEqual({
			status: 409,
			message: 'That record already exists.',
		})
		expect(dbError({ code: '23514' }).status).toBe(400)
		expect(dbError({ code: '23503' }).status).toBe(400)
		expect(dbError({ code: '22003' }).status).toBe(400)
		expect(dbError({ code: '22P02' }).status).toBe(400)
	})

	it('falls back to a generic 500 for unexpected errors', () => {
		expect(dbError(new Error('connection lost'))).toEqual({
			status: 500,
			message: DB_ERROR,
		})
	})
})

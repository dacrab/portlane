import { describe, expect, it } from 'vitest'
import { isCronAuthorized } from './cron-auth'

const request = (authorization?: string) =>
	new Request('https://portal.test/api/cron/invoice-reminders', {
		headers: authorization ? { authorization } : {},
	})

describe('isCronAuthorized', () => {
	it('accepts a matching bearer secret', () => {
		expect(isCronAuthorized(request('Bearer top-secret'), 'top-secret')).toBe(
			true,
		)
		expect(isCronAuthorized(request('bearer top-secret'), 'top-secret')).toBe(
			true,
		)
	})

	it('rejects a missing or wrong secret', () => {
		expect(isCronAuthorized(request(), 'top-secret')).toBe(false)
		expect(isCronAuthorized(request('Bearer wrong'), 'top-secret')).toBe(false)
		expect(isCronAuthorized(request('Basic top-secret'), 'top-secret')).toBe(
			false,
		)
	})

	it('rejects an empty configured secret', () => {
		expect(isCronAuthorized(request('Bearer '), '')).toBe(false)
	})
})

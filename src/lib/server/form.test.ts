import { describe, expect, it } from 'vitest'
import { int, num, str } from './form'

const form = (entries: Record<string, string>) => {
	const data = new FormData()
	for (const [key, value] of Object.entries(entries)) data.set(key, value)
	return data
}

describe('form helpers', () => {
	it('trims strings and falls back for missing fields', () => {
		const data = form({ name: '  Acme  ' })
		expect(str(data, 'name')).toBe('Acme')
		expect(str(data, 'missing', 'fallback')).toBe('fallback')
	})

	it('parses safe integers only', () => {
		expect(int(form({ minutes: '45' }), 'minutes')).toBe(45)
		expect(int(form({ minutes: '4.5' }), 'minutes')).toBe(0)
		expect(int(form({ minutes: '12abc' }), 'minutes')).toBe(0)
		expect(int(form({ minutes: '' }), 'minutes', 7)).toBe(7)
	})

	it('parses finite numbers only', () => {
		expect(num(form({ amount: '19.99' }), 'amount')).toBe(19.99)
		expect(num(form({ amount: 'Infinity' }), 'amount')).toBe(0)
		expect(num(form({ amount: '1e999' }), 'amount')).toBe(0)
		expect(num(form({ amount: 'abc' }), 'amount', Number.NaN)).toBeNaN()
	})
})

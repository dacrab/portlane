import { describe, expect, it } from 'vitest'
import { isRecord, stringField } from './records'

describe('isRecord', () => {
	it('accepts plain objects only', () => {
		expect(isRecord({})).toBe(true)
		expect(isRecord({ a: 1 })).toBe(true)
		expect(isRecord([])).toBe(false)
		expect(isRecord(null)).toBe(false)
		expect(isRecord('text')).toBe(false)
		expect(isRecord(1)).toBe(false)
	})
})

describe('stringField', () => {
	it('returns string fields from plain objects', () => {
		expect(stringField({ url: 'https://example.test' }, 'url')).toBe(
			'https://example.test',
		)
	})

	it('returns null for missing, non-string, or non-record values', () => {
		expect(stringField({ url: 1 }, 'url')).toBeNull()
		expect(stringField({}, 'url')).toBeNull()
		expect(stringField(null, 'url')).toBeNull()
		expect(stringField('text', 'url')).toBeNull()
	})
})

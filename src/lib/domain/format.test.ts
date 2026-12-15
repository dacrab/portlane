import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	escapeHtml,
	formatDate,
	formatDateLong,
	formatDateTime,
	formatDateYear,
	formatFileSize,
	formatMoney,
	isValidISODate,
	todayISO,
} from './format'

describe('formatMoney', () => {
	it('formats whole-dollar cents without decimals', () => {
		expect(formatMoney(320000)).toBe('$3,200')
	})

	it('keeps two decimals when cents are present', () => {
		expect(formatMoney(320050)).toBe('$3,200.50')
	})

	it('supports a custom currency', () => {
		expect(formatMoney(1050, 'EUR')).toBe('€10.50')
	})
})

describe('formatFileSize', () => {
	it('formats bytes as megabytes with one decimal', () => {
		expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB')
	})

	it('formats smaller sizes with the right unit', () => {
		expect(formatFileSize(512)).toBe('512 B')
		expect(formatFileSize(1536)).toBe('1.5 KB')
	})

	it('returns an em dash when the size is unknown', () => {
		expect(formatFileSize(null)).toBe('—')
		expect(formatFileSize(0)).toBe('—')
	})
})

describe('date formatting', () => {
	it('formats a short date', () => {
		expect(formatDate('2026-06-03')).toBe('Jun 3')
	})

	it('formats a long date', () => {
		expect(formatDateLong('2026-06-03')).toBe('June 3, 2026')
	})

	it('formats a year date', () => {
		expect(formatDateYear('2026-06-03')).toBe('Jun 3, 2026')
	})

	it('formats date and time', () => {
		expect(formatDateTime('2026-06-03T14:30:00')).toBe('Jun 3, 02:30 PM')
	})

	it('returns an em dash for invalid dates', () => {
		expect(formatDate('not-a-date')).toBe('—')
	})
})

describe('isValidISODate', () => {
	it('accepts real calendar dates', () => {
		expect(isValidISODate('2026-02-28')).toBe(true)
		expect(isValidISODate('2024-02-29')).toBe(true)
	})

	it('rejects malformed or impossible dates', () => {
		expect(isValidISODate('2026-2-28')).toBe(false)
		expect(isValidISODate('2026-02-30')).toBe(false)
		expect(isValidISODate('2025-02-29')).toBe(false)
		expect(isValidISODate('2026-06-03T00:00:00')).toBe(false)
	})
})

describe('escapeHtml', () => {
	it('escapes HTML special characters', () => {
		expect(escapeHtml(`<a href="x">Tom & Jerry's</a>`)).toBe(
			'&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;',
		)
	})
})

describe('todayISO', () => {
	afterEach(() => {
		vi.useRealTimers()
	})

	it('returns the local calendar date, not the UTC one', () => {
		const now = new Date(2026, 5, 3, 23, 30)
		vi.useFakeTimers()
		vi.setSystemTime(now)
		expect(todayISO()).toBe('2026-06-03')
	})
})

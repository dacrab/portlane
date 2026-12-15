import type Stripe from 'stripe'
import { describe, expect, it } from 'vitest'
import { extractPaidSession } from './stripe-webhook'

const event = (
	session: Record<string, unknown>,
	type: Stripe.Event.Type = 'checkout.session.completed',
) => ({ type, data: { object: session } }) as unknown as Stripe.Event

const paidSession = {
	id: 'cs_123',
	client_reference_id: 'invoice_1',
	payment_intent: 'pi_123',
	amount_total: 5000,
	currency: 'usd',
	payment_status: 'paid',
}

describe('extractPaidSession', () => {
	it('extracts a completed paid checkout session', () => {
		expect(extractPaidSession(event(paidSession))).toEqual({
			invoiceId: 'invoice_1',
			sessionId: 'cs_123',
			paymentIntent: 'pi_123',
			amountTotal: 5000,
			currency: 'usd',
		})
	})

	it('ignores unrelated events and unpaid sessions', () => {
		expect(
			extractPaidSession(event(paidSession, 'checkout.session.expired')),
		).toBeNull()
		expect(
			extractPaidSession(event({ ...paidSession, payment_status: 'unpaid' })),
		).toBeNull()
	})

	it('ignores sessions missing invoice, amount, or currency', () => {
		expect(
			extractPaidSession(event({ ...paidSession, client_reference_id: null })),
		).toBeNull()
		expect(
			extractPaidSession(event({ ...paidSession, amount_total: null })),
		).toBeNull()
		expect(
			extractPaidSession(event({ ...paidSession, currency: null })),
		).toBeNull()
	})

	it('handles an expanded payment intent safely', () => {
		const result = extractPaidSession(
			event({ ...paidSession, payment_intent: { id: 'pi_123' } }),
		)
		expect(result?.paymentIntent).toBeNull()
	})

	it('rejects malformed amount or currency values', () => {
		expect(
			extractPaidSession(event({ ...paidSession, amount_total: 50.5 })),
		).toBeNull()
		expect(
			extractPaidSession(event({ ...paidSession, amount_total: '5000' })),
		).toBeNull()
		expect(
			extractPaidSession(event({ ...paidSession, currency: '' })),
		).toBeNull()
		expect(
			extractPaidSession(event({ ...paidSession, client_reference_id: '' })),
		).toBeNull()
	})
})

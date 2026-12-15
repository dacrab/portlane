import type Stripe from 'stripe'

interface PaidSession {
	invoiceId: string
	sessionId: string | null
	paymentIntent: string | null
	amountTotal: number
	currency: string
}

export function extractPaidSession(event: Stripe.Event): PaidSession | null {
	if (event.type !== 'checkout.session.completed') return null
	const session = event.data.object
	if (session.payment_status !== 'paid') return null
	if (
		!session.client_reference_id ||
		session.amount_total == null ||
		!session.currency
	) {
		return null
	}
	return {
		invoiceId: session.client_reference_id,
		sessionId: session.id ?? null,
		paymentIntent:
			typeof session.payment_intent === 'string'
				? session.payment_intent
				: null,
		amountTotal: session.amount_total,
		currency: session.currency,
	}
}

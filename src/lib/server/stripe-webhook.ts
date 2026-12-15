import type Stripe from 'stripe'
import { isRecord } from '#lib/records.js'

interface PaidSession {
	invoiceId: string
	sessionId: string | null
	paymentIntent: string | null
	amountTotal: number
	currency: string
}

export function extractPaidSession(event: Stripe.Event): PaidSession | null {
	if (event.type !== 'checkout.session.completed') return null
	const session: unknown = event.data.object
	if (!isRecord(session)) return null
	if (session['payment_status'] !== 'paid') return null

	const invoiceId = session['client_reference_id']
	const amountTotal = session['amount_total']
	const currency = session['currency']
	if (
		typeof invoiceId !== 'string' ||
		!invoiceId ||
		typeof amountTotal !== 'number' ||
		!Number.isSafeInteger(amountTotal) ||
		typeof currency !== 'string' ||
		!currency
	) {
		return null
	}

	const sessionId = session['id']
	const paymentIntent = session['payment_intent']
	return {
		invoiceId,
		sessionId: typeof sessionId === 'string' ? sessionId : null,
		paymentIntent: typeof paymentIntent === 'string' ? paymentIntent : null,
		amountTotal,
		currency,
	}
}

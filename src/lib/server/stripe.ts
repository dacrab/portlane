import Stripe from 'stripe'
import { buildInvoiceLineItems } from '#lib/stripe.js'
import { STRIPE_SECRET_KEY } from '$app/env/private'

let stripe: Stripe | null = null

export function getStripe(): Stripe {
	if (!stripe) {
		const key = STRIPE_SECRET_KEY
		if (!key) throw new Error('STRIPE_SECRET_KEY is not configured')
		stripe = new Stripe(key)
	}
	return stripe
}

export async function retrieveCheckoutSession(sessionId: string) {
	const session = await getStripe().checkout.sessions.retrieve(sessionId)
	return { status: session.status, url: session.url }
}

export async function createCheckoutSession(
	invoice: {
		id: string
		amountCents: number
		currency: string
		projectName?: string | null
	},
	urls: { successUrl: string; cancelUrl: string },
): Promise<{ url: string; sessionId: string }> {
	const session = await getStripe().checkout.sessions.create({
		mode: 'payment',
		line_items: buildInvoiceLineItems(invoice),
		client_reference_id: invoice.id,
		success_url: urls.successUrl,
		cancel_url: urls.cancelUrl,
	})

	if (!session.url) throw new Error('Stripe returned a session without a URL')

	return { url: session.url, sessionId: session.id }
}

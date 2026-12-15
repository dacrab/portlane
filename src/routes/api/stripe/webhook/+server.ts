import { error } from '@sveltejs/kit'
import { eq } from 'drizzle-orm'
import Stripe from 'stripe'
import * as schema from '#lib/server/db/schema.js'
import { useDb } from '#lib/server/db.js'
import { extractPaidSession } from '#lib/server/stripe-webhook.js'
import { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET } from '$app/env/private'
import type { RequestHandler } from './$types'

export const POST: RequestHandler = async ({ request }) => {
	const secret = STRIPE_WEBHOOK_SECRET
	const stripeKey = STRIPE_SECRET_KEY

	if (!(secret && stripeKey)) error(500, 'Stripe is not configured')

	const stripe = new Stripe(stripeKey)
	const sig = request.headers.get('stripe-signature')

	if (!sig) error(400, 'Missing stripe-signature header')

	const body = await request.text()
	let event: Stripe.Event

	try {
		event = stripe.webhooks.constructEvent(body, sig, secret)
	} catch {
		error(400, 'Invalid webhook signature')
	}

	const paid = extractPaidSession(event)

	if (!paid) return new Response('ok')

	const db = useDb()
	const [invoice] = await db
		.select({
			amountCents: schema.invoices.amountCents,
			currency: schema.invoices.currency,
		})
		.from(schema.invoices)
		.where(eq(schema.invoices.id, paid.invoiceId))
		.limit(1)

	if (
		!invoice ||
		invoice.amountCents !== paid.amountTotal ||
		invoice.currency !== paid.currency
	) {
		// biome-ignore lint/suspicious/noConsole: payment/invoice mismatch surfaces in server logs
		console.error(
			'[stripe-webhook] paid session does not match its invoice — manual review required',
			{
				sessionId: paid.sessionId,
				invoiceId: paid.invoiceId,
				paidCents: paid.amountTotal,
				invoiceCents: invoice?.amountCents ?? null,
				paidCurrency: paid.currency,
				invoiceCurrency: invoice?.currency ?? null,
			},
		)
		return new Response('ok')
	}

	await db
		.update(schema.invoices)
		.set({
			status: 'paid',
			stripeSessionId: paid.sessionId,
			stripePaymentIntentId: paid.paymentIntent,
		})
		.where(eq(schema.invoices.id, paid.invoiceId))

	return new Response('ok')
}

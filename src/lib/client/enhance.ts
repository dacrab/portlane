import { flushSync } from 'svelte'
import { toast } from 'svelte-sonner'
import { stringField } from '#lib/records.js'
import type { SubmitFunction } from '$app/forms'

export function submitForm(id: string) {
	flushSync()
	const form = document.getElementById(id)
	if (form instanceof HTMLFormElement) form.requestSubmit()
}

export function submitOnFilePick(event: Event) {
	const target = event.target
	if (target instanceof HTMLInputElement) target.form?.requestSubmit()
}

interface ToastEnhanceOptions {
	successMsg?: string
	errorMsg?: string
	beforeUpdate?: () => void
	onStart?: () => void
	onFinish?: () => void
	onSuccess?: (data: unknown) => void
}

function failMessage(data: unknown, fallback: string): string {
	return stringField(data, 'error') ?? fallback
}

export function toastEnhance(opts: ToastEnhanceOptions = {}): SubmitFunction {
	return () => {
		opts.onStart?.()
		return async ({ result, update }) => {
			try {
				if (result.type === 'failure') {
					toast.error(
						failMessage(result.data, opts.errorMsg ?? 'Something went wrong'),
					)
					await update()
					return
				}
				if (result.type === 'error') {
					toast.error('Something went wrong')
					await update()
					return
				}
				opts.beforeUpdate?.()
				await update()
				if (result.type === 'success') {
					opts.onSuccess?.(result.data)
					if (opts.successMsg) toast.success(opts.successMsg)
				}
			} finally {
				opts.onFinish?.()
			}
		}
	}
}

function isStripeCheckoutUrl(value: string): boolean {
	try {
		const url = new URL(value)
		return (
			url.protocol === 'https:' &&
			(url.hostname === 'stripe.com' || url.hostname.endsWith('.stripe.com'))
		)
	} catch {
		return false
	}
}

export function checkoutEnhance(): SubmitFunction {
	return () => {
		return async ({ result, update }) => {
			if (result.type === 'success') {
				const url = stringField(result.data, 'url')
				if (url && isStripeCheckoutUrl(url)) {
					window.location.assign(url)
					return
				}
			}
			if (result.type === 'failure') {
				toast.error(failMessage(result.data, 'Checkout failed'))
				await update()
				return
			}
			if (result.type === 'error') {
				toast.error('Something went wrong')
				await update()
				return
			}
			await update()
		}
	}
}

import { toast } from 'svelte-sonner'
import { stringField } from '#lib/records.js'
import type { SubmitFunction } from '$app/forms'

export function submitForm(id: string) {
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
}

function failMessage(data: unknown, fallback: string): string {
	return stringField(data, 'error') ?? fallback
}

export function toastEnhance(opts: ToastEnhanceOptions = {}): SubmitFunction {
	return () => {
		return async ({ result, update }) => {
			if (result.type === 'failure') {
				toast.error(
					failMessage(result.data, opts.errorMsg ?? 'Something went wrong'),
				)
				await update()
			} else if (result.type === 'error') {
				toast.error('Something went wrong')
			} else {
				opts.beforeUpdate?.()
				await update()
				if (opts.successMsg) toast.success(opts.successMsg)
			}
		}
	}
}

export function checkoutEnhance(): SubmitFunction {
	return () => {
		return async ({ result, update }) => {
			if (result.type === 'success') {
				const url = stringField(result.data, 'url')
				if (url) {
					window.location.href = url
					return
				}
			}
			if (result.type === 'failure') {
				toast.error(failMessage(result.data, 'Checkout failed'))
			} else if (result.type === 'error') {
				toast.error('Something went wrong')
			}
			await update()
		}
	}
}

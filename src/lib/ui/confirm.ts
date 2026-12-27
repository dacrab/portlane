import { toast } from 'svelte-sonner'

export function confirmDeleteFromEvent(
	message: string,
	event: MouseEvent,
	actionLabel = 'Delete',
) {
	const target = event.currentTarget
	const form = target instanceof Element ? target.closest('form') : null
	if (!(form instanceof HTMLFormElement)) return
	toast('Are you sure?', {
		description: message,
		action: { label: actionLabel, onClick: () => form.requestSubmit() },
		duration: 8000,
	})
}

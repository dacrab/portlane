<script lang="ts">
import type { Snippet } from 'svelte'
import type { HTMLButtonAttributes } from 'svelte/elements'

let {
	label,
	class: className = '',
	children,
	...rest
}: Omit<HTMLButtonAttributes, 'label' | 'type' | 'class' | 'children'> & {
	label: string
	class?: string
	children: Snippet
} = $props()

const cls = $derived(
	`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-raised hover:text-ink disabled:pointer-events-none disabled:opacity-50 ${className}`,
)
</script>

<button type="button" class={cls} aria-label={label} title={label} {...rest}>{@render children()}</button>

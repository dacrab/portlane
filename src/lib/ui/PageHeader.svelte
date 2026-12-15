<script lang="ts">
import type { Snippet } from 'svelte'

let {
	title,
	description,
	actions,
}: {
	title: string
	description?: string
	actions?: Snippet
} = $props()
</script>

<header class="flex flex-wrap items-start justify-between gap-4">
	<div class="min-w-0">
		<h1 class="display text-[28px] leading-none">{title}</h1>
		{#if description}
			<p class="mt-2 max-w-2xl text-[13px] text-muted">{description}</p>
		{/if}
	</div>
	{#if actions}
		<div class="flex shrink-0 flex-wrap items-center gap-2">{@render actions()}</div>
	{/if}
</header>

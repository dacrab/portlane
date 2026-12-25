<script lang="ts">
import '../app.css'
import { inject, pageview } from '@vercel/analytics'
import { injectSpeedInsights } from '@vercel/speed-insights'
import { Toaster } from 'svelte-sonner'
import { page } from '$app/state'

let { children } = $props()
inject({ framework: 'sveltekit', disableAutoTrack: true })
const speedInsights = injectSpeedInsights({ framework: 'sveltekit' })

$effect(() => {
	const route = page.route.id
	if (!route) return
	pageview({ route, path: page.url.pathname })
	speedInsights?.setRoute(route)
})
</script>

<svelte:head>
	<script>
		try {
			const t = localStorage.getItem('theme');
			if (t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches)) {
				document.documentElement.classList.add('dark');
			}
		} catch {}
	</script>
</svelte:head>

{@render children()}
<Toaster richColors position="bottom-right" />

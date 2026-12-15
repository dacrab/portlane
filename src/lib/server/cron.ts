import { isCronAuthorized } from '#lib/server/cron-auth.js'
import { CRON_SECRET } from '$app/env/private'

export function requireCron(request: Request): Response | null {
	const secret = CRON_SECRET
	if (!secret) {
		// biome-ignore lint/suspicious/noConsole: cron misconfiguration belongs in server logs
		console.error('[cron] CRON_SECRET is not configured')
		return Response.json({ error: 'Cron not configured' }, { status: 500 })
	}
	if (!isCronAuthorized(request, secret)) {
		return Response.json({ error: 'Unauthorized' }, { status: 401 })
	}
	return null
}

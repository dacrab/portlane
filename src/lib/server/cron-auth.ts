import { createHash, timingSafeEqual } from 'node:crypto'

function secretMatches(presented: string | null, secret: string): boolean {
	if (!presented) return false
	const a = createHash('sha256').update(presented).digest()
	const b = createHash('sha256').update(secret).digest()
	return timingSafeEqual(a, b)
}

export function isCronAuthorized(request: Request, secret: string): boolean {
	if (!secret) return false
	const presented =
		request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? null
	return secretMatches(presented, secret)
}

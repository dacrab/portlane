export function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function stringField(value: unknown, key: string): string | null {
	if (!isRecord(value)) return null
	const field = value[key]
	return typeof field === 'string' ? field : null
}

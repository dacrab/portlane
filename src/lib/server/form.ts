function formVal(f: FormData, k: string): string | null {
	const v = f.get(k)
	return typeof v === 'string' ? v.trim() : null
}

export const str = (f: FormData, k: string, d = ''): string =>
	formVal(f, k) ?? d

export const int = (f: FormData, k: string, d = 0): number => {
	const v = formVal(f, k)
	if (!v) return d
	const n = Number(v)
	return Number.isSafeInteger(n) ? n : d
}

export const num = (f: FormData, k: string, d = 0): number => {
	const v = formVal(f, k)
	if (!v) return d
	const n = Number(v)
	return Number.isFinite(n) ? n : d
}

export const formFile = (f: FormData, k: string): File | null => {
	const v = f.get(k)
	return v instanceof File ? v : null
}

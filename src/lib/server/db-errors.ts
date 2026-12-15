import { fail } from '@sveltejs/kit'
import { isRecord } from '#lib/records.js'

export const DB_ERROR = 'Something went wrong. Please try again.'

export function pgErrorCode(error: unknown): string | null {
	if (!isRecord(error)) return null
	const code = error['code']
	return typeof code === 'string' ? code : null
}

export function dbError(error: unknown): { status: number; message: string } {
	switch (pgErrorCode(error)) {
		case '23505':
			return { status: 409, message: 'That record already exists.' }
		case '23514':
			return {
				status: 400,
				message: 'Some of the details are invalid. Check them and try again.',
			}
		case '23503':
			return { status: 400, message: 'A related record could not be found.' }
		case '22003':
		case '22P02':
			return { status: 400, message: 'Some of the details are invalid.' }
		default:
			return { status: 500, message: DB_ERROR }
	}
}

export function dbFail(
	error: unknown,
	field: 'error' | 'profile_error' = 'error',
) {
	const { status, message } = dbError(error)
	return fail(status, { [field]: message })
}

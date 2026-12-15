import { redirect } from '@sveltejs/kit'
import { getAuth } from '#lib/server/auth.js'
import type { Actions } from './$types'

export const actions = {
	default: async ({ request }) => {
		await getAuth().api.signOut({ headers: request.headers })
		redirect(303, '/')
	},
} satisfies Actions

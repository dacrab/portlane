import { fail, redirect } from '@sveltejs/kit'
import { isValidISODate } from '#lib/domain/format.js'
import { isProjectStatus } from '#lib/domain/status.js'
import { authed } from '#lib/server/action.js'
import { dbError } from '#lib/server/db-errors.js'
import { str } from '#lib/server/form.js'
import { requireUser } from '#lib/server/guard.js'
import { createProject } from '#lib/server/project-actions.js'
import { getProjectList } from '#lib/server/projects.js'
import type { Actions, PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ locals }) => {
	const user = requireUser(locals)
	const projects = await getProjectList(user.userId)
	return { projects }
}

export const actions = {
	create: authed(async ({ user, form }) => {
		const name = str(form, 'name')
		const description = str(form, 'description') || null
		const dueDate = str(form, 'due_date') || null
		const status = str(form, 'status', 'planning')

		if (!name) return fail(400, { error: 'Name is required' })
		if (!isProjectStatus(status)) return fail(400, { error: 'Invalid status' })
		if (dueDate && !isValidISODate(dueDate))
			return fail(400, { error: 'Invalid due date' })

		let projectId: string
		try {
			projectId = await createProject({
				name,
				description,
				dueDate,
				status,
				freelancerId: user.userId,
			})
		} catch (e) {
			const { status, message } = dbError(e)
			return fail(status, { error: message })
		}

		redirect(303, `/dashboard/projects/${projectId}`)
	}),
} satisfies Actions

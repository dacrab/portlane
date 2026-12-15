import { type Action, fail, type RequestEvent } from '@sveltejs/kit'
import type { SessionUser } from '#lib/domain/types.js'
import { isProjectClient, isProjectOwner } from '#lib/server/projects.js'

type ActionResult = Awaited<ReturnType<Action>>

interface AuthedContext {
	event: RequestEvent
	user: SessionUser
	form: FormData
}

interface ProjectContext extends AuthedContext {
	projectId: string
}

type Handler = (ctx: AuthedContext) => ActionResult | Promise<ActionResult>
type ProjectHandler = (
	ctx: ProjectContext,
) => ActionResult | Promise<ActionResult>

/** Runs an action with a guaranteed session and parsed form data. */
export function authed(handler: Handler): Action {
	return async (event) => {
		const user = event.locals.user
		if (!user) return fail(401, { error: 'Not authenticated' })
		return handler({
			event,
			user,
			form: await event.request.formData(),
		})
	}
}

/** Runs an action after verifying the current user owns the project in `params.id`. */
export function ownerAction(handler: ProjectHandler): Action {
	return async (event) => {
		const user = event.locals.user
		if (!user) return fail(401, { error: 'Not authenticated' })

		const projectId = event.params.id
		if (!projectId) return fail(400, { error: 'Missing project' })
		if (!(await isProjectOwner(projectId, user.userId)))
			return fail(403, { error: 'Not your project' })

		return handler({
			event,
			user,
			form: await event.request.formData(),
			projectId,
		})
	}
}

/** Runs an action after verifying the current user is a client of `?project=`. */
export function clientAction(handler: ProjectHandler): Action {
	return async (event) => {
		const user = event.locals.user
		if (!user) return fail(401, { error: 'Not authenticated' })

		const projectId = event.url.searchParams.get('project')
		if (!projectId) return fail(400, { error: 'Missing project' })
		if (!(await isProjectClient(projectId, user.userId)))
			return fail(403, { error: 'Not your project' })

		return handler({
			event,
			user,
			form: await event.request.formData(),
			projectId,
		})
	}
}

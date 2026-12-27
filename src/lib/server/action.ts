import { type Action, fail, type RequestEvent } from '@sveltejs/kit'
import type { SessionUser } from '#lib/domain/types.js'
import { dbFail, pgErrorCode } from '#lib/server/db-errors.js'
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

async function guarded(
	run: () => ActionResult | Promise<ActionResult>,
): Promise<ActionResult> {
	try {
		return await run()
	} catch (e) {
		if (!pgErrorCode(e)) throw e
		return dbFail(e)
	}
}

function projectAction(
	resolveProjectId: (event: RequestEvent) => string | null,
	isMember: (projectId: string, userId: string) => Promise<boolean>,
	handler: ProjectHandler,
): Action {
	return (event) => {
		const user = event.locals.user
		if (!user) return fail(401, { error: 'Not authenticated' })

		const projectId = resolveProjectId(event)
		if (!projectId) return fail(400, { error: 'Missing project' })

		return guarded(async () => {
			if (!(await isMember(projectId, user.userId)))
				return fail(403, { error: 'Not your project' })
			return handler({
				event,
				user,
				form: await event.request.formData(),
				projectId,
			})
		})
	}
}

/** Runs an action with a guaranteed session and parsed form data. */
export function authed(handler: Handler): Action {
	return (event) => {
		const user = event.locals.user
		if (!user) return fail(401, { error: 'Not authenticated' })
		return guarded(async () =>
			handler({ event, user, form: await event.request.formData() }),
		)
	}
}

/** Runs an action after verifying the current user owns the project in `params.id`. */
export function ownerAction(handler: ProjectHandler): Action {
	return projectAction(
		(event) => event.params.id ?? null,
		isProjectOwner,
		handler,
	)
}

/** Runs an action after verifying the current user is a client of `?project=`. */
export function clientAction(handler: ProjectHandler): Action {
	return projectAction(
		(event) => event.url.searchParams.get('project'),
		isProjectClient,
		handler,
	)
}

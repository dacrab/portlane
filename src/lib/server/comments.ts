import { and, desc, eq, gt, isNull, ne, or } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import type { ActivityComment } from '#lib/domain/types.js'
import * as schema from '#lib/server/db/schema.js'
import { useDb } from '#lib/server/db.js'

function baseQuery() {
	return useDb()
		.select({
			id: schema.comments.id,
			body: schema.comments.body,
			createdAt: schema.comments.createdAt,
			authorName: schema.users.name,
			projectId: schema.projects.id,
			projectName: schema.projects.name,
		})
		.from(schema.comments)
		.innerJoin(
			schema.projects,
			eq(schema.projects.id, schema.comments.projectId),
		)
		.innerJoin(schema.users, eq(schema.users.id, schema.comments.authorId))
}

export function getUnreadComments(
	freelancerId: string,
): Promise<ActivityComment[]> {
	const owner = alias(schema.users, 'owner')
	return baseQuery()
		.innerJoin(owner, eq(owner.id, schema.projects.freelancerId))
		.where(
			and(
				eq(schema.projects.freelancerId, freelancerId),
				ne(schema.comments.authorId, freelancerId),
				or(
					isNull(owner.lastReadCommentsAt),
					gt(schema.comments.createdAt, owner.lastReadCommentsAt),
				),
			),
		)
		.orderBy(desc(schema.comments.createdAt))
}

export function getRecentComments(
	freelancerId: string,
): Promise<ActivityComment[]> {
	return baseQuery()
		.where(eq(schema.projects.freelancerId, freelancerId))
		.orderBy(desc(schema.comments.createdAt))
		.limit(5)
}

export async function markCommentsRead(freelancerId: string) {
	await useDb()
		.update(schema.users)
		.set({ lastReadCommentsAt: new Date().toISOString() })
		.where(eq(schema.users.id, freelancerId))
}

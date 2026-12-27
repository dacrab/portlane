import { eq, or } from 'drizzle-orm'
import * as schema from '#lib/server/db/schema.js'
import { useDb } from '#lib/server/db.js'
import { deleteObjectsQuietly } from '#lib/server/storage.js'

export async function getUserProfile(userId: string) {
	const db = useDb()
	const [profile] = await db
		.select({
			name: schema.users.name,
			email: schema.users.email,
		})
		.from(schema.users)
		.where(eq(schema.users.id, userId))
		.limit(1)
	return profile ?? null
}

export async function updateUserName(userId: string, name: string) {
	await useDb()
		.update(schema.users)
		.set({ name, updatedAt: new Date().toISOString() })
		.where(eq(schema.users.id, userId))
}

export async function deleteUserAccount(userId: string) {
	const db = useDb()
	const uploads = await db
		.select({ storagePath: schema.files.storagePath })
		.from(schema.files)
		.innerJoin(schema.projects, eq(schema.projects.id, schema.files.projectId))
		.where(
			or(
				eq(schema.files.uploadedBy, userId),
				eq(schema.projects.freelancerId, userId),
			),
		)

	await db.delete(schema.users).where(eq(schema.users.id, userId))
	await deleteObjectsQuietly(uploads.map((f) => f.storagePath))
}

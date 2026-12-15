export interface StoredObject {
	key: string
	uploadedAt: Date
}

export const ORPHAN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

export function findOrphanObjects(
	objects: StoredObject[],
	references: string[],
	now: Date,
): StoredObject[] {
	const referenced = new Set(references)
	const cutoff = now.getTime() - ORPHAN_MAX_AGE_MS
	return objects.filter(
		(o) => o.uploadedAt.getTime() <= cutoff && !referenced.has(o.key),
	)
}

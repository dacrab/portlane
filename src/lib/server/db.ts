import { neon } from '@neondatabase/serverless'
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http'
import { DATABASE_URL } from '$app/env/private'
import * as schema from './db/schema'

let instance: NeonHttpDatabase<typeof schema> | null = null

export function useDb(): NeonHttpDatabase<typeof schema> {
	if (!instance) {
		const url = DATABASE_URL
		if (!url) throw new Error('Missing DATABASE_URL')
		instance = drizzle(neon(url), { schema })
	}
	return instance
}

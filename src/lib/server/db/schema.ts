import { sql } from 'drizzle-orm'
import {
	bigint,
	boolean,
	check,
	date,
	foreignKey,
	index,
	integer,
	pgTable,
	primaryKey,
	text,
	timestamp,
	unique,
	uniqueIndex,
} from 'drizzle-orm/pg-core'
import { DEFAULT_CURRENCY, MAX_FILE_SIZE } from '#lib/constants.js'
import type { InvoiceStatus, ProjectStatus } from '#lib/domain/status.js'
import type { UserRole } from '#lib/domain/types.js'

const genId = () => crypto.randomUUID()

export const users = pgTable(
	'user',
	{
		id: text('id').primaryKey().$defaultFn(genId),
		name: text('name').notNull(),
		email: text('email').notNull().unique(),
		emailVerified: boolean('email_verified').default(false).notNull(),
		image: text('image'),
		role: text('role').$type<UserRole>().default('freelancer').notNull(),
		lastReadCommentsAt: timestamp('last_read_comments_at', {
			withTimezone: true,
			mode: 'string',
		}),
		createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		check('user_role_check', sql`${table.role} IN ('freelancer', 'client')`),
		check('user_name_check', sql`length(btrim(${table.name})) > 0`),
	],
)

export const sessions = pgTable(
	'session',
	{
		id: text('id').primaryKey(),
		expiresAt: timestamp('expires_at').notNull(),
		token: text('token').notNull().unique(),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull(),
		ipAddress: text('ip_address'),
		userAgent: text('user_agent'),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
	},
	(table) => [index('session_userId_idx').on(table.userId)],
)

export const accounts = pgTable(
	'account',
	{
		id: text('id').primaryKey(),
		accountId: text('account_id').notNull(),
		providerId: text('provider_id').notNull(),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		accessToken: text('access_token'),
		refreshToken: text('refresh_token'),
		idToken: text('id_token'),
		accessTokenExpiresAt: timestamp('access_token_expires_at'),
		refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
		scope: text('scope'),
		password: text('password'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull(),
	},
	(table) => [
		index('account_userId_idx').on(table.userId),
		uniqueIndex('account_provider_account_unique').on(
			table.providerId,
			table.accountId,
		),
	],
)

export const verifications = pgTable(
	'verification',
	{
		id: text('id').primaryKey(),
		identifier: text('identifier').notNull(),
		value: text('value').notNull(),
		expiresAt: timestamp('expires_at').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull(),
	},
	(table) => [index('verification_identifier_idx').on(table.identifier)],
)

export const rateLimits = pgTable(
	'rate_limit',
	{
		id: text('id').primaryKey(),
		key: text('key').notNull().unique(),
		count: integer('count').notNull(),
		lastRequest: bigint('last_request', { mode: 'number' }).notNull(),
	},
	(table) => [
		check('rate_limit_count_check', sql`${table.count} >= 0`),
		check('rate_limit_last_request_check', sql`${table.lastRequest} >= 0`),
	],
)

export const projects = pgTable(
	'project',
	{
		id: text('id').primaryKey().$defaultFn(genId),
		freelancerId: text('freelancer_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		description: text('description'),
		status: text('status').$type<ProjectStatus>().default('planning').notNull(),
		dueDate: date('due_date', { mode: 'string' }),
		createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		check(
			'project_status_check',
			sql`${table.status} IN ('planning', 'in_progress', 'review', 'completed', 'archived')`,
		),
		check('project_name_check', sql`length(btrim(${table.name})) > 0`),
		unique('project_id_freelancer_unique').on(table.id, table.freelancerId),
		index('idx_project_freelancer_created').on(
			table.freelancerId,
			table.createdAt,
		),
	],
)

export const projectClients = pgTable(
	'project_client',
	{
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		clientId: text('client_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
	},
	(table) => [
		primaryKey({ columns: [table.projectId, table.clientId] }),
		index('idx_project_client_client').on(table.clientId),
	],
)

export const milestones = pgTable(
	'milestone',
	{
		id: text('id').primaryKey().$defaultFn(genId),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		completed: boolean('completed').default(false).notNull(),
		position: integer('position').default(0).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		check('milestone_name_check', sql`length(btrim(${table.name})) > 0`),
		check('milestone_position_check', sql`${table.position} >= 0`),
		uniqueIndex('milestone_project_position_unique').on(
			table.projectId,
			table.position,
		),
	],
)

export const files = pgTable(
	'file',
	{
		id: text('id').primaryKey().$defaultFn(genId),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		uploadedBy: text('uploaded_by')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		storagePath: text('storage_path').notNull(),
		sizeBytes: bigint('size_bytes', { mode: 'number' }),
		createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		check(
			'file_size_bytes_check',
			sql`${table.sizeBytes} IS NULL OR (${table.sizeBytes} >= 0 AND ${table.sizeBytes} <= ${sql.raw(String(MAX_FILE_SIZE))})`,
		),
		index('idx_file_project_created').on(table.projectId, table.createdAt),
		index('idx_file_uploaded_by').on(table.uploadedBy),
	],
)

export const comments = pgTable(
	'comment',
	{
		id: text('id').primaryKey().$defaultFn(genId),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		authorId: text('author_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		body: text('body').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		check('comment_body_check', sql`length(btrim(${table.body})) > 0`),
		index('idx_comment_project_created').on(table.projectId, table.createdAt),
		index('idx_comment_author').on(table.authorId),
	],
)

export const invoices = pgTable(
	'invoice',
	{
		id: text('id').primaryKey().$defaultFn(genId),
		projectId: text('project_id').notNull(),
		freelancerId: text('freelancer_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		clientId: text('client_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		amountCents: integer('amount_cents').notNull(),
		currency: text('currency').default(DEFAULT_CURRENCY).notNull(),
		status: text('status').$type<InvoiceStatus>().default('draft').notNull(),
		dueDate: date('due_date', { mode: 'string' }),
		stripeSessionId: text('stripe_session_id'),
		stripePaymentIntentId: text('stripe_payment_intent_id'),
		lastReminderSentAt: timestamp('last_reminder_sent_at', {
			withTimezone: true,
			mode: 'string',
		}),
		createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		check('invoice_amount_check', sql`${table.amountCents} > 0`),
		check(
			'invoice_status_check',
			sql`${table.status} IN ('draft', 'sent', 'paid', 'overdue')`,
		),
		check('invoice_currency_check', sql`${table.currency} ~ '^[a-z]{3}$'`),
		uniqueIndex('invoice_stripe_session_unique')
			.on(table.stripeSessionId)
			.where(sql`${table.stripeSessionId} IS NOT NULL`),
		uniqueIndex('invoice_stripe_payment_intent_unique')
			.on(table.stripePaymentIntentId)
			.where(sql`${table.stripePaymentIntentId} IS NOT NULL`),
		index('idx_invoice_freelancer_created').on(
			table.freelancerId,
			table.createdAt,
		),
		index('idx_invoice_project_client_created').on(
			table.projectId,
			table.clientId,
			table.createdAt,
		),
		index('idx_invoice_reminders')
			.on(table.dueDate, table.lastReminderSentAt)
			.where(
				sql`${table.status} IN ('sent', 'overdue') AND ${table.dueDate} IS NOT NULL`,
			),
		foreignKey({
			name: 'invoice_project_freelancer_fk',
			columns: [table.projectId, table.freelancerId],
			foreignColumns: [projects.id, projects.freelancerId],
		}).onDelete('cascade'),
	],
)

export const timeEntries = pgTable(
	'time_entry',
	{
		id: text('id').primaryKey().$defaultFn(genId),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		description: text('description'),
		minutes: integer('minutes').notNull(),
		loggedAt: date('logged_at', { mode: 'string' }).defaultNow().notNull(),
		createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		check('time_entry_minutes_check', sql`${table.minutes} > 0`),
		index('idx_time_entry_project_logged').on(table.projectId, table.loggedAt),
		index('idx_time_entry_user').on(table.userId),
	],
)

export const projectNotes = pgTable('project_note', {
	id: text('id').primaryKey().$defaultFn(genId),
	projectId: text('project_id')
		.unique()
		.notNull()
		.references(() => projects.id, { onDelete: 'cascade' }),
	body: text('body').notNull(),
	updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' })
		.defaultNow()
		.notNull(),
})

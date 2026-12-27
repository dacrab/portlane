import { eq, sql } from 'drizzle-orm'
import * as schema from '#lib/server/db/schema.js'
import { useDb } from '#lib/server/db.js'

interface DashboardStats {
	revenue: number
	totalInvoices: number
	totalClients: number
	profileName: string
}

export async function getDashboardStats(
	freelancerId: string,
): Promise<DashboardStats> {
	const [row] = await useDb()
		.select({
			revenue: sql<number>`coalesce((select sum(${schema.invoices.amountCents}) from ${schema.invoices} where ${schema.invoices.freelancerId} = ${freelancerId} and ${schema.invoices.status} = 'paid'), 0)::int`,
			totalInvoices: sql<number>`(select count(*) from ${schema.invoices} where ${schema.invoices.freelancerId} = ${freelancerId})::int`,
			totalClients: sql<number>`(select count(distinct pc.client_id) from ${schema.projectClients} pc inner join ${schema.projects} p on p.id = pc.project_id where p.freelancer_id = ${freelancerId})::int`,
			profileName: schema.users.name,
		})
		.from(schema.users)
		.where(eq(schema.users.id, freelancerId))
		.limit(1)

	return {
		revenue: Number(row?.revenue ?? 0),
		totalInvoices: Number(row?.totalInvoices ?? 0),
		totalClients: Number(row?.totalClients ?? 0),
		profileName: row?.profileName ?? '',
	}
}

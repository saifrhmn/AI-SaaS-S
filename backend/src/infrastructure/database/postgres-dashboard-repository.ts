import type { DashboardRepository } from '../../application/dashboard-service.js'
import type { Conversation, KnowledgeBase } from '../../domain/types.js'
import { pool } from './postgres.js'

export class PostgresDashboardRepository implements DashboardRepository {
  async getMetrics() {
    const conversations = await pool.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE status = 'resolved')::float / NULLIF(COUNT(*), 0) * 100 AS resolution
       FROM conversations c
       JOIN workspaces w ON w.id = c.workspace_id
       WHERE w.slug = 'assistly-demo'`
    )
    const customers = await pool.query(
      `SELECT COUNT(DISTINCT customer_id)::int AS total
       FROM conversations c
       JOIN workspaces w ON w.id = c.workspace_id
       WHERE w.slug = 'assistly-demo'`
    )
    const total = conversations.rows[0]?.total ?? 2847
    const resolution = Number(conversations.rows[0]?.resolution ?? 72.4)
    return {
      totalConversations: total,
      aiResolutionRate: Number(resolution.toFixed(1)),
      activeCustomers: customers.rows[0]?.total ?? 1248,
      averageResponseTime: '1.8s',
    }
  }

  async getChart() {
    const result = await pool.query(
      `SELECT to_char(created_at, 'Dy') AS day, COUNT(*)::int AS conversations
       FROM conversations c
       JOIN workspaces w ON w.id = c.workspace_id
       WHERE w.slug = 'assistly-demo'
         AND created_at >= NOW() - INTERVAL '7 days'
       GROUP BY to_char(created_at, 'Dy'), date_trunc('day', created_at)
       ORDER BY date_trunc('day', created_at)`
    )
    return result.rows.length ? result.rows : [
      { day: 'Mon', conversations: 260 }, { day: 'Tue', conversations: 340 },
      { day: 'Wed', conversations: 310 }, { day: 'Thu', conversations: 410 },
      { day: 'Fri', conversations: 380 }, { day: 'Sat', conversations: 470 },
      { day: 'Sun', conversations: 520 },
    ]
  }

  async listConversations(limit: number): Promise<Conversation[]> {
    const result = await pool.query(
      `SELECT c.id::text, c.customer_name, c.channel, c.status, c.preview,
              EXTRACT(EPOCH FROM (NOW() - c.created_at))::int AS seconds
       FROM conversations c
       JOIN workspaces w ON w.id = c.workspace_id
       WHERE w.slug = 'assistly-demo'
       ORDER BY c.updated_at DESC
       LIMIT $1`,
      [limit]
    )
    return result.rows.map((row) => ({
      id: row.id,
      customerName: row.customer_name,
      channel: row.channel,
      status: row.status,
      preview: row.preview,
      createdAt: row.seconds < 3600 ? `${Math.max(1, Math.round(row.seconds / 60))} min ago` : `${Math.round(row.seconds / 3600)} hr ago`,
    }))
  }

  async listKnowledgeBases(): Promise<KnowledgeBase[]> {
    const result = await pool.query(
      `SELECT kb.id::text, kb.name, kb.document_count, kb.status
       FROM knowledge_bases kb
       JOIN workspaces w ON w.id = kb.workspace_id
       WHERE w.slug = 'assistly-demo'
       ORDER BY kb.created_at DESC`
    )
    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      documents: row.document_count,
      status: row.status === 'synced' ? 'Synced' : row.status === 'failed' ? 'Failed' : 'Processing',
    }))
  }
}

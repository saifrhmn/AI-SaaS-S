import type { Conversation, KnowledgeBase } from '../domain/types.js'

export interface DashboardRepository {
  getMetrics(): Promise<{ totalConversations: number; aiResolutionRate: number; activeCustomers: number; averageResponseTime: string }>
  getChart(): Promise<Array<{ day: string; conversations: number }>>
  listConversations(limit: number): Promise<Conversation[]>
  listKnowledgeBases(): Promise<KnowledgeBase[]>
}

export class DashboardService {
  constructor(private readonly repository: DashboardRepository) {}
  async getDashboard() {
    const [metrics, chart, conversations, knowledgeBases] = await Promise.all([
      this.repository.getMetrics(), this.repository.getChart(),
      this.repository.listConversations(6), this.repository.listKnowledgeBases(),
    ])
    return { metrics, chart, conversations, knowledgeBases }
  }
}

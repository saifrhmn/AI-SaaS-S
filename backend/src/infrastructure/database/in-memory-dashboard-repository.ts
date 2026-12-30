import type { DashboardRepository } from '../../application/dashboard-service.js'
import type { Conversation, KnowledgeBase } from '../../domain/types.js'

export class InMemoryDashboardRepository implements DashboardRepository {
  async getMetrics() {
    return {
      totalConversations: 2847,
      aiResolutionRate: 72.4,
      activeCustomers: 1248,
      averageResponseTime: '1.8s',
    }
  }

  async getChart() {
    return [
      { day: 'Mon', conversations: 260 },
      { day: 'Tue', conversations: 340 },
      { day: 'Wed', conversations: 310 },
      { day: 'Thu', conversations: 410 },
      { day: 'Fri', conversations: 380 },
      { day: 'Sat', conversations: 470 },
      { day: 'Sun', conversations: 520 },
    ]
  }

  async listConversations(_limit: number): Promise<Conversation[]> {
    return [
      { id: 'CS-1084', customerName: 'Farhan Ahmed', channel: 'WhatsApp', status: 'active', preview: 'Is the Classic Panjabi available in size L?', createdAt: '2 min ago' },
      { id: 'CS-1083', customerName: 'Nusrat Jahan', channel: 'Messenger', status: 'resolved', preview: 'When will my order arrive in Chattogram?', createdAt: '8 min ago' },
      { id: 'CS-1082', customerName: 'Arif Rahman', channel: 'Website', status: 'escalated', preview: 'My parcel arrived with a damaged item.', createdAt: '12 min ago' },
    ]
  }

  async listKnowledgeBases(): Promise<KnowledgeBase[]> {
    return [
      { id: '1', name: 'Product Catalog', documents: 48, status: 'Synced' },
      { id: '2', name: 'Shipping & Returns Policy', documents: 12, status: 'Synced' },
    ]
  }
}

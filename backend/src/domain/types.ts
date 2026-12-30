export type ConversationStatus = 'active' | 'resolved' | 'escalated'
export interface Conversation {
  id: string
  customerName: string
  channel: 'WhatsApp' | 'Messenger' | 'Instagram' | 'Website'
  status: ConversationStatus
  preview: string
  createdAt: string
}
export interface KnowledgeBase {
  id: string
  name: string
  documents: number
  status: 'Synced' | 'Processing' | 'Failed'
}

export type BillingCycle = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  weekly: 'semanal',
  monthly: 'mensal',
  quarterly: 'trimestral',
  yearly: 'anual',
}

export const CATEGORIES = [
  { value: 'streaming', label: 'Streaming' },
  { value: 'saude', label: 'Saúde' },
  { value: 'produtividade', label: 'Produtividade' },
  { value: 'jogos', label: 'Jogos' },
  { value: 'armazenamento', label: 'Armazenamento' },
  { value: 'educacao', label: 'Educação' },
  { value: 'outros', label: 'Outros' },
] as const

export const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label]),
)

export interface Subscription {
  userId: string
  subscriptionId: string
  name: string
  price: number
  billingCycle: BillingCycle
  startDate: string
  category?: string
  notes?: string
  createdAt: string
}

import { getMonthlyEquivalent } from './billing'
import type { Subscription } from '../types/subscription'

export function getTotalMonthly(subscriptions: Subscription[]): number {
  return subscriptions.reduce((sum, s) => sum + getMonthlyEquivalent(s.price, s.billingCycle), 0)
}

export function getAverageMonthly(subscriptions: Subscription[]): number {
  if (subscriptions.length === 0) return 0
  return getTotalMonthly(subscriptions) / subscriptions.length
}

export interface CategorySpending {
  category: string
  amount: number
}

export function getSpendingByCategory(subscriptions: Subscription[]): CategorySpending[] {
  const totals = new Map<string, number>()
  for (const s of subscriptions) {
    const key = s.category ?? 'outros'
    totals.set(key, (totals.get(key) ?? 0) + getMonthlyEquivalent(s.price, s.billingCycle))
  }
  return Array.from(totals.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
}

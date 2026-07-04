import type { Subscription } from '../types/subscription'

let counter = 0

export function makeSubscription(overrides: Partial<Subscription> = {}): Subscription {
  counter += 1
  return {
    userId: 'user-1',
    subscriptionId: `sub-${counter}`,
    name: `Assinatura ${counter}`,
    price: 29.9,
    billingCycle: 'monthly',
    startDate: '2026-01-01',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

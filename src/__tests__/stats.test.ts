import { describe, expect, it } from 'vitest'
import { getAverageMonthly, getSpendingByCategory, getTotalMonthly } from '../lib/stats'
import { makeSubscription } from './fixtures'

function randomPrice(): number {
  return Math.round((Math.random() * 200 + 5) * 100) / 100
}

function randomCount(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

describe('getTotalMonthly', () => {
  it('retorna 0 para uma lista vazia', () => {
    expect(getTotalMonthly([])).toBe(0)
  })

  it('soma preços mensais de uma quantidade aleatória de assinaturas', () => {
    const count = randomCount(3, 8)
    const subscriptions = Array.from({ length: count }, () =>
      makeSubscription({ price: randomPrice(), billingCycle: 'monthly' }),
    )

    const expected = subscriptions.reduce((sum, s) => sum + s.price, 0)
    expect(getTotalMonthly(subscriptions)).toBeCloseTo(expected)
  })

  it('converte corretamente ciclos diferentes antes de somar', () => {
    const subscriptions = [
      makeSubscription({ price: 30, billingCycle: 'monthly' }),
      makeSubscription({ price: 120, billingCycle: 'yearly' }),
      makeSubscription({ price: 90, billingCycle: 'quarterly' }),
    ]

    expect(getTotalMonthly(subscriptions)).toBe(70)
  })
})

describe('getAverageMonthly', () => {
  it('retorna 0 para uma lista vazia', () => {
    expect(getAverageMonthly([])).toBe(0)
  })

  it('calcula a média sobre uma quantidade aleatória de assinaturas mensais', () => {
    const count = randomCount(2, 10)
    const subscriptions = Array.from({ length: count }, () =>
      makeSubscription({ price: randomPrice(), billingCycle: 'monthly' }),
    )

    const expected = subscriptions.reduce((sum, s) => sum + s.price, 0) / count
    expect(getAverageMonthly(subscriptions)).toBeCloseTo(expected)
  })
})

describe('getSpendingByCategory', () => {
  it('agrupa e soma por categoria, ordenando do maior para o menor gasto', () => {
    const subscriptions = [
      makeSubscription({ category: 'streaming', price: 20, billingCycle: 'monthly' }),
      makeSubscription({ category: 'streaming', price: 45, billingCycle: 'monthly' }),
      makeSubscription({ category: 'saude', price: 100, billingCycle: 'monthly' }),
      makeSubscription({ category: 'jogos', price: 10, billingCycle: 'monthly' }),
    ]

    const result = getSpendingByCategory(subscriptions)

    expect(result).toEqual([
      { category: 'saude', amount: 100 },
      { category: 'streaming', amount: 65 },
      { category: 'jogos', amount: 10 },
    ])
  })

  it('agrupa assinaturas sem categoria sob "outros"', () => {
    const subscriptions = [
      makeSubscription({ category: undefined, price: 15, billingCycle: 'monthly' }),
      makeSubscription({ category: undefined, price: 5, billingCycle: 'monthly' }),
    ]

    expect(getSpendingByCategory(subscriptions)).toEqual([{ category: 'outros', amount: 20 }])
  })

  it('retorna lista vazia quando não há assinaturas', () => {
    expect(getSpendingByCategory([])).toEqual([])
  })
})

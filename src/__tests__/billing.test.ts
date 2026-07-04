import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  formatDate,
  getDaysUntil,
  getMonthlyEquivalent,
  getNextBillingDate,
  getTodayISODate,
  getUrgencyBorderClass,
} from '../lib/billing'

function startOfToday(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d
}

function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

describe('getNextBillingDate', () => {
  it('mantém a data de início quando ela ainda não passou', () => {
    const future = addDays(startOfToday(), 15)
    expect(getNextBillingDate(toISODate(future), 'monthly')).toEqual(future)
  })

  it('retorna a própria data de início quando é hoje', () => {
    const today = startOfToday()
    expect(getNextBillingDate(toISODate(today), 'monthly')).toEqual(today)
  })

  it('avança semanalmente até a próxima cobrança futura', () => {
    const today = startOfToday()
    const start = addDays(today, -10)
    expect(getNextBillingDate(toISODate(start), 'weekly')).toEqual(addDays(today, 4))
  })

  it('avança mensalmente até encontrar a primeira cobrança que ainda não passou', () => {
    const today = startOfToday()
    const start = addDays(today, -400)
    const result = getNextBillingDate(toISODate(start), 'monthly')

    expect(result.getTime()).toBeGreaterThanOrEqual(today.getTime())
    expect(addMonths(result, -1).getTime()).toBeLessThan(today.getTime())
  })

  it('avança trimestralmente até encontrar a primeira cobrança que ainda não passou', () => {
    const today = startOfToday()
    const start = addDays(today, -400)
    const result = getNextBillingDate(toISODate(start), 'quarterly')

    expect(result.getTime()).toBeGreaterThanOrEqual(today.getTime())
    expect(addMonths(result, -3).getTime()).toBeLessThan(today.getTime())
  })

  it('avança anualmente até encontrar a primeira cobrança que ainda não passou', () => {
    const today = startOfToday()
    const start = addDays(today, -1000)
    const result = getNextBillingDate(toISODate(start), 'yearly')

    expect(result.getTime()).toBeGreaterThanOrEqual(today.getTime())
    expect(addMonths(result, -12).getTime()).toBeLessThan(today.getTime())
  })

  it('lida com o transbordo de dia ao avançar meses (ex: dia 31)', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 1, 1))
    const result = getNextBillingDate('2026-01-31', 'monthly')
    expect(result).toEqual(new Date(2026, 2, 3))
    vi.useRealTimers()
  })
})

describe('getMonthlyEquivalent', () => {
  it('mantém o preço mensal como está', () => {
    expect(getMonthlyEquivalent(30, 'monthly')).toBe(30)
  })

  it('converte preço semanal para equivalente mensal', () => {
    expect(getMonthlyEquivalent(10, 'weekly')).toBeCloseTo((10 * 52) / 12)
  })

  it('converte preço trimestral para equivalente mensal', () => {
    expect(getMonthlyEquivalent(90, 'quarterly')).toBe(30)
  })

  it('converte preço anual para equivalente mensal', () => {
    expect(getMonthlyEquivalent(120, 'yearly')).toBe(10)
  })
})

describe('getDaysUntil', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('retorna 0 para o próprio dia', () => {
    expect(getDaysUntil(new Date())).toBe(0)
  })

  it('retorna a contagem correta de dias futuros', () => {
    const today = startOfToday()
    expect(getDaysUntil(addDays(today, 7))).toBe(7)
  })

  it('retorna valor negativo para datas passadas', () => {
    const today = startOfToday()
    expect(getDaysUntil(addDays(today, -3))).toBe(-3)
  })
})

describe('getTodayISODate', () => {
  it('formata a data atual como YYYY-MM-DD com zero-padding', () => {
    expect(getTodayISODate()).toBe(toISODate(startOfToday()))
  })
})

describe('getUrgencyBorderClass', () => {
  it('sinaliza vermelho para hoje ou amanhã', () => {
    expect(getUrgencyBorderClass(0)).toBe('border-red-500')
    expect(getUrgencyBorderClass(1)).toBe('border-red-500')
  })

  it('sinaliza amarelo entre 2 e 3 dias', () => {
    expect(getUrgencyBorderClass(2)).toBe('border-yellow-500')
    expect(getUrgencyBorderClass(3)).toBe('border-yellow-500')
  })

  it('sinaliza neutro a partir de 4 dias', () => {
    expect(getUrgencyBorderClass(4)).toBe('border-slate-800')
    expect(getUrgencyBorderClass(30)).toBe('border-slate-800')
  })
})

describe('formatDate', () => {
  it('formata no padrão pt-BR (dd/mm/aaaa)', () => {
    expect(formatDate(new Date(2026, 6, 3))).toBe('03/07/2026')
  })
})

import type { BillingCycle } from '../types/subscription'

function addCycle(date: Date, cycle: BillingCycle): Date {
  const next = new Date(date)
  switch (cycle) {
    case 'weekly':
      next.setDate(next.getDate() + 7)
      break
    case 'monthly':
      next.setMonth(next.getMonth() + 1)
      break
    case 'quarterly':
      next.setMonth(next.getMonth() + 3)
      break
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1)
      break
  }
  return next
}

export function getNextBillingDate(startDate: string, cycle: BillingCycle): Date {
  const [year, month, day] = startDate.split('-').map(Number)
  let date = new Date(year, month - 1, day)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  while (date < today) {
    date = addCycle(date, cycle)
  }

  return date
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('pt-BR')
}

export function getDaysUntil(date: Date): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(date)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function getTodayISODate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getMonthlyEquivalent(price: number, cycle: BillingCycle): number {
  switch (cycle) {
    case 'weekly':
      return (price * 52) / 12
    case 'monthly':
      return price
    case 'quarterly':
      return price / 3
    case 'yearly':
      return price / 12
  }
}

export function getUrgencyBorderClass(daysUntil: number): string {
  if (daysUntil <= 1) return 'border-red-500'
  if (daysUntil <= 3) return 'border-yellow-500'
  return 'border-slate-800'
}

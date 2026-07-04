import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { getIdentityId } from '../lib/dynamoClient'
import { createSubscription } from '../lib/subscriptions'
import { getTodayISODate } from '../lib/billing'
import { getErrorMessage } from '../lib/errors'
import { notifySubscriptionCreated } from '../lib/notifications'
import { CATEGORIES, type BillingCycle } from '../types/subscription'

const inputClass =
  'w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none sm:px-3.5 sm:py-2.5'

const labelClass = 'mb-0.5 block text-xs font-medium text-slate-400 sm:text-sm'

export function AddSubscriptionPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly')
  const [startDate, setStartDate] = useState(getTodayISODate())
  const [category, setCategory] = useState<string>(CATEGORIES[0].value)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (submitting) return

    const toastOptions = { autoClose: false as const, toastId: 'add-subscription-error' }

    if (!name.trim()) {
      toast.error('Informe o nome da assinatura.', toastOptions)
      return
    }

    const parsedPrice = Number(price)
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      toast.error('Informe um preço válido maior que zero.', toastOptions)
      return
    }

    if (!startDate) {
      toast.error('Informe a data de início da assinatura.', toastOptions)
      return
    }

    setSubmitting(true)
    try {
      const userId = await getIdentityId()
      await createSubscription({
        userId,
        name: name.trim(),
        price: parsedPrice,
        billingCycle,
        startDate,
        category,
      })
      notifySubscriptionCreated(name.trim())
      navigate('/')
    } catch (err) {
      toast.error(getErrorMessage(err), toastOptions)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="mb-4 text-xl font-semibold text-slate-100 sm:text-2xl">Nova Assinatura</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-4">
          <div>
            <label className={labelClass}>Nome</label>
            <input
              placeholder="Ex: Netflix"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Preço</label>
            <input
              placeholder="Ex: 29.90"
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Ciclo de cobrança</label>
            <select
              value={billingCycle}
              onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
              className={inputClass}
            >
              <option value="weekly">Semanal</option>
              <option value="monthly">Mensal</option>
              <option value="quarterly">Trimestral</option>
              <option value="yearly">Anual</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Categoria</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Início da assinatura</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 sm:py-2.5"
          >
            {submitting ? 'Adicionando...' : 'Adicionar Assinatura'}
          </button>
        </form>
      </div>
    </div>
  )
}

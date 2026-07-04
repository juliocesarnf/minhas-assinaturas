import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'react-toastify'
import type { Subscription } from '../types/subscription'

const inputClass =
  'w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none'

const labelClass = 'mb-0.5 block text-xs font-medium text-slate-400'

interface EditSubscriptionModalProps {
  subscription: Subscription | null
  saving?: boolean
  onSave: (updates: { price: number; startDate: string }) => void
  onCancel: () => void
}

export function EditSubscriptionModal({
  subscription,
  saving = false,
  onSave,
  onCancel,
}: EditSubscriptionModalProps) {
  const [price, setPrice] = useState('')
  const [startDate, setStartDate] = useState('')

  useEffect(() => {
    if (subscription) {
      setPrice(String(subscription.price))
      setStartDate(subscription.startDate)
    }
  }, [subscription])

  if (!subscription) return null

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (saving) return

    const toastOptions = { autoClose: false as const, toastId: 'edit-subscription-error' }

    const parsedPrice = Number(price)
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      toast.error('Informe um preço válido maior que zero.', toastOptions)
      return
    }

    if (!startDate) {
      toast.error('Informe a data de início da assinatura.', toastOptions)
      return
    }

    onSave({ price: parsedPrice, startDate })
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-sm rounded-lg border border-slate-800 bg-slate-900 p-6 text-center">
        <h2 className="mb-4 text-lg font-semibold text-slate-100">Editar {subscription.name}</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-left">
          <div>
            <label className={labelClass}>Preço</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className={inputClass}
            />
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

          <div className="mt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="rounded-md bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

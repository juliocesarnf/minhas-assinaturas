import { useEffect, useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { getIdentityId } from '../lib/dynamoClient'
import { deleteSubscription, listSubscriptions, updateSubscription } from '../lib/subscriptions'
import { formatDate, getDaysUntil, getNextBillingDate, getUrgencyBorderClass } from '../lib/billing'
import { formatMoney } from '../lib/currency'
import { getErrorMessage } from '../lib/errors'
import { notifySubscriptionDeleted } from '../lib/notifications'
import { BILLING_CYCLE_LABELS, CATEGORY_LABELS, type Subscription } from '../types/subscription'
import { Spinner } from '../components/Spinner'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EditSubscriptionModal } from '../components/EditSubscriptionModal'

export function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [toDelete, setToDelete] = useState<Subscription | null>(null)
  const [editing, setEditing] = useState<Subscription | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)

  useEffect(() => {
    refresh().catch((err) => toast.error(getErrorMessage(err)))
  }, [])

  const sorted = useMemo(() => {
    return subscriptions
      .map((s) => ({ subscription: s, nextBilling: getNextBillingDate(s.startDate, s.billingCycle) }))
      .sort((a, b) => a.nextBilling.getTime() - b.nextBilling.getTime())
  }, [subscriptions])

  async function refresh() {
    setLoading(true)
    try {
      const userId = await getIdentityId()
      setSubscriptions(await listSubscriptions(userId))
    } finally {
      setLoading(false)
    }
  }

  async function handleConfirmDelete() {
    if (!toDelete || deleting) return
    setDeleting(true)
    const name = toDelete.name
    try {
      const userId = await getIdentityId()
      await deleteSubscription(userId, toDelete.subscriptionId)
      setToDelete(null)
      try {
        await refresh()
        notifySubscriptionDeleted(name)
      } catch {
        toast.error(`"${name}" foi removida, mas não foi possível atualizar a lista. Recarregue a página.`, {
          autoClose: false,
        })
      }
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  async function handleSaveEdit(updates: { price: number; startDate: string }) {
    if (!editing || savingEdit) return
    setSavingEdit(true)
    try {
      const userId = await getIdentityId()
      await updateSubscription(userId, editing.subscriptionId, updates)
      setEditing(null)
      try {
        await refresh()
      } catch {
        toast.error('Assinatura atualizada, mas não foi possível atualizar a lista. Recarregue a página.', {
          autoClose: false,
        })
      }
    } catch (err) {
      toast.error(getErrorMessage(err), { autoClose: false, toastId: 'edit-subscription-error' })
    } finally {
      setSavingEdit(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl p-4 sm:p-8">
      <h1 className="mb-6 text-xl font-semibold text-slate-100">Minhas Assinaturas</h1>

      {loading ? (
        <div className="flex justify-center py-8">
          <Spinner />
        </div>
      ) : subscriptions.length === 0 ? (
        <p className="text-slate-400">Nenhuma assinatura cadastrada ainda.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {sorted.map(({ subscription: s, nextBilling }) => (
            <li
              key={s.subscriptionId}
              onClick={() => setEditing(s)}
              className={`cursor-pointer rounded-lg border bg-slate-900 p-2.5 ${getUrgencyBorderClass(getDaysUntil(nextBilling))}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate font-medium text-slate-100">{s.name}</h3>
                  <p className="text-xs text-slate-500">Próxima cobrança: {formatDate(nextBilling)}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setToDelete(s)
                  }}
                  aria-label="Remover assinatura"
                  className="shrink-0 rounded-md p-1.5 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-lg font-semibold text-slate-100">{formatMoney(s.price)}</span>
                <div className="flex gap-1.5">
                  {s.category && (
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                      {CATEGORY_LABELS[s.category] ?? s.category}
                    </span>
                  )}
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                    {BILLING_CYCLE_LABELS[s.billingCycle]}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Excluir Assinatura"
        message={`Deseja realmente excluir a assinatura ${toDelete?.name}?`}
        confirmLabel="Excluir"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setToDelete(null)}
      />

      <EditSubscriptionModal
        subscription={editing}
        saving={savingEdit}
        onSave={handleSaveEdit}
        onCancel={() => setEditing(null)}
      />
    </div>
  )
}

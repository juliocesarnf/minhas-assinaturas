import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { getIdentityId } from '../lib/dynamoClient'
import { listSubscriptions } from '../lib/subscriptions'
import { getMonthlyEquivalent } from '../lib/billing'
import { getSpendingByCategory, getTotalMonthly } from '../lib/stats'
import { formatMoney } from '../lib/currency'
import { getErrorMessage } from '../lib/errors'
import { BILLING_CYCLE_LABELS, CATEGORY_LABELS, type Subscription } from '../types/subscription'
import { Spinner } from '../components/Spinner'

export function ResumoPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const userId = await getIdentityId()
        setSubscriptions(await listSubscriptions(userId))
      } catch (err) {
        toast.error(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const totalMonthly = useMemo(() => getTotalMonthly(subscriptions), [subscriptions])

  const byCategory = useMemo(() => getSpendingByCategory(subscriptions), [subscriptions])

  const maxCategoryAmount = byCategory[0]?.amount ?? 0

  const mostExpensive = useMemo(() => {
    return subscriptions
      .map((s) => ({ subscription: s, monthly: getMonthlyEquivalent(s.price, s.billingCycle) }))
      .sort((a, b) => b.monthly - a.monthly)
  }, [subscriptions])

  return (
    <div className="mx-auto max-w-xl p-4 sm:p-8">
      <h1 className="mb-6 text-xl font-semibold text-slate-100">Resumo</h1>

      {loading ? (
        <div className="flex justify-center py-8">
          <Spinner />
        </div>
      ) : subscriptions.length === 0 ? (
        <p className="text-slate-400">Nenhuma assinatura cadastrada ainda.</p>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
              <p className="text-xs text-slate-400">Gasto mensal</p>
              <p className="mt-1 text-xl font-semibold text-slate-100">{formatMoney(totalMonthly)}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
              <p className="text-xs text-slate-400">Projeção anual</p>
              <p className="mt-1 text-xl font-semibold text-slate-100">
                {formatMoney(totalMonthly * 12)}
              </p>
            </div>
          </div>

          <section className="mb-6">
            <h2 className="mb-2 text-sm font-medium text-slate-300">Gasto por categoria</h2>
            <div className="flex flex-col gap-2">
              {byCategory.map(({ category, amount }) => (
                <div key={category}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-slate-300">{CATEGORY_LABELS[category] ?? category}</span>
                    <span className="text-slate-400">{formatMoney(amount)}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800">
                    <div
                      className="h-1.5 rounded-full bg-blue-500"
                      style={{ width: `${maxCategoryAmount ? (amount / maxCategoryAmount) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-sm font-medium text-slate-300">Cobranças mais caras</h2>
            <ul className="flex flex-col gap-1.5">
              {mostExpensive.map(({ subscription: s, monthly }) => (
                <li
                  key={s.subscriptionId}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-100">{s.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatMoney(s.price)} / {BILLING_CYCLE_LABELS[s.billingCycle]}
                    </p>
                  </div>
                  <span className="shrink-0 font-medium text-slate-100">{formatMoney(monthly)}/mês</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}

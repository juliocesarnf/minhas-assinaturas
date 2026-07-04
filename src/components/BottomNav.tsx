import { NavLink } from 'react-router-dom'
import { ListChecks, PieChart, Plus } from 'lucide-react'

const items = [
  { to: '/', label: 'Assinaturas', icon: ListChecks, end: true },
  { to: '/nova', label: 'Adicionar', icon: Plus, end: false },
  { to: '/resumo', label: 'Resumo', icon: PieChart, end: false },
]

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 border-t border-slate-800 bg-slate-900 pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-xl">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${
                  isActive ? 'text-blue-400' : 'text-slate-500'
                }`
              }
            >
              <Icon className="h-6 w-6" strokeWidth={2} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

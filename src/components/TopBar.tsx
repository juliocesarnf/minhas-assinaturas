import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signOut } from 'aws-amplify/auth'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../lib/errors'
import { ConfirmDialog } from './ConfirmDialog'

export function TopBar() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  async function handleConfirmSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await signOut()
      setConfirmOpen(false)
      navigate('/login')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2 shadow-sm shadow-black/20">
        <p className="truncate text-xs text-slate-400">
          {user?.signInDetails?.loginId ?? user?.username}
        </p>
        <button
          onClick={() => setConfirmOpen(true)}
          className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
        >
          Sair
        </button>
      </header>

      <ConfirmDialog
        open={confirmOpen}
        title="Sair da conta"
        message="Tem certeza que deseja sair?"
        confirmLabel="Sair"
        loading={signingOut}
        onConfirm={handleConfirmSignOut}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  )
}

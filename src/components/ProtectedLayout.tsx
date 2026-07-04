import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { TopBar } from './TopBar'
import { BottomNav } from './BottomNav'
import { Spinner } from './Spinner'

export function ProtectedLayout() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Spinner />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-16">
      <TopBar />
      <Outlet />
      <BottomNav />
    </div>
  )
}

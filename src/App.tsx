import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import './lib/amplify-config'
import { AuthProvider } from './context/AuthContext'
import { ProtectedLayout } from './components/ProtectedLayout'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { SubscriptionsPage } from './pages/SubscriptionsPage'
import { AddSubscriptionPage } from './pages/AddSubscriptionPage'
import { ResumoPage } from './pages/ResumoPage'

const FORM_ERROR_TOAST_IDS = [
  'login-error',
  'signup-error',
  'confirm-signup-error',
  'add-subscription-error',
  'edit-subscription-error',
]

function DismissToastsOnNavigate() {
  const location = useLocation()

  useEffect(() => {
    FORM_ERROR_TOAST_IDS.forEach((id) => toast.dismiss(id))
  }, [location.pathname])

  return null
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DismissToastsOnNavigate />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<SignupPage />} />
          <Route element={<ProtectedLayout />}>
            <Route path="/" element={<SubscriptionsPage />} />
            <Route path="/nova" element={<AddSubscriptionPage />} />
            <Route path="/resumo" element={<ResumoPage />} />
          </Route>
        </Routes>
        <ToastContainer position="top-center" theme="dark" autoClose={4000} />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App

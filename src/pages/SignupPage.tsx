import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { confirmSignUp, signUp } from 'aws-amplify/auth'
import { toast } from 'react-toastify'
import { getErrorMessage } from '../lib/errors'

const inputClass =
  'rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none'

export function SignupPage() {
  const navigate = useNavigate()

  const [step, setStep] = useState<'signup' | 'confirm'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [code, setCode] = useState('')

  async function handleSignup(e: FormEvent) {
    e.preventDefault()
    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem.', { autoClose: false, toastId: 'signup-error' })
      return
    }
    try {
      const { nextStep } = await signUp({
        username: email,
        password,
        options: { userAttributes: { email } },
      })
      if (nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
        setStep('confirm')
      } else {
        navigate('/login', { state: { message: 'Conta criada! Faça login.' } })
      }
    } catch (err) {
      toast.error(getErrorMessage(err), { autoClose: false, toastId: 'signup-error' })
    }
  }

  async function handleConfirm(e: FormEvent) {
    e.preventDefault()
    try {
      const { isSignUpComplete } = await confirmSignUp({ username: email, confirmationCode: code })
      if (isSignUpComplete) {
        navigate('/login', { state: { message: 'Conta confirmada! Faça login.' } })
      }
    } catch (err) {
      toast.error(getErrorMessage(err), { autoClose: false, toastId: 'confirm-signup-error' })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-xl font-semibold text-slate-100">Criar Conta</h1>

        {step === 'signup' ? (
          <form onSubmit={handleSignup} className="flex flex-col gap-3">
            <input
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
            <input
              type="password"
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={inputClass}
            />
            <input
              type="password"
              placeholder="Confirmar senha"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className={inputClass}
            />
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              Cadastrar
            </button>
          </form>
        ) : (
          <form onSubmit={handleConfirm} className="flex flex-col gap-3">
            <p className="text-sm text-slate-400">
              Enviamos um código de confirmação para <strong className="text-slate-200">{email}</strong>.
            </p>
            <input
              placeholder="Código de confirmação"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              className={inputClass}
            />
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              Confirmar
            </button>
          </form>
        )}

        <p className="mt-4 text-center text-sm text-slate-400">
          Já tem conta?
          <br />
          <Link to="/login" className="text-blue-400 hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  )
}

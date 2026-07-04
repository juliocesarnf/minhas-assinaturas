import { toast } from 'react-toastify'

export function notifySubscriptionCreated(name: string): void {
  toast.success(`"${name}" adicionada com sucesso.`, { theme: 'colored', autoClose: 3000 })
}

export function notifySubscriptionDeleted(name: string): void {
  toast.error(`"${name}" removida.`, { theme: 'colored', autoClose: 3000 })
}

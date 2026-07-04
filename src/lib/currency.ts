export function formatMoney(price: number): string {
  const amount = price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `R$ ${amount}`
}

import { describe, expect, it } from 'vitest'
import { formatMoney } from '../lib/currency'

describe('formatMoney', () => {
  it('formata valores inteiros com duas casas decimais e prefixo R$', () => {
    expect(formatMoney(30)).toBe('R$ 30,00')
  })

  it('formata valores quebrados arredondando para duas casas', () => {
    expect(formatMoney(19.9)).toBe('R$ 19,90')
  })

  it('usa separador de milhar no padrão pt-BR', () => {
    expect(formatMoney(1234.5)).toBe('R$ 1.234,50')
  })

  it('formata zero corretamente', () => {
    expect(formatMoney(0)).toBe('R$ 0,00')
  })
})

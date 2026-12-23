import { describe, expect, it } from 'vitest'
import { atencao, misturar } from '../nucleo/atencao'

describe('atenção', () => {
  const X = [[1, 0], [0, 1], [1, 1]]
  const I = [[1, 0], [0, 1]]
  it('cada linha de pesos soma 1 e a saída é a mistura dos valores', () => {
    const r = atencao(X, I, I, I)
    r.pesos.forEach((l) => expect(l.reduce((a, b) => a + b)).toBeCloseTo(1))
    const esperado = [0, 1].map((k) => r.pesos[0].reduce((s, p, j) => s + p * X[j][k], 0))
    expect(r.saida[0][0]).toBeCloseTo(esperado[0]); expect(r.saida[0][1]).toBeCloseTo(esperado[1])
  })
  it('a máscara causal zera o futuro', () => {
    const r = atencao(X, I, I, I, true)
    expect(r.pesos[0]).toEqual([1, 0, 0])
    expect(r.pesos[1][2]).toBe(0)
  })
  it('sem posição, embaralhar as palavras só embaralha as saídas', () => {
    const a = misturar([[1, 0], [0, 1], [0.5, 0.5]], 0).saida
    const b = misturar([[0, 1], [1, 0], [0.5, 0.5]], 1).saida
    expect(a[0]).toBeCloseTo(b[0]); expect(a[1]).toBeCloseTo(b[1])
  })
})

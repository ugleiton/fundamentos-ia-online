import { describe, expect, it } from 'vitest'
import { ativar, br, derivada, neuronio, passosDaSoma, somaPonderada } from '../nucleo/neuronio'

describe('neurônio', () => {
  it('reproduz o exemplo do guarda-chuva do capítulo 2', () => {
    const z = somaPonderada([0.9, 0.7, 1], [2, 3, -2.5], -1.5)
    expect(z).toBeCloseTo(-0.1, 10)
    expect(neuronio([0.9, 0.7, 0], [2, 3, -2.5], -1.5).z).toBeCloseTo(2.4, 10)
  })
  it('recusa tamanhos diferentes', () => {
    expect(() => somaPonderada([1, 2], [1], 0)).toThrow()
  })
  it('lista os passos com o acumulado', () => {
    const p = passosDaSoma([1, 2], [3, 4], 0.5)
    expect(p.map((s) => s.acumulado)).toEqual([0.5, 3.5, 11.5])
  })
  it('tem derivadas coerentes com diferença finita', () => {
    for (const f of ['sigmoide', 'tanh', 'relu'] as const) {
      for (const z of [-1.3, 0.4, 2.2]) {
        const h = 1e-5
        const num = (ativar(z + h, f) - ativar(z - h, f)) / (2 * h)
        expect(derivada(z, f)).toBeCloseTo(num, 5)
      }
    }
  })
  it('formata em português', () => {
    expect(br(-0.1)).toBe('−0,1')
    expect(br(-0.04)).toBe('0,0')
    expect(br(2.456, 2)).toBe('2,46')
  })
})

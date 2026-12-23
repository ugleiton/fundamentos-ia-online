import { describe, expect, it } from 'vitest'
import { aleatorio, distribuicao, softmax, sortear } from '../nucleo/amostragem'

describe('amostragem', () => {
  it('softmax soma 1 e respeita a ordem', () => {
    const p = softmax([1, 2, 3])
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1)
    expect(p[2]).toBeGreaterThan(p[1])
  })
  it('temperatura 0 é escolha gulosa e top-k corta o resto', () => {
    expect(Array.from(distribuicao([0, 5, 1], { temperatura: 0 }))).toEqual([0, 1, 0])
    const p = distribuicao([3, 2, 1, 0], { temperatura: 1, topK: 2 })
    expect(p[2]).toBe(0); expect(p[3]).toBe(0)
    expect(p[0] + p[1]).toBeCloseTo(1)
  })
  it('sorteio com semente é reprodutível', () => {
    const a = aleatorio(42), b = aleatorio(42)
    const p = [0.2, 0.3, 0.5]
    expect([sortear(p, a), sortear(p, a)]).toEqual([sortear(p, b), sortear(p, b)])
  })
})

import { describe, expect, it } from 'vitest'
import { aplicar, cosseno, formaMatmul, multiplicar, passosMatmul, produtoEscalar, softmax } from '../nucleo/matriz'

describe('matrizes', () => {
  it('produto escalar da lista de compras', () => {
    expect(produtoEscalar([2, 1, 3], [5, 8, 2])).toBe(24)
  })
  it('cosseno de perpendiculares é zero', () => {
    expect(cosseno([1, 0], [0, 3])).toBe(0)
    expect(cosseno([1, 1], [2, 2])).toBeCloseTo(1)
  })
  it('multiplica e recusa formas que não encaixam', () => {
    expect(multiplicar([[1, 2], [3, 4]], [[5], [6]])).toEqual([[17], [39]])
    expect(() => multiplicar([[1, 2]], [[1, 2]])).toThrow(/não encaixa/)
  })
  it('matriz vezes vetor é cada linha fazendo a soma ponderada', () => {
    expect(aplicar([[1, 0], [0, 2]], [3, 4], [1, 1])).toEqual([4, 9])
  })
  it('lista os passos com a soma parcial', () => {
    const p = passosMatmul([[1, 2]], [[3], [4]])
    expect(p.map((x) => x.parcial)).toEqual([3, 11])
  })
  it('softmax soma 1', () => {
    expect(softmax([1, 2, 3]).reduce((a, b) => a + b)).toBeCloseTo(1)
  })
  it('calcula a forma da multiplicação de tensores', () => {
    expect(formaMatmul([8, 16, 64], [64, 32])).toEqual([8, 16, 32])
    expect(formaMatmul([2, 3], [4, 5])).toBeNull()
    expect(formaMatmul([4, 8, 2, 3], [4, 8, 3, 5])).toEqual([4, 8, 2, 5])
  })
})

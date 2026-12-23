import { describe, expect, it } from 'vitest'
import { acerto, frutas, votar, vizinhos, type Ponto } from '../nucleo/knn'

const pts: Ponto[] = [
  { x: 0, y: 0, classe: 0 }, { x: 0.1, y: 0, classe: 0 }, { x: 1, y: 1, classe: 1 },
  { x: 0.9, y: 1, classe: 1 }, { x: 0.2, y: 0.1, classe: 1 },
]

describe('kNN', () => {
  it('ordena os vizinhos pela distância', () => {
    expect(vizinhos(pts, { x: 0, y: 0 }, 3).map((v) => v.i)).toEqual([0, 1, 4])
  })
  it('vota pela maioria', () => {
    expect(votar(pts, { x: 0.05, y: 0 }, 3).votos).toEqual([2, 1])
    expect(votar(pts, { x: 0.05, y: 0 }, 3).classe).toBe(0)
    expect(votar(pts, { x: 0.95, y: 0.95 }, 2).classe).toBe(1)
  })
  it('com k = 1, acerta todo o treino, inclusive o ruído', () => {
    const t = frutas(60, 7)
    expect(acerto(t, t, 1)).toBe(1)
  })
  it('k moderado generaliza melhor que k = 1 em frutas novas', () => {
    const t = frutas(60, 7), v = frutas(400, 99, 0)
    expect(acerto(t, v, 7)).toBeGreaterThan(acerto(t, v, 1))
  })
  it('gera frutas reproduzíveis', () => {
    expect(frutas(10, 3)).toEqual(frutas(10, 3))
  })
})

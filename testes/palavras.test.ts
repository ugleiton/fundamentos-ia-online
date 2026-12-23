import { describe, expect, it } from 'vitest'
import { analogia, bigramas, corpusSintetico, lerEmbeddings, seguintes, vizinhos, Word2Vec2D, CATEGORIAS } from '../nucleo/palavras'

describe('palavras', () => {
  it('acha vizinhos e analogias por cosseno', () => {
    const e = lerEmbeddings({ palavras: ['rei', 'rainha', 'homem', 'mulher'], dim: 2, vetores_int8: [100, 100, 100, -100, 100, 20, 100, -120] })
    expect(vizinhos(e, e.vetores[0], 2)[0].palavra).toBe('rei')
    expect(analogia(e, 'rei', 'homem', 'mulher', 1)[0].palavra).toBe('rainha')
  })
  it('word2vec 2D aproxima palavras da mesma categoria', () => {
    const w = new Word2Vec2D(corpusSintetico(600))
    for (let i = 0; i < 300; i++) w.passo(200, 0.05)
    const pos = (p: string) => { const i = w.idx.get(p)!; return [w.W[i * 2], w.W[i * 2 + 1]] }
    const dist = (a: string, b: string) => Math.hypot(pos(a)[0] - pos(b)[0], pos(a)[1] - pos(b)[1])
    const dentro = (c: string) => { const ps = CATEGORIAS[c]; let s = 0, n = 0; for (const a of ps) for (const b of ps) if (a < b) { s += dist(a, b); n++ } return s / n }
    const entre = dist('gato', 'bolo') + dist('azul', 'parque') + dist('menina', 'queijo')
    expect((dentro('animal') + dentro('comida') + dentro('cor')) / 3).toBeLessThan(entre / 3)
  })
  it('conta bigramas', () => {
    const c = bigramas(['o gato comeu. o gato dormiu. o cachorro latiu.'])
    expect(seguintes(c, 'o')[0]).toMatchObject({ palavra: 'gato', n: 2 })
  })
})

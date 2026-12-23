/** Contas da Parte 4: vizinhos e analogias, word2vec em 2D e bigramas. */
import { aleatorio } from './amostragem'

export type Embeddings = { palavras: string[]; dim: number; vetores: Float32Array[]; indice: Map<string, number> }

export function lerEmbeddings(d: { palavras: string[]; dim: number; vetores_int8: number[] }): Embeddings {
  const vetores = d.palavras.map((_, i) => {
    const v = Float32Array.from(d.vetores_int8.slice(i * d.dim, (i + 1) * d.dim))
    const n = Math.hypot(...v) || 1
    return v.map((x) => x / n)
  })
  return { palavras: d.palavras, dim: d.dim, vetores, indice: new Map(d.palavras.map((p, i) => [p, i])) }
}

const dot = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s }

/** Palavras mais próximas por cosseno (os vetores já estão normalizados). */
export function vizinhos(e: Embeddings, v: Float32Array, k = 8, excluir: string[] = []) {
  const n = Math.hypot(...v) || 1
  const u = v.map((x) => x / n)
  return e.vetores
    .map((w, i) => ({ palavra: e.palavras[i], cos: dot(u, w) }))
    .filter((x) => !excluir.includes(x.palavra))
    .sort((a, b) => b.cos - a.cos)
    .slice(0, k)
}

/** a − b + c: "a está para b assim como ? está para c". */
export function analogia(e: Embeddings, a: string, b: string, c: string, k = 5) {
  const [va, vb, vc] = [a, b, c].map((p) => e.vetores[e.indice.get(p)!])
  if (!va || !vb || !vc) return []
  const v = va.map((x, i) => x - vb[i] + vc[i])
  return vizinhos(e, v, k, [a, b, c])
}

/** Corpus pequeno com categorias claras, para o word2vec ao vivo (cap. 17). */
export const CATEGORIAS: Record<string, string[]> = {
  animal: ['gato', 'cachorro', 'pato', 'coelho', 'cavalo'],
  comida: ['bolo', 'pão', 'maçã', 'sorvete', 'queijo'],
  lugar: ['parque', 'escola', 'praia', 'casa', 'floresta'],
  cor: ['azul', 'verde', 'vermelho', 'amarelo', 'roxo'],
  pessoa: ['menina', 'menino', 'mãe', 'pai', 'vovó'],
}
export function corpusSintetico(n: number, semente = 1): string[][] {
  const r = aleatorio(semente)
  const um = (c: string) => CATEGORIAS[c][Math.floor(r() * CATEGORIAS[c].length)]
  const modelos = [
    () => ['a', um('pessoa'), 'viu', 'o', um('animal'), 'no', um('lugar')],
    () => ['o', um('animal'), 'comeu', 'o', um('comida')],
    () => ['a', um('pessoa'), 'comeu', 'o', um('comida'), 'na', um('lugar')],
    () => ['o', um('animal'), 'correu', 'pela', um('lugar')],
    () => ['a', um('pessoa'), 'pintou', 'a', 'casa', 'de', um('cor')],
    () => ['o', um('animal'), 'era', um('cor')],
    () => ['a', um('pessoa'), 'gosta', 'de', um('comida')],
    () => ['o', um('comida'), 'era', um('cor'), 'e', 'gostoso'],
    () => ['a', um('pessoa'), 'abraçou', 'o', um('animal')],
  ]
  return Array.from({ length: n }, () => modelos[Math.floor(r() * modelos.length)]())
}

/** Skip-gram com amostragem negativa, direto em 2 dimensões para dar para ver. */
export class Word2Vec2D {
  vocab: string[]
  idx: Map<string, number>
  W: Float64Array // vetores das palavras (o que desenhamos)
  C: Float64Array // vetores de contexto
  private r: () => number
  pares: [number, number][] = []

  constructor(frases: string[][], readonly janela = 2, semente = 3, ignorar = new Set(['o', 'a', 'no', 'na', 'de', 'e', 'pela'])) {
    this.vocab = [...new Set(frases.flat())].filter((p) => !ignorar.has(p))
    this.idx = new Map(this.vocab.map((p, i) => [p, i]))
    this.r = aleatorio(semente)
    const n = this.vocab.length
    this.W = Float64Array.from({ length: n * 2 }, () => (this.r() - 0.5) * 2)
    this.C = Float64Array.from({ length: n * 2 }, () => (this.r() - 0.5) * 0.2)
    for (const f of frases) {
      const ids = f.map((p) => this.idx.get(p)).filter((x): x is number => x !== undefined)
      ids.forEach((c, i) => {
        for (let j = Math.max(0, i - janela); j <= Math.min(ids.length - 1, i + janela); j++) if (j !== i) this.pares.push([c, ids[j]])
      })
    }
  }

  /** Uma passada de SGD em `n` pares sorteados; devolve a perda média. */
  passo(n: number, lr: number, negativos = 3): number {
    const sig = (x: number) => 1 / (1 + Math.exp(-x))
    let perda = 0
    for (let k = 0; k < n; k++) {
      const [c, o] = this.pares[Math.floor(this.r() * this.pares.length)]
      const alvos: [number, number][] = [[o, 1]]
      for (let q = 0; q < negativos; q++) alvos.push([Math.floor(this.r() * this.vocab.length), 0])
      let g0 = 0, g1 = 0
      for (const [t, y] of alvos) {
        const s = sig(this.W[c * 2] * this.C[t * 2] + this.W[c * 2 + 1] * this.C[t * 2 + 1])
        perda += -Math.log(y ? s + 1e-9 : 1 - s + 1e-9)
        const g = (s - y) * lr
        g0 += g * this.C[t * 2]; g1 += g * this.C[t * 2 + 1]
        this.C[t * 2] -= g * this.W[c * 2]; this.C[t * 2 + 1] -= g * this.W[c * 2 + 1]
      }
      this.W[c * 2] -= g0; this.W[c * 2 + 1] -= g1
    }
    return perda / n
  }
}

/** Bigramas de palavras: quem costuma vir depois de quem. */
export function bigramas(textos: string[]) {
  const cont = new Map<string, Map<string, number>>()
  for (const t of textos) {
    const ps = t.toLowerCase().match(/[a-záàâãéêíóôõúüç]+|[.!?]/g) ?? []
    for (let i = 0; i < ps.length - 1; i++) {
      const m = cont.get(ps[i]) ?? new Map<string, number>()
      m.set(ps[i + 1], (m.get(ps[i + 1]) ?? 0) + 1)
      cont.set(ps[i], m)
    }
  }
  return cont
}
export function seguintes(cont: Map<string, Map<string, number>>, palavra: string, k = 5) {
  const m = cont.get(palavra.toLowerCase())
  if (!m) return []
  const total = [...m.values()].reduce((a, b) => a + b, 0)
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([p, n]) => ({ palavra: p, p: n / total, n }))
}

/**
 * Rede densa pequena com backpropagation escrito à mão, vetorizado por camada.
 * Usada no playground do capítulo 12 (treina ao vivo no navegador).
 */
import { aleatorio } from './amostragem'

export type AtivacaoMLP = 'tanh' | 'relu' | 'sigmoide'
type Camada = { W: Float64Array; b: Float64Array; entrada: number; saida: number }

const f = (a: AtivacaoMLP, z: number) => (a === 'tanh' ? Math.tanh(z) : a === 'relu' ? Math.max(0, z) : 1 / (1 + Math.exp(-z)))
const df = (a: AtivacaoMLP, y: number, z: number) => (a === 'tanh' ? 1 - y * y : a === 'relu' ? (z > 0 ? 1 : 0) : y * (1 - y))

export class MLP {
  camadas: Camada[]
  m: { W: Float64Array; b: Float64Array }[]
  v: { W: Float64Array; b: Float64Array }[]
  t = 0

  constructor(readonly tamanhos: number[], readonly ativacao: AtivacaoMLP = 'tanh', semente = 1) {
    const r = aleatorio(semente)
    const normal = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r())
    this.camadas = tamanhos.slice(1).map((saida, i) => {
      const entrada = tamanhos[i]
      const escala = Math.sqrt((ativacao === 'relu' ? 2 : 1) / entrada)
      return { W: Float64Array.from({ length: saida * entrada }, () => normal() * escala), b: new Float64Array(saida), entrada, saida }
    })
    const zeros = () => this.camadas.map((c) => ({ W: new Float64Array(c.W.length), b: new Float64Array(c.b.length) }))
    this.m = zeros(); this.v = zeros()
  }

  /** Propaga um exemplo. A última camada usa sigmoide (probabilidade de ser da classe 1). */
  frente(x: number[]) {
    const zs: Float64Array[] = [], as: Float64Array[] = [Float64Array.from(x)]
    this.camadas.forEach((c, k) => {
      const ult = k === this.camadas.length - 1
      const a = as[as.length - 1], z = new Float64Array(c.saida), y = new Float64Array(c.saida)
      for (let o = 0; o < c.saida; o++) {
        let s = c.b[o]
        for (let i = 0; i < c.entrada; i++) s += c.W[o * c.entrada + i] * a[i]
        z[o] = s
        y[o] = f(ult ? 'sigmoide' : this.ativacao, s)
      }
      zs.push(z); as.push(y)
    })
    return { zs, as }
  }

  prever(x: number[]) { const { as } = this.frente(x); return as[as.length - 1][0] }

  /** Gradientes médios da entropia cruzada binária no lote. */
  gradientes(xs: number[][], ys: number[]) {
    const gW = this.camadas.map((c) => new Float64Array(c.W.length))
    const gb = this.camadas.map((c) => new Float64Array(c.b.length))
    let perda = 0
    for (let n = 0; n < xs.length; n++) {
      const { zs, as } = this.frente(xs[n])
      const p = Math.min(1 - 1e-7, Math.max(1e-7, as[as.length - 1][0]))
      perda += -(ys[n] * Math.log(p) + (1 - ys[n]) * Math.log(1 - p))
      // Com sigmoide + entropia cruzada, a culpa na saída é simplesmente p − y.
      let delta = Float64Array.of(p - ys[n])
      for (let k = this.camadas.length - 1; k >= 0; k--) {
        const c = this.camadas[k], a = as[k]
        for (let o = 0; o < c.saida; o++) {
          gb[k][o] += delta[o]
          for (let i = 0; i < c.entrada; i++) gW[k][o * c.entrada + i] += delta[o] * a[i]
        }
        if (k > 0) {
          const ant = new Float64Array(c.entrada)
          for (let i = 0; i < c.entrada; i++) {
            let s = 0
            for (let o = 0; o < c.saida; o++) s += c.W[o * c.entrada + i] * delta[o]
            ant[i] = s * df(this.ativacao, as[k][i], zs[k - 1][i])
          }
          delta = ant
        }
      }
    }
    const N = xs.length
    gW.forEach((g) => g.forEach((_, i) => { g[i] /= N }))
    gb.forEach((g) => g.forEach((_, i) => { g[i] /= N }))
    return { gW, gb, perda: perda / N }
  }

  /** Um passo de treino com o otimizador Adam. Devolve a perda do lote. */
  passo(xs: number[][], ys: number[], lr: number): number {
    const { gW, gb, perda } = this.gradientes(xs, ys)
    this.t++
    const b1 = 0.9, b2 = 0.999, eps = 1e-8
    this.camadas.forEach((c, k) => {
      const atualizar = (p: Float64Array, g: Float64Array, m: Float64Array, v: Float64Array) => {
        for (let i = 0; i < p.length; i++) {
          const gi = g[i]
          m[i] = b1 * m[i] + (1 - b1) * gi
          v[i] = b2 * v[i] + (1 - b2) * gi * gi
          p[i] -= (lr * (m[i] / (1 - b1 ** this.t))) / (Math.sqrt(v[i] / (1 - b2 ** this.t)) + eps)
        }
      }
      atualizar(c.W, gW[k], this.m[k].W, this.v[k].W)
      atualizar(c.b, gb[k], this.m[k].b, this.v[k].b)
    })
    return perda
  }

  get parametros() { return this.camadas.reduce((s, c) => s + c.W.length + c.b.length, 0) }
}

/** Conjuntos de pontos 2D para o playground. */
export type Ponto = { x: number; y: number; classe: number }
export function conjunto(nome: 'xor' | 'circulo' | 'espiral' | 'linear', n = 160, ruido = 0.1, semente = 3): Ponto[] {
  const r = aleatorio(semente)
  const u = () => r() * 2 - 1
  const pts: Ponto[] = []
  for (let i = 0; i < n; i++) {
    if (nome === 'xor') {
      const x = u(), y = u()
      pts.push({ x: x + ruido * u(), y: y + ruido * u(), classe: x * y > 0 ? 0 : 1 })
    } else if (nome === 'circulo') {
      const x = u(), y = u()
      pts.push({ x: x + ruido * u(), y: y + ruido * u(), classe: x * x + y * y < 0.42 ? 1 : 0 })
    } else if (nome === 'linear') {
      const x = u(), y = u()
      pts.push({ x: x + ruido * u(), y: y + ruido * u(), classe: x + 0.5 * y > 0.1 ? 1 : 0 })
    } else {
      const classe = i % 2, t = (i / n) * 3.2 + 0.25
      const ang = t * 2.4 + classe * Math.PI
      pts.push({ x: (t / 3.4) * Math.cos(ang) + ruido * 0.5 * u(), y: (t / 3.4) * Math.sin(ang) + ruido * 0.5 * u(), classe })
    }
  }
  return pts
}

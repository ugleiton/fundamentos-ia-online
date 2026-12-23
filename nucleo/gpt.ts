/**
 * GPT no navegador. Espelha treino/gpt.py e lê os pesos de treino/exportar.py.
 * Escrito sem bibliotecas para cada etapa poder ser mostrada nos capítulos.
 */

export type ConfigGPT = { vocab: number; contexto: number; dim: number; camadas: number; cabecas: number }
type TensorInfo = { nome: string; forma: number[]; tipo: 'int8' | 'f32'; inicio: number; escalas?: number }
export type Referencia = { ids: number[]; logits_inicio: number[]; argmax: number; gulosa: number[] }
export type Manifesto = {
  nome: string; config: ConfigGPT; parametros: number; bytes: number
  tensores: TensorInfo[]; referencias: Referencia[]; tokenizador?: string; [k: string]: unknown
}

type Camada = {
  ln1g: Float32Array; ln1b: Float32Array; qkvW: Float32Array; qkvB: Float32Array
  saiW: Float32Array; saiB: Float32Array; ln2g: Float32Array; ln2b: Float32Array
  m1W: Float32Array; m1B: Float32Array; m2W: Float32Array; m2B: Float32Array
}

/** Variações para os experimentos: desligar peças e ver o que acontece. */
export type Ablacao = { semResidual?: boolean; semPosicao?: boolean; pular?: number[] }

/** O que a página pode pedir para ver por dentro em cada passo. */
export type Captura = {
  /** [camada][cabeça] → pesos de atenção sobre as posições 0..t */
  atencao: Float32Array[][]
  /** fluxo residual depois do embedding e depois de cada bloco */
  residual: Float32Array[]
}

export class Estado {
  k: Float32Array[]
  v: Float32Array[]
  t = 0
  constructor(c: ConfigGPT) {
    this.k = Array.from({ length: c.camadas }, () => new Float32Array(c.contexto * c.dim))
    this.v = Array.from({ length: c.camadas }, () => new Float32Array(c.contexto * c.dim))
  }
}

export function lerPesos(m: Manifesto, buf: ArrayBuffer): Map<string, Float32Array> {
  const pesos = new Map<string, Float32Array>()
  for (const t of m.tensores) {
    const n = t.forma.reduce((a, b) => a * b, 1)
    if (t.tipo === 'f32') {
      pesos.set(t.nome, new Float32Array(buf.slice(t.inicio, t.inicio + 4 * n)))
    } else {
      const [linhas, colunas] = t.forma
      const q = new Int8Array(buf, t.inicio, n)
      const esc = new Float32Array(buf, t.escalas!, linhas)
      const w = new Float32Array(n)
      for (let i = 0; i < linhas; i++) for (let j = 0; j < colunas; j++) w[i * colunas + j] = q[i * colunas + j] * esc[i]
      pesos.set(t.nome, w)
    }
  }
  return pesos
}

/** y = W·x + b, com W guardado linha a linha [saída][entrada]. */
export function linear(W: Float32Array, b: Float32Array | null, x: Float32Array, saida: number, y = new Float32Array(saida)) {
  const entrada = x.length
  for (let o = 0; o < saida; o++) {
    let s = b ? b[o] : 0
    const base = o * entrada
    for (let i = 0; i < entrada; i++) s += W[base + i] * x[i]
    y[o] = s
  }
  return y
}

export function layerNorm(x: Float32Array, g: Float32Array, b: Float32Array, eps = 1e-5) {
  const n = x.length
  let media = 0
  for (let i = 0; i < n; i++) media += x[i]
  media /= n
  let vari = 0
  for (let i = 0; i < n; i++) vari += (x[i] - media) ** 2
  vari /= n
  const inv = 1 / Math.sqrt(vari + eps)
  const y = new Float32Array(n)
  for (let i = 0; i < n; i++) y[i] = (x[i] - media) * inv * g[i] + b[i]
  return y
}

export const gelu = (x: number) => 0.5 * x * (1 + Math.tanh(0.7978845608028654 * (x + 0.044715 * x * x * x)))

export class GPT {
  readonly c: ConfigGPT
  readonly tok: Float32Array
  readonly pos: Float32Array
  readonly camadas: Camada[]
  readonly lnfG: Float32Array
  readonly lnfB: Float32Array

  constructor(readonly manifesto: Manifesto, pesos: Map<string, Float32Array>) {
    this.c = manifesto.config
    const p = (n: string) => { const v = pesos.get(n); if (!v) throw new Error(`peso ausente: ${n}`); return v }
    this.tok = p('tok.weight')
    this.pos = p('pos.weight')
    this.lnfG = p('ln_final.weight')
    this.lnfB = p('ln_final.bias')
    this.camadas = Array.from({ length: this.c.camadas }, (_, i) => {
      const k = `blocos.${i}.`
      return {
        ln1g: p(k + 'ln1.weight'), ln1b: p(k + 'ln1.bias'),
        qkvW: p(k + 'atencao.qkv.weight'), qkvB: p(k + 'atencao.qkv.bias'),
        saiW: p(k + 'atencao.saida.weight'), saiB: p(k + 'atencao.saida.bias'),
        ln2g: p(k + 'ln2.weight'), ln2b: p(k + 'ln2.bias'),
        m1W: p(k + 'mlp_entrada.weight'), m1B: p(k + 'mlp_entrada.bias'),
        m2W: p(k + 'mlp_saida.weight'), m2B: p(k + 'mlp_saida.bias'),
      }
    })
  }

  static async carregar(base: string, nome: string, progresso?: (f: number) => void): Promise<GPT> {
    const m: Manifesto = await (await fetch(`${base}${nome}.json`)).json()
    const resp = await fetch(`${base}${nome}.bin`)
    const total = Number(resp.headers.get('content-length')) || m.bytes
    const leitor = resp.body!.getReader()
    const buf = new Uint8Array(m.bytes)
    let pos = 0
    for (;;) {
      const { done, value } = await leitor.read()
      if (done) break
      buf.set(value, pos); pos += value.length
      progresso?.(pos / total)
    }
    return new GPT(m, lerPesos(m, buf.buffer))
  }

  novoEstado() { return new Estado(this.c) }

  /** Processa um token na posição estado.t e devolve os logits do próximo. */
  passo(estado: Estado, id: number, captura?: Captura, ab: Ablacao = {}): Float32Array {
    const { dim: D, cabecas: H, vocab: V } = this.c
    const dh = D / H
    const t = estado.t
    if (t >= this.c.contexto) throw new Error('contexto cheio')
    let x: Float32Array = new Float32Array(D)
    for (let i = 0; i < D; i++) x[i] = this.tok[id * D + i] + (ab.semPosicao ? 0 : this.pos[t * D + i])
    captura?.residual.push(x.slice())

    this.camadas.forEach((L, li) => {
      if (ab.pular?.includes(li)) {
        // camada desligada: o cache precisa de algo nesta posição, mas ninguém a usa
        captura?.atencao.push([]); captura?.residual.push(x.slice()); return
      }
      const h = layerNorm(x, L.ln1g, L.ln1b)
      const qkv = linear(L.qkvW, L.qkvB, h, 3 * D)
      estado.k[li].set(qkv.subarray(D, 2 * D), t * D)
      estado.v[li].set(qkv.subarray(2 * D, 3 * D), t * D)
      const y = new Float32Array(D)
      const escala = 1 / Math.sqrt(dh)
      const pesosCabecas: Float32Array[] = []
      for (let c = 0; c < H; c++) {
        const off = c * dh
        const a = new Float32Array(t + 1)
        let max = -Infinity
        for (let j = 0; j <= t; j++) {
          let s = 0
          for (let d = 0; d < dh; d++) s += qkv[off + d] * estado.k[li][j * D + off + d]
          a[j] = s * escala
          if (a[j] > max) max = a[j]
        }
        let soma = 0
        for (let j = 0; j <= t; j++) { a[j] = Math.exp(a[j] - max); soma += a[j] }
        for (let j = 0; j <= t; j++) {
          a[j] /= soma
          for (let d = 0; d < dh; d++) y[off + d] += a[j] * estado.v[li][j * D + off + d]
        }
        pesosCabecas.push(a)
      }
      captura?.atencao.push(pesosCabecas)
      const at = linear(L.saiW, L.saiB, y, D)
      if (ab.semResidual) x = at
      else for (let i = 0; i < D; i++) x[i] += at[i]
      const h2 = layerNorm(x, L.ln2g, L.ln2b)
      const m1 = linear(L.m1W, L.m1B, h2, 4 * D)
      for (let i = 0; i < m1.length; i++) m1[i] = gelu(m1[i])
      const m2 = linear(L.m2W, L.m2B, m1, D)
      x = ab.semResidual ? m2 : x.map((v, i) => v + m2[i])
      captura?.residual.push(x.slice())
    })

    const f = layerNorm(x, this.lnfG, this.lnfB)
    const logits = linear(this.tok, null, f, V)
    estado.t++
    return logits
  }

  /** "Lente dos logits": o que o modelo diria se parasse neste ponto do fluxo residual. */
  lente(x: Float32Array): Float32Array {
    return linear(this.tok, null, layerNorm(x, this.lnfG, this.lnfB), this.c.vocab)
  }

  /** Cosseno entre os vetores de posição 0..n-1. */
  similaridadePosicoes(n: number): Float32Array {
    const D = this.c.dim, out = new Float32Array(n * n)
    const norma = (i: number) => Math.sqrt(this.pos.subarray(i * D, (i + 1) * D).reduce((s, v) => s + v * v, 0))
    const nr = Array.from({ length: n }, (_, i) => norma(i))
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      let s = 0
      for (let d = 0; d < D; d++) s += this.pos[i * D + d] * this.pos[j * D + d]
      out[i * n + j] = s / (nr[i] * nr[j])
    }
    return out
  }

  /** Processa uma sequência inteira; devolve os logits do último token. */
  preencher(estado: Estado, ids: number[], capturas?: Captura[], ab: Ablacao = {}): Float32Array {
    let l: Float32Array = new Float32Array(this.c.vocab)
    for (const id of ids) {
      const cap = capturas ? { atencao: [], residual: [] } : undefined
      l = this.passo(estado, id, cap, ab)
      if (cap) capturas!.push(cap)
    }
    return l
  }
}

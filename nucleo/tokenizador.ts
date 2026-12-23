/** Tokenizador BPE por caracteres. Espelha treino/tokenizador.py. */

export const PADRAO = / ?\p{L}+| ?\p{N}| ?[^\s\p{L}\p{N}]+|\n|[ \t]+(?!\S)|[ \t]+|\s/gu
export const ESPECIAIS = ['<unk>', '<|fim|>', '<|usuario|>', '<|assistente|>']

export type DadosTokenizador = { vocab: string[]; fusoes: [string, string][]; especiais: string[] }

export function preTokenizar(texto: string): string[] {
  return texto.normalize('NFC').match(PADRAO) ?? []
}

export type PassoBPE = { fusao: [string, string] | null; pedacos: string[] }

export class Tokenizador {
  readonly vocab: string[]
  readonly id = new Map<string, number>()
  private rank = new Map<string, number>()
  private cache = new Map<string, number[]>()

  constructor(readonly dados: DadosTokenizador) {
    this.vocab = dados.vocab
    dados.vocab.forEach((t, i) => this.id.set(t, i))
    dados.fusoes.forEach(([a, b], i) => this.rank.set(a + '\u0000' + b, i))
  }

  get tamanho() { return this.vocab.length }

  /** Todos os passos de fusão de um pré-token: usado para animar o BPE. */
  passos(p: string): PassoBPE[] {
    let s = [...p].map((c) => (this.id.has(c) ? c : '<unk>'))
    const passos: PassoBPE[] = [{ fusao: null, pedacos: s }]
    while (s.length > 1) {
      let melhor = Infinity, k = -1
      for (let j = 0; j < s.length - 1; j++) {
        const r = this.rank.get(s[j] + '\u0000' + s[j + 1])
        if (r !== undefined && r < melhor) { melhor = r; k = j }
      }
      if (k < 0) break
      const fusao: [string, string] = [s[k], s[k + 1]]
      s = [...s.slice(0, k), s[k] + s[k + 1], ...s.slice(k + 2)]
      passos.push({ fusao, pedacos: s })
    }
    return passos
  }

  private palavra(p: string): number[] {
    const c = this.cache.get(p)
    if (c) return c
    const pass = this.passos(p)
    const ids = pass[pass.length - 1].pedacos.map((t) => this.id.get(t) ?? 0)
    if (this.cache.size < 50_000) this.cache.set(p, ids)
    return ids
  }

  codificar(texto: string): number[] {
    const ids: number[] = []
    for (const parte of texto.split(/(<\|fim\|>|<\|usuario\|>|<\|assistente\|>)/)) {
      if (!parte) continue
      if (ESPECIAIS.includes(parte) && this.id.has(parte)) { ids.push(this.id.get(parte)!); continue }
      for (const p of preTokenizar(parte)) ids.push(...this.palavra(p))
    }
    return ids
  }

  decodificar(ids: number[]): string {
    return ids.map((i) => this.vocab[i] ?? '').join('')
  }
}

/** Treino de BPE pequeno, para rodar ao vivo na página (cap. 15). */
export function treinarBPE(textos: string[], fusoesMax: number): { fusoes: [string, string][]; vocab: string[] } {
  const contagem = new Map<string, number>()
  for (const t of textos) for (const p of preTokenizar(t)) contagem.set(p, (contagem.get(p) ?? 0) + 1)
  const seqs = [...contagem.keys()].map((p) => [...p])
  const freqs = [...contagem.values()]
  const vocab = [...new Set(seqs.flat())].sort()
  const fusoes: [string, string][] = []
  for (let f = 0; f < fusoesMax; f++) {
    const pares = new Map<string, number>()
    seqs.forEach((s, i) => { for (let j = 0; j < s.length - 1; j++) { const k = s[j] + '\u0000' + s[j + 1]; pares.set(k, (pares.get(k) ?? 0) + freqs[i]) } })
    let melhor = '', n = 1
    for (const [k, v] of pares) if (v > n || (v === n && melhor && k > melhor)) { melhor = k; n = v }
    if (!melhor) break
    const [a, b] = melhor.split('\u0000') as [string, string]
    fusoes.push([a, b]); vocab.push(a + b)
    for (let i = 0; i < seqs.length; i++) {
      const s = seqs[i], out: string[] = []
      for (let j = 0; j < s.length; j++) {
        if (j < s.length - 1 && s[j] === a && s[j + 1] === b) { out.push(a + b); j++ } else out.push(s[j])
      }
      seqs[i] = out
    }
  }
  return { fusoes, vocab }
}

/** Como escolher o próximo token a partir dos logits (cap. 26). */

export function softmax(logits: ArrayLike<number>, temperatura = 1): Float64Array {
  const n = logits.length
  const p = new Float64Array(n)
  let max = -Infinity
  for (let i = 0; i < n; i++) max = Math.max(max, logits[i] / temperatura)
  let soma = 0
  for (let i = 0; i < n; i++) { p[i] = Math.exp(logits[i] / temperatura - max); soma += p[i] }
  for (let i = 0; i < n; i++) p[i] /= soma
  return p
}

/** Gerador pseudoaleatório com semente (mulberry32), para resultados reprodutíveis. */
export function aleatorio(semente: number) {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type OpcoesAmostra = { temperatura: number; topK?: number; topP?: number; proibidos?: number[] }

/** Probabilidades finais depois de temperatura, top-k e top-p. */
export function distribuicao(logits: ArrayLike<number>, o: OpcoesAmostra): Float64Array {
  const l = Float64Array.from(logits as ArrayLike<number>)
  for (const i of o.proibidos ?? []) l[i] = -Infinity
  if (o.temperatura <= 0) {
    let k = 0
    for (let i = 1; i < l.length; i++) if (l[i] > l[k]) k = i
    const p = new Float64Array(l.length); p[k] = 1; return p
  }
  const p = softmax(l, o.temperatura)
  const ordem = Array.from(p.keys()).sort((a, b) => p[b] - p[a])
  const manter = new Set<number>()
  let acum = 0
  for (let r = 0; r < ordem.length; r++) {
    if (o.topK && r >= o.topK) break
    manter.add(ordem[r]); acum += p[ordem[r]]
    if (o.topP && o.topP < 1 && acum >= o.topP) break
  }
  let soma = 0
  for (let i = 0; i < p.length; i++) { if (!manter.has(i)) p[i] = 0; soma += p[i] }
  for (let i = 0; i < p.length; i++) p[i] /= soma
  return p
}

export function sortear(p: ArrayLike<number>, rand: () => number): number {
  let r = rand(), i = 0
  for (; i < p.length - 1; i++) { r -= p[i]; if (r <= 0) return i }
  return i
}

/** Os k índices mais prováveis, em ordem. */
export function maiores(p: ArrayLike<number>, k: number): number[] {
  return Array.from({ length: p.length }, (_, i) => i).sort((a, b) => p[b] - p[a]).slice(0, k)
}

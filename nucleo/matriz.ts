/** Vetores e matrizes pequenos, para os capítulos da Parte 2. */

export type Vetor = number[]
export type Matriz = number[][]

export const forma = (m: Matriz): [number, number] => [m.length, m[0]?.length ?? 0]

export function produtoEscalar(a: Vetor, b: Vetor): number {
  if (a.length !== b.length) throw new Error(`tamanhos diferentes: ${a.length} e ${b.length}`)
  return a.reduce((s, v, i) => s + v * b[i], 0)
}

export const norma = (a: Vetor) => Math.sqrt(produtoEscalar(a, a))

/** Cosseno do ângulo entre dois vetores: 1 = mesma direção, 0 = perpendiculares, −1 = opostos. */
export function cosseno(a: Vetor, b: Vetor): number {
  const n = norma(a) * norma(b)
  return n === 0 ? 0 : produtoEscalar(a, b) / n
}

export function multiplicar(A: Matriz, B: Matriz): Matriz {
  const [m, n] = forma(A)
  const [n2, p] = forma(B)
  if (n !== n2) throw new Error(`não encaixa: ${m}×${n} vezes ${n2}×${p}`)
  return Array.from({ length: m }, (_, i) => Array.from({ length: p }, (_, j) => {
    let s = 0
    for (let k = 0; k < n; k++) s += A[i][k] * B[k][j]
    return s
  }))
}

/** Matriz vezes vetor: cada linha da matriz é um neurônio. */
export const aplicar = (W: Matriz, x: Vetor, b?: Vetor): Vetor =>
  W.map((linha, i) => produtoEscalar(linha, x) + (b ? b[i] : 0))

export const transpor = (A: Matriz): Matriz => A[0].map((_, j) => A.map((l) => l[j]))

/** Cada passo da multiplicação A·B: célula (i, j), termo k e a soma parcial. */
export type PassoMatmul = { i: number; j: number; k: number; parcial: number }
export function passosMatmul(A: Matriz, B: Matriz): PassoMatmul[] {
  const [m, n] = forma(A)
  const p = forma(B)[1]
  const passos: PassoMatmul[] = []
  for (let i = 0; i < m; i++) for (let j = 0; j < p; j++) {
    let s = 0
    for (let k = 0; k < n; k++) { s += A[i][k] * B[k][j]; passos.push({ i, j, k, parcial: s }) }
  }
  return passos
}

export const relu = (v: Vetor) => v.map((x) => Math.max(0, x))

export function softmax(v: Vetor): Vetor {
  const m = Math.max(...v)
  const e = v.map((x) => Math.exp(x - m))
  const s = e.reduce((a, b) => a + b, 0)
  return e.map((x) => x / s)
}

/** Formas de tensores: multiplicação de matrizes nas duas últimas dimensões. */
export function formaMatmul(a: number[], b: number[]): number[] | null {
  if (a.length < 2 || b.length < 2) return null
  if (a[a.length - 1] !== b[b.length - 2]) return null
  const loteA = a.slice(0, -2), loteB = b.slice(0, -2)
  const n = Math.max(loteA.length, loteB.length)
  const lote: number[] = []
  for (let i = 0; i < n; i++) {
    const x = loteA[loteA.length - n + i] ?? 1, y = loteB[loteB.length - n + i] ?? 1
    if (x !== y && x !== 1 && y !== 1) return null
    lote.push(Math.max(x, y))
  }
  return [...lote, a[a.length - 2], b[b.length - 1]]
}

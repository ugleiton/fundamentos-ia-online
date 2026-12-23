/** Atenção com vetores pequenos, para fazer a conta inteira na página (Parte 5). */
import { multiplicar, softmax, transpor, type Matriz } from './matriz'

export type PassosAtencao = {
  Q: Matriz; K: Matriz; V: Matriz
  notas: Matriz        // Q·Kᵀ
  escaladas: Matriz    // ÷ √d
  pesos: Matriz        // softmax por linha (com máscara, se pedida)
  saida: Matriz        // pesos·V
}

/** X: uma linha por token. Devolve cada etapa da atenção de uma cabeça. */
export function atencao(X: Matriz, Wq: Matriz, Wk: Matriz, Wv: Matriz, causal = false): PassosAtencao {
  const Q = multiplicar(X, Wq), K = multiplicar(X, Wk), V = multiplicar(X, Wv)
  const d = K[0].length
  const notas = multiplicar(Q, transpor(K))
  const escaladas = notas.map((l) => l.map((v) => v / Math.sqrt(d)))
  const pesos = escaladas.map((l, i) => softmax(l.map((v, j) => (causal && j > i ? -Infinity : v))))
  const saida = multiplicar(pesos, V)
  return { Q, K, V, notas, escaladas, pesos, saida }
}

/** Mistura simples (sem Q, K, V): cada token vira a média ponderada dos vetores, pesos por produto escalar. */
export function misturar(X: Matriz, alvo: number, temperatura = 1) {
  const notas = X.map((x) => x.reduce((s, v, k) => s + v * X[alvo][k], 0) / temperatura)
  const pesos = softmax(notas)
  const saida = X[0].map((_, k) => X.reduce((s, x, j) => s + pesos[j] * x[k], 0))
  return { pesos, saida }
}

/** Vetores de posição senoidais (o desenho clássico, do artigo original do Transformer). */
export function posicaoSenoidal(pos: number, d: number): number[] {
  return Array.from({ length: d }, (_, i) => {
    const f = 1 / 10000 ** ((2 * Math.floor(i / 2)) / d)
    return i % 2 === 0 ? Math.sin(pos * f) : Math.cos(pos * f)
  })
}

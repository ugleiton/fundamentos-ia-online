// k vizinhos mais próximos: nada é treinado; a decisão é uma votação entre os exemplos guardados.
import { aleatorio } from './amostragem'

export type Ponto = { x: number; y: number; classe: 0 | 1 }

export function distancia(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/** Os k exemplos mais perto de q, do mais perto para o mais longe. */
export function vizinhos(pontos: Ponto[], q: { x: number; y: number }, k: number) {
  return pontos
    .map((p, i) => ({ i, p, d: distancia(p, q) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k)
}

/** Votos de cada classe entre os k vizinhos e a classe vencedora (empate: a do vizinho mais perto). */
export function votar(pontos: Ponto[], q: { x: number; y: number }, k: number) {
  const vs = vizinhos(pontos, q, k)
  const votos = [0, 0]
  for (const v of vs) votos[v.p.classe]++
  const classe: 0 | 1 = votos[0] === votos[1] ? vs[0].p.classe : votos[0] > votos[1] ? 0 : 1
  return { vizinhos: vs, votos, classe }
}

/** Fração de acertos ao classificar `teste` usando `treino` como memória. */
export function acerto(treino: Ponto[], teste: Ponto[], k: number) {
  let ok = 0
  for (const t of teste) if (votar(treino, t, k).classe === t.classe) ok++
  return teste.length ? ok / teste.length : 0
}

/**
 * Frutas sintéticas num plano 0..1: x = tamanho, y = quão alaranjada é a casca.
 * Classe 0 = limão (pequeno, verde), classe 1 = laranja (grande, alaranjada).
 * Uma parte vem trocada, como erros de anotação, para o k = 1 ter o que decorar.
 */
export function frutas(n: number, semente: number, ruido = 0.12): Ponto[] {
  const r = aleatorio(semente)
  const normal = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r())
  const lim = (v: number) => Math.min(0.97, Math.max(0.03, v))
  return Array.from({ length: n }, (_, i) => {
    const classe = (i % 2) as 0 | 1
    const cx = classe ? 0.64 : 0.36, cy = classe ? 0.64 : 0.36
    const rotulo = (r() < ruido ? 1 - classe : classe) as 0 | 1
    return { x: lim(cx + normal() * 0.15), y: lim(cy + normal() * 0.15), classe: rotulo }
  })
}

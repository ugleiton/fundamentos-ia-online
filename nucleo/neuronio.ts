/** Contas de um neurônio isolado. Separadas do desenho para poderem ser testadas. */

export type Ativacao = 'degrau' | 'sigmoide' | 'tanh' | 'relu' | 'identidade'

export const degrau = (z: number) => (z >= 0 ? 1 : 0)
export const sigmoide = (z: number) => 1 / (1 + Math.exp(-z))
export const relu = (z: number) => Math.max(0, z)
export const tanh = (z: number) => Math.tanh(z)

export function ativar(z: number, f: Ativacao): number {
  switch (f) {
    case 'degrau': return degrau(z)
    case 'sigmoide': return sigmoide(z)
    case 'tanh': return tanh(z)
    case 'relu': return relu(z)
    default: return z
  }
}

/** Derivada de cada ativação, escrita em função de z. */
export function derivada(z: number, f: Ativacao): number {
  switch (f) {
    case 'degrau': return 0
    case 'sigmoide': { const s = sigmoide(z); return s * (1 - s) }
    case 'tanh': { const t = Math.tanh(z); return 1 - t * t }
    case 'relu': return z > 0 ? 1 : 0
    default: return 1
  }
}

/** Soma ponderada: z = b + Σ xᵢ·wᵢ. */
export function somaPonderada(x: number[], w: number[], b: number): number {
  if (x.length !== w.length) throw new Error(`x tem ${x.length} valores e w tem ${w.length}`)
  let z = b
  for (let i = 0; i < x.length; i++) z += x[i] * w[i]
  return z
}

/** Cada passo que o computador dá para calcular a soma ponderada. */
export type PassoConta = { i: number; produto: number; acumulado: number }
export function passosDaSoma(x: number[], w: number[], b: number): PassoConta[] {
  const passos: PassoConta[] = [{ i: -1, produto: 0, acumulado: b }]
  let acc = b
  for (let i = 0; i < x.length; i++) {
    acc += x[i] * w[i]
    passos.push({ i, produto: x[i] * w[i], acumulado: acc })
  }
  return passos
}

export function neuronio(x: number[], w: number[], b: number, f: Ativacao = 'degrau') {
  const z = somaPonderada(x, w, b)
  return { z, saida: ativar(z, f) }
}

/** Formata número no padrão brasileiro, com sinal de menos tipográfico. */
export function br(v: number, casas = 1): string {
  const t = (Math.abs(v) < 0.5 * 10 ** -casas ? 0 : v).toFixed(casas)
  return t.replace('.', ',').replace(/^-/, '−')
}

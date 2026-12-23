/**
 * Conferência aproximada de compassos em notação ABC (a mesma de treino/notacao_abc.py).
 * Mede se cada compasso interno (sem o primeiro e o último) tem a duração que a fórmula pede.
 */

type Fr = [number, number]
const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : Math.abs(a))
const fr = (n: number, d: number): Fr => { const g = mdc(n, d) || 1; return [n / g, d / g] }
const soma = (a: Fr, b: Fr) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1])
const mult = (a: Fr, b: Fr) => fr(a[0] * b[0], a[1] * b[1])
const igual = (a: Fr, b: Fr) => a[0] * b[1] === b[0] * a[1]

const NOTA = String.raw`(\^{1,2}|_{1,2}|=)?([A-Ga-gzx])[,']*(\d*)(\/*)(\d*)`

function fracao(t: string): Fr | null {
  const m = t.match(/^\s*(\d+)\/(\d+)\s*$/)
  if (m) return fr(+m[1], +m[2])
  if (t.trim() === 'C') return [1, 1]
  if (t.trim() === 'C|') return [1, 1]
  return null
}

export type Compasso = { texto: string; duracao: Fr; certo: boolean }
export type Conferencia = { alvo: Fr; compassos: Compasso[]; certos: number; total: number }

export function conferirCompassos(abc: string): Conferencia | null {
  let L: Fr | null = null, M: Fr | null = null
  const corpo: string[] = []
  for (const l of abc.split('\n')) {
    if (l.startsWith('L:')) L = fracao(l.slice(2))
    else if (l.startsWith('M:')) M = fracao(l.slice(2))
    else if (!/^[A-Za-z]:/.test(l)) corpo.push(l)
  }
  if (!L || !M) return null
  const alvo = fr(M[0] * L[1], M[1] * L[0])
  let texto = corpo.join(' ')
  texto = texto.replace(/\{[^}]*\}/g, '')
  texto = texto.replace(/\[[0-9]/g, ' ')
  texto = texto.replace(/\[[A-Za-z]:[^\]]*\]/g, ' ')
  texto = texto.replace(/\[([^\][:|]*?)\]/g, (_, dentro: string) => dentro.match(new RegExp(NOTA))?.[0] ?? '')
  const partes = texto.split(/\|+|:\||\|:|::/).filter((c) => c.replace(/[ :1234]/g, '') !== '')
  const internos = partes.slice(1, -1)
  const compassos = internos.map((c): Compasso => {
    let total: Fr = [0, 1], tupla: Fr = [1, 1], resto = 0
    for (const m of c.matchAll(new RegExp(String.raw`\((\d)|` + NOTA, 'g'))) {
      if (m[1]) {
        const p = +m[1]
        const q = ({ 2: 3, 3: 2, 4: 3, 6: 2, 8: 3 } as Record<number, number>)[p] ?? p - 1
        tupla = fr(q, p); resto = p
        continue
      }
      let num = m[4] ? +m[4] : 1, den = 1
      if (m[5]) den = m[6] ? +m[6] : 2 ** m[5].length
      let dur = fr(num, den)
      if (resto > 0) { dur = mult(dur, tupla); resto-- }
      total = soma(total, dur)
    }
    return { texto: c.trim(), duracao: total, certo: igual(total, alvo) }
  })
  return { alvo, compassos, certos: compassos.filter((c) => c.certo).length, total: compassos.length }
}

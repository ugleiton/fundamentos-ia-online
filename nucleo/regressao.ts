/** Contas dos capítulos 9, 10 e 13: erro de uma reta e ajuste de polinômios. */

export const ESTUDO = {
  horas: [1, 2, 3, 4, 5, 6, 7, 8],
  notas: [2.1, 3.9, 4.2, 6.1, 6.4, 8.2, 8.0, 9.6],
}

export function erroQuadraticoMedio(w: number, b: number, xs = ESTUDO.horas, ys = ESTUDO.notas) {
  return xs.reduce((s, x, i) => s + (w * x + b - ys[i]) ** 2, 0) / xs.length
}
export function erroAbsolutoMedio(w: number, b: number, xs = ESTUDO.horas, ys = ESTUDO.notas) {
  return xs.reduce((s, x, i) => s + Math.abs(w * x + b - ys[i]), 0) / xs.length
}
/** Gradiente do erro quadrático médio em relação a w e b. */
export function gradienteEQM(w: number, b: number, xs = ESTUDO.horas, ys = ESTUDO.notas) {
  let gw = 0, gb = 0
  xs.forEach((x, i) => { const e = w * x + b - ys[i]; gw += 2 * e * x; gb += 2 * e })
  return { gw: gw / xs.length, gb: gb / xs.length }
}
/** Melhor reta pelos mínimos quadrados (fórmula fechada). */
export function melhorReta(xs = ESTUDO.horas, ys = ESTUDO.notas) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n
  let num = 0, den = 0
  xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2 })
  const w = num / den
  return { w, b: my - w * mx }
}

/** Resolve (XᵀX + λI)c = Xᵀy por eliminação de Gauss. */
export function ajustarPolinomio(xs: number[], ys: number[], grau: number, lambda = 1e-8): number[] {
  const n = grau + 1
  const A = Array.from({ length: n }, () => new Array(n + 1).fill(0))
  xs.forEach((x, k) => {
    const pot = Array.from({ length: n }, (_, i) => x ** i)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) A[i][j] += pot[i] * pot[j]
      A[i][n] += pot[i] * ys[k]
    }
  })
  for (let i = 0; i < n; i++) A[i][i] += lambda
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r
    ;[A[c], A[p]] = [A[p], A[c]]
    for (let r = 0; r < n; r++) {
      if (r === c) continue
      const f = A[r][c] / A[c][c]
      for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]
    }
  }
  return A.map((l, i) => l[n] / l[i])
}
export const avaliarPolinomio = (c: number[], x: number) => c.reduce((s, ci, i) => s + ci * x ** i, 0)

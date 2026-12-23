import { describe, expect, it } from 'vitest'
import { Valor } from '../nucleo/autograd'
import { conjunto, MLP } from '../nucleo/mlp'

describe('autograd', () => {
  it('aplica a regra da cadeia num neurônio com perda quadrática', () => {
    const x = new Valor(2), w = new Valor(-0.5), b = new Valor(0.3), y = 1
    const a = w.mult(x).soma(b).sigmoide()
    const L = a.menos(y).quadrado()
    L.backward()
    const s = 1 / (1 + Math.exp(-(-0.5 * 2 + 0.3)))
    const dLdz = 2 * (s - y) * s * (1 - s)
    expect(w.grad).toBeCloseTo(dLdz * 2, 10)
    expect(b.grad).toBeCloseTo(dLdz, 10)
    expect(x.grad).toBeCloseTo(dLdz * -0.5, 10)
  })
  it('soma gradientes quando um valor é usado duas vezes', () => {
    const a = new Valor(3)
    const c = a.mult(a)
    c.backward()
    expect(a.grad).toBe(6)
  })
})

describe('MLP', () => {
  it('confere o backpropagation com diferenças finitas', () => {
    const rede = new MLP([2, 3, 1], 'tanh', 5)
    const xs = [[0.3, -0.7], [0.9, 0.1]], ys = [1, 0]
    const perda = () => xs.reduce((s, x, n) => {
      const p = rede.prever(x)
      return s - (ys[n] * Math.log(p) + (1 - ys[n]) * Math.log(1 - p))
    }, 0) / xs.length
    // gradiente numérico de um peso da primeira camada
    const W = rede.camadas[0].W, h = 1e-6, w0 = W[1]
    W[1] = w0 + h; const mais = perda()
    W[1] = w0 - h; const menos = perda()
    W[1] = w0
    const numerico = (mais - menos) / (2 * h)
    const { gW } = rede.gradientes(xs, ys)
    expect(gW[0][1]).toBeCloseTo(numerico, 6)
  })
  it('aprende o XOR', () => {
    const pts = conjunto('xor', 120, 0.05)
    const rede = new MLP([2, 8, 1], 'tanh', 2)
    for (let i = 0; i < 400; i++) rede.passo(pts.map((p) => [p.x, p.y]), pts.map((p) => p.classe), 0.03)
    const acerto = pts.filter((p) => (rede.prever([p.x, p.y]) > 0.5 ? 1 : 0) === p.classe).length / pts.length
    expect(acerto).toBeGreaterThan(0.9)
  })
})

import { ajustarPolinomio, avaliarPolinomio, erroQuadraticoMedio, gradienteEQM, melhorReta } from '../nucleo/regressao'
describe('regressão', () => {
  it('a melhor reta tem gradiente zero', () => {
    const { w, b } = melhorReta()
    const g = gradienteEQM(w, b)
    expect(Math.abs(g.gw) + Math.abs(g.gb)).toBeLessThan(1e-9)
    expect(erroQuadraticoMedio(w, b)).toBeLessThan(erroQuadraticoMedio(w + 0.1, b))
  })
  it('polinômio de grau 2 recupera uma parábola', () => {
    const xs = [-1, -0.5, 0, 0.5, 1], ys = xs.map((x) => 1 - 2 * x + 3 * x * x)
    const c = ajustarPolinomio(xs, ys, 2)
    expect(avaliarPolinomio(c, 0.3)).toBeCloseTo(1 - 0.6 + 0.27, 6)
  })
})

/**
 * Autograd escalar: cada número lembra de onde veio, e o backward reparte a
 * "culpa" (o gradiente) de trás para a frente pela regra da cadeia.
 */

export class Valor {
  grad = 0
  private _volta: () => void = () => {}

  constructor(
    public dado: number,
    readonly filhos: Valor[] = [],
    readonly op = '',
    public rotulo = '',
  ) {}

  static de(v: number | Valor) { return v instanceof Valor ? v : new Valor(v) }

  soma(o: number | Valor) {
    const b = Valor.de(o)
    const s = new Valor(this.dado + b.dado, [this, b], '+')
    s._volta = () => { this.grad += s.grad; b.grad += s.grad }
    return s
  }
  mult(o: number | Valor) {
    const b = Valor.de(o)
    const s = new Valor(this.dado * b.dado, [this, b], '×')
    s._volta = () => { this.grad += b.dado * s.grad; b.grad += this.dado * s.grad }
    return s
  }
  menos(o: number | Valor) { return this.soma(Valor.de(o).mult(-1)) }
  quadrado() {
    const s = new Valor(this.dado ** 2, [this], '²')
    s._volta = () => { this.grad += 2 * this.dado * s.grad }
    return s
  }
  sigmoide() {
    const v = 1 / (1 + Math.exp(-this.dado))
    const s = new Valor(v, [this], 'σ')
    s._volta = () => { this.grad += v * (1 - v) * s.grad }
    return s
  }
  tanh() {
    const v = Math.tanh(this.dado)
    const s = new Valor(v, [this], 'tanh')
    s._volta = () => { this.grad += (1 - v * v) * s.grad }
    return s
  }
  relu() {
    const s = new Valor(Math.max(0, this.dado), [this], 'ReLU')
    s._volta = () => { this.grad += (this.dado > 0 ? 1 : 0) * s.grad }
    return s
  }

  /** Ordem topológica: cada nó aparece depois de todos os que o produziram. */
  ordem(): Valor[] {
    const vistos = new Set<Valor>(), lista: Valor[] = []
    const visitar = (v: Valor) => {
      if (vistos.has(v)) return
      vistos.add(v)
      v.filhos.forEach(visitar)
      lista.push(v)
    }
    visitar(this)
    return lista
  }

  /** Backward completo; devolve a ordem em que os nós receberam o gradiente. */
  backward(): Valor[] {
    const ordem = this.ordem()
    ordem.forEach((v) => { v.grad = 0 })
    this.grad = 1
    const volta = [...ordem].reverse()
    volta.forEach((v) => v._volta())
    return volta
  }
}

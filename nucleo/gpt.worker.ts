/// <reference lib="webworker" />
/**
 * Roda o GPT fora da linha principal, para a página não travar.
 * Mantém o estado (cache de chaves e valores) e reaproveita o prefixo comum
 * entre chamadas: digitar uma letra a mais não recalcula a frase inteira.
 */
import { distribuicao, aleatorio, sortear, maiores, softmax, type OpcoesAmostra } from './amostragem'
import { GPT, type Captura, type Estado } from './gpt'

let gpt: GPT | null = null
let estado: Estado | null = null
let feitos: number[] = []
let ultimos: Float32Array | null = null

function avancar(ids: number[], capturas?: Captura[]) {
  if (!gpt) throw new Error('modelo não carregado')
  let comum = 0
  if (!capturas) while (comum < feitos.length && comum < ids.length && feitos[comum] === ids[comum]) comum++
  if (!estado || comum < feitos.length || capturas) { estado = gpt.novoEstado(); feitos = []; comum = 0 }
  const corte = Math.max(0, ids.length - gpt.c.contexto)
  if (corte > 0 && feitos.length === 0) ids = ids.slice(corte)
  for (let i = feitos.length; i < ids.length; i++) {
    const cap: Captura | undefined = capturas ? { atencao: [], residual: [] } : undefined
    ultimos = gpt.passo(estado, ids[i], cap)
    if (cap) capturas!.push(cap)
    feitos.push(ids[i])
  }
  return ultimos!
}

type Msg =
  | { id: number; tipo: 'carregar'; base: string; nome: string }
  | { id: number; tipo: 'proximos'; ids: number[]; k: number; temperatura?: number }
  | { id: number; tipo: 'gerar'; ids: number[]; n: number; opcoes: OpcoesAmostra; semente: number; parar: number[] }
  | { id: number; tipo: 'raiox'; ids: number[] }
  | { id: number; tipo: 'parar' }

let cancelado = 0

self.onmessage = async (e: MessageEvent<Msg>) => {
  const m = e.data
  const responder = (dados: object) => (self as unknown as Worker).postMessage({ id: m.id, ...dados })
  try {
    if (m.tipo === 'carregar') {
      gpt = await GPT.carregar(m.base, m.nome, (f) => responder({ progresso: f }))
      estado = null; feitos = []
      responder({ pronto: true, config: gpt.c, parametros: gpt.manifesto.parametros })
    } else if (m.tipo === 'proximos') {
      const l = avancar(m.ids)
      const p = softmax(l, m.temperatura ?? 1)
      const top = maiores(p, m.k)
      responder({ fim: true, top: top.map((i) => ({ id: i, p: p[i], logit: l[i] })) })
    } else if (m.tipo === 'gerar') {
      const meu = ++cancelado
      const rand = aleatorio(m.semente)
      let ids = [...m.ids]
      for (let k = 0; k < m.n; k++) {
        if (meu !== cancelado) return
        if (ids.length >= gpt!.c.contexto) { responder({ fim: true, motivo: 'contexto' }); return }
        const l = avancar(ids)
        const p = distribuicao(l, m.opcoes)
        const prox = sortear(p, rand)
        const top = maiores(p, 5).map((i) => ({ id: i, p: p[i] }))
        ids = [...ids, prox]
        responder({ token: prox, p: p[prox], top })
        if (m.parar.includes(prox)) break
        if (k % 4 === 3) await new Promise((r) => setTimeout(r, 0))
      }
      responder({ fim: true })
    } else if (m.tipo === 'raiox') {
      const caps: Captura[] = []
      const l = avancar(m.ids, caps)
      const p = softmax(l)
      responder({ fim: true, capturas: caps, top: maiores(p, 8).map((i) => ({ id: i, p: p[i] })) })
      estado = null; feitos = []
    } else if (m.tipo === 'parar') {
      cancelado++
      responder({ fim: true })
    }
  } catch (err) {
    responder({ erro: String(err) })
  }
}

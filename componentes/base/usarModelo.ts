import { onBeforeUnmount, ref, shallowRef } from 'vue'
import { withBase } from 'vitepress'
import { Tokenizador } from '@nucleo/tokenizador'
import type { Ablacao, ConfigGPT } from '@nucleo/gpt'
import type { OpcoesAmostra } from '@nucleo/amostragem'

/** Tamanho aproximado de cada modelo, mostrado antes do download. */
export const MODELOS = {
  historias: { titulo: 'modelo de histórias', mb: 6.1, tokenizador: 'tokenizador-historias.json' },
  conversa: { titulo: 'modelo de conversa', mb: 6.1, tokenizador: 'tokenizador-historias.json' },
  musica: { titulo: 'modelo de música', mb: 2.8, tokenizador: 'tokenizador-musica.json' },
  codigo: { titulo: 'modelo de código', mb: 5.0, tokenizador: 'tokenizador-codigo.json' },
} as const
export type NomeModelo = keyof typeof MODELOS

type Resposta = { id: number; progresso?: number; pronto?: boolean; fim?: boolean; erro?: string; [k: string]: unknown }

/** Liga a página a um GPT rodando num Web Worker. */
export function usarModelo(nome: NomeModelo) {
  const estado = ref<'parado' | 'baixando' | 'pronto' | 'erro'>('parado')
  const progresso = ref(0)
  const erro = ref('')
  const config = shallowRef<ConfigGPT>()
  const tok = shallowRef<Tokenizador>()
  let worker: Worker | null = null
  let proxId = 1
  const espera = new Map<number, (r: Resposta) => void>()

  function enviar(msg: object, cada?: (r: Resposta) => void): Promise<Resposta> {
    const id = proxId++
    return new Promise((ok, falha) => {
      espera.set(id, (r) => {
        if (r.erro) { espera.delete(id); falha(new Error(r.erro)); return }
        if (r.fim || r.pronto) { espera.delete(id); ok(r); return }
        cada?.(r)
      })
      // JSON tira os proxies reativos do Vue, que o postMessage não consegue copiar.
      worker!.postMessage({ id, ...JSON.parse(JSON.stringify(msg)) })
    })
  }

  async function carregar() {
    if (estado.value === 'pronto' || estado.value === 'baixando') return
    estado.value = 'baixando'
    try {
      const base = withBase('/modelos/')
      worker = new Worker(new URL('../../nucleo/gpt.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (e: MessageEvent<Resposta>) => espera.get(e.data.id)?.(e.data)
      const [dadosTok, r] = await Promise.all([
        fetch(base + MODELOS[nome].tokenizador).then((x) => x.json()),
        enviar({ tipo: 'carregar', base, nome }, (x) => { if (x.progresso !== undefined) progresso.value = x.progresso }),
      ])
      tok.value = new Tokenizador(dadosTok)
      config.value = r.config as ConfigGPT
      estado.value = 'pronto'
    } catch (e) {
      erro.value = String(e); estado.value = 'erro'
    }
  }

  const proximos = (ids: number[], k = 10, temperatura = 1) =>
    enviar({ tipo: 'proximos', ids, k, temperatura }).then((r) => r.top as { id: number; p: number; logit: number }[])

  function gerar(ids: number[], n: number, opcoes: OpcoesAmostra, aoToken: (t: { token: number; p: number; top: { id: number; p: number }[] }) => void, parar: number[] = [1], semente = Math.floor(Math.random() * 1e9)) {
    return enviar({ tipo: 'gerar', ids, n, opcoes, semente, parar }, (r) => { if (r.token !== undefined) aoToken(r as never) })
  }
  const parar = () => (worker ? enviar({ tipo: 'parar' }) : Promise.resolve())
  type Top = { id: number; p: number }[]
  const raiox = (ids: number[]) => enviar({ tipo: 'raiox', ids }) as Promise<Resposta & { capturas: { atencao: Float32Array[][]; residual: Float32Array[] }[]; top: Top; lente: Top[] }>
  const ablacao = (ids: number[], ab: Ablacao, n = 12) => enviar({ tipo: 'ablacao', ids, ablacao: ab, n }) as Promise<Resposta & { normas: number[]; top: Top; gerados: number[] }>
  const logits = (ids: number[]) => enviar({ tipo: 'logits', ids }).then((r) => r.logits as Float32Array)
  const posicoes = (n: number) => enviar({ tipo: 'posicoes', n }).then((r) => r.sim as Float32Array)

  onBeforeUnmount(() => worker?.terminate())
  return { estado, progresso, erro, config, tok, carregar, proximos, gerar, parar, raiox, ablacao, posicoes, logits, info: MODELOS[nome] }
}

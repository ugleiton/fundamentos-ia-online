import { onBeforeUnmount, ref } from 'vue'

export type ResultadoPython = { testes: (boolean | string)[]; erro: string | null }

/** Python (Pyodide) num worker; reinicia o worker se o código passar do tempo. */
export function usarPython(limiteMs = 3000) {
  const estado = ref<'parado' | 'baixando' | 'pronto' | 'erro'>('parado')
  let worker: Worker | null = null
  let id = 0
  const novo = () => new Worker(new URL('../../nucleo/python.worker.ts', import.meta.url), { type: 'module' })

  function pedir(msg: object, limite?: number): Promise<{ resultado?: ResultadoPython; erro?: string; tempo?: true }> {
    const meu = ++id
    return new Promise((ok) => {
      const t = limite ? setTimeout(() => { worker?.terminate(); worker = null; estado.value = 'parado'; ok({ tempo: true }) }, limite) : undefined
      worker!.onmessage = (e) => { if (e.data.id === meu) { clearTimeout(t); ok(e.data) } }
      worker!.postMessage({ id: meu, ...msg })
    })
  }
  async function carregar() {
    if (estado.value === 'pronto') return
    estado.value = 'baixando'
    worker = novo()
    const r = await pedir({ tipo: 'carregar' })
    estado.value = r.erro ? 'erro' : 'pronto'
  }
  async function rodar(codigo: string, nome: string, testes: string[]) {
    if (estado.value !== 'pronto') await carregar()
    const r = await pedir({ tipo: 'rodar', codigo, nome, testes }, limiteMs)
    if (r.tempo) { await carregar(); return { testes: [], erro: `Passou de ${limiteMs / 1000} s: provavelmente um laço que não termina.` } }
    return r.resultado ?? { testes: [], erro: r.erro ?? 'erro desconhecido' }
  }
  onBeforeUnmount(() => worker?.terminate())
  return { estado, carregar, rodar }
}

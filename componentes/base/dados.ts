import { withBase } from 'vitepress'

/** Busca um JSON de /modelos uma vez só, compartilhado entre componentes. */
const cache = new Map<string, Promise<unknown>>()
export function carregarJSON<T>(arquivo: string): Promise<T> {
  if (!cache.has(arquivo)) cache.set(arquivo, fetch(withBase('/modelos/' + arquivo)).then((r) => {
    if (!r.ok) throw new Error(`${arquivo}: ${r.status}`)
    return r.json()
  }))
  return cache.get(arquivo) as Promise<T>
}

/** Cor estável para cada token (pela posição no vocabulário). */
export function corToken(id: number, alfa = 0.22) {
  const h = (id * 137.508) % 360
  return `hsla(${h}, 70%, 55%, ${alfa})`
}

/** Mostra espaços e quebras de linha de um token. */
export const visivel = (t: string) => t.replace(/ /g, '·').replace(/\n/g, '↵')

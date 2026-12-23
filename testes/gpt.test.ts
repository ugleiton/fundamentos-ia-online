import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GPT, lerPesos, type Manifesto } from '../nucleo/gpt'

// Confere o GPT em TypeScript contra as saídas que o PyTorch gravou no treino.
const pasta = 'livro/public/modelos/'
const modelos = ['historias', 'conversa', 'musica', 'codigo'].filter((n) => existsSync(`${pasta}${n}.json`))

describe.each(modelos.length ? modelos : ['(nenhum modelo exportado)'])('GPT %s', (nome) => {
  it.skipIf(!modelos.length)('reproduz os logits e a geração gulosa do PyTorch', () => {
    const m: Manifesto = JSON.parse(readFileSync(`${pasta}${nome}.json`, 'utf8'))
    const buf = readFileSync(`${pasta}${nome}.bin`)
    const gpt = new GPT(m, lerPesos(m, buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)))
    for (const ref of m.referencias.slice(0, 2)) {
      const e = gpt.novoEstado()
      const l = gpt.preencher(e, ref.ids)
      ref.logits_inicio.forEach((v, i) => expect(l[i]).toBeCloseTo(v, 2))
      let prox = l.indexOf(Math.max(...l))
      expect(prox).toBe(ref.argmax)
      const gerado = [prox]
      for (let k = 1; k < ref.gulosa.length; k++) {
        const lk = gpt.passo(e, prox)
        prox = lk.indexOf(Math.max(...lk)); gerado.push(prox)
      }
      expect(gerado).toEqual(ref.gulosa)
    }
  })
})

describe.each(modelos.length ? modelos : ['(nenhum)'])('tokenizador do modelo %s', (nome) => {
  it.skipIf(!modelos.length)('codifica os prompts como o Python', async () => {
    const { Tokenizador } = await import('../nucleo/tokenizador')
    const m: Manifesto & { prompts?: string[] } = JSON.parse(readFileSync(`${pasta}${nome}.json`, 'utf8'))
    if (!m.prompts || !m.tokenizador) return
    const t = new Tokenizador(JSON.parse(readFileSync(`${pasta}${m.tokenizador}`, 'utf8')))
    m.prompts.forEach((p, i) => expect(t.codificar(p)).toEqual(m.referencias[i].ids))
  })
})

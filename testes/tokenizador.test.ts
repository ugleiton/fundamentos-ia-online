import { describe, expect, it } from 'vitest'
import { preTokenizar, Tokenizador, treinarBPE } from '../nucleo/tokenizador'

describe('tokenizador', () => {
  it('pré-tokeniza com o espaço grudado na palavra seguinte', () => {
    expect(preTokenizar('Era uma vez, 12 gatos.\n  oi')).toEqual(['Era', ' uma', ' vez', ',', ' 1', '2', ' gatos', '.', '\n', ' ', ' oi'])
  })
  it('treina, codifica e decodifica de volta', () => {
    const textos = ['o gato comeu o rato', 'o rato comeu o queijo', 'o gato dormiu']
    const { fusoes, vocab } = treinarBPE(textos, 12)
    const t = new Tokenizador({ vocab: ['<unk>', '<|fim|>', ...vocab], fusoes, especiais: ['<unk>', '<|fim|>'] })
    const ids = t.codificar('o gato comeu<|fim|>')
    expect(ids).toContain(1)
    expect(t.decodificar(ids)).toBe('o gato comeu<|fim|>')
    expect(t.passos(' gato').length).toBeGreaterThan(1)
  })
})

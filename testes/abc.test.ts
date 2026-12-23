import { readFileSync, existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { conferirCompassos } from '../nucleo/abc'

describe('conferência de compassos ABC', () => {
  it('conta durações com L:1/8', () => {
    const r = conferirCompassos('L:1/8\nM:6/8\nK:D\nA | def gfe | d2 A FDD | d3 d2 | fga |')!
    expect(r.total).toBe(3)
    expect(r.compassos.map((c) => c.certo)).toEqual([true, true, false])
  })
  it('trata tercinas e meias notas', () => {
    const r = conferirCompassos('L:1/8\nM:2/4\nK:C\nC | (3ABc d/e/f | G4 | c |')!
    expect(r.compassos.map((c) => c.certo)).toEqual([true, true])
  })
  const arq = 'livro/public/modelos/amostra-melodias.json'
  it.skipIf(!existsSync(arq))('bate com o Python nas melodias de amostra (626 de 705)', () => {
    const ms: string[] = JSON.parse(readFileSync(arq, 'utf8')).melodias
    let ok = 0, tot = 0
    for (const m of ms) { const r = conferirCompassos(m); if (r) { ok += r.certos; tot += r.total } }
    expect([ok, tot]).toEqual([626, 705])
  })
})

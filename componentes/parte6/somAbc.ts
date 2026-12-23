import type { AudioTracks, AudioTrackNoteItem } from 'abcjs'

/**
 * Toca as notas de uma partitura com um sintetizador simples do próprio navegador
 * (Web Audio), sem baixar amostras de instrumentos.
 */
export function tocar(audio: AudioTracks, aoNota: (inicio: number | null) => void, aoFim: () => void) {
  const ctx = new AudioContext()
  const segInteira = 240 / (audio.tempo || 120)
  const notas = audio.tracks.flat().filter((n): n is AudioTrackNoteItem => n.cmd === 'note')
  const t0 = ctx.currentTime + 0.1
  const mestre = ctx.createGain()
  mestre.gain.value = 0.18
  mestre.connect(ctx.destination)
  const timers: ReturnType<typeof setTimeout>[] = []
  for (const n of notas) {
    const ini = t0 + n.start * segInteira
    const dur = Math.max(0.05, n.duration * segInteira * 0.92)
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = 440 * 2 ** ((n.pitch - 69) / 12)
    env.gain.setValueAtTime(0, ini)
    env.gain.linearRampToValueAtTime((n.volume || 80) / 127, ini + 0.015)
    env.gain.exponentialRampToValueAtTime(0.001, ini + dur)
    osc.connect(env).connect(mestre)
    osc.start(ini); osc.stop(ini + dur + 0.02)
    timers.push(setTimeout(() => aoNota(n.startChar), (ini - ctx.currentTime) * 1000))
  }
  const fim = notas.length ? Math.max(...notas.map((n) => n.start + n.duration)) * segInteira : 0
  timers.push(setTimeout(() => { aoNota(null); aoFim(); ctx.close() }, (fim + 0.3) * 1000))
  return () => { timers.forEach(clearTimeout); aoNota(null); ctx.close() }
}

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

// Um tensor desenhado como cubinhos. Gira, muda de forma e se deixa fatiar.
type Preset = { nome: string; forma: number[]; eixos: string[]; exemplo: string }
const presets: Preset[] = [
  { nome: 'Escalar', forma: [], eixos: [], exemplo: 'Uma temperatura: 23,5.' },
  { nome: 'Vetor', forma: [4], eixos: ['posição'], exemplo: 'As 4 entradas de um neurônio.' },
  { nome: 'Matriz', forma: [3, 4], eixos: ['linha', 'coluna'], exemplo: 'Os pesos de uma camada: 3 neurônios, 4 entradas cada.' },
  { nome: 'Tensor 3D', forma: [3, 4, 4], eixos: ['canal', 'linha', 'coluna'], exemplo: 'Uma imagem colorida 4×4: um "andar" para cada cor (vermelho, verde, azul).' },
  { nome: 'Frases', forma: [2, 4, 3], eixos: ['frase', 'palavra', 'traço'], exemplo: '2 frases, 4 palavras cada, cada palavra descrita por 3 números.' },
]
const p = ref(3)
const preset = computed(() => presets[p.value])
const giro = ref(35)
const eixoFatia = ref(-1)
const indiceFatia = ref(0)
watch(p, () => { eixoFatia.value = -1; indiceFatia.value = 0 })

// Completa a forma para 3 dimensões (profundidade, linhas, colunas).
const f3 = computed(() => {
  const f = preset.value.forma
  return [f.length >= 3 ? f[0] : 1, f.length >= 2 ? f[f.length - 2] : 1, f.length >= 1 ? f[f.length - 1] : 1]
})
const numeros = computed(() => f3.value.reduce((a, b) => a * b, 1))
const fatiada = computed(() => {
  if (eixoFatia.value < 0) return null
  const f = [...preset.value.forma]
  f.splice(eixoFatia.value, 1)
  return f
})
const naFatia = (d: number, l: number, c: number) => {
  if (eixoFatia.value < 0) return false
  const n = preset.value.forma.length
  const idx3 = [d, l, c].slice(3 - n)
  return idx3[eixoFatia.value] === indiceFatia.value
}

// Projeção: gira em torno do eixo vertical e inclina 25° para ver o topo.
const T = 26
const cubos = computed(() => {
  const [D, L, C] = f3.value
  const a = (giro.value * Math.PI) / 180, inc = (25 * Math.PI) / 180
  const proj = (x: number, y: number, z: number) => {
    const xr = x * Math.cos(a) - z * Math.sin(a)
    const zr = x * Math.sin(a) + z * Math.cos(a)
    return { X: xr, Y: y * Math.cos(inc) - zr * Math.sin(inc), Z: zr * Math.cos(inc) + y * Math.sin(inc) }
  }
  const lista = []
  for (let d = 0; d < D; d++) for (let l = 0; l < L; l++) for (let c = 0; c < C; c++) {
    const x0 = (c - C / 2) * T, y0 = (l - L / 2) * T, z0 = (d - D / 2) * T * 1.15
    const v = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]
      .map(([i, j, k]) => proj(x0 + i * T * 0.86, y0 + j * T * 0.86, z0 + k * T * 0.86))
    const faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]]
      .map((fc) => ({ pts: fc.map((i) => v[i]), z: fc.reduce((s, i) => s + v[i].Z, 0) / 4 }))
    lista.push({ d, l, c, faces, z: v.reduce((s, q) => s + q.Z, 0) / 8, fatia: naFatia(d, l, c) })
  }
  return lista.sort((a, b) => b.z - a.z)
})
const cor = (d: number) => {
  if (preset.value.nome === 'Tensor 3D') return ['#e5484d', '#30a46c', '#3e63dd'][d] ?? '#888'
  return 'var(--c-entrada)'
}
const fmt = (f: number[]) => '(' + f.join(', ') + (f.length === 1 ? ',' : '') + ')'
</script>

<template>
  <div>
    <div class="abas" role="tablist">
      <button v-for="(pr, i) in presets" :key="pr.nome" role="tab" type="button" :aria-selected="p === i" :class="{ on: p === i }" @click="p = i">{{ pr.nome }}</button>
    </div>
    <p class="exemplo">{{ preset.exemplo }}</p>
    <div class="layout">
      <svg viewBox="-170 -150 340 300" role="img" :aria-label="`Tensor de forma ${fmt(preset.forma)}`">
        <g v-for="(cb, k) in cubos" :key="k" :opacity="eixoFatia >= 0 && !cb.fatia ? 0.18 : 1">
          <polygon v-for="(fc, j) in [...cb.faces].sort((a, b) => b.z - a.z)" :key="j"
                   :points="fc.pts.map((q) => `${q.X},${q.Y}`).join(' ')"
                   :fill="cb.fatia ? 'var(--c-saida)' : cor(cb.d)" :fill-opacity="0.35 + 0.1 * j"
                   stroke="var(--vp-c-bg)" stroke-width="1" />
        </g>
      </svg>
      <div class="painel">
        <div class="forma">
          <span>forma</span><b>{{ fmt(preset.forma) }}</b>
          <span>dimensões</span><b>{{ preset.forma.length }}</b>
          <span>números guardados</span><b>{{ numeros }}</b>
        </div>
        <ul v-if="preset.forma.length" class="eixos">
          <li v-for="(e, i) in preset.eixos" :key="e">eixo {{ i }}: <b>{{ e }}</b> ({{ preset.forma[i] }})</li>
        </ul>
        <Slider v-model="giro" rotulo="Girar" :min="-80" :max="80" :passo="1" :casas="0" sufixo="°" />
        <template v-if="preset.forma.length >= 2">
          <label class="fat">Fatiar pelo eixo
            <select v-model.number="eixoFatia">
              <option :value="-1">nenhum</option>
              <option v-for="(e, i) in preset.eixos" :key="e" :value="i">{{ i }} ({{ e }})</option>
            </select>
          </label>
          <Slider v-if="eixoFatia >= 0" v-model="indiceFatia" rotulo="Qual fatia" :min="0" :max="preset.forma[eixoFatia] - 1" :passo="1" :casas="0" />
          <p v-if="fatiada" class="res">Fatia escolhida: forma <b>{{ fmt(fatiada) }}</b>. Fatiar tira uma dimensão.</p>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.abas { display: flex; flex-wrap: wrap; gap: 6px; }
.abas button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 4px 12px; font-size: 13.5px; background: var(--vp-c-bg); }
.abas button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.exemplo { color: var(--vp-c-text-2); margin: 8px 0; }
.layout { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: center; }
svg { width: 100%; max-height: 300px; }
.forma { display: grid; grid-template-columns: auto 1fr; gap: 2px 12px; font-size: 14px; }
.forma span { color: var(--vp-c-text-2); }
.forma b { font-family: var(--vp-font-family-mono); color: var(--c-saida); }
.eixos { font-size: 13.5px; margin: 8px 0; padding-left: 18px; }
.fat { display: flex; gap: 8px; align-items: center; font-size: 14px; margin: 8px 0; }
select { border: 1px solid var(--exp-borda); border-radius: 6px; padding: 2px 6px; background: var(--vp-c-bg); }
.res { font-size: 14px; background: var(--c-saida-soft); border-radius: 8px; padding: 6px 10px; }
@media (max-width: 680px) { .layout { grid-template-columns: 1fr; } }
</style>

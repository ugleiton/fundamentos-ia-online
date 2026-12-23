<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { carregarJSON } from '../base/dados'

// Uma melodia real, como texto e como partitura, lado a lado.
const melodias = shallowRef<string[]>([])
const i = ref(0)
const tocandoChar = ref<number | null>(null)
onMounted(async () => {
  try { melodias.value = (await carregarJSON<{ melodias: string[] }>('amostra-melodias.json')).melodias.filter((m) => m.length < 420) } catch { /* sem dados */ }
})
const abc = computed(() => melodias.value[i.value] ?? '')
type Tipo = 'cab' | 'nota' | 'dur' | 'barra' | 'acid' | 'outro'
const tipo = (c: string, naCab: boolean): Tipo =>
  naCab ? 'cab' : /[A-Ga-gz]/.test(c) ? 'nota' : /[0-9/]/.test(c) ? 'dur' : /[|:\]\[]/.test(c) ? 'barra' : /[\^_=,']/.test(c) ? 'acid' : 'outro'
const chars = computed(() => {
  const out: { c: string; t: Tipo; pos: number }[] = []
  let linha = 0
  ;[...abc.value].forEach((c, pos) => { out.push({ c, t: tipo(c, linha < 3 && c !== '\n'), pos }); if (c === '\n') linha++ })
  return out
})
</script>

<template>
  <div v-if="abc">
    <div class="topo">
      <button type="button" @click="i = (i + 1) % melodias.length">Outra melodia</button>
      <span class="leg"><i class="cab">cabeçalho</i> <i class="nota">nota</i> <i class="dur">duração</i> <i class="acid">acidente/oitava</i> <i class="barra">barra de compasso</i></span>
    </div>
    <pre class="abc"><span v-for="x in chars" :key="x.pos" :class="[x.t, { agora: x.pos === tocandoChar }]">{{ x.c }}</span></pre>
    <Partitura :abc="abc" @nota="tocandoChar = $event" />
  </div>
  <p v-else>Carregando melodias…</p>
</template>

<style scoped>
.topo { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 8px; }
.topo button { border: 1px solid var(--exp-borda); border-radius: 8px; padding: 4px 12px; background: var(--vp-c-bg); font-size: 14px; }
.leg { font-size: 12.5px; display: flex; flex-wrap: wrap; gap: 6px; }
.leg i { font-style: normal; padding: 1px 6px; border-radius: 4px; }
.abc { font-family: var(--vp-font-family-mono); font-size: 13.5px; line-height: 1.6; white-space: pre-wrap; word-break: break-all; background: var(--vp-c-bg); border: 1px solid var(--exp-borda); border-radius: 8px; padding: 10px; margin: 0 0 10px; }
.cab { color: var(--vp-c-text-2); background: var(--vp-c-bg-soft); }
.nota { color: var(--c-entrada); font-weight: 700; }
.dur { color: var(--c-pos); }
.acid { color: var(--c-saida); }
.barra { color: var(--c-neg); font-weight: 700; }
.leg .nota { background: var(--c-entrada-soft); } .leg .dur { background: var(--c-pos-soft); } .leg .acid { background: var(--c-saida-soft); } .leg .barra { background: var(--c-neg-soft); }
.agora { background: #d0640d; color: #fff; border-radius: 2px; }
</style>

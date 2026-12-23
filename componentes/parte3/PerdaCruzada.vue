<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'

// Quanto custa dar a probabilidade p para a resposta certa?
const p = ref(0.7)
const cruzada = computed(() => -Math.log(p.value))
const quadratica = computed(() => (1 - p.value) ** 2)
const W = 460, H = 220, M = 34
const px = (v: number) => M + v * (W - 2 * M)
const py = (v: number) => H - M - (v / 5) * (H - 2 * M)
const curva = (f: (x: number) => number) => {
  const pts = []
  for (let i = 1; i <= 200; i++) { const x = i / 200; pts.push(`${px(x).toFixed(1)},${py(Math.min(5, f(x))).toFixed(1)}`) }
  return 'M' + pts.join(' L')
}
</script>

<template>
  <div>
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="`Probabilidade ${br(p, 2)}: perda ${br(cruzada, 2)}`">
      <line :x1="M" :y1="py(0)" :x2="W - M" :y2="py(0)" class="eixo" />
      <line :x1="M" :y1="py(0)" :x2="M" :y2="M - 10" class="eixo" />
      <text :x="W - M" :y="py(0) + 26" text-anchor="end" class="rot">probabilidade dada à resposta certa</text>
      <text v-for="v in [0, 0.25, 0.5, 0.75, 1]" :key="v" :x="px(v)" :y="py(0) + 14" text-anchor="middle" class="tick">{{ br(v, 2) }}</text>
      <text v-for="v in [1, 2, 3, 4, 5]" :key="v" :x="M - 6" :y="py(v) + 4" text-anchor="end" class="tick">{{ v }}</text>
      <path :d="curva((x) => -Math.log(x))" class="c1" />
      <path :d="curva((x) => (1 - x) ** 2)" class="c2" />
      <circle :cx="px(p)" :cy="py(Math.min(5, cruzada))" r="6" fill="var(--c-neg)" />
      <circle :cx="px(p)" :cy="py(quadratica)" r="5" fill="var(--c-neutro)" />
    </svg>
    <Slider v-model="p" rotulo="Certeza na resposta certa" cor="saida" :min="0.01" :max="0.99" :passo="0.01" :casas="2" />
    <div class="leg">
      <span><i class="l1" /> entropia cruzada: <b>{{ br(cruzada, 2) }}</b></span>
      <span><i class="l2" /> erro quadrático: <b>{{ br(quadratica, 2) }}</b></span>
    </div>
  </div>
</template>

<style scoped>
svg { width: 100%; max-width: 520px; display: block; margin: 0 auto; }
.eixo { stroke: var(--vp-c-text-3); }
.rot { font-size: 12px; fill: var(--vp-c-text-2); }
.tick { font-size: 11px; fill: var(--vp-c-text-3); }
.c1 { fill: none; stroke: var(--c-neg); stroke-width: 3; }
.c2 { fill: none; stroke: var(--c-neutro); stroke-width: 2.5; stroke-dasharray: 6 4; }
.leg { display: flex; gap: 20px; flex-wrap: wrap; font-size: 14px; }
.leg b { font-family: var(--vp-font-family-mono); }
.leg i { display: inline-block; width: 18px; height: 3px; vertical-align: middle; margin-right: 4px; }
.l1 { background: var(--c-neg); } .l2 { background: var(--c-neutro); }
</style>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { br } from '@nucleo/neuronio'

// Descida do gradiente numa curva com um vale raso e um fundo.
const f = (w: number) => 0.08 * (w - 1.5) ** 2 * (w + 2) ** 2 + 0.3 * w + 1.5
const d = (w: number) => (f(w + 1e-5) - f(w - 1e-5)) / 2e-5
const w = ref(-3.2)
const lr = ref(0.1)
const trilha = ref<number[]>([-3.2])
const rolando = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

function passo() {
  const novo = w.value - lr.value * d(w.value)
  w.value = Math.max(-3.6, Math.min(3.0, Number.isFinite(novo) ? novo : w.value))
  trilha.value = [...trilha.value.slice(-40), w.value]
}
function rolar() {
  if (rolando.value) { rolando.value = false; clearInterval(timer); return }
  rolando.value = true
  timer = setInterval(() => { passo(); if (Math.abs(d(w.value)) < 1e-3) { rolando.value = false; clearInterval(timer) } }, 350)
}
function inicio(v: number) { w.value = v; trilha.value = [v] }
onBeforeUnmount(() => clearInterval(timer))

const W = 520, H = 250, M = 30
const px = (v: number) => M + ((v + 3.6) / 6.6) * (W - 2 * M)
const py = (v: number) => H - M - (v / 7.2) * (H - 2 * M)
const curva = computed(() => {
  const p = []
  for (let i = 0; i <= 200; i++) { const v = -3.6 + (6.6 * i) / 200; p.push(`${px(v).toFixed(1)},${py(Math.min(7.2, f(v))).toFixed(1)}`) }
  return 'M' + p.join(' L')
})
const inclinacao = computed(() => d(w.value))
const proximo = computed(() => w.value - lr.value * inclinacao.value)
</script>

<template>
  <div>
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="`Peso ${br(w, 2)}, erro ${br(f(w), 2)}`">
      <path :d="curva" class="curva" />
      <line :x1="M" :y1="H - M" :x2="W - M" :y2="H - M" class="eixo" />
      <text :x="W - M" :y="H - 8" text-anchor="end" class="rot">peso w</text>
      <text :x="M" :y="M - 8" class="rot">erro</text>
      <polyline :points="trilha.map((v) => `${px(v)},${py(Math.min(7.2, f(v)))}`).join(' ')" class="trilha" />
      <line :x1="px(w - 0.6)" :y1="py(f(w) - 0.6 * inclinacao)" :x2="px(w + 0.6)" :y2="py(f(w) + 0.6 * inclinacao)" class="tangente" />
      <line :x1="px(w)" :y1="H - M + 2" :x2="px(Math.max(-3.6, Math.min(3.0, proximo)))" :y2="H - M + 2" class="passo" marker-end="url(#seta-passo)" />
      <defs><marker id="seta-passo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--c-pos)" /></marker></defs>
      <circle :cx="px(w)" :cy="py(Math.min(7.2, f(w)))" r="9" class="bola" />
    </svg>
    <div class="botoes">
      <button type="button" @click="passo">Dar um passo</button>
      <button type="button" @click="rolar">{{ rolando ? '❚❚ Parar' : '▶ Descer sozinho' }}</button>
      <button type="button" @click="inicio(-3.2)">Começar à esquerda</button>
      <button type="button" @click="inicio(2.6)">Começar à direita</button>
    </div>
    <Slider v-model="lr" rotulo="Taxa de aprendizado" :min="0.01" :max="1.2" :passo="0.01" :casas="2" />
    <div class="leitura">
      <span>peso: <b>{{ br(w, 2) }}</b></span>
      <span>erro: <b>{{ br(f(w), 3) }}</b></span>
      <span>inclinação: <b>{{ br(inclinacao, 3) }}</b></span>
      <span>próximo passo: {{ br(w, 2) }} − {{ br(lr, 2) }} × ({{ br(inclinacao, 2) }}) = <b>{{ br(proximo, 2) }}</b></span>
    </div>
  </div>
</template>

<style scoped>
svg { width: 100%; display: block; }
.curva { fill: none; stroke: var(--vp-c-text-2); stroke-width: 3; }
.eixo { stroke: var(--vp-c-text-3); }
.rot { font-size: 12px; fill: var(--vp-c-text-2); }
.trilha { fill: none; stroke: var(--c-saida); stroke-width: 2; stroke-dasharray: 3 3; }
.tangente { stroke: var(--c-neg); stroke-width: 2.5; }
.passo { stroke: var(--c-pos); stroke-width: 3; }
.bola { fill: var(--c-saida); stroke: var(--vp-c-bg); stroke-width: 2; }
.botoes { display: flex; gap: 8px; flex-wrap: wrap; margin: 8px 0; }
.botoes button { border: 1px solid var(--exp-borda); border-radius: 8px; padding: 4px 12px; background: var(--vp-c-bg); font-size: 14px; }
.botoes button:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.leitura { display: flex; gap: 6px 18px; flex-wrap: wrap; font-size: 13.5px; font-family: var(--vp-font-family-mono); }
</style>

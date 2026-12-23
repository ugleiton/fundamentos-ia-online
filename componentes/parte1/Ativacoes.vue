<script setup lang="ts">
import { computed, ref } from 'vue'
import { ativar, br, derivada, type Ativacao } from '@nucleo/neuronio'

const props = withDefaults(defineProps<{ inicial?: Ativacao; mostrarInclinacao?: boolean }>(), { inicial: 'degrau', mostrarInclinacao: true })
const funcoes: { id: Ativacao; nome: string; desc: string }[] = [
  { id: 'degrau', nome: 'Degrau', desc: 'Interruptor: 0 ou 1, nada no meio.' },
  { id: 'sigmoide', nome: 'Sigmoide', desc: 'Dimmer: vai suavemente de 0 a 1. Lê-se como "chance".' },
  { id: 'tanh', nome: 'Tangente hiperbólica', desc: 'Como a sigmoide, mas de −1 a 1, centrada no zero.' },
  { id: 'relu', nome: 'ReLU', desc: 'Corta o negativo e deixa o positivo passar. A mais usada em redes grandes.' },
]
const f = ref<Ativacao>(props.inicial)
const z = ref(-0.1)
const saida = computed(() => ativar(z.value, f.value))
const inclinacao = computed(() => derivada(z.value, f.value))

// Gráfico: z de -6 a 6 no eixo x, saída de -1,2 a 2 (ou até 6 na ReLU).
const W = 520, H = 240, M = 30
const yMax = computed(() => (f.value === 'relu' ? 6 : 1.2))
const yMin = computed(() => (f.value === 'tanh' ? -1.2 : f.value === 'relu' ? -0.5 : -0.2))
const px = (v: number) => M + ((v + 6) / 12) * (W - 2 * M)
const py = (v: number) => H - M - ((v - yMin.value) / (yMax.value - yMin.value)) * (H - 2 * M)
const curva = computed(() => {
  const pts: string[] = []
  for (let i = 0; i <= 240; i++) {
    const v = -6 + (12 * i) / 240
    pts.push(`${px(v).toFixed(1)},${py(ativar(v, f.value)).toFixed(1)}`)
  }
  return 'M' + pts.join(' L')
})
const tangente = computed(() => {
  const d = 1.4
  return { x1: px(z.value - d), y1: py(saida.value - inclinacao.value * d), x2: px(z.value + d), y2: py(saida.value + inclinacao.value * d) }
})
</script>

<template>
  <div>
    <div class="abas" role="tablist">
      <button v-for="fn in funcoes" :key="fn.id" role="tab" type="button" :aria-selected="f === fn.id" :class="{ on: f === fn.id }" @click="f = fn.id">{{ fn.nome }}</button>
    </div>
    <p class="desc">{{ funcoes.find((x) => x.id === f)!.desc }}</p>
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="`Para z = ${br(z)}, a saída é ${br(saida, 2)}`">
      <line :x1="M" :y1="py(0)" :x2="W - M" :y2="py(0)" class="eixo" />
      <line :x1="px(0)" :y1="M - 10" :x2="px(0)" :y2="H - M" class="eixo" />
      <text :x="W - M" :y="py(0) - 8" text-anchor="end" class="rot">z (soma)</text>
      <text :x="px(0) + 6" :y="M" class="rot">saída</text>
      <template v-for="v in [-6, -4, -2, 2, 4, 6]" :key="v">
        <text :x="px(v)" :y="py(0) + 16" text-anchor="middle" class="tick">{{ v }}</text>
      </template>
      <line v-if="f !== 'relu'" :x1="M" :y1="py(1)" :x2="W - M" :y2="py(1)" class="guia" />
      <text v-if="f !== 'relu'" :x="M - 4" :y="py(1) + 4" text-anchor="end" class="tick">1</text>
      <path :d="curva" class="curva" />
      <line v-if="mostrarInclinacao" v-bind="tangente" class="tangente" />
      <line :x1="px(z)" :y1="py(0)" :x2="px(z)" :y2="py(saida)" class="guia2" />
      <circle :cx="px(z)" :cy="py(saida)" r="7" class="ponto" />
    </svg>
    <Slider v-model="z" rotulo="Soma z" :min="-6" :max="6" :passo="0.1" cor="entrada" />
    <div class="leitura">
      <span>saída: <b class="t-saida">{{ br(saida, 3) }}</b></span>
      <span v-if="mostrarInclinacao">inclinação neste ponto: <b>{{ br(inclinacao, 3) }}</b></span>
    </div>
  </div>
</template>

<style scoped>
.abas { display: flex; flex-wrap: wrap; gap: 6px; }
.abas button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 4px 12px; font-size: 13.5px; background: var(--vp-c-bg); }
.abas button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.desc { margin: 8px 0; color: var(--vp-c-text-2); }
svg { width: 100%; max-width: 560px; display: block; margin: 0 auto; }
.eixo { stroke: var(--vp-c-text-3); stroke-width: 1.5; }
.guia { stroke: var(--vp-c-text-3); stroke-dasharray: 4 4; }
.guia2 { stroke: var(--c-entrada); stroke-dasharray: 3 3; }
.curva { fill: none; stroke: var(--c-saida); stroke-width: 3; }
.tangente { stroke: var(--c-neg); stroke-width: 2.5; stroke-dasharray: 6 4; }
.ponto { fill: var(--c-saida); stroke: var(--vp-c-bg); stroke-width: 2; }
.rot { font-size: 12.5px; fill: var(--vp-c-text-2); }
.tick { font-size: 11px; fill: var(--vp-c-text-3); }
.leitura { display: flex; gap: 22px; flex-wrap: wrap; font-family: var(--vp-font-family-mono); font-size: 14px; margin-top: 4px; }
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'

// Um neurônio com duas entradas divide o plano com uma reta: w1·x1 + w2·x2 + b = 0.
type Porta = 'E' | 'OU' | 'XOR'
const tabelas: Record<Porta, number[]> = { E: [0, 0, 0, 1], OU: [0, 1, 1, 1], XOR: [0, 1, 1, 0] }
const pontos = [[0, 0], [0, 1], [1, 0], [1, 1]]
const porta = ref<Porta>('E')
const w1 = ref(1), w2 = ref(1), b = ref(-0.5)
const tentativasXor = ref(0)

const previsto = (x1: number, x2: number) => (w1.value * x1 + w2.value * x2 + b.value >= 0 ? 1 : 0)
const acertos = computed(() => pontos.filter(([x1, x2], i) => previsto(x1, x2) === tabelas[porta.value][i]).length)
const cumprida = computed(() => acertos.value === 4)

const S = 280, M = 40
const px = (v: number) => M + ((v + 0.5) / 2) * (S - 2 * M)
const py = (v: number) => S - M - ((v + 0.5) / 2) * (S - 2 * M)

// Região onde o neurônio diz 1: polígono recortado pela reta.
const regiao = computed(() => {
  const cantos = [[-0.5, -0.5], [1.5, -0.5], [1.5, 1.5], [-0.5, 1.5]]
  const f = (p: number[]) => w1.value * p[0] + w2.value * p[1] + b.value
  const out: number[][] = []
  for (let i = 0; i < 4; i++) {
    const a = cantos[i], c = cantos[(i + 1) % 4]
    const fa = f(a), fc = f(c)
    if (fa >= 0) out.push(a)
    if ((fa >= 0) !== (fc >= 0)) {
      const t = fa / (fa - fc)
      out.push([a[0] + t * (c[0] - a[0]), a[1] + t * (c[1] - a[1])])
    }
  }
  return out.map((p) => `${px(p[0])},${py(p[1])}`).join(' ')
})

function trocar(p: Porta) {
  porta.value = p
  if (p === 'XOR') tentativasXor.value = 0
}
</script>

<template>
  <div>
    <div class="abas" role="tablist">
      <button v-for="p in (['E', 'OU', 'XOR'] as Porta[])" :key="p" role="tab" type="button" :aria-selected="porta === p" :class="{ on: porta === p }" @click="trocar(p)">
        {{ p === 'XOR' ? 'OU exclusivo (XOR)' : p }}
      </button>
    </div>
    <Missao :cumprida="cumprida">
      <template v-if="porta === 'E'">Separe os pontos de "E": só (1, 1) é 1.</template>
      <template v-else-if="porta === 'OU'">Separe os pontos de "OU": basta um 1 para dar 1.</template>
      <template v-else>Separe os pontos do XOR: 1 quando as entradas são diferentes. (Spoiler: não dá.)</template>
    </Missao>
    <div class="layout">
      <svg :viewBox="`0 0 ${S} ${S}`" role="img" :aria-label="`${acertos} de 4 pontos certos`">
        <rect :x="px(-0.5)" :y="py(1.5)" :width="px(1.5) - px(-0.5)" :height="py(-0.5) - py(1.5)" class="fundo" />
        <polygon :points="regiao" class="zona1" />
        <line :x1="px(0)" :y1="py(-0.5)" :x2="px(0)" :y2="py(1.5)" class="eixo" />
        <line :x1="px(-0.5)" :y1="py(0)" :x2="px(1.5)" :y2="py(0)" class="eixo" />
        <text :x="px(1.5) - 4" :y="py(0) - 6" text-anchor="end" class="rot">x₁</text>
        <text :x="px(0) + 6" :y="py(1.5) + 14" class="rot">x₂</text>
        <g v-for="([x1, x2], i) in pontos" :key="i">
          <circle :cx="px(x1)" :cy="py(x2)" r="15" :class="tabelas[porta][i] ? 'um' : 'zero'" />
          <text :x="px(x1)" :y="py(x2) + 5" text-anchor="middle" class="val" :fill="tabelas[porta][i] ? '#fff' : 'var(--vp-c-text-1)'">{{ tabelas[porta][i] }}</text>
          <text v-if="previsto(x1, x2) !== tabelas[porta][i]" :x="px(x1) + 14" :y="py(x2) - 12" class="erro">✗</text>
        </g>
      </svg>
      <div class="controles">
        <Slider v-model="w1" rotulo="Peso w₁" cor="peso" :min="-3" :max="3" :passo="0.1" @update:model-value="porta === 'XOR' && tentativasXor++" />
        <Slider v-model="w2" rotulo="Peso w₂" cor="peso" :min="-3" :max="3" :passo="0.1" @update:model-value="porta === 'XOR' && tentativasXor++" />
        <Slider v-model="b" rotulo="Viés b" cor="peso" :min="-3" :max="3" :passo="0.1" @update:model-value="porta === 'XOR' && tentativasXor++" />
        <p class="placar"><b>{{ acertos }}</b> de 4 pontos do lado certo</p>
        <p class="legenda"><span class="sq um" /> a rede deveria dizer 1 · <span class="sq zona" /> região onde o neurônio diz 1</p>
        <p v-if="porta === 'XOR' && tentativasXor > 40" class="aviso">
          Não é falta de tentativa: nenhuma reta deixa (0, 1) e (1, 0) de um lado e (0, 0) e (1, 1) do outro. O texto abaixo mostra por quê.
        </p>
      </div>
    </div>
    <p class="formula">Reta: {{ br(w1) }}·x₁ {{ w2 < 0 ? '−' : '+' }} {{ br(Math.abs(w2)) }}·x₂ {{ b < 0 ? '−' : '+' }} {{ br(Math.abs(b)) }} = 0</p>
  </div>
</template>

<style scoped>
.abas { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.abas button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 4px 12px; font-size: 13.5px; background: var(--vp-c-bg); }
.abas button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.layout { display: grid; grid-template-columns: 300px 1fr; gap: 16px; align-items: center; }
svg { width: 100%; max-width: 300px; }
.fundo { fill: var(--vp-c-bg); stroke: var(--exp-borda); }
.zona1 { fill: var(--c-saida-soft); stroke: var(--c-saida); stroke-width: 2.5; }
.eixo { stroke: var(--vp-c-text-3); }
.rot { font-size: 12px; fill: var(--vp-c-text-2); }
.um { fill: var(--c-saida); }
.zero { fill: var(--vp-c-bg); stroke: var(--vp-c-text-2); stroke-width: 2; }
.val { font-size: 13px; font-weight: 700; }
.erro { font-size: 16px; font-weight: 800; fill: var(--c-neg); }
.placar { font-size: 15px; margin: 8px 0 4px; }
.legenda { font-size: 13px; color: var(--vp-c-text-2); margin: 0; }
.sq { display: inline-block; width: 12px; height: 12px; border-radius: 3px; vertical-align: -1px; }
.sq.um { background: var(--c-saida); }
.sq.zona { background: var(--c-saida-soft); border: 2px solid var(--c-saida); }
.aviso { background: var(--c-neg-soft); border-radius: 8px; padding: 8px 10px; font-size: 14px; }
.formula { text-align: center; font-family: var(--vp-font-family-mono); font-size: 14px; color: var(--vp-c-text-2); margin: 8px 0 0; }
@media (max-width: 640px) { .layout { grid-template-columns: 1fr; justify-items: center; } }
</style>

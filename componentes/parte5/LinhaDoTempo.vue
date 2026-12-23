<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { br } from '@nucleo/neuronio'
import { carregarJSON } from '../base/dados'

// O que o modelo de histórias escrevia em cada momento do treino.
type Marco = { passo: number; tokens_vistos: number; textos: string[] }
type Dados = { prompts: string[]; marcos: Marco[]; historico: { passo: number[]; treino: number[]; validacao: number[] } }
const d = shallowRef<Dados>()
const erro = ref('')
const i = ref(0)
const prompt = ref(0)
onMounted(async () => {
  try { d.value = await carregarJSON<Dados>('linha-do-tempo.json') } catch { erro.value = 'Linha do tempo ainda não disponível.' }
})
const marco = computed(() => d.value!.marcos[i.value])
const h = computed(() => d.value!.historico)
// Perda de validação no marco: exata ou interpolada entre duas medições.
// Antes da primeira medição depois do passo 0, não há como saber (a queda ali é rápida demais).
const perdaAgora = computed<number | null>(() => {
  const ps = h.value.passo, vs = h.value.validacao, p = marco.value.passo
  if (p === 0) return vs[0]
  if (p < ps[1]) return null
  for (let j = 1; j < ps.length; j++) if (ps[j] >= p) {
    const f = (p - ps[j - 1]) / (ps[j] - ps[j - 1])
    return vs[j - 1] + f * (vs[j] - vs[j - 1])
  }
  return vs[vs.length - 1]
})
const W = 560, H = 210, M = { e: 44, d: 12, t: 10, b: 40 }
const maxPasso = computed(() => h.value.passo[h.value.passo.length - 1] || 1)
// Eixo x em escala de raiz, para dar espaço ao começo, onde quase tudo acontece.
const px = (p: number) => M.e + Math.sqrt(p / maxPasso.value) * (W - M.e - M.d)
const yMax = computed(() => Math.max(...h.value.validacao, ...h.value.treino))
const py = (v: number) => M.t + (1 - v / yMax.value) * (H - M.t - M.b)
const linha = (ys: number[]) => h.value.passo.map((p, k) => `${k ? 'L' : 'M'}${px(p).toFixed(1)},${py(ys[k]).toFixed(1)}`).join('')
const ticks = computed(() => [0, 0.01, 0.05, 0.2, 0.5, 1].map((f) => Math.round(f * maxPasso.value)))
const fmtTok = (n: number) => (n >= 1e6 ? br(n / 1e6, 1) + ' milhões' : n >= 1e3 ? br(n / 1e3, 0) + ' mil' : String(n))
</script>

<template>
  <p v-if="erro" class="erro">{{ erro }}</p>
  <div v-else-if="d">
    <Slider v-model="i" rotulo="Momento do treino" :min="0" :max="d.marcos.length - 1" :passo="1" :casas="0" />
    <p class="stats">
      passo <b>{{ marco.passo.toLocaleString('pt-BR') }}</b> ·
      tokens lidos: <b>{{ fmtTok(marco.tokens_vistos) }}</b> ·
      <template v-if="perdaAgora !== null">perda: <b>{{ br(perdaAgora, 2) }}</b> (o modelo hesita entre ~<b>{{ Math.round(Math.exp(perdaAgora)).toLocaleString('pt-BR') }}</b> tokens)</template>
      <template v-else>perda: medida só a cada {{ h.passo[1] }} passos; aqui, ela está despencando</template>
    </p>
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" aria-label="Curva de perda durante o treino">
      <line v-for="t in ticks" :key="t" :x1="px(t)" :x2="px(t)" :y1="M.t" :y2="H - M.b" class="grade" />
      <text v-for="t in ticks" :key="'t' + t" :x="px(t)" :y="H - 24" text-anchor="middle" class="eixo">{{ t.toLocaleString('pt-BR') }}</text>
      <text v-for="v in [2, 4, 6, 8]" :key="'v' + v" :x="M.e - 6" :y="py(v) + 4" text-anchor="end" class="eixo">{{ v }}</text>
      <path :d="linha(h.treino)" class="treino" />
      <path :d="linha(h.validacao)" class="val" />
      <line :x1="px(marco.passo)" :x2="px(marco.passo)" :y1="M.t" :y2="H - M.b" class="agora" />
      <circle v-if="perdaAgora !== null" :cx="px(marco.passo)" :cy="py(perdaAgora)" r="5" class="ponto" />
      <text :x="W - M.d" :y="H - 1" text-anchor="end" class="eixo">passos de treino</text>
    </svg>
    <p class="leg"><i class="treino" /> perda no treino &nbsp; <i class="val" /> perda em histórias que o modelo nunca viu</p>
    <div class="abas">
      <button v-for="(p, k) in d.prompts" :key="k" type="button" :class="{ on: prompt === k }" @click="prompt = k">{{ p }}…</button>
    </div>
    <p class="texto"><b>{{ d.prompts[prompt] }}</b>{{ marco.textos[prompt].slice(d.prompts[prompt].length) }}</p>
  </div>
  <p v-else>Carregando…</p>
</template>

<style scoped>
.stats { font-size: 14px; margin: 4px 0; } .stats b { font-family: var(--vp-font-family-mono); }
svg { width: 100%; }
.grade { stroke: var(--vp-c-divider); }
.eixo { font-size: 11px; fill: var(--vp-c-text-2); font-family: var(--vp-font-family-mono); }
path { fill: none; stroke-width: 2; }
path.treino { stroke: var(--c-entrada); opacity: .7; } path.val { stroke: var(--c-saida); }
.agora { stroke: var(--c-neg); stroke-dasharray: 4 3; }
.ponto { fill: var(--c-neg); }
.leg { font-size: 12.5px; color: var(--vp-c-text-2); margin: 0 0 10px; }
.leg i { display: inline-block; width: 14px; height: 3px; vertical-align: middle; }
.leg i.treino { background: var(--c-entrada); } .leg i.val { background: var(--c-saida); }
.abas { display: flex; flex-wrap: wrap; gap: 6px; }
.abas button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 3px 12px; font-size: 13.5px; background: var(--vp-c-bg); }
.abas button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.texto { background: var(--vp-c-bg); border: 1px solid var(--exp-borda); border-radius: 8px; padding: 10px 12px; font-size: 15px; min-height: 110px; white-space: pre-wrap; }
.erro { color: var(--c-neg); }
</style>

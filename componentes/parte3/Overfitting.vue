<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { aleatorio } from '@nucleo/amostragem'
import { ajustarPolinomio, avaliarPolinomio } from '@nucleo/regressao'

// Pontos de uma curva com ruído. Poucos para treinar, muitos para conferir.
const verdade = (x: number) => Math.sin(2.6 * x) * 0.8 + 0.2 * x
function gerar(n: number, semente: number) {
  const r = aleatorio(semente)
  return Array.from({ length: n }, (_, i) => {
    const x = -1 + (2 * (i + 0.5)) / n + (r() - 0.5) * (1.6 / n)
    return { x, y: verdade(x) + (r() - 0.5) * 0.5 }
  })
}
const muitos = ref(false)
const treino = computed(() => gerar(muitos.value ? 60 : 10, 11))
const validacao = gerar(50, 99)
const grau = ref(3)

const erro = (c: number[], pts: { x: number; y: number }[]) => pts.reduce((s, p) => s + (avaliarPolinomio(c, p.x) - p.y) ** 2, 0) / pts.length
const coef = computed(() => ajustarPolinomio(treino.value.map((p) => p.x), treino.value.map((p) => p.y), grau.value))
const tabela = computed(() => Array.from({ length: 12 }, (_, g) => {
  const c = ajustarPolinomio(treino.value.map((p) => p.x), treino.value.map((p) => p.y), g + 1)
  return { g: g + 1, tr: erro(c, treino.value), va: erro(c, validacao) }
}))
const atual = computed(() => tabela.value[grau.value - 1])

const W = 420, H = 260, M = 20
const px = (x: number) => M + ((x + 1.05) / 2.1) * (W - 2 * M)
const py = (y: number) => H / 2 - y * ((H - 2 * M) / 3.4)
const curva = computed(() => {
  const p = []
  for (let i = 0; i <= 200; i++) { const x = -1.05 + (2.1 * i) / 200; p.push(`${px(x).toFixed(1)},${py(Math.max(-1.7, Math.min(1.7, avaliarPolinomio(coef.value, x)))).toFixed(1)}`) }
  return 'M' + p.join(' L')
})
// Gráfico de erros por grau (escala logarítmica para caber).
const G = { W: 300, H: 200 }
const lg = (v: number) => Math.log10(Math.max(1e-4, v))
const gx = (g: number) => 30 + ((g - 1) / 11) * (G.W - 40)
const gy = (v: number) => 10 + ((0.6 - lg(v)) / 4.6) * (G.H - 40)
</script>

<template>
  <div>
    <div class="layout">
      <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="`Grau ${grau}: erro de treino ${br(atual.tr, 3)}, de validação ${br(atual.va, 3)}`">
        <rect :x="M" :y="M" :width="W - 2 * M" :height="H - 2 * M" class="borda" />
        <circle v-for="(p, i) in validacao" :key="'v' + i" :cx="px(p.x)" :cy="py(p.y)" r="3.5" class="val" />
        <circle v-for="(p, i) in treino" :key="'t' + i" :cx="px(p.x)" :cy="py(p.y)" r="5.5" class="tr" />
        <path :d="curva" class="curva" />
      </svg>
      <svg :viewBox="`0 0 ${G.W} ${G.H}`" role="img" aria-label="Erro por complexidade">
        <polyline :points="tabela.map((t) => `${gx(t.g)},${gy(t.tr)}`).join(' ')" class="ltr" />
        <polyline :points="tabela.map((t) => `${gx(t.g)},${gy(t.va)}`).join(' ')" class="lva" />
        <line :x1="gx(grau)" y1="6" :x2="gx(grau)" :y2="G.H - 26" class="marca" />
        <text v-for="g in [1, 3, 6, 9, 12]" :key="g" :x="gx(g)" :y="G.H - 10" text-anchor="middle" class="tick">{{ g }}</text>
        <text :x="G.W - 6" :y="G.H - 22" text-anchor="end" class="tick">complexidade (grau)</text>
        <text x="30" y="20" class="tick">erro</text>
      </svg>
    </div>
    <Slider v-model="grau" rotulo="Complexidade do modelo" :min="1" :max="12" :passo="1" :casas="0" />
    <label class="chk"><input v-model="muitos" type="checkbox" /> treinar com 60 pontos em vez de 10</label>
    <div class="leg">
      <span><i class="d tr" /> treino: <b>{{ br(atual.tr, 3) }}</b></span>
      <span><i class="d val" /> validação (pontos que o modelo nunca viu): <b>{{ br(atual.va, 3) }}</b></span>
    </div>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: 1.4fr 1fr; gap: 14px; align-items: center; }
svg { width: 100%; }
.borda { fill: var(--vp-c-bg); stroke: var(--exp-borda); }
.val { fill: var(--c-neutro); fill-opacity: .45; }
.tr { fill: var(--c-entrada); stroke: #fff; stroke-width: 1.5; }
.curva { fill: none; stroke: var(--c-saida); stroke-width: 3; }
.ltr { fill: none; stroke: var(--c-entrada); stroke-width: 2.5; }
.lva { fill: none; stroke: var(--c-neg); stroke-width: 2.5; }
.marca { stroke: var(--c-saida); stroke-dasharray: 4 3; }
.tick { font-size: 11px; fill: var(--vp-c-text-3); }
.chk { display: flex; gap: 8px; align-items: center; font-size: 14px; margin: 6px 0; }
.leg { display: flex; flex-direction: column; gap: 2px; font-size: 14px; }
.leg b { font-family: var(--vp-font-family-mono); }
.d { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 4px; }
.d.tr { background: var(--c-entrada); } .d.val { background: var(--c-neg); }
@media (max-width: 720px) { .layout { grid-template-columns: 1fr; } }
</style>

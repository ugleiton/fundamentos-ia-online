<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { br } from '@nucleo/neuronio'
import { Valor } from '@nucleo/autograd'

// Um neurônio com perda quadrática, desenhado como grafo de contas.
const xv = ref(2), wv = ref(-0.5), bv = ref(0.3), yv = ref(1)
const lr = 0.5

const grafo = computed(() => {
  const x = new Valor(xv.value, [], '', 'x'), w = new Valor(wv.value, [], '', 'w'), b = new Valor(bv.value, [], '', 'b')
  const wx = w.mult(x); wx.rotulo = 'w·x'
  const z = wx.soma(b); z.rotulo = 'z'
  const a = z.sigmoide(); a.rotulo = 'a = σ(z)'
  const e = a.menos(yv.value); e.rotulo = 'a − y'
  const L = e.quadrado(); L.rotulo = 'L = (a − y)²'
  const volta = L.backward()
  return { x, w, b, wx, z, a, e, L, volta }
})

// Posições e arestas do desenho (com as derivadas locais para mostrar).
type No = { k: 'x' | 'w' | 'b' | 'wx' | 'z' | 'a' | 'e' | 'L'; cx: number; cy: number }
const nos: No[] = [
  { k: 'w', cx: 58, cy: 50 }, { k: 'x', cx: 58, cy: 140 }, { k: 'b', cx: 58, cy: 230 },
  { k: 'wx', cx: 185, cy: 95 }, { k: 'z', cx: 300, cy: 160 }, { k: 'a', cx: 418, cy: 160 },
  { k: 'e', cx: 536, cy: 160 }, { k: 'L', cx: 654, cy: 160 },
]
const pos = Object.fromEntries(nos.map((n) => [n.k, n]))
const arestas = computed(() => {
  const g = grafo.value
  const s = g.a.dado
  return [
    { de: 'w', para: 'wx', local: g.x.dado, txt: `∂(w·x)/∂w = x = ${br(g.x.dado, 2)}` },
    { de: 'x', para: 'wx', local: g.w.dado, txt: `∂(w·x)/∂x = w = ${br(g.w.dado, 2)}` },
    { de: 'wx', para: 'z', local: 1, txt: '∂z/∂(w·x) = 1' },
    { de: 'b', para: 'z', local: 1, txt: '∂z/∂b = 1' },
    { de: 'z', para: 'a', local: s * (1 - s), txt: `σ'(z) = a(1 − a) = ${br(s * (1 - s), 3)}` },
    { de: 'a', para: 'e', local: 1, txt: '∂(a − y)/∂a = 1' },
    { de: 'e', para: 'L', local: 2 * g.e.dado, txt: `∂L/∂(a − y) = 2(a − y) = ${br(2 * g.e.dado, 3)}` },
  ]
})
// Ordem do backward: da perda até as folhas.
const ordemVolta: No['k'][] = ['L', 'e', 'a', 'z', 'wx', 'b', 'w', 'x']
const passo = ref(0)
const total = ordemVolta.length + 1
const revelado = (k: string) => passo.value > 0 && ordemVolta.indexOf(k as No['k']) < passo.value
const rotulos = ['ida: só os valores', ...ordemVolta.map((k) => `volta: gradiente de ${grafo.value[k].rotulo}`)]
watch([xv, wv, bv, yv], () => { /* mantém o passo atual, recalculando os números */ })

function descer() {
  const g = grafo.value
  wv.value = Math.round((wv.value - lr * g.w.grad) * 1000) / 1000
  bv.value = Math.round((bv.value - lr * g.b.grad) * 1000) / 1000
}
const ehFolha = (k: string) => ['x', 'w', 'b'].includes(k)
</script>

<template>
  <div>
    <div class="rolagem">
      <svg viewBox="0 0 712 290" role="img" :aria-label="`Perda ${br(grafo.L.dado, 3)}; gradiente de w ${br(grafo.w.grad, 3)}`">
        <g v-for="(a, i) in arestas" :key="i">
          <line :x1="pos[a.de].cx" :y1="pos[a.de].cy" :x2="pos[a.para].cx" :y2="pos[a.para].cy" class="aresta" :class="{ volta: revelado(a.de) }" />
          <text v-if="revelado(a.de)" :x="(pos[a.de].cx + pos[a.para].cx) / 2" :y="(pos[a.de].cy + pos[a.para].cy) / 2 - 8" text-anchor="middle" class="local">× {{ br(a.local, 2) }}</text>
        </g>
        <g v-for="n in nos" :key="n.k">
          <rect :x="n.cx - 52" :y="n.cy - 30" width="104" height="60" rx="12" class="no" :class="{ folha: ehFolha(n.k), saida: n.k === 'L', ativo: revelado(n.k) }" />
          <text :x="n.cx" :y="n.cy - 12" text-anchor="middle" class="nome">{{ grafo[n.k].rotulo }}</text>
          <text :x="n.cx" :y="n.cy + 6" text-anchor="middle" class="valor">{{ br(grafo[n.k].dado, 3) }}</text>
          <text v-if="revelado(n.k)" :x="n.cx" :y="n.cy + 22" text-anchor="middle" class="grad">grad {{ br(grafo[n.k].grad, 3) }}</text>
        </g>
        <text x="58" y="282" text-anchor="middle" class="rot">alvo y = {{ br(yv, 1) }}</text>
      </svg>
    </div>
    <PassoAPasso v-model="passo" :total="total" :rotulos="rotulos" />
    <p class="explica" aria-live="polite">
      <template v-if="passo === 0">Na ida, cada caixa calcula o seu valor a partir das anteriores. Avance para começar a volta.</template>
      <template v-else-if="passo === 1">A volta começa pela perda: o gradiente de L em relação a si mesma é 1.</template>
      <template v-else>
        O gradiente de uma caixa é o gradiente da caixa seguinte vezes a derivada local (o número sobre a aresta). Isso é a <b>regra da cadeia</b>.
      </template>
    </p>
    <div class="controles">
      <Slider v-model="xv" rotulo="entrada x" cor="entrada" :min="-3" :max="3" :passo="0.1" />
      <Slider v-model="wv" rotulo="peso w" cor="peso" :min="-3" :max="3" :passo="0.01" :casas="2" />
      <Slider v-model="bv" rotulo="viés b" cor="peso" :min="-3" :max="3" :passo="0.01" :casas="2" />
      <Slider v-model="yv" rotulo="alvo y" cor="saida" :min="0" :max="1" :passo="1" :casas="0" />
    </div>
    <button type="button" class="descer" @click="descer">
      Corrigir: w ← w − {{ br(lr, 1) }}·({{ br(grafo.w.grad, 3) }}) e b ← b − {{ br(lr, 1) }}·({{ br(grafo.b.grad, 3) }})
    </button>
  </div>
</template>

<style scoped>
.rolagem { overflow-x: auto; }
svg { width: 100%; min-width: 620px; display: block; }
.aresta { stroke: var(--vp-c-text-3); stroke-width: 2; }
.aresta.volta { stroke: var(--c-neg); stroke-width: 3; }
.local { font-size: 12px; font-weight: 700; fill: var(--c-neg); font-family: var(--vp-font-family-mono); paint-order: stroke; stroke: var(--exp-fundo); stroke-width: 4px; }
.no { fill: var(--vp-c-bg); stroke: var(--vp-c-text-2); stroke-width: 1.5; }
.no.folha { stroke: var(--c-entrada); }
.no.saida { stroke: var(--c-saida); stroke-width: 2.5; }
.no.ativo { fill: var(--c-neg-soft); }
.nome { font-size: 12px; fill: var(--vp-c-text-2); }
.valor { font-size: 14px; font-weight: 700; font-family: var(--vp-font-family-mono); fill: var(--vp-c-text-1); }
.grad { font-size: 11.5px; font-weight: 700; font-family: var(--vp-font-family-mono); fill: var(--c-neg); }
.rot { font-size: 12px; fill: var(--vp-c-text-2); }
.explica { font-size: 14.5px; min-height: 2.6em; }
.descer { margin-top: 8px; width: 100%; border: 1px solid var(--c-pos); background: var(--c-pos-soft); border-radius: 8px; padding: 8px; font-family: var(--vp-font-family-mono); font-size: 13px; }
</style>

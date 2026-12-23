<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Uma rede pequena com sinais passando; a saída alterna entre texto, música e código.
const camadas = [
  { x: 60, n: 3 },
  { x: 190, n: 4 },
  { x: 310, n: 4 },
  { x: 420, n: 1 },
]
const H = 360
const ys = (n: number) => Array.from({ length: n }, (_, i) => H / 2 + (i - (n - 1) / 2) * 72)
const nos = camadas.map((c, ci) => ys(c.n).map((y, i) => ({ x: c.x, y, ci, i })))
// Pesos fixos, com sinal e força, só para o desenho.
const pseudo = (a: number, b: number) => Math.sin(a * 12.9898 + b * 78.233) * 43758.5453 % 1
const arestas = nos.slice(0, -1).flatMap((camada, ci) =>
  camada.flatMap((a) => nos[ci + 1].map((b) => {
    const r = pseudo(a.y + ci * 7, b.y + ci * 3)
    return { a, b, pos: r > -0.25, forca: 0.6 + Math.abs(r) * 2.6, atraso: (ci * 0.55 + Math.abs(r)).toFixed(2) }
  })))

const saidas = [
  { tipo: 'texto', linhas: ['Era uma vez', 'um dragão que…'] },
  { tipo: 'musica', linhas: ['♪ ♫ ♪', 'd2e fed | A3'] },
  { tipo: 'codigo', linhas: ['def soma(xs):', '  return sum(xs)'] },
]
const atual = ref(0)
let t: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  t = setInterval(() => (atual.value = (atual.value + 1) % saidas.length), 2800)
})
onBeforeUnmount(() => clearInterval(t))
</script>

<template>
  <div class="hero-ilus" aria-hidden="true">
    <svg viewBox="-50 0 690 360">
      <defs>
        <radialGradient id="hi-brilho" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="var(--c-saida)" stop-opacity=".22" />
          <stop offset="100%" stop-color="var(--c-saida)" stop-opacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="260" cy="180" rx="260" ry="175" fill="url(#hi-brilho)" />

      <!-- entradas -->
      <g class="rotulos">
        <text x="38" y="112">chuva?</text>
        <text x="38" y="184">nuvens?</text>
        <text x="38" y="256">vento?</text>
      </g>

      <line v-for="(e, k) in arestas" :key="k" :x1="e.a.x" :y1="e.a.y" :x2="e.b.x" :y2="e.b.y"
        :class="['aresta', e.pos ? 'pos' : 'neg']" :stroke-width="e.forca" :style="{ animationDelay: e.atraso + 's' }" />

      <g v-for="(camada, ci) in nos" :key="ci">
        <circle v-for="n in camada" :key="n.i" :cx="n.x" :cy="n.y" :r="ci === 3 ? 22 : 15"
          :class="['no', ci === 0 ? 'ent' : ci === 3 ? 'sai' : 'meio']" :style="{ animationDelay: (ci * 0.55 + n.i * 0.08).toFixed(2) + 's' }" />
      </g>
      <text x="420" y="187" class="sigma">Σ</text>

      <!-- saída: o próximo pedaço -->
      <path d="M444 180 C 470 180, 470 180, 492 180" class="seta" />
      <g class="cartao">
        <rect x="494" y="128" width="140" height="104" rx="14" />
        <transition name="troca" mode="out-in">
          <g :key="atual">
            <text x="508" y="152" class="tipo">{{ ['texto', 'música', 'código'][atual] }}</text>
            <text v-for="(l, i) in saidas[atual].linhas" :key="i" x="508" :y="182 + i * 24" :class="['linha', saidas[atual].tipo]">{{ l }}</text>
          </g>
        </transition>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.hero-ilus { width: 100%; max-width: 600px; margin: 0 auto; }
svg { width: 100%; height: auto; overflow: visible; }
.rotulos text { font: 600 14px var(--fonte-titulo); fill: var(--c-entrada); text-anchor: end; }
.aresta { stroke-linecap: round; opacity: .55; stroke-dasharray: 6 9; animation: fluxo 2.2s linear infinite; }
.aresta.pos { stroke: var(--c-pos); }
.aresta.neg { stroke: var(--c-neg); }
.no { stroke: var(--vp-c-bg); stroke-width: 3; animation: pulso 2.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.no.ent { fill: var(--c-entrada); }
.no.meio { fill: var(--vp-c-brand-1); }
.no.sai { fill: var(--c-saida); }
.sigma { font: 700 20px var(--fonte-titulo); fill: #fff; text-anchor: middle; pointer-events: none; }
.seta { fill: none; stroke: var(--c-saida); stroke-width: 3; stroke-dasharray: 5 6; animation: fluxo 1.2s linear infinite; }
.cartao rect { fill: var(--vp-c-bg); stroke: var(--c-saida); stroke-width: 2; filter: drop-shadow(0 6px 14px rgba(91, 63, 208, .18)); }
.tipo { font: 600 11px var(--fonte-titulo); fill: var(--vp-c-text-3); letter-spacing: .08em; text-transform: uppercase; }
.linha { font: 500 14px var(--vp-font-family-mono); fill: var(--vp-c-text-1); }
.linha.musica { fill: var(--c-pos); }
.linha.codigo { fill: var(--c-entrada); font-size: 12.5px; }
.troca-enter-active, .troca-leave-active { transition: opacity .35s; }
.troca-enter-from, .troca-leave-to { opacity: 0; }
@keyframes fluxo { to { stroke-dashoffset: -30; } }
@keyframes pulso { 0%, 100% { transform: scale(1); } 15% { transform: scale(1.18); } 30% { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .aresta, .no, .seta { animation: none; } }
</style>

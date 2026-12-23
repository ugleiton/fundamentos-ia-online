<script setup lang="ts">
import { computed, ref } from 'vue'
import { acerto, frutas, votar } from '@nucleo/knn'

// Limões (verdes, pequenos) e laranjas (alaranjadas, grandes) num plano.
// Uma fruta nova pergunta aos k exemplos mais perto e fica com a maioria.
const props = withDefaults(defineProps<{ missoes?: boolean }>(), { missoes: true })

const treino = frutas(60, 7)
// As frutas novas vêm com a etiqueta certa: medem se o modelo acertou a fruta, não o erro de anotação.
const novas = frutas(400, 99, 0)
const k = ref(1)
const q = ref({ x: 0.5, y: 0.47 })
const fronteira = ref(true)

const W = 440, H = 340, M = 34
const sx = (v: number) => M + v * (W - M - 12)
const sy = (v: number) => H - M - v * (H - M - 12)

const res = computed(() => votar(treino, q.value, k.value))
const raio = computed(() => res.value.vizinhos[res.value.vizinhos.length - 1].d)
const nome = (c: number) => (c ? 'laranja' : 'limão')

// Fundo: a decisão do kNN em cada célula da grade.
const N = 44
const celulas = computed(() => {
  const out: { x: number; y: number; c: number; forca: number }[] = []
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const p = { x: (i + 0.5) / N, y: (j + 0.5) / N }
    const v = votar(treino, p, k.value)
    out.push({ x: i / N, y: (j + 1) / N, c: v.classe, forca: Math.max(...v.votos) / k.value })
  }
  return out
})

const acTreino = computed(() => acerto(treino, treino, k.value))
const acNovas = computed(() => acerto(treino, novas, k.value))
const pct = (v: number) => Math.round(v * 100) + '%'

// Missão: achar um k que acerta mais frutas novas que o k = 1.
const achou = computed(() => acNovas.value >= 0.9 && k.value > 1 && k.value < 40)

const svg = ref<SVGSVGElement>()
function mover(e: PointerEvent) {
  if (e.type === 'pointermove' && !(e.buttons & 1)) return
  const s = svg.value!, pt = s.createSVGPoint()
  pt.x = e.clientX; pt.y = e.clientY
  const p = pt.matrixTransform(s.getScreenCTM()!.inverse())
  q.value = {
    x: Math.min(1, Math.max(0, (p.x - M) / (W - M - 12))),
    y: Math.min(1, Math.max(0, (H - M - p.y) / (H - M - 12))),
  }
}
function tecla(e: KeyboardEvent) {
  const d = 0.02, m: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }
  if (!m[e.key]) return
  e.preventDefault()
  q.value = { x: Math.min(1, Math.max(0, q.value.x + m[e.key][0])), y: Math.min(1, Math.max(0, q.value.y + m[e.key][1])) }
}
</script>

<template>
  <div>
    <div v-if="props.missoes">
      <Missao :cumprida="achou">Com k = 1, o treino tem 100% de acerto. Ache um k que acerte pelo menos 90% das frutas novas.</Missao>
    </div>
    <div class="layout">
      <svg ref="svg" :viewBox="`0 0 ${W} ${H}`" class="plano" tabindex="0" role="img"
        :aria-label="`Fruta nova classificada como ${nome(res.classe)}, com ${res.votos[1]} votos de laranja e ${res.votos[0]} de limão. Use as setas para mover.`"
        @pointerdown="mover" @pointermove="mover" @keydown="tecla">
        <g v-if="fronteira">
          <rect v-for="(c, i) in celulas" :key="i" :x="sx(c.x)" :y="sy(c.y)" :width="(W - M - 12) / N" :height="(H - M - 12) / N" shape-rendering="crispEdges"
            :class="c.c ? 'f-lar' : 'f-lim'" :fill-opacity="0.1 + (c.forca - 0.5) * 0.36" />
        </g>
        <!-- eixos -->
        <line :x1="M" :y1="H - M" :x2="W - 8" :y2="H - M" class="eixo" />
        <line :x1="M" :y1="H - M" :x2="M" :y2="8" class="eixo" />
        <text :x="W - 10" :y="H - 12" class="rot" text-anchor="end">tamanho →</text>
        <text x="14" :y="H / 2" class="rot" :transform="`rotate(-90 14 ${H / 2})`" text-anchor="middle">casca mais alaranjada →</text>

        <!-- círculo que alcança os k vizinhos -->
        <circle :cx="sx(q.x)" :cy="sy(q.y)" :r="raio * (W - M - 12)" class="alcance" />
        <line v-for="v in res.vizinhos" :key="'l' + v.i" :x1="sx(q.x)" :y1="sy(q.y)" :x2="sx(v.p.x)" :y2="sy(v.p.y)"
          :class="['fio', v.p.classe ? 'lar' : 'lim']" />

        <!-- frutas do treino -->
        <g v-for="(p, i) in treino" :key="i" :transform="`translate(${sx(p.x)} ${sy(p.y)})`"
          :class="['fruta', p.classe ? 'lar' : 'lim', { viz: res.vizinhos.some((v) => v.i === i) }]">
          <ellipse v-if="p.classe === 0" rx="8" ry="6" class="casca" />
          <circle v-else r="7.5" class="casca" />
          <path d="M0 -6 q3 -5 7 -4 q-3 4 -7 4" class="folha" />
        </g>

        <!-- a fruta nova -->
        <g :transform="`translate(${sx(q.x)} ${sy(q.y)})`" class="nova">
          <circle r="12" :class="res.classe ? 'lar' : 'lim'" />
          <text y="5" text-anchor="middle">?</text>
        </g>
      </svg>

      <div class="painel">
        <Slider v-model="k" rotulo="k (quantos vizinhos votam)" :min="1" :max="59" :passo="2" :casas="0" />
        <div class="voto">
          <div class="barra">
            <span class="b-lim" :style="{ width: (res.votos[0] / k) * 100 + '%' }">{{ res.votos[0] ? res.votos[0] + ' 🍋' : '' }}</span>
            <span class="b-lar" :style="{ width: (res.votos[1] / k) * 100 + '%' }">{{ res.votos[1] ? res.votos[1] + ' 🍊' : '' }}</span>
          </div>
          <p class="veredito">Decisão: <b :class="res.classe ? 't-lar' : 't-lim'">{{ nome(res.classe) }}</b>
            <span v-if="res.votos[0] === res.votos[1]"> (empate: vale o vizinho mais perto)</span></p>
        </div>
        <div class="placar">
          <div><span>acerto no treino</span><b>{{ pct(acTreino) }}</b></div>
          <div><span>acerto em 400 frutas novas</span><b class="t-nov">{{ pct(acNovas) }}</b></div>
        </div>
        <label class="chk"><input v-model="fronteira" type="checkbox" /> pintar o fundo com a decisão</label>
        <p class="dica">Clique ou arraste no plano para mover a fruta <b>?</b> (ou use as setas).</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: 1.35fr 1fr; gap: 16px; align-items: start; }
@media (max-width: 720px) { .layout { grid-template-columns: 1fr; } }
.plano { width: 100%; height: auto; touch-action: none; cursor: crosshair; border-radius: 12px; background: var(--vp-c-bg); border: 1px solid var(--exp-borda); }
.plano:focus-visible { outline: 2px solid var(--vp-c-brand-1); }
.f-lim { fill: #8fbf1f; }
.f-lar { fill: #f08a1c; }
.eixo { stroke: var(--vp-c-text-3); stroke-width: 1.2; }
.rot { font: 600 11.5px var(--fonte-titulo); fill: var(--vp-c-text-2); }
.alcance { fill: none; stroke: var(--vp-c-brand-1); stroke-width: 1.5; stroke-dasharray: 4 4; opacity: .7; }
.fio { stroke-width: 1.6; opacity: .75; }
.fio.lim { stroke: #6f9a10; }
.fio.lar { stroke: #e0700a; }
.fruta .casca { stroke: rgba(0, 0, 0, .25); stroke-width: 1; }
.fruta.lim .casca { fill: #c8dc2a; }
.fruta.lar .casca { fill: #f59a2e; }
.folha { fill: #3f8f3a; }
.fruta { opacity: .75; transition: opacity .2s; }
.fruta.viz { opacity: 1; }
.fruta.viz .casca { stroke: var(--vp-c-text-1); stroke-width: 2; }
.nova circle { stroke: var(--vp-c-text-1); stroke-width: 2.5; }
.nova circle.lim { fill: #c8dc2a; }
.nova circle.lar { fill: #f59a2e; }
.nova text { font: 800 15px var(--fonte-titulo); fill: #222; pointer-events: none; }
.painel { display: grid; gap: 12px; }
.barra { display: flex; height: 30px; border-radius: 8px; overflow: hidden; background: var(--vp-c-default-soft); font: 600 13px var(--fonte-titulo); }
.barra span { display: flex; align-items: center; justify-content: center; white-space: nowrap; overflow: hidden; transition: width .25s; color: #222; }
.b-lim { background: #c8dc2a; }
.b-lar { background: #f59a2e; }
.veredito { margin: 6px 0 0; font-size: 15px; }
.t-lim { color: #6f9a10; }
.t-lar { color: #d0640d; }
.placar { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.placar div { display: grid; padding: 8px 10px; border-radius: 10px; border: 1px solid var(--exp-borda); background: var(--vp-c-bg); }
.placar span { font-size: 12.5px; color: var(--vp-c-text-2); line-height: 1.3; }
.placar b { font: 800 24px var(--fonte-titulo); }
.t-nov { color: var(--vp-c-brand-1); }
.chk { font-size: 14px; display: flex; gap: 6px; align-items: center; }
.dica { margin: 0; font-size: 13.5px; color: var(--vp-c-text-2); }
.dark .f-lim, .dark .f-lar { opacity: .75; }
.dark .t-lim { color: #b6d43a; }
.dark .t-lar { color: #ffa45c; }
</style>

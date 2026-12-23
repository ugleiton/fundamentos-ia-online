<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { cosseno, norma, produtoEscalar } from '@nucleo/matriz'

// Duas setas arrastáveis no plano; o produto escalar mede o quanto concordam.
const a = ref<[number, number]>([3, 1])
const b = ref<[number, number]>([1, 2])
const S = 320, R = 5
const px = (v: number) => S / 2 + (v / R) * (S / 2 - 16)
const py = (v: number) => S / 2 - (v / R) * (S / 2 - 16)
const inv = (x: number, y: number): [number, number] => [
  Math.round((((x - S / 2) / (S / 2 - 16)) * R) * 2) / 2,
  Math.round((((S / 2 - y) / (S / 2 - 16)) * R) * 2) / 2,
]
const svg = ref<SVGSVGElement>()
const arrastando = ref<'a' | 'b' | null>(null)
function mover(e: PointerEvent) {
  if (!arrastando.value || !svg.value) return
  const r = svg.value.getBoundingClientRect()
  const [x, y] = inv(((e.clientX - r.left) / r.width) * S, ((e.clientY - r.top) / r.height) * S)
  const v: [number, number] = [Math.max(-R, Math.min(R, x)), Math.max(-R, Math.min(R, y))]
  if (arrastando.value === 'a') a.value = v
  else b.value = v
}
const pe = computed(() => produtoEscalar(a.value, b.value))
const cos = computed(() => cosseno(a.value, b.value))
const angulo = computed(() => (Math.acos(Math.max(-1, Math.min(1, cos.value))) * 180) / Math.PI)
// Sombra de a sobre a direção de b.
const sombra = computed(() => {
  const nb = norma(b.value)
  if (!nb) return [0, 0]
  const k = pe.value / (nb * nb)
  return [b.value[0] * k, b.value[1] * k]
})
const missoes = [
  { t: 'Deixe as setas perpendiculares: produto escalar igual a 0.', f: () => pe.value === 0 && norma(a.value) > 0 && norma(b.value) > 0 },
  { t: 'Faça o produto ficar negativo: as setas devem "discordar".', f: () => pe.value < 0 },
  { t: 'Passe de 30 sem mudar a direção de b: só esticando as setas.', f: () => pe.value > 30 },
]
const m = ref(0)
const ok = computed(() => missoes[m.value].f())
</script>

<template>
  <div>
    <Missao :cumprida="ok">
      {{ missoes[m].t }}
      <button v-if="ok && m < missoes.length - 1" type="button" class="prox" @click="m++">Próxima missão →</button>
    </Missao>
    <div class="layout">
      <svg ref="svg" :viewBox="`0 0 ${S} ${S}`" role="img" :aria-label="`a·b = ${br(pe)}`"
           @pointermove="mover" @pointerup="arrastando = null" @pointerleave="arrastando = null">
        <defs>
          <marker id="pa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--c-entrada)" /></marker>
          <marker id="pb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--c-saida)" /></marker>
        </defs>
        <g class="grade">
          <line v-for="v in [-4, -3, -2, -1, 1, 2, 3, 4]" :key="'v' + v" :x1="px(v)" :y1="py(R)" :x2="px(v)" :y2="py(-R)" />
          <line v-for="v in [-4, -3, -2, -1, 1, 2, 3, 4]" :key="'h' + v" :x1="px(-R)" :y1="py(v)" :x2="px(R)" :y2="py(v)" />
        </g>
        <line :x1="px(-R)" :y1="py(0)" :x2="px(R)" :y2="py(0)" class="eixo" />
        <line :x1="px(0)" :y1="py(-R)" :x2="px(0)" :y2="py(R)" class="eixo" />
        <line :x1="px(a[0])" :y1="py(a[1])" :x2="px(sombra[0])" :y2="py(sombra[1])" class="proj" />
        <line :x1="px(0)" :y1="py(0)" :x2="px(sombra[0])" :y2="py(sombra[1])" class="sombra" />
        <line :x1="px(0)" :y1="py(0)" :x2="px(a[0])" :y2="py(a[1])" class="seta a" marker-end="url(#pa)" />
        <line :x1="px(0)" :y1="py(0)" :x2="px(b[0])" :y2="py(b[1])" class="seta b" marker-end="url(#pb)" />
        <circle :cx="px(a[0])" :cy="py(a[1])" r="13" class="alca a" @pointerdown="arrastando = 'a'" />
        <circle :cx="px(b[0])" :cy="py(b[1])" r="13" class="alca b" @pointerdown="arrastando = 'b'" />
        <text :x="px(a[0]) + 14" :y="py(a[1]) - 10" class="rot" fill="var(--c-entrada)">a</text>
        <text :x="px(b[0]) + 14" :y="py(b[1]) - 10" class="rot" fill="var(--c-saida)">b</text>
      </svg>
      <div class="painel">
        <p class="dica">Arraste as pontas das setas (ou use os controles).</p>
        <Slider v-model="a[0]" rotulo="a, horizontal" cor="entrada" :min="-5" :max="5" :passo="0.5" />
        <Slider v-model="a[1]" rotulo="a, vertical" cor="entrada" :min="-5" :max="5" :passo="0.5" />
        <Slider v-model="b[0]" rotulo="b, horizontal" cor="saida" :min="-5" :max="5" :passo="0.5" />
        <Slider v-model="b[1]" rotulo="b, vertical" cor="saida" :min="-5" :max="5" :passo="0.5" />
        <div class="conta">
          a·b = ({{ br(a[0]) }} × {{ br(b[0]) }}) + ({{ br(a[1]) }} × {{ br(b[1]) }}) = <b>{{ br(pe, 2) }}</b>
        </div>
        <div class="extra">ângulo: {{ br(angulo, 0) }}° · cosseno: {{ br(cos, 2) }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: minmax(240px, 340px) 1fr; gap: 18px; align-items: start; }
svg { width: 100%; touch-action: none; user-select: none; }
.grade line { stroke: var(--exp-borda); }
.eixo { stroke: var(--vp-c-text-3); stroke-width: 1.5; }
.seta { stroke-width: 4; stroke-linecap: round; }
.seta.a { stroke: var(--c-entrada); } .seta.b { stroke: var(--c-saida); }
.sombra { stroke: var(--c-entrada); stroke-width: 8; stroke-opacity: .25; stroke-linecap: round; }
.proj { stroke: var(--vp-c-text-3); stroke-dasharray: 4 4; }
.alca { fill-opacity: .15; cursor: grab; stroke-width: 2; }
.alca.a { fill: var(--c-entrada); stroke: var(--c-entrada); } .alca.b { fill: var(--c-saida); stroke: var(--c-saida); }
.rot { font-size: 16px; font-weight: 800; font-family: var(--vp-font-family-mono); }
.dica { margin: 0 0 6px; font-size: 13.5px; color: var(--vp-c-text-2); }
.conta { margin-top: 10px; font-family: var(--vp-font-family-mono); font-size: 14px; background: var(--vp-c-bg-soft); padding: 8px 10px; border-radius: 8px; }
.conta b { color: var(--c-saida); }
.extra { font-size: 13.5px; color: var(--vp-c-text-2); margin-top: 6px; }
.prox { margin-left: 8px; font-weight: 600; color: var(--c-pos); text-decoration: underline; }
@media (max-width: 680px) { .layout { grid-template-columns: 1fr; } }
</style>

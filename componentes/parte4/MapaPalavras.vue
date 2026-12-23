<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { br } from '@nucleo/neuronio'
import { analogia, lerEmbeddings, vizinhos, type Embeddings } from '@nucleo/palavras'
import { carregarJSON } from '../base/dados'

type Dados = { palavras: string[]; frequencia: number[]; xy: number[][]; dim: number; vetores_int8: number[] }
const dados = shallowRef<Dados>()
const emb = shallowRef<Embeddings>()
const erro = ref('')
const busca = ref('gato')
const zoom = ref(1)
const centro = ref<[number, number]>([0.5, 0.5])
const a = ref('menino'), b = ref('menina'), c = ref('mãe')

onMounted(async () => {
  try {
    dados.value = await carregarJSON<Dados>('palavras.json')
    emb.value = lerEmbeddings(dados.value)
    focar('gato')
  } catch { erro.value = 'Mapa de palavras ainda não disponível.' }
})

const sel = computed(() => emb.value?.indice.get(busca.value.trim().toLowerCase()))
const viz = computed(() => (emb.value && sel.value !== undefined ? vizinhos(emb.value, emb.value.vetores[sel.value], 9).slice(1) : []))
const res = computed(() => (emb.value ? analogia(emb.value, a.value.trim(), b.value.trim(), c.value.trim()) : []))
const destaque = computed(() => new Set(viz.value.map((v) => v.palavra)))

function focar(p: string) {
  busca.value = p
  const i = emb.value?.indice.get(p)
  if (i === undefined || !dados.value) return
  centro.value = [dados.value.xy[i][0], dados.value.xy[i][1]]
  zoom.value = Math.max(zoom.value, 4)
}
const S = 560
const px = (x: number) => (x - centro.value[0]) * zoom.value * S + S / 2
const py = (y: number) => (y - centro.value[1]) * zoom.value * S + S / 2
// Só desenha o que cabe na tela; rótulos só para palavras frequentes ou com zoom alto.
const visiveis = computed(() => {
  const d = dados.value
  if (!d) return []
  const lim = zoom.value >= 6 ? 2500 : zoom.value >= 3 ? 700 : 160
  return d.palavras.map((p, i) => ({ p, i, x: px(d.xy[i][0]), y: py(d.xy[i][1]), rot: i < lim || destaque.value.has(p) || i === sel.value }))
    .filter((q) => q.x > -20 && q.x < S + 20 && q.y > -20 && q.y < S * 0.75 + 20)
})
let arraste: [number, number] | null = null
function mover(e: PointerEvent) {
  if (!arraste) return
  centro.value = [centro.value[0] - (e.clientX - arraste[0]) / (zoom.value * S) * (S / (e.currentTarget as SVGElement).getBoundingClientRect().width), centro.value[1] - (e.clientY - arraste[1]) / (zoom.value * S) * (S / (e.currentTarget as SVGElement).getBoundingClientRect().width)]
  arraste = [e.clientX, e.clientY]
}
</script>

<template>
  <p v-if="erro" class="erro">{{ erro }}</p>
  <div v-else-if="dados" class="mapa">
    <div class="barra">
      <label>Procurar <input v-model="busca" list="lista-palavras" @change="focar(busca)" /></label>
      <datalist id="lista-palavras"><option v-for="p in dados.palavras.slice(0, 800)" :key="p" :value="p" /></datalist>
      <Slider v-model="zoom" rotulo="Zoom" :min="1" :max="14" :passo="0.5" :casas="1" sufixo="×" />
    </div>
    <svg :viewBox="`0 0 ${S} ${S * 0.75}`" role="img" aria-label="Mapa das palavras" @pointerdown="arraste = [$event.clientX, $event.clientY]" @pointermove="mover" @pointerup="arraste = null" @pointerleave="arraste = null">
      <g v-for="q in visiveis" :key="q.i">
        <circle :cx="q.x" :cy="q.y" :r="q.i === sel ? 6 : destaque.has(q.p) ? 4.5 : 2" :class="{ sel: q.i === sel, viz: destaque.has(q.p) }" />
        <text v-if="q.rot" :x="q.x + 5" :y="q.y + 4" :class="{ sel: q.i === sel, viz: destaque.has(q.p) }" @click="focar(q.p)">{{ q.p }}</text>
      </g>
    </svg>
    <div class="lado">
      <div>
        <p class="rot">Vizinhos de <b>{{ busca }}</b> (cosseno)</p>
        <ol v-if="viz.length"><li v-for="v in viz" :key="v.palavra"><a href="#" @click.prevent="focar(v.palavra)">{{ v.palavra }}</a> <small>{{ br(v.cos, 2) }}</small></li></ol>
        <p v-else class="rot">Palavra fora do mapa. Tente outra.</p>
      </div>
      <div>
        <p class="rot">Contas com palavras</p>
        <p class="analog"><input v-model="a" /> − <input v-model="b" /> + <input v-model="c" /> ≈</p>
        <ol><li v-for="r in res" :key="r.palavra">{{ r.palavra }} <small>{{ br(r.cos, 2) }}</small></li></ol>
      </div>
    </div>
  </div>
  <p v-else>Carregando o mapa…</p>
</template>

<style scoped>
.barra { display: grid; grid-template-columns: auto 1fr; gap: 14px; align-items: center; }
.barra label { font-size: 14px; display: flex; gap: 6px; align-items: center; }
input { border: 1px solid var(--exp-borda); border-radius: 6px; padding: 2px 6px; background: var(--vp-c-bg); font-size: 14px; width: 110px; }
svg { width: 100%; background: var(--vp-c-bg); border: 1px solid var(--exp-borda); border-radius: 10px; margin: 8px 0; cursor: grab; touch-action: none; }
circle { fill: var(--c-entrada); opacity: .5; }
circle.viz { fill: var(--c-pos); opacity: 1; } circle.sel { fill: var(--c-saida); opacity: 1; }
text { font-size: 11px; fill: var(--vp-c-text-2); cursor: pointer; font-family: system-ui, sans-serif; }
text.viz { fill: var(--c-pos); font-weight: 700; font-size: 12.5px; } text.sel { fill: var(--c-saida); font-weight: 800; font-size: 14px; }
.lado { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 14px; }
.lado ol { margin: 0; padding-left: 22px; }
.lado small { color: var(--vp-c-text-3); font-family: var(--vp-font-family-mono); }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 0 0 4px; }
.analog input { width: 76px; }
.erro { color: var(--c-neg); }
@media (max-width: 640px) { .lado, .barra { grid-template-columns: 1fr; } }
</style>

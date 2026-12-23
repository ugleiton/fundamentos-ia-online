<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { aplicar, type Matriz } from '@nucleo/matriz'

// Uma camada de 2 neurônios com 3 entradas: cada linha de W é um neurônio.
const x = ref([1, 0.5, -1])
const W = ref<Matriz>([[0.5, 2, 0], [-1, 1, 1.5]])
const b = ref([0, 0.5])
const y = computed(() => aplicar(W.value, x.value, b.value))
const sel = ref(0)
const ye = [60, 130, 200], ys = [90, 170]
function editar(i: number, j: number, v: number) {
  W.value = W.value.map((l, a) => l.map((w, c) => (a === i && c === j ? v : w)))
}
</script>

<template>
  <div class="camada">
    <svg viewBox="0 0 300 260" role="img" aria-label="Camada com 3 entradas e 2 neurônios">
      <g v-for="(_, j) in x" :key="'e' + j">
        <line v-for="(lin, i) in W" :key="i" x1="60" :y1="ye[j]" x2="230" :y2="ys[i]"
              :stroke="lin[j] >= 0 ? 'var(--c-pos)' : 'var(--c-neg)'" :stroke-width="1 + Math.abs(lin[j]) * 2"
              :stroke-opacity="i === sel ? 0.95 : 0.15" />
      </g>
      <g v-for="(v, j) in x" :key="'n' + j">
        <circle cx="50" :cy="ye[j]" r="20" class="ent" />
        <text x="50" :y="ye[j] + 5" text-anchor="middle" class="val" fill="var(--c-entrada)">{{ br(v) }}</text>
      </g>
      <g v-for="(v, i) in y" :key="'s' + i" class="neuronio" role="button" tabindex="0" :aria-label="`neurônio ${i + 1}`"
         @click="sel = i" @keydown.enter="sel = i">
        <circle cx="240" :cy="ys[i]" r="24" :class="['sai', { on: i === sel }]" />
        <text x="240" :y="ys[i] + 5" text-anchor="middle" class="val" :fill="i === sel ? '#fff' : 'var(--c-saida)'">{{ br(v) }}</text>
      </g>
    </svg>
    <div class="painel">
      <p class="dica">Clique num neurônio da direita: a linha dele em W acende.</p>
      <div class="eq">
        <Matriz nome="W" :valores="W" :linha="sel" cor="peso" editavel @editar="editar" />
        <span class="op">·</span>
        <Matriz nome="x" :valores="x.map((v) => [v])" cor="entrada" />
        <span class="op">+</span>
        <Matriz nome="b" :valores="b.map((v) => [v])" :linha="sel" />
        <span class="op">=</span>
        <Matriz nome="y" :valores="y.map((v) => [v])" :linha="sel" cor="saida" />
      </div>
      <p class="conta">
        y<sub>{{ sel + 1 }}</sub> = {{ W[sel].map((w, j) => `${br(w)}×${br(x[j])}`).join(' + ') }} + {{ br(b[sel]) }} = <b>{{ br(y[sel], 2) }}</b>
      </p>
      <Slider v-model="x[0]" rotulo="x₁" cor="entrada" :min="-2" :max="2" :passo="0.5" />
      <Slider v-model="x[1]" rotulo="x₂" cor="entrada" :min="-2" :max="2" :passo="0.5" />
      <Slider v-model="x[2]" rotulo="x₃" cor="entrada" :min="-2" :max="2" :passo="0.5" />
    </div>
  </div>
</template>

<style scoped>
.camada { display: grid; grid-template-columns: 260px 1fr; gap: 16px; align-items: center; }
svg { width: 100%; }
.ent { fill: var(--c-entrada-soft); stroke: var(--c-entrada); stroke-width: 2; }
.sai { fill: var(--vp-c-bg); stroke: var(--c-saida); stroke-width: 2.5; cursor: pointer; }
.sai.on { fill: var(--c-saida); }
.val { font-size: 13px; font-weight: 700; font-family: var(--vp-font-family-mono); pointer-events: none; }
.neuronio:focus-visible circle { stroke-width: 5; }
.eq { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.op { font-size: 20px; color: var(--vp-c-text-2); }
.conta { font-family: var(--vp-font-family-mono); font-size: 13.5px; }
.conta b { color: var(--c-saida); }
.dica { font-size: 13.5px; color: var(--vp-c-text-2); margin: 0 0 8px; }
@media (max-width: 720px) { .camada { grid-template-columns: 1fr; } svg { max-width: 280px; margin: 0 auto; } }
</style>

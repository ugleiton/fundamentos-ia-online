<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { aplicar, multiplicar, relu, softmax, type Matriz } from '@nucleo/matriz'

// Rede 3 → 4 → 2 com pesos escolhidos à mão: gato ou cachorro?
const nomesEntrada = ['Tamanho', 'Late', 'Mia']
const nomesSaida = ['Cachorro', 'Gato']
const x = ref([0.6, 0.8, 0.1])
const W1: Matriz = [[2, 3, -2], [-1, -2, 3], [1.5, 0, 0], [0, -1, 1]]
const b1 = [-1, -0.5, -0.5, 0]
const W2: Matriz = [[2, -1.5, 1, -1], [-1.5, 2, -0.5, 1.5]]
const b2 = [0, 0]
const comAtivacao = ref(true)

const z1 = computed(() => aplicar(W1, x.value, b1))
const h = computed(() => (comAtivacao.value ? relu(z1.value) : z1.value))
const z2 = computed(() => aplicar(W2, h.value, b2))
const p = computed(() => softmax(z2.value))

const etapas = ['Entradas', 'Camada 1: W₁·x + b₁', 'Ativação (ReLU)', 'Camada 2: W₂·h + b₂', 'Softmax: notas viram porcentagens']
const etapa = ref(4)
const W21 = computed(() => multiplicar(W2, W1))

const ye = [50, 120, 190], yh = [30, 90, 150, 210], ys = [80, 160]
const cor = (w: number) => (w >= 0 ? 'var(--c-pos)' : 'var(--c-neg)')
const missao = computed(() => p.value[1] > 0.9 && x.value[1] > 0.5)
</script>

<template>
  <div>
    <Missao :cumprida="missao">Faça a rede ter mais de 90% de certeza de "gato" mesmo com "late" acima de 0,5.</Missao>
    <div class="rolagem">
      <svg viewBox="0 0 680 250" role="img" :aria-label="`Cachorro ${br(p[0] * 100, 0)}%, gato ${br(p[1] * 100, 0)}%`">
        <g :opacity="etapa >= 1 ? 1 : 0.15">
          <template v-for="(lin, i) in W1" :key="'a' + i">
            <line v-for="(w, j) in lin" :key="j" x1="150" :y1="ye[j]" x2="300" :y2="yh[i]" :stroke="cor(w)" :stroke-width="0.5 + Math.abs(w) * 1.3" stroke-opacity=".55" />
          </template>
        </g>
        <g :opacity="etapa >= 3 ? 1 : 0.15">
          <template v-for="(lin, i) in W2" :key="'b' + i">
            <line v-for="(w, j) in lin" :key="j" x1="320" :y1="yh[j]" x2="470" :y2="ys[i]" :stroke="cor(w)" :stroke-width="0.5 + Math.abs(w) * 1.3" stroke-opacity=".55" />
          </template>
        </g>
        <g v-for="(v, j) in x" :key="'e' + j">
          <text x="104" :y="ye[j] + 5" text-anchor="end" class="nome">{{ nomesEntrada[j] }}</text>
          <circle cx="130" :cy="ye[j]" r="20" class="ent" />
          <text x="130" :y="ye[j] + 5" text-anchor="middle" class="val" fill="var(--c-entrada)">{{ br(v) }}</text>
        </g>
        <g v-for="(v, i) in h" :key="'h' + i" :opacity="etapa >= 1 ? 1 : 0.2">
          <circle cx="310" :cy="yh[i]" r="21" class="oculto" :class="{ apagado: etapa >= 2 && comAtivacao && z1[i] <= 0 }" />
          <text x="310" :y="yh[i] + 5" text-anchor="middle" class="val">{{ br(etapa >= 2 ? v : z1[i]) }}</text>
        </g>
        <g v-for="(v, i) in z2" :key="'s' + i" :opacity="etapa >= 3 ? 1 : 0.2">
          <circle cx="490" :cy="ys[i]" r="22" class="sai" />
          <text x="490" :y="ys[i] + 5" text-anchor="middle" class="val" fill="var(--c-saida)">{{ br(v) }}</text>
          <text x="520" :y="ys[i] - 8" class="nome">{{ nomesSaida[i] }}</text>
          <g :opacity="etapa >= 4 ? 1 : 0">
            <rect x="520" :y="ys[i]" :width="Math.max(2, p[i] * 100)" height="14" rx="4" fill="var(--c-saida)" />
            <text :x="526 + p[i] * 100" :y="ys[i] + 12" class="pct">{{ br(p[i] * 100, 0) }}%</text>
          </g>
        </g>
      </svg>
    </div>
    <PassoAPasso v-model="etapa" :total="etapas.length" :rotulos="etapas" />
    <div class="controles">
      <Slider v-model="x[0]" rotulo="Tamanho" cor="entrada" />
      <Slider v-model="x[1]" rotulo="Late" cor="entrada" />
      <Slider v-model="x[2]" rotulo="Mia" cor="entrada" />
      <label class="chk"><input v-model="comAtivacao" type="checkbox" /> usar ativação (ReLU) na camada do meio</label>
    </div>
    <details class="sem">
      <summary>Sem ativação, as duas camadas viram uma só</summary>
      <p>Multiplicando as matrizes antes, W₂·W₁ dá uma única matriz 2×3. Sem a ReLU, a rede inteira é só esta camada:</p>
      <Matriz nome="W₂·W₁" :valores="W21" cor="peso" />
      <p>Desmarque a ativação e compare: as notas de saída passam a ser exatamente W₂·W₁·x + W₂·b₁ + b₂. Empilhar camadas lineares não cria nada novo.</p>
    </details>
  </div>
</template>

<style scoped>
.rolagem { overflow-x: auto; }
svg { width: 100%; min-width: 520px; display: block; }
.nome { font-size: 13px; fill: var(--vp-c-text-1); font-weight: 600; }
.val { font-size: 12.5px; font-weight: 700; font-family: var(--vp-font-family-mono); fill: var(--vp-c-text-1); }
.pct { font-size: 12px; font-weight: 700; fill: var(--c-saida); font-family: var(--vp-font-family-mono); }
.ent { fill: var(--c-entrada-soft); stroke: var(--c-entrada); stroke-width: 2; }
.oculto { fill: var(--vp-c-bg); stroke: var(--vp-c-text-2); stroke-width: 2; transition: opacity .3s; }
.oculto.apagado { opacity: .3; stroke-dasharray: 3 3; }
.sai { fill: var(--c-saida-soft); stroke: var(--c-saida); stroke-width: 2.5; }
.controles { margin-top: 6px; }
.chk { display: flex; gap: 8px; align-items: center; font-size: 14px; margin-top: 8px; }
.sem { margin-top: 12px; font-size: 14.5px; }
.sem summary { cursor: pointer; font-weight: 600; color: var(--vp-c-brand-1); }
</style>

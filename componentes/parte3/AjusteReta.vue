<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { ESTUDO, erroAbsolutoMedio, erroQuadraticoMedio, melhorReta } from '@nucleo/regressao'

// Ajuste à mão: uma reta que prevê a nota a partir das horas de estudo.
const w = ref(0.5), b = ref(4)
const quadrados = ref(true)
const eqm = computed(() => erroQuadraticoMedio(w.value, b.value))
const eam = computed(() => erroAbsolutoMedio(w.value, b.value))
const melhor = melhorReta()
const minimo = erroQuadraticoMedio(melhor.w, melhor.b)
const cumprida = computed(() => eqm.value < minimo * 1.25)
const tentativas = ref(0)

const W = 460, H = 300, M = 36
const px = (h: number) => M + (h / 9) * (W - 2 * M)
const py = (n: number) => H - M - (n / 11) * (H - 2 * M)
const escala = (W - 2 * M) / 9 / ((H - 2 * M) / 11)
</script>

<template>
  <div>
    <Missao :cumprida="cumprida">Deixe o erro quadrático médio abaixo de {{ br(minimo * 1.25, 2) }} mexendo só nos dois controles.</Missao>
    <div class="layout">
      <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="`Erro quadrático médio ${br(eqm, 2)}`">
        <line :x1="M" :y1="py(0)" :x2="W - M" :y2="py(0)" class="eixo" />
        <line :x1="M" :y1="py(0)" :x2="M" :y2="M - 10" class="eixo" />
        <text :x="W - M" :y="py(0) + 26" text-anchor="end" class="rot">horas de estudo</text>
        <text :x="M + 4" :y="M - 14" class="rot">nota</text>
        <text v-for="h in [2, 4, 6, 8]" :key="h" :x="px(h)" :y="py(0) + 14" text-anchor="middle" class="tick">{{ h }}</text>
        <text v-for="n in [2, 4, 6, 8, 10]" :key="n" :x="M - 6" :y="py(n) + 4" text-anchor="end" class="tick">{{ n }}</text>
        <g v-for="(h, i) in ESTUDO.horas" :key="i">
          <template v-if="quadrados">
            <rect :x="px(h)" :y="Math.min(py(ESTUDO.notas[i]), py(w * h + b))"
                  :width="Math.abs(py(ESTUDO.notas[i]) - py(w * h + b)) / escala" :height="Math.abs(py(ESTUDO.notas[i]) - py(w * h + b))"
                  class="quadrado" />
          </template>
          <line :x1="px(h)" :y1="py(ESTUDO.notas[i])" :x2="px(h)" :y2="py(w * h + b)" class="residuo" />
          <circle :cx="px(h)" :cy="py(ESTUDO.notas[i])" r="5.5" class="ponto" />
        </g>
        <line :x1="px(0)" :y1="py(b)" :x2="px(9)" :y2="py(w * 9 + b)" class="reta" />
      </svg>
      <div class="painel">
        <Slider v-model="w" rotulo="Inclinação (peso w)" cor="peso" :min="-1" :max="2" :passo="0.05" :casas="2" @update:model-value="tentativas++" />
        <Slider v-model="b" rotulo="Altura (viés b)" cor="peso" :min="-2" :max="8" :passo="0.1" @update:model-value="tentativas++" />
        <label class="chk"><input v-model="quadrados" type="checkbox" /> mostrar os quadrados dos erros</label>
        <div class="erros">
          <div><span>erro quadrático médio</span><b>{{ br(eqm, 2) }}</b></div>
          <div><span>erro absoluto médio</span><b>{{ br(eam, 2) }}</b></div>
          <div><span>ajustes feitos</span><b>{{ tentativas }}</b></div>
        </div>
        <p class="dica">Cada traço vertical é o erro de um aluno: a distância entre a nota real (ponto) e a prevista (reta).</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: 1.3fr 1fr; gap: 16px; align-items: center; }
svg { width: 100%; }
.eixo { stroke: var(--vp-c-text-3); }
.rot { font-size: 12px; fill: var(--vp-c-text-2); }
.tick { font-size: 11px; fill: var(--vp-c-text-3); }
.ponto { fill: var(--c-entrada); }
.reta { stroke: var(--c-saida); stroke-width: 3; }
.residuo { stroke: var(--c-neg); stroke-width: 2; }
.quadrado { fill: var(--c-neg-soft); stroke: var(--c-neg); stroke-opacity: .4; }
.chk { display: flex; gap: 8px; align-items: center; font-size: 14px; margin: 8px 0; }
.erros { display: grid; gap: 4px; background: var(--vp-c-bg-soft); padding: 8px 12px; border-radius: 8px; }
.erros div { display: flex; justify-content: space-between; font-size: 14px; }
.erros b { font-family: var(--vp-font-family-mono); color: var(--c-neg); }
.dica { font-size: 13.5px; color: var(--vp-c-text-2); }
@media (max-width: 720px) { .layout { grid-template-columns: 1fr; } }
</style>

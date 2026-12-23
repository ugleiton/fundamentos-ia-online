<script setup lang="ts">
import { computed, ref } from 'vue'
import { br, somaPonderada } from '@nucleo/neuronio'

// Um júri: três provas chegam ao neurônio, cada uma com um peso fixo.
const provas = [
  { nome: 'Testemunha viu', w: 2 },
  { nome: 'Digital na arma', w: 3 },
  { nome: 'Tem álibi', w: -4 },
]
const ligadas = ref([true, false, false])
const limiar = ref(2.5)
const z = computed(() => somaPonderada(ligadas.value.map(Number), provas.map((p) => p.w), 0))
const dispara = computed(() => z.value >= limiar.value)
const ys = [50, 130, 210]
const alternar = (i: number) => { ligadas.value[i] = !ligadas.value[i] }
const cumprida = computed(() => dispara.value && ligadas.value[2])
</script>

<template>
  <div>
    <Missao :cumprida="cumprida">Encontre uma combinação de provas em que o júri condena mesmo com álibi.</Missao>
    <div class="rolagem">
      <svg viewBox="0 0 600 260" role="img" :aria-label="`Soma ${br(z)}; ${dispara ? 'culpado' : 'inocente'}`">
        <g v-for="(p, i) in provas" :key="i">
          <line x1="170" :y1="ys[i]" x2="360" y2="130" :stroke="p.w > 0 ? 'var(--c-pos)' : 'var(--c-neg)'"
                :stroke-width="1 + Math.abs(p.w) * 1.6" :stroke-opacity="ligadas[i] ? 0.9 : 0.15" stroke-linecap="round" />
          <circle v-if="ligadas[i]" r="6" :fill="p.w > 0 ? 'var(--c-pos)' : 'var(--c-neg)'" class="pulso">
            <animateMotion :path="`M170,${ys[i]} L360,130`" dur="1.2s" repeatCount="indefinite" />
          </circle>
          <text :x="265" :y="(ys[i] + 130) / 2 - 10" text-anchor="middle" class="peso" :fill="p.w > 0 ? 'var(--c-pos)' : 'var(--c-neg)'">peso {{ p.w > 0 ? '+' : '' }}{{ p.w }}</text>
          <g class="botao" role="switch" tabindex="0" :aria-checked="ligadas[i]" :aria-label="p.nome"
             @click="alternar(i)" @keydown.enter.prevent="alternar(i)" @keydown.space.prevent="alternar(i)">
            <rect x="8" :y="ys[i] - 22" width="162" height="44" rx="22" :fill="ligadas[i] ? 'var(--c-entrada)' : 'var(--vp-c-bg)'" stroke="var(--c-entrada)" stroke-width="2" />
            <text x="89" :y="ys[i] + 5" text-anchor="middle" class="nome" :fill="ligadas[i] ? '#fff' : 'var(--c-entrada)'">{{ ligadas[i] ? '1' : '0' }} · {{ p.nome }}</text>
          </g>
        </g>
        <circle cx="380" cy="130" r="46" fill="var(--vp-c-bg)" :stroke="dispara ? 'var(--c-saida)' : 'var(--vp-c-text-3)'" stroke-width="3" />
        <text x="380" y="124" text-anchor="middle" class="nome">soma</text>
        <text x="380" y="148" text-anchor="middle" class="valor">{{ br(z) }}</text>
        <line x1="426" y1="130" x2="462" y2="130" stroke="var(--c-saida)" stroke-width="3" :stroke-opacity="dispara ? 1 : 0.25" />
        <rect x="462" y="98" width="130" height="64" rx="12" :fill="dispara ? 'var(--c-saida)' : 'var(--vp-c-bg)'" stroke="var(--c-saida)" stroke-width="2" />
        <text x="527" y="126" text-anchor="middle" class="nome" :fill="dispara ? '#fff' : 'var(--c-saida)'">{{ dispara ? 'Culpado' : 'Inocente' }}</text>
        <text x="527" y="146" text-anchor="middle" class="pequeno" :fill="dispara ? '#fff' : 'var(--c-saida)'">soma {{ dispara ? '≥' : '<' }} {{ br(limiar) }}</text>
      </svg>
    </div>
    <p class="dica">Clique nas provas para ligar (1) ou desligar (0).</p>
    <Slider v-model="limiar" rotulo="Exigência do júri (limiar)" :min="0" :max="6" :passo="0.5" />
  </div>
</template>

<style scoped>
.rolagem { overflow-x: auto; }
svg { width: 100%; min-width: 460px; max-width: 660px; display: block; margin: 0 auto; }
.nome { font-size: 13.5px; font-weight: 600; fill: var(--vp-c-text-1); }
.pequeno { font-size: 12px; }
.valor { font-size: 20px; font-weight: 700; font-family: var(--vp-font-family-mono); fill: var(--vp-c-text-1); }
.peso { font-size: 12.5px; font-weight: 700; font-family: var(--vp-font-family-mono); paint-order: stroke; stroke: var(--exp-fundo); stroke-width: 5px; }
.botao { cursor: pointer; }
.botao:focus-visible rect { stroke-width: 4; }
.botao text { pointer-events: none; }
.dica { margin: 4px 0 10px; font-size: 13.5px; color: var(--vp-c-text-2); text-align: center; }
@media (prefers-reduced-motion: reduce) { .pulso { display: none; } }
</style>

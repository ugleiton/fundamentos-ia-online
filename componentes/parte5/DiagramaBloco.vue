<script setup lang="ts">
import { ref } from 'vue'

// O caminho de um vetor dentro de um bloco do Transformer. Passe o mouse (ou toque) em cada peça.
const pecas = [
  { id: 'ln1', y: 262, rot: 'normaliza', txt: 'Ajusta a escala do vetor (média 0, tamanho padrão), para as contas seguintes não estourarem.' },
  { id: 'at', y: 206, rot: 'atenção (8 cabeças)', txt: 'Cada cabeça busca informação nos tokens anteriores e traz uma mistura. É o único lugar em que os tokens conversam entre si.' },
  { id: 'ln2', y: 124, rot: 'normaliza', txt: 'De novo, ajusta a escala.' },
  { id: 'mlp', y: 68, rot: 'MLP: 256 → 1024 → 256', txt: 'Uma rede como a da Parte 2, aplicada a cada token separadamente. Aqui o modelo "pensa" sobre o que a atenção trouxe; boa parte do conhecimento fica nestes pesos.' },
]
const sel = ref(1)
</script>

<template>
  <div class="diag">
    <svg viewBox="0 0 360 340" role="img" aria-label="Diagrama de um bloco do Transformer">
      <defs><marker id="seta-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker></defs>
      <line x1="80" y1="322" x2="80" y2="14" class="res" marker-end="url(#seta-b)" />
      <text x="80" y="334" class="leg" text-anchor="middle">entra</text>
      <text x="80" y="10" class="leg" text-anchor="middle">sai</text>
      <text x="40" y="170" class="leg" transform="rotate(-90 40 170)" text-anchor="middle">fluxo residual</text>
      <path d="M80 306 H215 V288 M215 262 V232 M80 166 H215 V150 M215 124 V94" class="ramo" />
      <path d="M215 206 V180 H90 M215 68 V42 H90" class="ramo" marker-end="url(#seta-b)" />
      <g v-for="(p, i) in pecas" :key="p.id" class="peca" :class="{ on: sel === i }" tabindex="0" @mouseenter="sel = i" @focus="sel = i" @click="sel = i">
        <rect x="110" :y="p.y" width="210" height="26" rx="7" />
        <text x="215" :y="p.y + 17" text-anchor="middle">{{ p.rot }}</text>
      </g>
      <circle cx="80" cy="180" r="8" class="mais" /><text x="80" y="184.5" text-anchor="middle" class="sinal">+</text>
      <circle cx="80" cy="42" r="8" class="mais" /><text x="80" y="46.5" text-anchor="middle" class="sinal">+</text>
    </svg>
    <div class="txt">
      <p class="tit">{{ pecas[sel].rot }}</p>
      <p>{{ pecas[sel].txt }}</p>
      <p class="nota">Os dois <b>+</b> são o atalho residual: o resultado de cada peça é <b>somado</b> ao vetor que vinha, em vez de substituí-lo.</p>
    </div>
  </div>
</template>

<style scoped>
.diag { display: grid; grid-template-columns: minmax(240px, 360px) 1fr; gap: 16px; align-items: center; }
svg { width: 100%; color: var(--vp-c-text-2); }
.res { stroke: var(--c-entrada); stroke-width: 4; }
.ramo { fill: none; stroke: var(--vp-c-text-3); stroke-width: 1.5; }
.peca rect { fill: var(--vp-c-bg); stroke: var(--exp-borda); stroke-width: 1.5; }
.peca text { font-size: 12.5px; fill: var(--vp-c-text-1); font-family: system-ui, sans-serif; }
.peca { cursor: pointer; outline: none; }
.peca.on rect { stroke: var(--c-saida); stroke-width: 2.5; fill: var(--c-saida-soft); }
.mais { fill: var(--vp-c-bg); stroke: var(--c-entrada); stroke-width: 2; }
.sinal { font-size: 14px; font-weight: 800; fill: var(--c-entrada); }
.leg { font-size: 11px; fill: var(--vp-c-text-2); font-family: system-ui, sans-serif; }
.tit { font-weight: 700; color: var(--c-saida); margin: 0; }
.nota { font-size: 13.5px; color: var(--vp-c-text-2); }
@media (max-width: 640px) { .diag { grid-template-columns: 1fr; } }
</style>

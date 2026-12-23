<script setup lang="ts">
import { ref } from 'vue'

// Mapeia cada parte do neurônio biológico na peça equivalente do artificial.
const partes = [
  { id: 'dendritos', bio: 'Dendritos', art: 'Entradas (x)', texto: 'Recebem sinais de outros neurônios. No artificial, são os números que chegam.' },
  { id: 'sinapses', bio: 'Sinapses', art: 'Pesos (w)', texto: 'Cada conexão é mais forte ou mais fraca. No artificial, um número multiplica cada entrada.' },
  { id: 'corpo', bio: 'Corpo celular', art: 'Soma (z)', texto: 'Junta tudo o que chegou. No artificial, é a soma ponderada.' },
  { id: 'axonio', bio: 'Axônio', art: 'Saída (ativação)', texto: 'Dispara ou não, e passa o sinal adiante. No artificial, a ativação decide o valor que segue.' },
]
const sel = ref('dendritos')
</script>

<template>
  <div class="bio">
    <div class="abas" role="tablist">
      <button v-for="p in partes" :key="p.id" role="tab" type="button" :aria-selected="sel === p.id" :class="{ on: sel === p.id }" @click="sel = p.id">
        {{ p.bio }} → {{ p.art }}
      </button>
    </div>
    <svg viewBox="0 0 640 200" role="img" aria-label="Neurônio biológico ao lado do artificial">
      <!-- biológico -->
      <g :class="{ foco: sel === 'dendritos' }">
        <path d="M30,40 Q70,70 100,95 M20,100 Q60,100 100,100 M30,165 Q70,130 100,108 M55,20 Q70,60 85,85" class="traco" />
      </g>
      <g :class="{ foco: sel === 'sinapses' }">
        <circle cx="30" cy="40" r="6" class="ponto" /><circle cx="20" cy="100" r="6" class="ponto" /><circle cx="30" cy="165" r="6" class="ponto" /><circle cx="55" cy="20" r="6" class="ponto" />
      </g>
      <g :class="{ foco: sel === 'corpo' }"><ellipse cx="125" cy="100" rx="30" ry="26" class="corpo" /></g>
      <g :class="{ foco: sel === 'axonio' }"><path d="M155,100 C200,100 220,100 280,100 M280,100 l12,-10 M280,100 l12,10 M280,100 l14,0" class="traco" /></g>
      <text x="150" y="190" text-anchor="middle" class="legenda">biológico</text>
      <!-- artificial -->
      <g :class="{ foco: sel === 'dendritos' }">
        <circle cx="380" cy="45" r="14" class="ent" /><circle cx="380" cy="100" r="14" class="ent" /><circle cx="380" cy="155" r="14" class="ent" />
        <text x="380" y="50" text-anchor="middle" class="rot">x₁</text><text x="380" y="105" text-anchor="middle" class="rot">x₂</text><text x="380" y="160" text-anchor="middle" class="rot">x₃</text>
      </g>
      <g :class="{ foco: sel === 'sinapses' }">
        <line x1="394" y1="45" x2="490" y2="100" class="peso" /><line x1="394" y1="100" x2="490" y2="100" class="peso" /><line x1="394" y1="155" x2="490" y2="100" class="peso" />
        <text x="440" y="62" class="rot2">w₁</text><text x="440" y="95" class="rot2">w₂</text><text x="440" y="142" class="rot2">w₃</text>
      </g>
      <g :class="{ foco: sel === 'corpo' }"><circle cx="515" cy="100" r="26" class="corpo" /><text x="515" y="106" text-anchor="middle" class="rot">Σ</text></g>
      <g :class="{ foco: sel === 'axonio' }"><line x1="541" y1="100" x2="610" y2="100" class="saida" /><text x="615" y="105" class="rot">y</text></g>
      <text x="495" y="190" text-anchor="middle" class="legenda">artificial</text>
    </svg>
    <p class="texto" aria-live="polite">{{ partes.find((p) => p.id === sel)!.texto }}</p>
  </div>
</template>

<style scoped>
.abas { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.abas button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 4px 12px; font-size: 13.5px; background: var(--vp-c-bg); }
.abas button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
svg { width: 100%; max-width: 680px; display: block; margin: 0 auto; }
g { opacity: .35; transition: opacity .3s; }
g.foco { opacity: 1; }
.traco { fill: none; stroke: var(--vp-c-text-2); stroke-width: 4; stroke-linecap: round; }
.ponto { fill: var(--c-pos); }
.corpo { fill: var(--c-saida-soft); stroke: var(--c-saida); stroke-width: 3; }
.ent { fill: var(--c-entrada-soft); stroke: var(--c-entrada); stroke-width: 2; }
.peso { stroke: var(--c-pos); stroke-width: 3; }
.saida { stroke: var(--c-saida); stroke-width: 4; }
.rot { font-size: 14px; font-weight: 700; fill: var(--vp-c-text-1); }
.rot2 { font-size: 13px; font-weight: 700; fill: var(--c-pos); }
.legenda { font-size: 13px; fill: var(--vp-c-text-2); }
.texto { min-height: 3em; margin: 8px 0 0; color: var(--vp-c-text-1); }
</style>

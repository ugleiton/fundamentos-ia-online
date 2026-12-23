<script setup lang="ts">
import { computed, ref } from 'vue'
import { br, neuronio } from '@nucleo/neuronio'

const props = withDefaults(defineProps<{ missoes?: boolean }>(), { missoes: true })

const nublado = ref(0.9)
const previsao = ref(0.7)
const carro = ref(1)
const wN = ref(2)
const wP = ref(3)
const wC = ref(-2.5)
const vies = ref(-1.5)

const entradas = computed(() => [
  { nome: 'Céu nublado', x: nublado.value, w: wN.value },
  { nome: 'Previsão de chuva', x: previsao.value, w: wP.value },
  { nome: 'Vou de carro', x: carro.value, w: wC.value },
])
const r = computed(() => neuronio(entradas.value.map((e) => e.x), entradas.value.map((e) => e.w), vies.value))
const leva = computed(() => r.value.saida === 1)

// Missões em sequência: cada uma ensina uma coisa.
const lista = [
  { texto: 'Mude só uma informação (não os pesos) para o neurônio decidir levar o guarda-chuva.',
    feita: () => leva.value && wN.value === 2 && wP.value === 3 && wC.value === -2.5 && vies.value === -1.5 },
  { texto: 'Volte "Vou de carro" para 1 e faça o neurônio levar mesmo assim, mexendo só no viés.',
    feita: () => leva.value && carro.value === 1 && wN.value === 2 && wP.value === 3 && wC.value === -2.5 },
  { texto: 'Crie uma pessoa que ignora a previsão do tempo: o peso da previsão precisa ser 0.',
    feita: () => wP.value === 0 },
]
const atual = ref(0)
const missao = computed(() => lista[Math.min(atual.value, lista.length - 1)])
const cumprida = computed(() => missao.value.feita())

// Desenho
const yEntrada = [50, 130, 210]
const espessura = (w: number) => 1 + Math.min(Math.abs(w), 4) * 2
const corPeso = (w: number) => (w >= 0 ? 'var(--c-pos)' : 'var(--c-neg)')
</script>

<template>
  <div class="guarda-chuva">
    <div v-if="props.missoes">
      <Missao :cumprida="cumprida">
        {{ missao.texto }}
        <button v-if="cumprida && atual < lista.length - 1" class="prox" type="button" @click="atual++">Próxima missão →</button>
      </Missao>
    </div>

    <div class="rolagem"><svg viewBox="-40 0 600 260" role="img" :aria-label="`Neurônio: soma ${br(r.z)}, decisão ${leva ? 'levar' : 'não levar'} o guarda-chuva`">
      <g v-for="(e, i) in entradas" :key="i">
        <line x1="150" :y1="yEntrada[i]" x2="350" y2="130" :stroke="corPeso(e.w)" :stroke-width="espessura(e.w)"
              :stroke-opacity="0.25 + 0.75 * Math.min(1, Math.abs(e.x))" stroke-linecap="round" />
        <text :x="250" :y="(yEntrada[i] + 130) / 2 - 8" class="peso" :fill="corPeso(e.w)" text-anchor="middle">
          × {{ (e.w > 0 ? '+' : '') + br(e.w) }}
        </text>
        <circle cx="130" :cy="yEntrada[i]" r="24" fill="var(--c-entrada-soft)" stroke="var(--c-entrada)" stroke-width="2" />
        <text x="130" :y="yEntrada[i] + 5" text-anchor="middle" class="valor" fill="var(--c-entrada)">{{ br(e.x) }}</text>
        <text x="96" :y="yEntrada[i] + 5" text-anchor="end" class="nome">{{ e.nome }}</text>
      </g>
      <circle cx="360" cy="130" r="42" fill="var(--vp-c-bg)" stroke="var(--vp-c-text-2)" stroke-width="2" />
      <text x="360" y="124" text-anchor="middle" class="nome">soma</text>
      <text x="360" y="146" text-anchor="middle" class="valor grande">{{ br(r.z) }}</text>
      <text x="360" y="198" text-anchor="middle" class="nome pequeno">viés {{ br(vies) }}</text>
      <line x1="402" y1="130" x2="440" y2="130" stroke="var(--c-saida)" stroke-width="3" />
      <rect x="440" y="100" width="112" height="60" rx="12" :fill="leva ? 'var(--c-saida)' : 'var(--vp-c-bg)'" stroke="var(--c-saida)" stroke-width="2" />
      <text x="496" y="126" text-anchor="middle" class="nome" :fill="leva ? '#fff' : 'var(--c-saida)'">{{ leva ? '☂ Leva' : 'Não leva' }}</text>
      <text x="496" y="146" text-anchor="middle" class="nome pequeno" :fill="leva ? '#fff' : 'var(--c-saida)'">soma {{ r.z >= 0 ? '≥' : '<' }} 0</text>
    </svg></div>

    <div class="controles">
      <fieldset>
        <legend><span class="t-entrada">Informações</span> (o que você observa)</legend>
        <Slider v-model="nublado" rotulo="Céu nublado" cor="entrada" />
        <Slider v-model="previsao" rotulo="Previsão de chuva" cor="entrada" />
        <Slider v-model="carro" rotulo="Vou de carro" cor="entrada" :passo="1" :casas="0" />
      </fieldset>
      <fieldset>
        <legend><span class="t-pos">Pesos</span> e viés (quem você é)</legend>
        <Slider v-model="wN" rotulo="Peso do céu" cor="peso" :min="-4" :max="4" :passo="0.5" />
        <Slider v-model="wP" rotulo="Peso da previsão" cor="peso" :min="-4" :max="4" :passo="0.5" />
        <Slider v-model="wC" rotulo="Peso do carro" cor="peso" :min="-4" :max="4" :passo="0.5" />
        <Slider v-model="vies" rotulo="Viés (preguiça)" cor="peso" :min="-4" :max="4" :passo="0.5" />
      </fieldset>
    </div>

    <table class="conta">
      <thead><tr><th>Informação</th><th>Valor</th><th>Peso</th><th>Valor × peso</th></tr></thead>
      <tbody>
        <tr v-for="e in entradas" :key="e.nome">
          <td>{{ e.nome }}</td>
          <td class="t-entrada">{{ br(e.x) }}</td>
          <td :style="{ color: corPeso(e.w) }">{{ br(e.w) }}</td>
          <td>{{ br(e.x * e.w, 2) }}</td>
        </tr>
        <tr><td>Viés</td><td></td><td></td><td>{{ br(vies, 2) }}</td></tr>
        <tr class="total"><td colspan="3">Soma</td><td class="t-saida">{{ br(r.z, 2) }}</td></tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.rolagem { overflow-x: auto; }
svg { width: 100%; min-width: 460px; max-width: 660px; display: block; margin: 0 auto 8px; }
.nome { font-size: 13px; fill: var(--vp-c-text-1); }
.pequeno { font-size: 11.5px; fill: var(--vp-c-text-2); }
.valor { font-size: 15px; font-weight: 700; font-family: var(--vp-font-family-mono); }
.valor.grande { font-size: 18px; fill: var(--vp-c-text-1); }
.peso { paint-order: stroke; stroke: var(--exp-fundo); stroke-width: 5px; stroke-linejoin: round; font-size: 13px; font-weight: 700; font-family: var(--vp-font-family-mono); }
.controles { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
fieldset { border: 1px solid var(--exp-borda); border-radius: 10px; padding: 6px 12px 10px; margin: 0; min-width: 0; }
legend { font-size: 13px; color: var(--vp-c-text-2); padding: 0 6px; }
.conta { width: 100%; margin: 14px 0 0; display: table; font-variant-numeric: tabular-nums; }
.conta td:not(:first-child), .conta th:not(:first-child) { text-align: right; font-family: var(--vp-font-family-mono); }
.total td { font-weight: 700; }
.prox { margin-left: 8px; font-weight: 600; color: var(--c-pos); text-decoration: underline; }
@media (max-width: 680px) { .controles { grid-template-columns: 1fr; } }
</style>

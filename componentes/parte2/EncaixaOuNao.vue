<script setup lang="ts">
import { computed, ref } from 'vue'
import { formaMatmul } from '@nucleo/matriz'

// Jogo: a multiplicação dessas formas encaixa? Se sim, qual é a forma do resultado?
const rodadas: [number[], number[]][] = [
  [[2, 3], [3, 4]], [[3, 2], [3, 4]], [[1, 5], [5, 1]], [[5, 1], [1, 5]],
  [[8, 16, 64], [64, 32]], [[4, 10], [4, 10]], [[32, 128, 256], [256, 1024]], [[6, 4, 2], [6, 3, 5]],
]
const r = ref(0)
const acertos = ref(0)
const resposta = ref<string | null>(null)
const fmt = (f: number[] | null) => (f ? '(' + f.join(', ') + ')' : 'não encaixa')
const certa = computed(() => fmt(formaMatmul(rodadas[r.value][0], rodadas[r.value][1])))
const opcoes = computed(() => {
  const [a, b] = rodadas[r.value]
  const cand = new Set([
    certa.value,
    'não encaixa',
    fmt([...a.slice(0, -2), a[a.length - 1], b[b.length - 2]]),
    fmt([...a.slice(0, -2), b[b.length - 1], a[a.length - 2]]),
  ])
  return [...cand].sort()
})
function responder(o: string) {
  if (resposta.value) return
  resposta.value = o
  if (o === certa.value) acertos.value++
}
function proxima() { resposta.value = null; r.value++ }
</script>

<template>
  <div class="jogo">
    <template v-if="r < rodadas.length">
      <p class="placar">Rodada {{ r + 1 }} de {{ rodadas.length }} · {{ acertos }} acerto(s)</p>
      <p class="pergunta">
        <b class="t-entrada">{{ fmt(rodadas[r][0]) }}</b> @ <b class="t-pos">{{ fmt(rodadas[r][1]) }}</b> = ?
      </p>
      <div class="opcoes">
        <button v-for="o in opcoes" :key="o" type="button" :disabled="!!resposta"
                :class="{ certa: resposta && o === certa, errada: resposta === o && o !== certa }" @click="responder(o)">{{ o }}</button>
      </div>
      <p v-if="resposta" class="explica">
        <template v-if="certa === 'não encaixa'">
          A última dimensão da esquerda ({{ rodadas[r][0].at(-1) }}) precisa ser igual à penúltima da direita ({{ rodadas[r][1].at(-2) }}).
        </template>
        <template v-else>
          {{ rodadas[r][0].at(-1) }} = {{ rodadas[r][1].at(-2) }}, então encaixa. Essa dimensão "some" na soma, e sobram as outras: {{ certa }}.
        </template>
        <button type="button" class="prox" @click="proxima">Próxima →</button>
      </p>
    </template>
    <p v-else class="fim">
      Fim: {{ acertos }} de {{ rodadas.length }}.
      <button type="button" class="prox" @click="r = 0; acertos = 0; resposta = null">Jogar de novo</button>
    </p>
  </div>
</template>

<style scoped>
.placar { font-size: 13.5px; color: var(--vp-c-text-2); margin: 0; }
.pergunta { font-family: var(--vp-font-family-mono); font-size: 20px; text-align: center; margin: 12px 0; }
.opcoes { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
.opcoes button { font-family: var(--vp-font-family-mono); padding: 8px; border-radius: 8px; border: 1px solid var(--exp-borda); background: var(--vp-c-bg); }
.opcoes button:not(:disabled):hover { border-color: var(--vp-c-brand-1); }
.opcoes button.certa { border-color: var(--c-pos); background: var(--c-pos-soft); }
.opcoes button.errada { border-color: var(--c-neg); background: var(--c-neg-soft); }
.explica { margin-top: 10px; color: var(--vp-c-text-2); }
.prox { margin-left: 8px; font-weight: 600; color: var(--vp-c-brand-1); text-decoration: underline; }
.fim { font-weight: 600; text-align: center; }
</style>

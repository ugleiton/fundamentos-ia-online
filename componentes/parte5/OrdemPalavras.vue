<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { misturar, posicaoSenoidal } from '@nucleo/atencao'

// Sem informação de posição, a atenção não distingue "o cão mordeu o homem" de "o homem mordeu o cão".
const V: Record<string, number[]> = { o: [0.1, 0.1, 0, 0], cão: [1, 0, 0.2, 0], homem: [0, 1, 0.2, 0], mordeu: [0.5, 0.5, 1, 0] }
const A = ['o', 'cão', 'mordeu', 'o', 'homem']
const B = ['o', 'homem', 'mordeu', 'o', 'cão']
const comPosicao = ref(false)
const forca = ref(0.6)
const vetores = (f: string[]) => f.map((p, i) => {
  const ps = posicaoSenoidal(i, 4)
  return V[p].map((v, k) => v + (comPosicao.value ? forca.value * ps[k] : 0))
})
const ra = computed(() => misturar(vetores(A), 2, 0.5))
const rb = computed(() => misturar(vetores(B), 2, 0.5))
const dif = computed(() => Math.hypot(...ra.value.saida.map((v, k) => v - rb.value.saida[k])))
</script>

<template>
  <div>
    <label class="chave"><input v-model="comPosicao" type="checkbox" /> somar um vetor de posição a cada palavra</label>
    <Slider v-if="comPosicao" v-model="forca" rotulo="Força da posição" :min="0" :max="1.5" :passo="0.05" :casas="2" />
    <div class="duas">
      <div v-for="(f, k) in [A, B]" :key="k" class="frase">
        <p class="pals"><span v-for="(p, i) in f" :key="i" :class="{ eu: i === 2 }">{{ p }}</span></p>
        <p class="rot">o que "mordeu" vira depois da atenção:</p>
        <p class="vet">({{ (k ? rb : ra).saida.map((v) => br(v, 2)).join('; ') }})</p>
      </div>
    </div>
    <p class="res" :class="{ igual: dif < 0.001 }">
      <template v-if="dif < 0.001">Os dois vetores são <b>idênticos</b>. Para a atenção sozinha, as duas frases são o mesmo saco de palavras.</template>
      <template v-else>Agora os vetores diferem (distância {{ br(dif, 3) }}). A rede tem como saber quem mordeu quem.</template>
    </p>
  </div>
</template>

<style scoped>
.chave { font-size: 14px; display: block; margin-bottom: 6px; }
.duas { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 10px; }
.frase { border: 1px solid var(--exp-borda); border-radius: 10px; padding: 10px 12px; background: var(--vp-c-bg); }
.pals { display: flex; gap: 6px; flex-wrap: wrap; font-size: 16px; margin: 0; }
.pals .eu { color: var(--c-saida); font-weight: 700; }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 8px 0 2px; }
.vet { font-family: var(--vp-font-family-mono); font-size: 13px; margin: 0; }
.res { font-size: 14.5px; padding: 8px 12px; border-radius: 8px; background: var(--c-pos-soft); margin-top: 12px; }
.res.igual { background: var(--c-neg-soft); }
@media (max-width: 640px) { .duas { grid-template-columns: 1fr; } }
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { atencao } from '@nucleo/atencao'

// Com e sem máscara: na geração, ninguém pode olhar para o futuro.
const tokens = ['Lia', 'abriu', 'a', 'porta', 'e', 'saiu']
const X = [[1, 0.2, 0], [0.1, 1, 0.3], [0.2, 0.2, 0.2], [0.8, 0.1, 0.6], [0.2, 0.3, 0.1], [0.3, 0.9, 0.4]]
const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
const W = [[2, 0, 0], [0, 2, 0], [0, 0, 2]]
const causal = ref(true)
const r = computed(() => atencao(X, W, I, I, causal.value))
const linha = ref(3)
</script>

<template>
  <div class="masc">
    <div>
      <label class="chave"><input v-model="causal" type="checkbox" /> máscara causal (não olhar o futuro)</label>
      <MapaCalor :valores="r.pesos" :linhas="tokens" :mascara="causal" :destaque="linha" @escolher="linha = $event" />
    </div>
    <div class="texto">
      <p>Quando o modelo está em <b>"{{ tokens[linha] }}"</b>, ele pode olhar para:</p>
      <p class="frase">
        <span v-for="(t, j) in tokens" :key="j" :class="{ vis: !causal || j <= linha, eu: j === linha }">{{ t }}</span>
      </p>
      <p v-if="causal" class="nota">As palavras depois de "{{ tokens[linha] }}" ainda não existem quando o modelo está escrevendo. Treinar sem a máscara seria como fazer a prova com o gabarito do lado.</p>
      <p v-else class="nota aviso">Sem máscara, "{{ tokens[linha] }}" espia as palavras seguintes. No treino, o modelo aprenderia a copiar o futuro e não saberia prever nada sozinho.</p>
    </div>
  </div>
</template>

<style scoped>
.masc { display: grid; grid-template-columns: minmax(240px, 340px) 1fr; gap: 18px; align-items: start; }
.chave { font-size: 14px; display: block; margin-bottom: 8px; }
.frase { display: flex; flex-wrap: wrap; gap: 6px; font-size: 16px; }
.frase span { padding: 2px 6px; border-radius: 6px; opacity: .25; transition: opacity .2s; }
.frase span.vis { opacity: 1; background: var(--c-saida-soft); }
.frase span.eu { outline: 2px solid var(--c-saida); font-weight: 700; }
.nota { font-size: 14px; color: var(--vp-c-text-2); }
.aviso { color: var(--c-neg); }
@media (max-width: 640px) { .masc { grid-template-columns: 1fr; } }
</style>

<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { Tokenizador, treinarBPE } from '@nucleo/tokenizador'
import { carregarJSON, corToken, visivel } from '../base/dados'

// Treina um BPE pequeno ao vivo, com histórias reais, e mostra cada fusão.
const MAX = 300
const treino = shallowRef<{ fusoes: [string, string][]; vocab: string[] }>()
const base = ref<string[]>([])
const n = ref(0)
const frase = ref('O menino brincava com o cachorro no parque.')
const erro = ref('')

onMounted(async () => {
  try {
    const d = await carregarJSON<{ historias: string[] }>('amostra-historias.json')
    const textos = d.historias.slice(0, 150)
    treino.value = treinarBPE(textos, MAX)
    base.value = treino.value.vocab.slice(0, treino.value.vocab.length - treino.value.fusoes.length)
  } catch { erro.value = 'Amostra de histórias ainda não disponível.' }
})

const tok = computed(() => {
  if (!treino.value) return null
  const fus = treino.value.fusoes.slice(0, n.value)
  return new Tokenizador({ vocab: ['<unk>', ...base.value, ...fus.map(([a, b]) => a + b)], fusoes: fus, especiais: ['<unk>'] })
})
const ids = computed(() => (tok.value ? tok.value.codificar(frase.value) : []))
const ultimas = computed(() => (treino.value ? treino.value.fusoes.slice(Math.max(0, n.value - 8), n.value).reverse() : []))
</script>

<template>
  <p v-if="erro" class="erro">{{ erro }}</p>
  <div v-else-if="treino">
    <Slider v-model="n" rotulo="Fusões aprendidas" :min="0" :max="treino.fusoes.length" :passo="1" :casas="0" />
    <input v-model="frase" class="frase" aria-label="Frase para tokenizar" />
    <div class="tokens">
      <span v-for="(i, k) in ids" :key="k" class="tk" :style="{ background: corToken(i, 0.28) }">{{ visivel(tok!.vocab[i]) }}</span>
    </div>
    <p class="cont">{{ [...frase].length }} caracteres → <b>{{ ids.length }}</b> tokens · vocabulário: {{ base.length + n }} símbolos</p>
    <div class="fusoes">
      <p class="rot">Últimas fusões (a mais recente em cima):</p>
      <ol :start="n" reversed>
        <li v-for="([a, b], k) in ultimas" :key="k"><code>{{ visivel(a) }}</code> + <code>{{ visivel(b) }}</code> → <code class="novo">{{ visivel(a + b) }}</code></li>
      </ol>
      <p v-if="!n" class="rot">Nenhuma ainda: cada caractere é um token.</p>
    </div>
  </div>
  <p v-else>Treinando o BPE com 150 histórias…</p>
</template>

<style scoped>
.frase { width: 100%; font-family: var(--vp-font-family-mono); font-size: 14px; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 6px 8px; background: var(--vp-c-bg); margin-top: 8px; }
.tokens { display: flex; flex-wrap: wrap; gap: 3px; margin: 10px 0; font-family: var(--vp-font-family-mono); font-size: 14px; }
.tk { padding: 3px 5px; border-radius: 5px; white-space: pre; }
.cont { font-size: 13.5px; color: var(--vp-c-text-2); margin: 0; }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 8px 0 2px; }
.fusoes ol { font-size: 14px; margin: 0; padding-left: 40px; }
code.novo { background: var(--c-saida-soft); color: var(--c-saida); font-weight: 700; }
.erro { color: var(--c-neg); }
</style>

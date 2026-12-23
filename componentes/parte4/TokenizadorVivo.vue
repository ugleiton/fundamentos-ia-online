<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { Tokenizador, type DadosTokenizador } from '@nucleo/tokenizador'
import { carregarJSON, corToken, visivel } from '../base/dados'

const modelos = [
  { id: 'historias', nome: 'Histórias (4.096 tokens)', arquivo: 'tokenizador-historias.json', exemplo: 'Era uma vez uma menina chamada Lia que adorava girafas.' },
  { id: 'codigo', nome: 'Código (≈1.000 tokens)', arquivo: 'tokenizador-codigo.json', exemplo: 'def soma_lista(numeros):\n    return sum(numeros)' },
  { id: 'musica', nome: 'Música (só caracteres)', arquivo: 'tokenizador-musica.json', exemplo: 'L:1/8\nM:6/8\nK:D\nA2B c2d | e2f g3 |' },
]
const sel = ref(0)
const texto = ref(modelos[0].exemplo)
const toks = shallowRef<Record<string, Tokenizador>>({})
const erro = ref('')
const mostrarIds = ref(false)

async function garantir(i: number) {
  const m = modelos[i]
  if (toks.value[m.id]) return
  try {
    const d = await carregarJSON<DadosTokenizador>(m.arquivo)
    toks.value = { ...toks.value, [m.id]: new Tokenizador(d) }
  } catch { erro.value = 'Tokenizador ainda não disponível.' }
}
onMounted(() => garantir(0))
function trocar(i: number) { sel.value = i; texto.value = modelos[i].exemplo; garantir(i) }

const tok = computed(() => toks.value[modelos[sel.value].id])
const ids = computed(() => (tok.value ? tok.value.codificar(texto.value) : []))
const pedacos = computed(() => ids.value.map((i) => ({ id: i, t: tok.value!.vocab[i] })))
</script>

<template>
  <div>
    <div class="abas" role="tablist">
      <button v-for="(m, i) in modelos" :key="m.id" role="tab" type="button" :aria-selected="sel === i" :class="{ on: sel === i }" @click="trocar(i)">{{ m.nome }}</button>
    </div>
    <textarea v-model="texto" rows="3" aria-label="Texto para dividir em tokens" spellcheck="false" />
    <p v-if="erro" class="erro">{{ erro }}</p>
    <div v-else class="tokens" aria-live="polite">
      <span v-for="(p, i) in pedacos" :key="i" class="tk" :style="{ background: corToken(p.id) }" :title="`id ${p.id}`">
        <template v-if="mostrarIds">{{ p.id }}</template><template v-else>{{ visivel(p.t) }}</template>
      </span>
    </div>
    <div class="rodape">
      <span><b>{{ [...texto].length }}</b> caracteres → <b>{{ ids.length }}</b> tokens</span>
      <label><input v-model="mostrarIds" type="checkbox" /> mostrar os números (ids)</label>
    </div>
  </div>
</template>

<style scoped>
.abas { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.abas button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 4px 12px; font-size: 13.5px; background: var(--vp-c-bg); }
.abas button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
textarea { width: 100%; font-family: var(--vp-font-family-mono); font-size: 14px; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 8px; background: var(--vp-c-bg); resize: vertical; }
.tokens { display: flex; flex-wrap: wrap; gap: 3px; margin: 10px 0; min-height: 34px; font-family: var(--vp-font-family-mono); font-size: 14px; }
.tk { padding: 3px 5px; border-radius: 5px; border: 1px solid rgba(0, 0, 0, .06); white-space: pre; }
.rodape { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 13.5px; color: var(--vp-c-text-2); }
.erro { color: var(--c-neg); }
</style>

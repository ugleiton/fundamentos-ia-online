<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { Tokenizador, type DadosTokenizador } from '@nucleo/tokenizador'
import { carregarJSON, visivel } from '../base/dados'

// Como um diálogo de treino vira tokens, e em quais deles o modelo é cobrado.
const DIALOGOS = [
  '<|usuario|>Oi!<|assistente|>Olá! Eu sou um pequeno contador de histórias. Quer ouvir uma?<|usuario|>Me conta uma história sobre um gato.<|assistente|>Era uma vez um gato chamado Tom. Ele gostava de dormir no sol.<|fim|>',
  '<|usuario|>Qual é a capital da França?<|assistente|>Eu só sei contar histórias. Quer ouvir uma sobre um castelo?<|fim|>',
]
const tok = shallowRef<Tokenizador>()
const sel = ref(0)
onMounted(async () => { tok.value = new Tokenizador(await carregarJSON<DadosTokenizador>('tokenizador-historias.json')) })
const itens = computed(() => {
  if (!tok.value) return []
  const ids = tok.value.codificar(DIALOGOS[sel.value])
  let falando = false
  return ids.map((id) => {
    let conta: boolean
    if (id === 3) { conta = false; falando = true }
    else if (id === 2) { conta = falando; falando = false }
    else conta = falando
    return { id, t: tok.value!.vocab[id], conta, especial: id <= 3 }
  })
})
const n = computed(() => itens.value.filter((x) => x.conta).length)
</script>

<template>
  <div v-if="tok">
    <div class="abas">
      <button v-for="(_, i) in DIALOGOS" :key="i" type="button" :class="{ on: sel === i }" @click="sel = i">Diálogo {{ i + 1 }}</button>
    </div>
    <div class="toks">
      <span v-for="(x, i) in itens" :key="i" :class="{ conta: x.conta, esp: x.especial }" :title="x.conta ? 'o modelo é cobrado por prever este token' : 'só contexto: não entra na perda'">{{ x.especial ? x.t : visivel(x.t) }}</span>
    </div>
    <p class="leg"><i class="conta" /> entra na perda ({{ n }} tokens) &nbsp; <i /> só contexto ({{ itens.length - n }} tokens)</p>
  </div>
</template>

<style scoped>
.abas { display: flex; gap: 6px; margin-bottom: 8px; }
.abas button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 3px 12px; font-size: 13.5px; background: var(--vp-c-bg); }
.abas button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.toks { display: flex; flex-wrap: wrap; gap: 2px; font-family: var(--vp-font-family-mono); font-size: 13px; line-height: 1.9; }
.toks span { padding: 1px 4px; border-radius: 4px; background: var(--vp-c-bg-soft); color: var(--vp-c-text-2); white-space: pre; }
.toks span.conta { background: var(--c-pos-soft); color: var(--c-pos); font-weight: 600; }
.toks span.esp { outline: 1.5px solid var(--c-saida); color: var(--c-saida); }
.leg { font-size: 12.5px; color: var(--vp-c-text-2); margin-top: 8px; }
.leg i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; vertical-align: middle; background: var(--vp-c-bg-soft); }
.leg i.conta { background: var(--c-pos-soft); outline: 1px solid var(--c-pos); }
</style>

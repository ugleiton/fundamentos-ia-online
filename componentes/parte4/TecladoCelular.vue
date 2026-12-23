<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { br } from '@nucleo/neuronio'
import { bigramas, seguintes } from '@nucleo/palavras'
import { carregarJSON } from '../base/dados'

// O "teclado do celular": sugere a próxima palavra olhando só a última.
const cont = shallowRef<Map<string, Map<string, number>>>()
const frase = ref<string[]>(['era', 'uma'])
const erro = ref('')
onMounted(async () => {
  try {
    const d = await carregarJSON<{ historias: string[] }>('amostra-historias.json')
    cont.value = bigramas(d.historias)
  } catch { erro.value = 'Amostra de histórias ainda não disponível.' }
})
const ultima = computed(() => frase.value[frase.value.length - 1] ?? '.')
const sugestoes = computed(() => (cont.value ? seguintes(cont.value, ultima.value, 3) : []))
const tabela = computed(() => (cont.value ? seguintes(cont.value, ultima.value, 8) : []))
function escolher(p: string) { frase.value = [...frase.value, p] }
function sortear() {
  const t = tabela.value
  if (!t.length) return
  let r = Math.random() * t.reduce((s, x) => s + x.p, 0)
  for (const x of t) { r -= x.p; if (r <= 0) return escolher(x.palavra) }
}
</script>

<template>
  <p v-if="erro" class="erro">{{ erro }}</p>
  <div v-else class="teclado">
    <div class="tela">
      <p class="texto">{{ frase.join(' ').replace(/ ([.!?])/g, '$1') }}<span class="cursor">|</span></p>
      <div class="sugs">
        <button v-for="s in sugestoes" :key="s.palavra" type="button" @click="escolher(s.palavra)">{{ s.palavra }}</button>
      </div>
    </div>
    <div class="lado">
      <p class="rot">Depois de "<b>{{ ultima }}</b>", nas histórias de exemplo, vem:</p>
      <table>
        <tr v-for="t in tabela" :key="t.palavra"><td>{{ t.palavra }}</td><td class="b"><i :style="{ width: t.p * 100 + '%' }" /></td><td class="num">{{ br(t.p * 100, 0) }}%</td></tr>
      </table>
      <div class="botoes">
        <button type="button" @click="sortear">Sortear a próxima</button>
        <button type="button" @click="frase = frase.slice(0, -1)">Apagar uma</button>
        <button type="button" @click="frase = ['era', 'uma']">Recomeçar</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.teclado { display: grid; grid-template-columns: 280px 1fr; gap: 18px; }
.tela { border: 8px solid var(--vp-c-text-1); border-radius: 26px; padding: 14px; background: var(--vp-c-bg); min-height: 240px; display: flex; flex-direction: column; justify-content: space-between; }
.texto { font-size: 16px; line-height: 1.5; }
.cursor { animation: pisca 1s steps(1) infinite; color: var(--vp-c-brand-1); }
@keyframes pisca { 50% { opacity: 0; } }
.sugs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; border-top: 1px solid var(--exp-borda); padding-top: 8px; }
.sugs button { padding: 6px 2px; border-radius: 6px; background: var(--vp-c-bg-soft); font-size: 14px; }
.rot { font-size: 13px; color: var(--vp-c-text-2); margin: 0 0 6px; }
table { display: table; width: 100%; margin: 0; font-size: 14px; }
td { padding: 3px 6px !important; border: none !important; }
td.b { width: 55%; } td.b i { display: block; height: 10px; border-radius: 3px; background: var(--c-saida); }
td.num { font-family: var(--vp-font-family-mono); text-align: right; }
.botoes { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
.botoes button { border: 1px solid var(--exp-borda); border-radius: 8px; padding: 4px 10px; background: var(--vp-c-bg); font-size: 13.5px; }
.erro { color: var(--c-neg); }
@media (max-width: 640px) { .teclado { grid-template-columns: 1fr; } }
</style>

<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue'
import { carregarJSON } from '../base/dados'

// As mesmas mensagens, antes e depois do ajuste fino com diálogos.
const d = shallowRef<{ antes: Record<string, string>; depois: Record<string, string> }>()
const erro = ref('')
const sel = ref('')
onMounted(async () => {
  try { d.value = await carregarJSON('antes-depois-conversa.json'); sel.value = Object.keys(d.value!.antes)[0] } catch { erro.value = 'Comparação ainda não disponível.' }
})
const limpar = (t: string) => t.replace(/<\|usuario\|>/g, '\n[usuário] ').replace(/<\|assistente\|>/g, '\n[assistente] ').replace(/<\|fim\|>/g, ' [fim]')
</script>

<template>
  <p v-if="erro" class="erro">{{ erro }}</p>
  <div v-else-if="d">
    <div class="abas">
      <button v-for="p in Object.keys(d.antes)" :key="p" type="button" :class="{ on: sel === p }" @click="sel = p">{{ p }}</button>
    </div>
    <div class="duas">
      <div class="lado">
        <p class="tit">Antes: o modelo de histórias puro</p>
        <p class="msg"><b>{{ sel }}</b><span class="ger">{{ limpar(d.antes[sel].slice(sel.length)) }}</span></p>
      </div>
      <div class="lado depois">
        <p class="tit">Depois: o mesmo modelo, ajustado com diálogos</p>
        <p class="bolha usu">{{ sel }}</p>
        <p class="bolha ass">{{ d.depois[sel] }}</p>
      </div>
    </div>
  </div>
  <p v-else>Carregando…</p>
</template>

<style scoped>
.abas { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.abas button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 3px 10px; font-size: 13px; background: var(--vp-c-bg); }
.abas button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.duas { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.lado { border: 1px solid var(--exp-borda); border-radius: 10px; padding: 10px 12px; background: var(--vp-c-bg); }
.lado.depois { border-color: var(--c-pos); }
.tit { font-weight: 700; font-size: 13.5px; margin: 0 0 8px; }
.msg { font-size: 14.5px; white-space: pre-wrap; }
.ger { color: var(--c-neg); }
.bolha { padding: 8px 12px; border-radius: 14px; font-size: 14.5px; max-width: 92%; white-space: pre-wrap; margin: 6px 0; }
.usu { background: var(--vp-c-brand-1); color: #fff; margin-left: auto; border-bottom-right-radius: 4px; width: fit-content; }
.ass { background: var(--vp-c-bg-soft); border-bottom-left-radius: 4px; }
.erro { color: var(--c-neg); }
@media (max-width: 640px) { .duas { grid-template-columns: 1fr; } }
</style>

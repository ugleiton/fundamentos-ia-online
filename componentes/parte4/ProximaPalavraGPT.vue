<script setup lang="ts">
import { ref, watch } from 'vue'
import { br } from '@nucleo/neuronio'
import { usarModelo } from '../base/usarModelo'
import { visivel } from '../base/dados'

// O mesmo pedido do teclado, agora para um GPT que lê a frase inteira.
const props = withDefaults(defineProps<{ inicial?: string; k?: number }>(), { inicial: 'Lia foi ao parque e viu um', k: 10 })
const m = usarModelo('historias')
const texto = ref(props.inicial)
const top = ref<{ id: number; p: number }[]>([])
let pendente = 0

async function atualizar() {
  if (m.estado.value !== 'pronto') return
  const meu = ++pendente
  const ids = m.tok.value!.codificar(texto.value)
  if (!ids.length) { top.value = []; return }
  const r = await m.proximos(ids, props.k)
  if (meu === pendente) top.value = r
}
watch([texto, m.estado], atualizar)
function acrescentar(id: number) { texto.value += m.tok.value!.vocab[id] }
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <template v-if="m.estado.value === 'pronto'">
      <textarea v-model="texto" rows="2" aria-label="Começo do texto" />
      <p class="rot">Próximos tokens mais prováveis (clique para acrescentar):</p>
      <div class="lista">
        <button v-for="t in top" :key="t.id" type="button" class="op" @click="acrescentar(t.id)">
          <span class="tk">{{ visivel(m.tok.value!.vocab[t.id]) }}</span>
          <span class="b"><i :style="{ width: t.p * 100 + '%' }" /></span>
          <span class="num">{{ br(t.p * 100, 1) }}%</span>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
textarea { width: 100%; font-size: 15px; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 8px; background: var(--vp-c-bg); }
.rot { font-size: 13px; color: var(--vp-c-text-2); margin: 8px 0 4px; }
.lista { display: grid; gap: 3px; }
.op { display: grid; grid-template-columns: 130px 1fr 60px; gap: 8px; align-items: center; text-align: left; padding: 3px 6px; border-radius: 6px; }
.op:hover { background: var(--vp-c-bg-soft); }
.tk { font-family: var(--vp-font-family-mono); font-size: 14px; white-space: pre; }
.b { height: 10px; background: var(--vp-c-bg-soft); border-radius: 3px; overflow: hidden; }
.b i { display: block; height: 100%; background: var(--c-saida); }
.num { font-family: var(--vp-font-family-mono); font-size: 13px; text-align: right; }
</style>

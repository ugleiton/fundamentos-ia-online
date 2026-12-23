<script setup lang="ts">
import { computed } from 'vue'

// Desenha uma matriz com colchetes, destaca linhas, colunas ou células,
// e deixa editar se o pai passar `editavel`.
const props = withDefaults(defineProps<{
  valores: number[][]
  casas?: number
  linha?: number
  coluna?: number
  celula?: [number, number] | null
  editavel?: boolean
  cor?: 'entrada' | 'peso' | 'saida' | 'neutro'
  nome?: string
}>(), { casas: 1, linha: -1, coluna: -1, celula: null, editavel: false, cor: 'neutro', nome: '' })
const emit = defineEmits<{ editar: [i: number, j: number, v: number] }>()

const fmt = (v: number) => (Number.isInteger(v) && props.casas <= 1 ? String(v) : v.toFixed(props.casas)).replace('.', ',').replace(/^-/, '−')
const corDe = (v: number) => {
  if (props.cor === 'peso') return v >= 0 ? 'var(--c-pos)' : 'var(--c-neg)'
  return { entrada: 'var(--c-entrada)', saida: 'var(--c-saida)', neutro: 'var(--vp-c-text-1)' }[props.cor]
}
const forma = computed(() => `${props.valores.length}×${props.valores[0]?.length ?? 0}`)
function mudar(i: number, j: number, ev: Event) {
  const v = parseFloat((ev.target as HTMLInputElement).value.replace(',', '.'))
  if (!Number.isNaN(v)) emit('editar', i, j, v)
}
</script>

<template>
  <div class="matriz">
    <div v-if="nome" class="nome"><span v-html="nome" /> <small>{{ forma }}</small></div>
    <table :aria-label="`Matriz ${nome.replace(/<[^>]+>/g, '')} ${forma}`">
      <tr v-for="(lin, i) in valores" :key="i" :class="{ hl: i === linha }">
        <td
          v-for="(v, j) in lin" :key="j"
          :class="{ hl: j === coluna, foco: celula && celula[0] === i && celula[1] === j }"
          :style="{ color: corDe(v) }"
        >
          <input v-if="editavel" :value="fmt(v)" inputmode="decimal" :aria-label="`linha ${i + 1}, coluna ${j + 1}`" @change="mudar(i, j, $event)" />
          <template v-else>{{ fmt(v) }}</template>
        </td>
      </tr>
    </table>
  </div>
</template>

<style scoped>
.matriz { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; vertical-align: middle; }
.nome { font-size: 14px; font-weight: 600; }
.nome small { color: var(--vp-c-text-3); font-weight: 400; font-family: var(--vp-font-family-mono); }
table {
  border-collapse: separate; border-spacing: 2px; margin: 0; display: table;
  border-left: 2px solid var(--vp-c-text-2); border-right: 2px solid var(--vp-c-text-2);
  border-radius: 6px; padding: 2px 4px; font-family: var(--vp-font-family-mono); font-size: 14px;
}
tr, td { border: none !important; background: transparent !important; }
td { padding: 3px 7px !important; text-align: center; min-width: 38px; border-radius: 5px; transition: background .25s; font-weight: 600; }
tr.hl td, td.hl { background: var(--vp-c-brand-soft) !important; }
td.foco { background: var(--c-saida-soft) !important; outline: 2px solid var(--c-saida); }
input {
  width: 48px; text-align: center; font: inherit; color: inherit; border: 1px solid var(--exp-borda);
  border-radius: 5px; background: var(--vp-c-bg); padding: 1px 2px;
}
</style>

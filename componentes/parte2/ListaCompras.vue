<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { produtoEscalar } from '@nucleo/matriz'

const itens = ['Pão', 'Leite', 'Maçã']
const qtd = ref([2, 1, 3])
const preco = ref([5, 8, 2])
const total = computed(() => produtoEscalar(qtd.value, preco.value))
</script>

<template>
  <div class="compras">
    <table>
      <thead><tr><th>Item</th><th>Quantidade</th><th>Preço (R$)</th><th>Quantidade × preço</th></tr></thead>
      <tbody>
        <tr v-for="(it, i) in itens" :key="it">
          <td>{{ it }}</td>
          <td><input v-model.number="qtd[i]" type="number" min="0" max="20" class="t-entrada" :aria-label="`quantidade de ${it}`" /></td>
          <td><input v-model.number="preco[i]" type="number" min="0" max="50" class="t-pos" :aria-label="`preço de ${it}`" /></td>
          <td class="num">{{ br(qtd[i] * preco[i], 0) }}</td>
        </tr>
        <tr class="total"><td colspan="3">Total (produto escalar)</td><td class="num t-saida">R$ {{ br(total, 0) }}</td></tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
table { display: table; width: 100%; margin: 0; }
input { width: 64px; font: inherit; font-family: var(--vp-font-family-mono); font-weight: 700; border: 1px solid var(--exp-borda); border-radius: 6px; padding: 2px 6px; background: var(--vp-c-bg); }
.num { font-family: var(--vp-font-family-mono); text-align: right; }
.total td { font-weight: 700; }
</style>

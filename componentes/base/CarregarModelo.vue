<script setup lang="ts">
import { br } from '@nucleo/neuronio'

// Botão que só baixa o modelo quando o leitor pede, mostrando o tamanho.
defineProps<{ estado: 'parado' | 'baixando' | 'pronto' | 'erro'; progresso: number; titulo: string; mb: number; erro?: string }>()
defineEmits<{ carregar: [] }>()
</script>

<template>
  <div v-if="estado !== 'pronto'" class="carregar">
    <template v-if="estado === 'parado'">
      <p>Este experimento usa o <b>{{ titulo }}</b>, que roda inteiro no seu navegador. São cerca de <b>{{ br(mb, 1) }} MB</b> para baixar uma vez.</p>
      <button type="button" @click="$emit('carregar')">Carregar o {{ titulo }}</button>
    </template>
    <template v-else-if="estado === 'baixando'">
      <p>Baixando o {{ titulo }}… {{ br(progresso * 100, 0) }}%</p>
      <div class="barra"><i :style="{ width: progresso * 100 + '%' }" /></div>
    </template>
    <p v-else class="erro">Não foi possível carregar o modelo: {{ erro }}</p>
  </div>
</template>

<style scoped>
.carregar { border: 1px dashed var(--vp-c-brand-1); border-radius: 10px; padding: 14px 16px; background: var(--vp-c-brand-soft); text-align: center; }
.carregar p { margin: 0 0 10px; }
button { background: var(--vp-c-brand-1); color: #fff; border-radius: 8px; padding: 6px 16px; font-weight: 600; }
.barra { height: 8px; background: var(--vp-c-bg); border-radius: 4px; overflow: hidden; }
.barra i { display: block; height: 100%; background: var(--vp-c-brand-1); transition: width .2s; }
.erro { color: var(--c-neg); }
</style>

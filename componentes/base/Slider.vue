<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(defineProps<{
  rotulo: string
  min?: number
  max?: number
  passo?: number
  cor?: 'entrada' | 'peso' | 'saida' | 'neutro'
  casas?: number
  sufixo?: string
}>(), { min: 0, max: 1, passo: 0.1, cor: 'neutro', casas: 1, sufixo: '' })

const valor = defineModel<number>({ required: true })
const id = useId()

// "peso" fica verde quando positivo e laranja quando negativo.
const corAtual = computed(() => {
  if (props.cor === 'peso') return valor.value >= 0 ? 'var(--c-pos)' : 'var(--c-neg)'
  return { entrada: 'var(--c-entrada)', saida: 'var(--c-saida)', neutro: 'var(--vp-c-brand-1)' }[props.cor]
})
const texto = computed(() => {
  const v = valor.value.toFixed(props.casas).replace('.', ',')
  return (props.cor === 'peso' && valor.value > 0 ? '+' : '') + v + props.sufixo
})
</script>

<template>
  <div class="slider" :style="{ '--cor': corAtual }">
    <label :for="id">{{ rotulo }}</label>
    <input :id="id" v-model.number="valor" type="range" :min="min" :max="max" :step="passo" />
    <output :for="id">{{ texto }}</output>
  </div>
</template>

<style scoped>
.slider { display: grid; grid-template-columns: minmax(110px, 1.1fr) 2fr 64px; align-items: center; gap: 10px; margin: 6px 0; }
label { font-size: 14px; color: var(--vp-c-text-1); }
input { accent-color: var(--cor); width: 100%; height: 28px; cursor: pointer; }
output { font-variant-numeric: tabular-nums; font-family: var(--vp-font-family-mono); font-size: 14px; text-align: right; color: var(--cor); font-weight: 600; }
@media (max-width: 480px) {
  .slider { grid-template-columns: 1fr 64px; }
  label { grid-column: 1 / -1; margin-bottom: -6px; }
}
</style>

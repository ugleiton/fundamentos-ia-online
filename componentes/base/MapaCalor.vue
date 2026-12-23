<script setup lang="ts">
import { br } from '@nucleo/neuronio'

// Matriz de pesos de atenção: linha = quem olha, coluna = para quem olha.
const props = withDefaults(defineProps<{
  valores: ArrayLike<number>[]
  linhas: string[]
  colunas?: string[]
  mascara?: boolean
  numeros?: boolean
  destaque?: number
}>(), { mascara: false, numeros: true, destaque: -1 })
defineEmits<{ escolher: [i: number] }>()
const cols = () => props.colunas ?? props.linhas
</script>

<template>
  <div class="calor" :style="{ '--n': cols().length }">
    <span />
    <span v-for="(c, j) in cols()" :key="'c' + j" class="cab">{{ c }}</span>
    <template v-for="(l, i) in linhas" :key="'l' + i">
      <button type="button" class="rot" :class="{ on: i === destaque }" @click="$emit('escolher', i)">{{ l }}</button>
      <span v-for="(_, j) in cols()" :key="j" class="cel" :class="{ futuro: mascara && j > i }"
        :style="{ '--a': mascara && j > i ? 0 : (valores[i]?.[j] ?? 0) }"
        :title="`${l} → ${cols()[j]}: ${br((valores[i]?.[j] ?? 0) * 100, 1)}%`">
        <template v-if="numeros && !(mascara && j > i)">{{ br((valores[i]?.[j] ?? 0) * 100, 0) }}</template>
      </span>
    </template>
  </div>
</template>

<style scoped>
.calor { display: grid; grid-template-columns: auto repeat(var(--n), minmax(28px, 1fr)); gap: 2px; font-size: 12px; overflow-x: auto; }
.cab { writing-mode: vertical-rl; transform: rotate(180deg); text-align: left; padding: 2px 0; font-family: var(--vp-font-family-mono); white-space: pre; color: var(--vp-c-text-2); max-height: 90px; overflow: hidden; }
.rot { text-align: right; padding: 0 6px; font-family: var(--vp-font-family-mono); white-space: pre; color: var(--vp-c-text-2); }
.rot.on { color: var(--c-saida); font-weight: 700; }
.cel { aspect-ratio: 1; display: grid; place-items: center; border-radius: 3px; font-family: var(--vp-font-family-mono); font-size: 10.5px;
  background: color-mix(in srgb, var(--c-saida) calc(var(--a) * 100%), var(--vp-c-bg-soft)); color: var(--vp-c-text-1); }
.cel.futuro { background: repeating-linear-gradient(45deg, var(--vp-c-bg-soft) 0 4px, var(--vp-c-divider) 4px 6px); }
</style>

<script setup lang="ts">
import { ref, watch } from 'vue'

// Mostra uma sequência de passos; o pai recebe o passo atual via v-model.
const props = defineProps<{ total: number; rotulos?: string[] }>()
const passo = defineModel<number>({ default: 0 })
const tocando = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

function tocar() {
  if (tocando.value) return parar()
  if (passo.value >= props.total - 1) passo.value = 0
  tocando.value = true
  timer = setInterval(() => {
    if (passo.value < props.total - 1) passo.value++
    else parar()
  }, 1100)
}
function parar() { tocando.value = false; clearInterval(timer) }
watch(() => props.total, () => { passo.value = 0; parar() })
</script>

<template>
  <div class="passos">
    <button type="button" :disabled="passo === 0" @click="parar(); passo--" aria-label="Passo anterior">◀</button>
    <button type="button" class="tocar" @click="tocar">{{ tocando ? '❚❚ Pausar' : '▶ Animar' }}</button>
    <button type="button" :disabled="passo >= total - 1" @click="parar(); passo++" aria-label="Próximo passo">▶</button>
    <span class="onde" aria-live="polite">
      Passo {{ passo + 1 }} de {{ total }}<template v-if="rotulos?.[passo]">: {{ rotulos[passo] }}</template>
    </span>
  </div>
</template>

<style scoped>
.passos { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin: 10px 0; }
button {
  border: 1px solid var(--exp-borda); border-radius: 8px; padding: 4px 10px; background: var(--vp-c-bg);
  font-size: 14px; color: var(--vp-c-text-1);
}
button:disabled { opacity: .4; }
button:not(:disabled):hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.tocar { min-width: 96px; }
.onde { font-size: 14px; color: var(--vp-c-text-2); margin-left: 6px; }
</style>

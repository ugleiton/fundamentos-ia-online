<script setup lang="ts">
import { onMounted, provide, ref } from 'vue'

const props = withDefaults(defineProps<{ titulo: string; numero?: string; alto?: boolean }>(), {
  numero: '',
  alto: false,
})
const emit = defineEmits<{ reiniciar: [] }>()

// Só monta o conteúdo quando o quadro aparece na tela.
const raiz = ref<HTMLElement>()
const visivel = ref(false)
const chave = ref(0)
provide('reiniciarChave', chave)

onMounted(() => {
  if (!('IntersectionObserver' in window)) { visivel.value = true; return }
  const obs = new IntersectionObserver((entradas) => {
    if (entradas.some((e) => e.isIntersecting)) { visivel.value = true; obs.disconnect() }
  }, { rootMargin: '300px' })
  obs.observe(raiz.value!)
})

function reiniciar() {
  chave.value++
  emit('reiniciar')
}
</script>

<template>
  <figure ref="raiz" class="experimento" :class="{ alto: props.alto }">
    <header>
      <span class="rotulo">Experimento{{ props.numero ? ' ' + props.numero : '' }}</span>
      <h4>{{ props.titulo }}</h4>
      <button type="button" class="reiniciar" @click="reiniciar" title="Voltar ao estado inicial">↺ Reiniciar</button>
    </header>
    <div class="corpo">
      <div v-if="visivel" :key="chave"><slot /></div>
      <div v-else class="carregando">Carregando experimento…</div>
    </div>
  </figure>
</template>

<style scoped>
.experimento {
  margin: 28px 0; border: 1px solid var(--exp-borda); border-radius: 14px;
  background: var(--exp-fundo); font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.5;
  overflow: hidden;
}
header {
  display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap;
  padding: 12px 16px; border-bottom: 1px solid var(--exp-borda);
}
.rotulo { font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--vp-c-brand-1); }
h4 { margin: 0; font-size: 16px; font-weight: 650; flex: 1; font-family: var(--fonte-titulo); }
.reiniciar {
  font-size: 13px; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 3px 10px;
  color: var(--vp-c-text-2); background: var(--vp-c-bg);
}
.reiniciar:hover { color: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); }
.corpo { padding: 16px; }
.carregando { min-height: 160px; display: grid; place-items: center; color: var(--vp-c-text-3); }
.alto .carregando { min-height: 380px; }
</style>

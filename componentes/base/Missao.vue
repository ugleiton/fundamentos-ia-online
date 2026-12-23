<script setup lang="ts">
defineProps<{ cumprida: boolean }>()
</script>

<template>
  <div class="missao" :class="{ ok: cumprida }" role="status" aria-live="polite">
    <span class="icone" aria-hidden="true">{{ cumprida ? '✓' : '◎' }}</span>
    <div>
      <strong>{{ cumprida ? 'Missão cumprida!' : 'Missão' }}</strong>
      <span class="texto"><slot /></span>
    </div>
  </div>
</template>

<style scoped>
.missao {
  display: flex; gap: 10px; align-items: flex-start; padding: 10px 14px; margin: 0 0 14px;
  border-radius: 10px; border: 1px dashed var(--vp-c-brand-1); background: var(--vp-c-brand-soft);
  transition: background .3s, border-color .3s;
}
.missao.ok { border-style: solid; border-color: var(--c-pos); background: var(--c-pos-soft); }
.icone { font-size: 18px; line-height: 1.3; color: var(--vp-c-brand-1); }
.ok .icone { color: var(--c-pos); }
strong { margin-right: 6px; }
.texto { color: var(--vp-c-text-2); }
</style>

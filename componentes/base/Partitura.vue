<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { TuneObject } from 'abcjs'
import { tocar } from '../parte6/somAbc'

// Desenha uma melodia em notação ABC e toca, acendendo cada nota na partitura.
const props = withDefaults(defineProps<{ abc: string; bpm?: number }>(), { bpm: 160 })
const emit = defineEmits<{ nota: [char: number | null] }>()
const alvo = ref<HTMLElement>()
const tune = shallowRef<TuneObject>()
const tocando = ref(false)
const erro = ref('')
let parar: (() => void) | null = null
let acesos: Element[] = []

async function desenhar() {
  if (!alvo.value) return
  try {
    const abcjs = (await import('abcjs')).default
    tune.value = abcjs.renderAbc(alvo.value, 'X:1\n' + props.abc, { responsive: 'resize', add_classes: true, paddingtop: 0, paddingbottom: 0, paddingleft: 0, paddingright: 0 })[0]
    erro.value = ''
  } catch (e) { erro.value = String(e) }
}
function acender(c: number | null) {
  acesos.forEach((e) => e.classList.remove('tocando'))
  acesos = []
  emit('nota', c)
  if (c === null || !tune.value) return
  const el = tune.value.getElementFromChar(c + 4) // +4: o "X:1\n" acrescentado
  acesos = (el as { abselem?: { elemset?: Element[] } } | null)?.abselem?.elemset ?? []
  acesos.forEach((e) => e.classList.add('tocando'))
}
function alternar() {
  if (tocando.value) { parar?.(); parar = null; tocando.value = false; return }
  if (!tune.value) return
  const audio = tune.value.setUpAudio({ qpm: props.bpm } as never)
  tocando.value = true
  parar = tocar(audio, acender, () => { tocando.value = false; parar = null })
}
onMounted(desenhar)
watch(() => props.abc, () => { parar?.(); tocando.value = false; desenhar() })
onBeforeUnmount(() => parar?.())
</script>

<template>
  <div class="partitura">
    <div ref="alvo" class="pauta" />
    <p v-if="erro" class="erro">{{ erro }}</p>
    <button type="button" class="tocar" @click="alternar">{{ tocando ? '■ Parar' : '▶ Tocar' }}</button>
  </div>
</template>

<style scoped>
.partitura { background: #fffef8; border: 1px solid var(--exp-borda); border-radius: 10px; padding: 8px 10px; color: #1a1a1a; }
.pauta :deep(svg) { max-width: 100%; }
.pauta :deep(.tocando) { fill: #d0640d; stroke: #d0640d; }
.tocar { margin-top: 4px; background: var(--vp-c-brand-1); color: #fff; border-radius: 8px; padding: 4px 14px; font-weight: 600; }
.erro { color: var(--c-neg); font-size: 13px; }
</style>

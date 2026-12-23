<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { br } from '@nucleo/neuronio'
import { CATEGORIAS, corpusSintetico, Word2Vec2D } from '@nucleo/palavras'

// As palavras começam espalhadas ao acaso e migram conforme os contextos que dividem.
const frases = corpusSintetico(800)
const w2v = shallowRef(new Word2Vec2D(frases))
const passos = ref(0)
const perda = ref(0)
const rodando = ref(false)
const quadro = ref(0)
let raf = 0
const cores: Record<string, string> = { animal: 'var(--c-neg)', comida: 'var(--c-pos)', lugar: 'var(--c-entrada)', cor: 'var(--c-saida)', pessoa: '#c2410c' }
const categoria = (p: string) => Object.keys(CATEGORIAS).find((c) => CATEGORIAS[c].includes(p))

function laco() {
  if (!rodando.value) return
  perda.value = w2v.value.passo(300, 0.05)
  passos.value += 300
  quadro.value++
  raf = requestAnimationFrame(laco)
}
function alternar() { rodando.value = !rodando.value; if (rodando.value) laco() }
function reiniciar() { rodando.value = false; w2v.value = new Word2Vec2D(frases, 2, Math.floor(Math.random() * 1000)); passos.value = 0; perda.value = 0; quadro.value++ }
onBeforeUnmount(() => cancelAnimationFrame(raf))

const S = 420
const pontos = computed(() => {
  void quadro.value
  const W = w2v.value.W, n = w2v.value.vocab.length
  let mx = 1e-6
  for (let i = 0; i < n * 2; i++) mx = Math.max(mx, Math.abs(W[i]))
  return w2v.value.vocab.map((p, i) => ({ p, x: S / 2 + (W[i * 2] / mx) * (S / 2 - 40), y: S / 2 - (W[i * 2 + 1] / mx) * (S / 2 - 24), cat: categoria(p) }))
})
</script>

<template>
  <div class="w2v">
    <svg :viewBox="`0 0 ${S} ${S}`" role="img" aria-label="Palavras num plano, se agrupando durante o treino">
      <g v-for="q in pontos" :key="q.p" :style="{ transform: `translate(${q.x}px, ${q.y}px)` }" class="pal">
        <circle r="4" :fill="q.cat ? cores[q.cat] : 'var(--vp-c-text-3)'" />
        <text x="6" y="4" :fill="q.cat ? cores[q.cat] : 'var(--vp-c-text-3)'">{{ q.p }}</text>
      </g>
    </svg>
    <div class="lado">
      <div class="botoes">
        <button type="button" class="principal" @click="alternar">{{ rodando ? '❚❚ Pausar' : '▶ Treinar' }}</button>
        <button type="button" @click="reiniciar">Embaralhar de novo</button>
      </div>
      <p class="stats">pares vistos: <b>{{ passos.toLocaleString('pt-BR') }}</b><br />perda: <b>{{ passos ? br(perda, 3) : '—' }}</b></p>
      <ul class="leg">
        <li v-for="(ps, c) in CATEGORIAS" :key="c"><i :style="{ background: cores[c] }" /> {{ c }}: {{ ps.join(', ') }}</li>
      </ul>
      <p class="rot">Algumas frases do corpus:</p>
      <ul class="frases"><li v-for="(f, i) in frases.slice(0, 5)" :key="i">{{ f.join(' ') }}</li></ul>
    </div>
  </div>
</template>

<style scoped>
.w2v { display: grid; grid-template-columns: minmax(260px, 420px) 1fr; gap: 16px; }
svg { width: 100%; background: var(--vp-c-bg); border: 1px solid var(--exp-borda); border-radius: 10px; }
.pal { transition: transform .12s linear; }
text { font-size: 12px; font-weight: 600; font-family: system-ui, sans-serif; }
.botoes { display: flex; gap: 8px; flex-wrap: wrap; }
.botoes button { border: 1px solid var(--exp-borda); border-radius: 8px; padding: 5px 12px; background: var(--vp-c-bg); font-size: 14px; }
.botoes .principal { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.stats { font-size: 14px; } .stats b { font-family: var(--vp-font-family-mono); }
.leg { font-size: 13px; padding-left: 0; list-style: none; }
.leg i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 8px 0 2px; }
.frases { font-size: 13px; font-family: var(--vp-font-family-mono); padding-left: 18px; color: var(--vp-c-text-2); }
@media (max-width: 720px) { .w2v { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .pal { transition: none; } }
</style>

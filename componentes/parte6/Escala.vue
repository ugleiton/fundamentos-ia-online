<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'

// Calculadora de tamanho de um GPT, com os modelos deste livro e modelos abertos publicados.
type Cfg = { nome: string; camadas: number; dim: number; vocab: number; contexto: number; tokens?: number; nota?: string }
const PRESETS: Cfg[] = [
  { nome: 'Música (este livro)', camadas: 6, dim: 192, vocab: 71, contexto: 512, tokens: 20000 * 48 * 512 },
  { nome: 'Histórias (este livro)', camadas: 6, dim: 256, vocab: 4096, contexto: 256, tokens: 40000 * 64 * 256 },
  { nome: 'GPT-2 pequeno (2019)', camadas: 12, dim: 768, vocab: 50257, contexto: 1024 },
  { nome: 'GPT-2 XL (2019)', camadas: 48, dim: 1600, vocab: 50257, contexto: 1024 },
  { nome: 'GPT-3 (2020)', camadas: 96, dim: 12288, vocab: 50257, contexto: 2048, tokens: 300e9 },
]
const c = ref<Cfg>({ ...PRESETS[1] })
const escolher = (p: Cfg) => (c.value = { ...p })
const params = (k: Cfg) => 12 * k.camadas * k.dim ** 2 + 13 * k.camadas * k.dim + k.vocab * k.dim + k.contexto * k.dim + 2 * k.dim
const N = computed(() => params(c.value))
const fmt = (n: number) => {
  if (n >= 1e12) return br(n / 1e12, 1) + ' trilhões'
  if (n >= 1e9) return br(n / 1e9, 1) + ' bilhões'
  if (n >= 1e6) return br(n / 1e6, 1) + ' milhões'
  if (n >= 1e3) return br(n / 1e3, 0) + ' mil'
  return br(n, 0)
}
const bytes = (b: number) => (b >= 1e9 ? br(b / 1e9, 1) + ' GB' : b >= 1e6 ? br(b / 1e6, 1) + ' MB' : br(b / 1e3, 0) + ' KB')
const todos = computed(() => [...PRESETS.map((p) => ({ nome: p.nome, n: params(p) })), { nome: 'sua configuração', n: N.value }])
const maxLog = computed(() => Math.log10(Math.max(...todos.value.map((t) => t.n))))
const minLog = 4
const barra = (n: number) => ((Math.log10(n) - minLog) / (maxLog.value - minLog)) * 100
</script>

<template>
  <div>
    <div class="presets">
      <button v-for="p in PRESETS" :key="p.nome" type="button" :class="{ on: p.nome === c.nome }" @click="escolher(p)">{{ p.nome }}</button>
    </div>
    <Slider v-model="c.camadas" rotulo="Blocos" :min="1" :max="128" :passo="1" :casas="0" />
    <Slider v-model="c.dim" rotulo="Números por vetor" :min="64" :max="16384" :passo="64" :casas="0" />
    <Slider v-model="c.vocab" rotulo="Vocabulário" :min="64" :max="256000" :passo="64" :casas="0" />
    <Slider v-model="c.contexto" rotulo="Contexto" :min="128" :max="131072" :passo="128" :casas="0" />
    <div class="res">
      <div><span>Parâmetros</span><b>{{ fmt(N) }}</b></div>
      <div><span>Memória em 32 bits</span><b>{{ bytes(N * 4) }}</b></div>
      <div><span>Memória em 16 bits</span><b>{{ bytes(N * 2) }}</b></div>
      <div><span>Memória em 4 bits</span><b>{{ bytes(N / 2) }}</b></div>
      <div><span>Operações por token gerado</span><b>≈ {{ fmt(2 * N) }}</b></div>
      <div><span>Texto para treino "equilibrado" (20 tokens por parâmetro)</span><b>{{ fmt(20 * N) }} tokens</b></div>
    </div>
    <p class="rot">Parâmetros em escala logarítmica (cada marca é 10 vezes a anterior):</p>
    <div class="barras">
      <div v-for="t in todos" :key="t.nome" class="b">
        <span class="nm">{{ t.nome }}</span>
        <span class="tr"><i :style="{ width: Math.max(1, barra(t.n)) + '%' }" :class="{ sua: t.nome === 'sua configuração' }" /></span>
        <span class="num">{{ fmt(t.n) }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.presets { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.presets button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 3px 12px; font-size: 13px; background: var(--vp-c-bg); }
.presets button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.res { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 8px; margin: 12px 0; }
.res div { border: 1px solid var(--exp-borda); border-radius: 8px; padding: 8px 10px; background: var(--vp-c-bg); display: grid; gap: 2px; }
.res span { font-size: 12px; color: var(--vp-c-text-2); }
.res b { font-family: var(--vp-font-family-mono); font-size: 15px; color: var(--c-saida); }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 4px 0; }
.barras { display: grid; gap: 4px; }
.b { display: grid; grid-template-columns: 170px 1fr 110px; gap: 8px; align-items: center; font-size: 13px; }
.tr { height: 12px; background: var(--vp-c-bg-soft); border-radius: 3px; overflow: hidden; }
.tr i { display: block; height: 100%; background: var(--c-entrada); }
.tr i.sua { background: var(--c-saida); }
.num { font-family: var(--vp-font-family-mono); font-size: 12px; text-align: right; }
@media (max-width: 560px) { .b { grid-template-columns: 1fr 90px; } .tr { grid-column: 1 / -1; grid-row: 2; } }
</style>

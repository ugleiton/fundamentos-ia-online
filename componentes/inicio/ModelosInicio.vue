<script setup lang="ts">
import { withBase } from 'vitepress'

const modelos = [
  { nome: 'Histórias', num: '5,85 M', detalhe: 'parâmetros · 2,1 milhões de histórias', link: '/parte-5/24-raio-x', icone: 'livro', cor: 'var(--vp-c-brand-1)' },
  { nome: 'Conversa', num: '6 mil', detalhe: 'passos de ajuste fino com diálogos', link: '/parte-6/28-conversa', icone: 'balao', cor: 'var(--c-saida)' },
  { nome: 'Música', num: '90%', detalhe: 'dos compassos gerados com a duração certa', link: '/parte-6/29-musica', icone: 'nota', cor: 'var(--c-pos)' },
  { nome: 'Código', num: '196/196', detalhe: 'tarefas novas resolvidas, conferidas em Python', link: '/parte-6/30-codigo', icone: 'codigo', cor: 'var(--c-entrada)' },
]
</script>

<template>
  <section class="modelos">
    <a v-for="m in modelos" :key="m.nome" :href="withBase(m.link)" class="mod" :style="{ '--cor': m.cor }">
      <svg viewBox="0 0 40 40" class="ic" aria-hidden="true">
        <path v-if="m.icone === 'livro'" d="M6 9 q7 -3 14 1 q7 -4 14 -1 v22 q-7 -3 -14 1 q-7 -4 -14 -1 z M20 10 v22" />
        <path v-else-if="m.icone === 'balao'" d="M7 9 h26 a3 3 0 0 1 3 3 v13 a3 3 0 0 1 -3 3 h-15 l-7 6 v-6 h-4 a3 3 0 0 1 -3 -3 v-13 a3 3 0 0 1 3 -3 z" />
        <path v-else-if="m.icone === 'nota'" d="M15 29 v-20 l16 -4 v20 M15 29 a4 4 0 1 1 -1 -3 M31 25 a4 4 0 1 1 -1 -3" />
        <path v-else d="M14 11 l-8 9 l8 9 M26 11 l8 9 l-8 9 M22 8 l-4 24" />
      </svg>
      <span class="nome">{{ m.nome }}</span>
      <span class="num">{{ m.num }}</span>
      <span class="det">{{ m.detalhe }}</span>
    </a>
  </section>
</template>

<style scoped>
.modelos { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
@media (max-width: 860px) { .modelos { grid-template-columns: repeat(2, 1fr); } }
.mod { display: grid; gap: 2px; padding: 14px 16px; border-radius: 14px; background: var(--vp-c-bg); border: 1px solid var(--exp-borda);
  text-decoration: none !important; color: var(--vp-c-text-1) !important; transition: border-color .18s, transform .18s; }
.mod:hover { border-color: var(--cor); transform: translateY(-2px); }
.ic { width: 34px; height: 34px; fill: none; stroke: var(--cor); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.nome { font: 600 13px var(--fonte-titulo); text-transform: uppercase; letter-spacing: .05em; color: var(--vp-c-text-2); margin-top: 4px; }
.num { font: 800 28px/1.1 var(--fonte-titulo); color: var(--cor); }
.det { font-size: 13.5px; line-height: 1.4; color: var(--vp-c-text-2); }
</style>

<script setup lang="ts">
import { reactive } from 'vue'

export type Pergunta = { pergunta: string; opcoes: string[]; certa: number; explicacao: string }
const props = defineProps<{ perguntas: Pergunta[] }>()
const escolhas = reactive<Record<number, number | undefined>>({})
const acertos = () => props.perguntas.filter((p, i) => escolhas[i] === p.certa).length
const respondidas = () => Object.keys(escolhas).length
</script>

<template>
  <div class="quiz">
    <ol>
      <li v-for="(p, i) in perguntas" :key="i">
        <p class="enunciado" v-html="p.pergunta" />
        <div class="opcoes" role="radiogroup">
          <button
            v-for="(o, j) in p.opcoes" :key="j" type="button" role="radio"
            :aria-checked="escolhas[i] === j"
            :class="{ certa: escolhas[i] !== undefined && j === p.certa, errada: escolhas[i] === j && j !== p.certa }"
            :disabled="escolhas[i] !== undefined"
            @click="escolhas[i] = j"
            v-html="o"
          />
        </div>
        <p v-if="escolhas[i] !== undefined" class="explicacao">
          <strong>{{ escolhas[i] === p.certa ? 'Isso.' : 'Não é essa.' }}</strong>
          <span> </span><span v-html="p.explicacao" />
        </p>
      </li>
    </ol>
    <p v-if="respondidas() === perguntas.length" class="placar">
      {{ acertos() }} de {{ perguntas.length }} certas.
      <button type="button" @click="Object.keys(escolhas).forEach((k) => delete escolhas[+k])">Tentar de novo</button>
    </p>
  </div>
</template>

<style scoped>
.quiz { font-family: system-ui, sans-serif; font-size: 15.5px; border: 1px solid var(--exp-borda); border-radius: 14px; padding: 8px 18px; background: var(--exp-fundo); }
ol { padding-left: 20px; }
li { margin: 14px 0 20px; }
.enunciado { margin: 0 0 8px; font-weight: 600; }
.opcoes { display: grid; gap: 6px; }
.opcoes button {
  text-align: left; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--exp-borda);
  background: var(--vp-c-bg); color: var(--vp-c-text-1); line-height: 1.4;
}
.opcoes button:not(:disabled):hover { border-color: var(--vp-c-brand-1); }
.opcoes button:disabled { cursor: default; opacity: .75; }
.opcoes button.certa { border-color: var(--c-pos); background: var(--c-pos-soft); opacity: 1; }
.opcoes button.certa::before { content: '✓ '; color: var(--c-pos); font-weight: 700; }
.opcoes button.errada { border-color: var(--c-neg); background: var(--c-neg-soft); opacity: 1; }
.opcoes button.errada::before { content: '✗ '; color: var(--c-neg); font-weight: 700; }
.explicacao { margin: 8px 0 0; color: var(--vp-c-text-2); }
.placar { font-weight: 600; display: flex; gap: 12px; align-items: center; }
.placar button { font-weight: 500; color: var(--vp-c-brand-1); text-decoration: underline; }
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { atencao } from '@nucleo/atencao'
import type { Matriz as M } from '@nucleo/matriz'

// A conta inteira de uma cabeça de atenção, com 3 tokens de 2 números.
const tokens = ['a', 'gata', 'dorme']
const X = ref<M>([[1, 0], [0, 1], [1, 1]])
const Wq = ref<M>([[1, 1], [0, 1]])
const Wk = ref<M>([[1, 0], [1, 1]])
const Wv = ref<M>([[2, 0], [0, 1]])
const passo = ref(0)
const r = computed(() => atencao(X.value, Wq.value, Wk.value, Wv.value))
const editar = (m: typeof Wq) => (i: number, j: number, v: number) => { const c = m.value.map((l) => [...l]); c[i][j] = v; m.value = c }
const eq = editar(Wq), ek = editar(Wk), ev = editar(Wv), ex = editar(X)
const rotulos = ['os vetores dos tokens (X)', 'perguntas: Q = X·Wq', 'etiquetas: K = X·Wk', 'notas: Q·Kᵀ', 'divide por √2 e aplica softmax', 'conteúdos: V = X·Wv', 'saída = pesos·V']
</script>

<template>
  <div>
    <PassoAPasso v-model="passo" :total="rotulos.length" :rotulos="rotulos" />
    <div class="grade">
      <div class="bloco"><Matriz :valores="X" nome="X" cor="entrada" editavel @editar="ex" /><p class="toks">{{ tokens.join(' · ') }}</p></div>
      <div v-if="passo >= 1" class="bloco"><Matriz :valores="Wq" nome="Wq" cor="peso" editavel @editar="eq" /><span class="op">→</span><Matriz :valores="r.Q" nome="Q" :casas="1" /></div>
      <div v-if="passo >= 2" class="bloco"><Matriz :valores="Wk" nome="Wk" cor="peso" editavel @editar="ek" /><span class="op">→</span><Matriz :valores="r.K" nome="K" :casas="1" /></div>
      <div v-if="passo >= 3" class="bloco"><Matriz :valores="r.notas" nome="Q·Kᵀ" :casas="1" /></div>
      <div v-if="passo >= 4" class="bloco calor"><p class="rot">pesos de atenção (cada linha soma 100%)</p><MapaCalor :valores="r.pesos" :linhas="tokens" /></div>
      <div v-if="passo >= 5" class="bloco"><Matriz :valores="Wv" nome="Wv" cor="peso" editavel @editar="ev" /><span class="op">→</span><Matriz :valores="r.V" nome="V" :casas="1" /></div>
      <div v-if="passo >= 6" class="bloco"><Matriz :valores="r.saida" nome="saída" cor="saida" :casas="2" /></div>
    </div>
    <p class="dica">Os números de X e dos pesos W são editáveis: clique e mude.</p>
  </div>
</template>

<style scoped>
.grade { display: flex; flex-wrap: wrap; gap: 14px 22px; align-items: flex-start; }
.bloco { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.bloco.calor { display: block; min-width: 180px; }
.op { font-size: 20px; color: var(--vp-c-text-3); }
.toks { font-family: var(--vp-font-family-mono); font-size: 12.5px; color: var(--vp-c-text-2); margin: 0; }
.rot, .dica { font-size: 12.5px; color: var(--vp-c-text-2); margin: 0 0 4px; }
.dica { margin-top: 10px; }
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { forma, passosMatmul, type Matriz } from '@nucleo/matriz'

// A (2×3) vezes B (3×2), passo a passo: linha de A encontra coluna de B.
const A = ref<Matriz>([[1, 2, 0], [-1, 3, 1]])
const B = ref<Matriz>([[2, 1], [0, -1], [4, 2]])
const passos = computed(() => passosMatmul(A.value, B.value))
const passo = ref(0)
const atual = computed(() => passos.value[Math.min(passo.value, passos.value.length - 1)])
const rotulos = computed(() => passos.value.map((p) => `linha ${p.i + 1} × coluna ${p.j + 1}, termo ${p.k + 1}`))

// Resultado parcial: só as células já calculadas aparecem.
const C = computed(() => {
  const [m] = forma(A.value), p = forma(B.value)[1]
  const r: (number | null)[][] = Array.from({ length: m }, () => Array(p).fill(null))
  for (const s of passos.value.slice(0, passo.value + 1)) r[s.i][s.j] = s.parcial
  return r
})
const termos = computed(() => {
  const { i, j, k } = atual.value
  return Array.from({ length: k + 1 }, (_, t) => `${br(A.value[i][t], 0)}×${br(B.value[t][j], 0)}`).join(' + ')
})
function editar(M: 'A' | 'B', i: number, j: number, v: number) {
  const alvo = M === 'A' ? A : B
  alvo.value = alvo.value.map((l, a) => l.map((x, b) => (a === i && b === j ? v : x)))
}
const editarA = (i: number, j: number, v: number) => editar('A', i, j, v)
const editarB = (i: number, j: number, v: number) => editar('B', i, j, v)
</script>

<template>
  <div>
    <div class="linha">
      <Matriz nome="A" :valores="A" :casas="0" :linha="atual.i" editavel @editar="editarA" />
      <span class="op">×</span>
      <Matriz nome="B" :valores="B" :casas="0" :coluna="atual.j" editavel @editar="editarB" />
      <span class="op">=</span>
      <div class="resultado">
        <div class="nome">C <small>{{ C.length }}×{{ C[0].length }}</small></div>
        <table>
          <tr v-for="(l, i) in C" :key="i">
            <td v-for="(v, j) in l" :key="j" :class="{ foco: i === atual.i && j === atual.j }">{{ v === null ? '·' : br(v, 0) }}</td>
          </tr>
        </table>
      </div>
    </div>
    <p class="conta" aria-live="polite">
      C<sub>{{ atual.i + 1 }}{{ atual.j + 1 }}</sub> = {{ termos }} = <b>{{ br(atual.parcial, 0) }}</b>
    </p>
    <PassoAPasso v-model="passo" :total="passos.length" :rotulos="rotulos" />
    <p class="dica">Os números de A e B podem ser editados. Os destaques mostram a linha de A e a coluna de B que formam a célula roxa.</p>
  </div>
</template>

<style scoped>
.linha { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; }
.op { font-size: 22px; color: var(--vp-c-text-2); }
.resultado { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; }
.nome { font-size: 14px; font-weight: 600; }
.nome small { color: var(--vp-c-text-3); font-weight: 400; font-family: var(--vp-font-family-mono); }
table { border-collapse: separate; border-spacing: 2px; margin: 0; display: table; border-left: 2px solid var(--vp-c-text-2); border-right: 2px solid var(--vp-c-text-2); border-radius: 6px; padding: 2px 4px; font-family: var(--vp-font-family-mono); }
tr, td { border: none !important; background: transparent !important; }
td { padding: 3px 9px !important; min-width: 38px; text-align: center; font-weight: 700; color: var(--c-saida); }
td.foco { background: var(--c-saida-soft) !important; outline: 2px solid var(--c-saida); border-radius: 5px; }
.conta { text-align: center; font-family: var(--vp-font-family-mono); font-size: 14.5px; margin: 12px 0 0; }
.conta b { color: var(--c-saida); }
.dica { font-size: 13.5px; color: var(--vp-c-text-2); margin: 4px 0 0; }
</style>

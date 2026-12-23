<script setup lang="ts">
import { computed, ref } from 'vue'
import { br, passosDaSoma } from '@nucleo/neuronio'

// Mostra a soma ponderada como o processador a executa: uma multiplicação e
// uma soma por vez, guardando o resultado parcial num "acumulador".
const props = withDefaults(defineProps<{ x?: number[]; w?: number[]; b?: number; semVies?: boolean }>(), {
  x: () => [0.9, 0.7, 1], w: () => [2, 3, -2.5], b: -1.5, semVies: false,
})
const passo = ref(0)
const passos = computed(() => passosDaSoma(props.x, props.w, props.b))
const atual = computed(() => passos.value[passo.value])
const rotulos = computed(() => passos.value.map((p) => (p.i < 0 ? (props.semVies ? 'começa em zero' : 'começa pelo viés') : `multiplica x[${p.i}] por w[${p.i}] e soma`)))
const multiplicacoes = computed(() => passo.value)
</script>

<template>
  <div class="cpu">
    <div class="memoria">
      <div class="fila">
        <span class="rot">x</span>
        <span v-for="(v, i) in x" :key="i" class="caixa ent" :class="{ ativa: atual.i === i }">
          <small>x[{{ i }}]</small>{{ br(v) }}
        </span>
      </div>
      <div class="fila">
        <span class="rot">w</span>
        <span v-for="(v, i) in w" :key="i" class="caixa" :class="{ ativa: atual.i === i, neg: v < 0 }">
          <small>w[{{ i }}]</small>{{ br(v) }}
        </span>
      </div>
      <div v-if="!semVies" class="fila">
        <span class="rot">b</span>
        <span class="caixa" :class="{ ativa: atual.i === -1, neg: b < 0 }"><small>viés</small>{{ br(b) }}</span>
      </div>
    </div>
    <div class="ula">
      <div class="op" aria-live="polite">
        <template v-if="atual.i < 0">acumulador ← {{ semVies ? '0' : 'b' }} = <b>{{ br(b, 2) }}</b></template>
        <template v-else>
          acumulador ← {{ br(passos[passo - 1].acumulado, 2) }} + ({{ br(x[atual.i]) }} × {{ br(w[atual.i]) }})
          = <b>{{ br(atual.acumulado, 2) }}</b>
        </template>
      </div>
      <div class="contadores">
        <span>multiplicações: <b>{{ multiplicacoes }}</b></span>
        <span>somas: <b>{{ multiplicacoes }}</b></span>
        <span>números guardados: <b>{{ 2 * x.length + (semVies ? 1 : 2) }}</b></span>
      </div>
    </div>
    <PassoAPasso v-model="passo" :total="passos.length" :rotulos="rotulos" />
  </div>
</template>

<style scoped>
.memoria { display: grid; gap: 8px; margin-bottom: 12px; }
.fila { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.rot { width: 22px; font-family: var(--vp-font-family-mono); font-weight: 700; color: var(--vp-c-text-2); }
.caixa {
  display: inline-flex; flex-direction: column; align-items: center; min-width: 64px; padding: 4px 8px;
  border: 1.5px solid var(--exp-borda); border-radius: 8px; font-family: var(--vp-font-family-mono); font-weight: 600;
  color: var(--c-pos); background: var(--vp-c-bg); transition: transform .2s, border-color .2s, background .2s;
}
.caixa.neg { color: var(--c-neg); }
.caixa.ent { color: var(--c-entrada); }
.caixa small { font-size: 10.5px; color: var(--vp-c-text-3); font-weight: 400; }
.caixa.ativa { border-color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); transform: translateY(-2px); }
.ula { border-radius: 10px; background: var(--vp-c-bg-soft); padding: 10px 14px; }
.op { font-family: var(--vp-font-family-mono); font-size: 14.5px; }
.op b { color: var(--c-saida); }
.contadores { display: flex; gap: 18px; flex-wrap: wrap; margin-top: 6px; font-size: 13.5px; color: var(--vp-c-text-2); }
</style>

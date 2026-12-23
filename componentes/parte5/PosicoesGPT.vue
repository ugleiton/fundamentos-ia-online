<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { br } from '@nucleo/neuronio'
import { usarModelo } from '../base/usarModelo'

// O que o modelo aprendeu sobre posições, e o que acontece se tirarmos essa informação.
const m = usarModelo('historias')
const N = 48
const sim = shallowRef<Float32Array>()
const prompt = ref('Era uma vez um menino que')
const saidas = ref<{ com: string; sem: string } | null>(null)
const ocupado = ref(false)

watch(m.estado, async (e) => { if (e === 'pronto') sim.value = await m.posicoes(N) })
async function comparar() {
  ocupado.value = true
  const ids = m.tok.value!.codificar(prompt.value)
  const [a, b] = [await m.ablacao(ids, {}, 20), await m.ablacao(ids, { semPosicao: true }, 20)]
  saidas.value = { com: m.tok.value!.decodificar(a.gerados), sem: m.tok.value!.decodificar(b.gerados) }
  ocupado.value = false
}
// Escala relativa: os cossenos ficam todos altos, então pintamos do menor ao maior fora da diagonal.
const faixa = computed(() => {
  const s = sim.value
  if (!s) return [0, 1]
  let lo = Infinity, hi = -Infinity
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j) { lo = Math.min(lo, s[i * N + j]); hi = Math.max(hi, s[i * N + j]) }
  return [lo, hi]
})
const cor = (v: number) => {
  const f = Math.max(0, Math.min(1, (v - faixa.value[0]) / (faixa.value[1] - faixa.value[0] || 1)))
  return `color-mix(in srgb, var(--c-saida) ${Math.round(f * 100)}%, var(--vp-c-bg))`
}
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <div v-if="m.estado.value === 'pronto'" class="pos">
      <div>
        <p class="rot">Semelhança (cosseno) entre os vetores das posições 0 a {{ N - 1 }}</p>
        <div v-if="sim" class="grade" :style="{ '--n': N }" role="img" aria-label="Mapa de semelhança entre posições">
          <i v-for="k in N * N" :key="k" :style="{ background: cor(sim[k - 1]) }" />
        </div>
        <p class="leg">cor clara = cosseno {{ br(faixa[0], 2) }} &nbsp;·&nbsp; cor forte = {{ br(faixa[1], 2) }}</p>
      </div>
      <div>
        <p class="rot">Continuação gulosa, com e sem os vetores de posição</p>
        <div class="topo">
          <input v-model="prompt" aria-label="Começo do texto" />
          <button type="button" :disabled="ocupado" @click="comparar">Comparar</button>
        </div>
        <template v-if="saidas">
          <p class="caixa"><b>Com posição:</b> {{ prompt }}<span class="ger">{{ saidas.com }}</span></p>
          <p class="caixa sem"><b>Sem posição:</b> {{ prompt }}<span class="ger">{{ saidas.sem }}</span></p>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pos { display: grid; grid-template-columns: minmax(220px, 300px) 1fr; gap: 20px; }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 0 0 6px; }
.grade { display: grid; grid-template-columns: repeat(var(--n), 1fr); aspect-ratio: 1; border: 1px solid var(--exp-borda); }
.grade i { display: block; }
.leg { font-size: 12.5px; margin: 6px 0 0; } .leg i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; }
.topo { display: flex; gap: 8px; }
.topo input { flex: 1; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 6px 8px; background: var(--vp-c-bg); font-size: 15px; }
.topo button { background: var(--vp-c-brand-1); color: #fff; border-radius: 8px; padding: 0 14px; font-weight: 600; }
.caixa { font-size: 14.5px; background: var(--vp-c-bg); border: 1px solid var(--exp-borda); border-radius: 8px; padding: 8px 10px; }
.caixa.sem { border-color: var(--c-neg); }
.ger { color: var(--c-saida); font-weight: 600; }
@media (max-width: 680px) { .pos { grid-template-columns: 1fr; } }
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { misturar } from '@nucleo/atencao'

// Vetores de brinquedo com três "eixos": roupa, fruta, ação.
const VETORES: Record<string, number[]> = {
  peguei: [0, 0, 1], a: [0.1, 0.1, 0.1], manga: [0.5, 0.5, 0], da: [0.1, 0.1, 0], camisa: [1, 0, 0],
  comi: [0, 0.8, 0.6], madura: [0, 1, 0], rasgou: [0.7, 0, 0.6], doce: [0, 0.9, 0.1], suja: [0.8, 0.2, 0], ficou: [0, 0, 0.5],
}
const FRASES = ['peguei a manga da camisa', 'comi a manga madura', 'a manga rasgou', 'a manga ficou doce', 'a manga ficou suja']
const frase = ref(0)
const palavras = computed(() => FRASES[frase.value].split(' '))
const alvo = ref(2)
const foco = ref(0.2)
const X = computed(() => palavras.value.map((p) => VETORES[p]))
function trocar(i: number) { frase.value = i; alvo.value = palavras.value.indexOf('manga') }
const r = computed(() => misturar(X.value, Math.min(alvo.value, palavras.value.length - 1), foco.value))
const sentido = (v: number[]) => v[1] - v[0] // fruta − roupa
const antes = computed(() => sentido(X.value[alvo.value]))
const depois = computed(() => sentido(r.value.saida))
const pos = (s: number) => 50 + Math.max(-1, Math.min(1, s * 1.6)) * 46
</script>

<template>
  <div>
    <div class="frases">
      <button v-for="(f, i) in FRASES" :key="f" type="button" :class="{ on: frase === i }" @click="trocar(i)">{{ f }}</button>
    </div>
    <p class="rot">Clique numa palavra para ver para onde ela olha:</p>
    <div class="linha">
      <button v-for="(p, i) in palavras" :key="i + p" type="button" class="pal" :class="{ alvo: i === alvo }" @click="alvo = i">
        <span>{{ p }}</span>
        <span class="peso"><i :style="{ height: r.pesos[i] * 100 + '%' }" /></span>
        <small>{{ br(r.pesos[i] * 100, 0) }}%</small>
      </button>
    </div>
    <Slider v-model="foco" rotulo="Temperatura (menor = mais focado)" :min="0.05" :max="1" :passo="0.05" :casas="2" />
    <div class="eixo">
      <span>roupa</span>
      <div class="trilho">
        <i class="m antes" :style="{ left: pos(antes) + '%' }" title="antes da atenção" />
        <i class="m depois" :style="{ left: pos(depois) + '%' }" title="depois da atenção" />
      </div>
      <span>fruta</span>
    </div>
    <p class="leg"><i class="antes" /> "{{ palavras[alvo] }}" sozinha &nbsp; <i class="depois" /> "{{ palavras[alvo] }}" depois de olhar a frase</p>
    <p class="vet">vetor misturado (roupa, fruta, ação) = ({{ r.saida.map((v) => br(v, 2)).join('; ') }})</p>
  </div>
</template>

<style scoped>
.frases { display: flex; flex-wrap: wrap; gap: 6px; }
.frases button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 3px 12px; font-size: 13.5px; background: var(--vp-c-bg); }
.frases button.on { background: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); color: #fff; }
.rot { font-size: 13px; color: var(--vp-c-text-2); margin: 12px 0 4px; }
.linha { display: flex; gap: 8px; flex-wrap: wrap; }
.pal { display: grid; justify-items: center; gap: 3px; padding: 6px 10px; border: 1px solid var(--exp-borda); border-radius: 8px; background: var(--vp-c-bg); font-size: 15px; }
.pal.alvo { border-color: var(--c-saida); box-shadow: 0 0 0 2px var(--c-saida-soft); font-weight: 700; }
.peso { width: 14px; height: 44px; background: var(--vp-c-bg-soft); border-radius: 3px; display: flex; align-items: flex-end; overflow: hidden; }
.peso i { display: block; width: 100%; background: var(--c-saida); transition: height .25s; }
small { font-family: var(--vp-font-family-mono); font-size: 11.5px; color: var(--vp-c-text-2); }
.eixo { display: grid; grid-template-columns: auto 1fr auto; gap: 10px; align-items: center; margin-top: 14px; font-size: 14px; font-weight: 600; }
.trilho { position: relative; height: 10px; border-radius: 5px; background: linear-gradient(90deg, var(--c-entrada), var(--vp-c-bg-soft), var(--c-pos)); }
.m { position: absolute; top: 50%; width: 16px; height: 16px; border-radius: 50%; transform: translate(-50%, -50%); transition: left .3s; border: 2px solid var(--vp-c-bg); }
i.antes { background: var(--vp-c-text-3); } i.depois { background: var(--c-saida); }
.leg { font-size: 13px; margin: 8px 0 0; } .leg i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; }
.vet { font-family: var(--vp-font-family-mono); font-size: 12.5px; color: var(--vp-c-text-2); margin: 4px 0 0; }
@media (prefers-reduced-motion: reduce) { .m, .peso i { transition: none; } }
</style>

<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { usarModelo } from '../base/usarModelo'
import { visivel } from '../base/dados'

// Os pesos de atenção de verdade, de cada camada e cabeça do modelo de histórias.
const m = usarModelo('historias')
const texto = ref('A menina pegou o gato e deu um abraço nele.')
const camada = ref(0)
const cabeca = ref(0)
const toks = ref<string[]>([])
const caps = shallowRef<{ atencao: Float32Array[][] }[]>([])
const ocupado = ref(false)

async function analisar() {
  ocupado.value = true
  const ids = m.tok.value!.codificar(texto.value).slice(0, 40)
  toks.value = ids.map((i) => visivel(m.tok.value!.vocab[i]))
  caps.value = (await m.raiox(ids)).capturas
  ocupado.value = false
}
const pesos = computed(() => caps.value.map((c) => Array.from(c.atencao[camada.value]?.[cabeca.value] ?? [])))
const L = computed(() => m.config.value?.camadas ?? 6)
const H = computed(() => m.config.value?.cabecas ?? 8)
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <template v-if="m.estado.value === 'pronto'">
      <div class="topo">
        <input v-model="texto" aria-label="Frase para analisar" @keyup.enter="analisar" />
        <button type="button" :disabled="ocupado" @click="analisar">{{ ocupado ? 'Calculando…' : 'Analisar' }}</button>
      </div>
      <div v-if="caps.length" class="sel">
        <span>Camada</span>
        <button v-for="l in L" :key="'l' + l" type="button" :class="{ on: camada === l - 1 }" @click="camada = l - 1">{{ l }}</button>
        <span>Cabeça</span>
        <button v-for="h in H" :key="'h' + h" type="button" :class="{ on: cabeca === h - 1 }" @click="cabeca = h - 1">{{ h }}</button>
      </div>
      <MapaCalor v-if="caps.length" :valores="pesos" :linhas="toks" mascara :numeros="false" />
      <p v-else class="dica">Escreva uma frase e clique em Analisar.</p>
    </template>
  </div>
</template>

<style scoped>
.topo { display: flex; gap: 8px; margin-bottom: 10px; }
.topo input { flex: 1; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 6px 8px; background: var(--vp-c-bg); font-size: 15px; }
.topo button { background: var(--vp-c-brand-1); color: #fff; border-radius: 8px; padding: 0 14px; font-weight: 600; }
.sel { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin-bottom: 10px; font-size: 13px; }
.sel span { color: var(--vp-c-text-2); margin: 0 4px 0 10px; }
.sel span:first-child { margin-left: 0; }
.sel button { width: 28px; height: 28px; border: 1px solid var(--exp-borda); border-radius: 6px; background: var(--vp-c-bg); font-family: var(--vp-font-family-mono); }
.sel button.on { background: var(--c-saida); color: #fff; border-color: var(--c-saida); }
.dica { font-size: 13.5px; color: var(--vp-c-text-2); }
</style>

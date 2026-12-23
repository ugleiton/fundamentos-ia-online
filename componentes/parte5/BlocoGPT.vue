<script setup lang="ts">
import { ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { usarModelo } from '../base/usarModelo'

// Desligue peças do modelo real e veja o texto desmontar.
const m = usarModelo('historias')
const prompt = ref('Era uma vez uma menina chamada Lia. Ela')
const ligadas = ref([true, true, true, true, true, true])
const residual = ref(true)
const res = ref<{ texto: string; normas: number[]; top: { id: number; p: number }[] } | null>(null)
const ocupado = ref(false)

async function rodar() {
  ocupado.value = true
  const ids = m.tok.value!.codificar(prompt.value)
  const pular = ligadas.value.map((l, i) => (l ? -1 : i)).filter((i) => i >= 0)
  const r = await m.ablacao(ids, { pular, semResidual: !residual.value }, 24)
  res.value = { texto: m.tok.value!.decodificar(r.gerados), normas: r.normas, top: r.top }
  ocupado.value = false
}
const max = () => Math.max(...(res.value?.normas ?? [1]))
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <template v-if="m.estado.value === 'pronto'">
      <div class="controles">
        <span class="rot">Blocos:</span>
        <label v-for="(_, i) in ligadas" :key="i" class="bl" :class="{ off: !ligadas[i] }"><input v-model="ligadas[i]" type="checkbox" /> {{ i + 1 }}</label>
        <label class="bl" :class="{ off: !residual }"><input v-model="residual" type="checkbox" /> atalho residual</label>
      </div>
      <div class="topo">
        <input v-model="prompt" aria-label="Começo do texto" />
        <button type="button" :disabled="ocupado" @click="rodar">Gerar</button>
      </div>
      <div v-if="res" class="saida">
        <p class="caixa">{{ prompt }}<span class="ger">{{ res.texto }}</span></p>
        <div class="normas">
          <p class="rot">Tamanho do vetor no fluxo residual (último token)</p>
          <div v-for="(n, i) in res.normas" :key="i" class="nl">
            <span>{{ i === 0 ? 'embedding' : 'após bloco ' + i }}</span>
            <span class="b"><i :style="{ width: (n / max()) * 100 + '%' }" :class="{ off: i > 0 && !ligadas[i - 1] }" /></span>
            <span class="num">{{ br(n, 1) }}</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.controles { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 10px; }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 0 0 4px; }
.bl { border: 1px solid var(--c-pos); background: var(--c-pos-soft); border-radius: 8px; padding: 3px 8px; font-size: 13.5px; cursor: pointer; }
.bl.off { border-color: var(--c-neg); background: var(--c-neg-soft); text-decoration: line-through; }
.topo { display: flex; gap: 8px; }
.topo input { flex: 1; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 6px 8px; background: var(--vp-c-bg); font-size: 15px; }
.topo button { background: var(--vp-c-brand-1); color: #fff; border-radius: 8px; padding: 0 14px; font-weight: 600; }
.caixa { font-size: 15px; background: var(--vp-c-bg); border: 1px solid var(--exp-borda); border-radius: 8px; padding: 8px 10px; }
.ger { color: var(--c-saida); font-weight: 600; white-space: pre-wrap; }
.nl { display: grid; grid-template-columns: 100px 1fr 56px; gap: 8px; align-items: center; font-size: 13px; }
.b { height: 10px; background: var(--vp-c-bg-soft); border-radius: 3px; overflow: hidden; }
.b i { display: block; height: 100%; background: var(--c-entrada); }
.b i.off { background: var(--vp-c-text-3); }
.num { font-family: var(--vp-font-family-mono); text-align: right; }
</style>

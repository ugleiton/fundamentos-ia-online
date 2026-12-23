<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { br } from '@nucleo/neuronio'
import { distribuicao, maiores, softmax } from '@nucleo/amostragem'
import { usarModelo } from '../base/usarModelo'
import { visivel } from '../base/dados'

// Temperatura, top-k e top-p mexendo na distribuição de verdade do modelo.
const m = usarModelo('historias')
const prompt = ref('Era uma vez um dragão que')
const temperatura = ref(1)
const usarK = ref(false), k = ref(20)
const usarP = ref(false), p = ref(0.9)
const logits = shallowRef<Float32Array>()
const gerado = ref<{ t: string; p: number }[]>([])
const gerando = ref(false)

const opcoes = computed(() => ({ temperatura: temperatura.value, topK: usarK.value ? k.value : undefined, topP: usarP.value ? p.value : undefined }))
watch([prompt, m.estado], async () => {
  if (m.estado.value !== 'pronto') return
  const ids = m.tok.value!.codificar(prompt.value)
  if (ids.length) logits.value = await m.logits(ids)
}, { immediate: true })
const original = computed(() => (logits.value ? softmax(logits.value) : null))
const final = computed(() => (logits.value ? distribuicao(logits.value, opcoes.value) : null))
const lista = computed(() => {
  if (!original.value || !final.value) return []
  return maiores(original.value, 15).map((i) => ({ id: i, antes: original.value![i], depois: final.value![i] }))
})
const sobrevivem = computed(() => (final.value ? final.value.reduce((s, v) => s + (v > 0 ? 1 : 0), 0) : 0))
const maxBarra = computed(() => Math.max(...lista.value.map((x) => Math.max(x.antes, x.depois)), 0.01))

async function gerar() {
  if (gerando.value) { await m.parar(); gerando.value = false; return }
  gerando.value = true
  gerado.value = []
  const ids = m.tok.value!.codificar(prompt.value)
  await m.gerar(ids, 60, opcoes.value, (r) => {
    gerado.value = [...gerado.value, { t: m.tok.value!.vocab[r.token], p: r.p }]
  }, [1])
  gerando.value = false
}
// Token pouco provável = mais quente.
// Escala logarítmica: acima de 30% não pinta; perto de 0,2% pinta forte.
const corDe = (q: number) => {
  const f = Math.max(0, Math.min(1, (Math.log(0.3) - Math.log(Math.max(q, 1e-6))) / (Math.log(0.3) - Math.log(0.002))))
  return `color-mix(in srgb, var(--c-neg) ${Math.round(f * 65)}%, transparent)`
}
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <template v-if="m.estado.value === 'pronto'">
      <input v-model="prompt" class="prompt" aria-label="Começo do texto" />
      <div class="ctrl">
        <Slider v-model="temperatura" rotulo="Temperatura" :min="0" :max="2" :passo="0.05" :casas="2" cor="saida" />
        <div class="linha"><label><input v-model="usarK" type="checkbox" /> top-k</label><Slider v-if="usarK" v-model="k" rotulo="k" :min="1" :max="50" :passo="1" :casas="0" /></div>
        <div class="linha"><label><input v-model="usarP" type="checkbox" /> top-p</label><Slider v-if="usarP" v-model="p" rotulo="p" :min="0.05" :max="1" :passo="0.05" :casas="2" /></div>
      </div>
      <p class="rot">Os 15 tokens mais prováveis: barra cinza = o modelo puro; barra roxa = depois dos ajustes. Sobrevivem <b>{{ sobrevivem.toLocaleString('pt-BR') }}</b> de {{ m.config.value?.vocab.toLocaleString('pt-BR') }} tokens.</p>
      <div class="dist">
        <div v-for="x in lista" :key="x.id" class="op" :class="{ morto: x.depois === 0 }">
          <code>{{ visivel(m.tok.value!.vocab[x.id]) }}</code>
          <span class="b"><i class="antes" :style="{ width: (x.antes / maxBarra) * 100 + '%' }" /><i class="depois" :style="{ width: (x.depois / maxBarra) * 100 + '%' }" /></span>
          <span class="num">{{ br(x.depois * 100, 1) }}%</span>
        </div>
      </div>
      <button type="button" class="gerar" @click="gerar">{{ gerando ? '■ Parar' : '▶ Gerar 60 tokens com estes ajustes' }}</button>
      <p v-if="gerado.length" class="texto">{{ prompt }}<span v-for="(g, j) in gerado" :key="j" :style="{ background: corDe(g.p) }" :title="`probabilidade: ${br(g.p * 100, 1)}%`">{{ g.t }}</span></p>
      <p v-if="gerado.length" class="rot">Quanto mais laranja o fundo, menor era a chance do token que saiu no sorteio.</p>
    </template>
  </div>
</template>

<style scoped>
.prompt { width: 100%; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 6px 8px; background: var(--vp-c-bg); font-size: 15px; margin-bottom: 8px; }
.ctrl { display: grid; gap: 2px; }
.linha { display: grid; grid-template-columns: 80px 1fr; align-items: center; font-size: 14px; }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 8px 0 4px; }
.dist { display: grid; gap: 2px; }
.op { display: grid; grid-template-columns: 120px 1fr 56px; gap: 8px; align-items: center; transition: opacity .2s; }
.op.morto { opacity: .35; }
.op code { white-space: pre; font-size: 13px; }
.b { position: relative; height: 12px; }
.b i { position: absolute; left: 0; height: 100%; border-radius: 2px; transition: width .2s; }
.b i.antes { background: var(--vp-c-divider); top: 0; height: 100%; }
.b i.depois { background: var(--c-saida); top: 3px; height: 6px; }
.num { font-family: var(--vp-font-family-mono); font-size: 12.5px; text-align: right; }
.gerar { margin-top: 12px; background: var(--vp-c-brand-1); color: #fff; border-radius: 8px; padding: 6px 14px; font-weight: 600; }
.texto { background: var(--vp-c-bg); border: 1px solid var(--exp-borda); border-radius: 8px; padding: 10px 12px; font-size: 15px; white-space: pre-wrap; }
.texto span { border-radius: 3px; }
</style>

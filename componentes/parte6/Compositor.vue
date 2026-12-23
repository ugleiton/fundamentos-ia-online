<script setup lang="ts">
import { computed, ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { conferirCompassos } from '@nucleo/abc'
import { usarModelo } from '../base/usarModelo'

// O modelo de música compõe ao vivo; depois conferimos os compassos.
const m = usarModelo('musica')
const CABECALHOS = [
  { nome: 'Jiga (6/8, Ré maior)', abc: 'L:1/8\nM:6/8\nK:D\n' },
  { nome: 'Reel (4/4, Sol maior)', abc: 'L:1/8\nM:4/4\nK:G\n' },
  { nome: 'Valsa (3/4, Lá dórico)', abc: 'L:1/8\nM:3/4\nK:Ador\n' },
  { nome: 'Polca (2/4, Lá maior)', abc: 'L:1/8\nM:2/4\nK:A\n' },
]
const cab = ref(0)
const inicio = ref('')
const temperatura = ref(0.9)
const texto = ref('')
const gerando = ref(false)
const pronto = ref(false)

async function compor() {
  if (gerando.value) { await m.parar(); gerando.value = false; pronto.value = true; return }
  const prefixo = CABECALHOS[cab.value].abc + inicio.value
  const ids = [...prefixo].map((c) => m.tok.value!.vocab.indexOf(c)).filter((i) => i >= 0)
  texto.value = prefixo
  pronto.value = false
  gerando.value = true
  await m.gerar(ids, 500 - ids.length, { temperatura: temperatura.value, topK: 30 }, (r) => {
    if (r.token > 3) texto.value += m.tok.value!.vocab[r.token]
  }, [1])
  gerando.value = false
  pronto.value = true
}
const conf = computed(() => (pronto.value ? conferirCompassos(texto.value) : null))
const fr = (f: [number, number]) => (f[1] === 1 ? String(f[0]) : `${f[0]}/${f[1]}`)
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <template v-if="m.estado.value === 'pronto'">
      <div class="abas">
        <button v-for="(c, k) in CABECALHOS" :key="k" type="button" :class="{ on: cab === k }" @click="cab = k">{{ c.nome }}</button>
      </div>
      <label class="ini">Começo opcional (em ABC): <input v-model="inicio" placeholder="ex.: d2e fed" spellcheck="false" /></label>
      <Slider v-model="temperatura" rotulo="Temperatura" :min="0.3" :max="1.6" :passo="0.05" :casas="2" cor="saida" />
      <button type="button" class="compor" @click="compor">{{ gerando ? '■ Parar' : '♪ Compor' }}</button>
      <pre v-if="texto" class="abc">{{ texto }}<span v-if="gerando" class="cursor">▌</span></pre>
      <template v-if="pronto && texto">
        <Partitura :abc="texto" />
        <div v-if="conf && conf.total" class="conf">
          <p><b>{{ conf.certos }} de {{ conf.total }}</b> compassos internos com a duração certa ({{ br((conf.certos / conf.total) * 100, 0) }}%). Cada compasso deveria somar <b>{{ fr(conf.alvo) }}</b> unidades de L.</p>
          <div class="barras">
            <span v-for="(c, k) in conf.compassos" :key="k" :class="c.certo ? 'ok' : 'erro'" :title="`${c.texto} = ${fr(c.duracao)}`">{{ c.texto }} <small>{{ fr(c.duracao) }}</small></span>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.abas { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.abas button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 3px 12px; font-size: 13.5px; background: var(--vp-c-bg); }
.abas button.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.ini { font-size: 14px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ini input { flex: 1; min-width: 140px; font-family: var(--vp-font-family-mono); border: 1px solid var(--exp-borda); border-radius: 6px; padding: 3px 6px; background: var(--vp-c-bg); }
.compor { margin: 6px 0 10px; background: var(--vp-c-brand-1); color: #fff; border-radius: 8px; padding: 6px 16px; font-weight: 600; }
.abc { font-family: var(--vp-font-family-mono); font-size: 13.5px; white-space: pre-wrap; word-break: break-all; background: var(--vp-c-bg); border: 1px solid var(--exp-borda); border-radius: 8px; padding: 10px; }
.cursor { color: var(--vp-c-brand-1); }
.conf p { font-size: 14px; }
.barras { display: flex; flex-wrap: wrap; gap: 4px; font-family: var(--vp-font-family-mono); font-size: 12.5px; }
.barras span { padding: 2px 6px; border-radius: 5px; }
.barras small { opacity: .7; }
.ok { background: var(--c-pos-soft); color: var(--c-pos); }
.erro { background: var(--c-neg-soft); color: var(--c-neg); }
</style>

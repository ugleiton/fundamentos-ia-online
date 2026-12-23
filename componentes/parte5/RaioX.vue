<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { br } from '@nucleo/neuronio'
import { usarModelo } from '../base/usarModelo'
import { visivel, corToken } from '../base/dados'

// Uma passada completa pelo GPT, com cada etapa à mostra.
type Top = { id: number; p: number }[]
const m = usarModelo('historias')
const texto = ref('O cachorro latiu porque estava com')
const ids = ref<number[]>([])
const r = shallowRef<{ capturas: { atencao: Float32Array[][] }[]; lente: Top[]; top: Top } | null>(null)
const camada = ref(5)
const ocupado = ref(false)

async function analisar() {
  ocupado.value = true
  ids.value = m.tok.value!.codificar(texto.value).slice(-48)
  r.value = await m.raiox(ids.value)
  ocupado.value = false
}
const vocab = (i: number) => visivel(m.tok.value!.vocab[i])
// Atenção do último token, em cada cabeça da camada escolhida.
const ultima = computed(() => r.value?.capturas[r.value.capturas.length - 1].atencao[camada.value] ?? [])
const c = computed(() => m.config.value)
const parametros = computed(() => {
  const k = c.value; if (!k) return 0
  return k.vocab * k.dim + k.contexto * k.dim + k.camadas * (12 * k.dim * k.dim + 13 * k.dim) + 2 * k.dim
})
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <template v-if="m.estado.value === 'pronto' && c">
      <p class="ficha">{{ c.camadas }} blocos · {{ c.cabecas }} cabeças · vetores de {{ c.dim }} · contexto {{ c.contexto }} · vocabulário {{ c.vocab.toLocaleString('pt-BR') }} · ≈ {{ br(parametros / 1e6, 2) }} milhões de parâmetros</p>
      <div class="topo">
        <input v-model="texto" aria-label="Texto para o raio-X" @keyup.enter="analisar" />
        <button type="button" :disabled="ocupado" @click="analisar">{{ ocupado ? 'Calculando…' : 'Raio-X' }}</button>
      </div>
      <template v-if="r">
        <h4>1 · Tokens</h4>
        <p class="toks"><span v-for="(i, k) in ids" :key="k" :style="{ background: corToken(i, 0.3) }">{{ vocab(i) }}<sub>{{ i }}</sub></span></p>

        <h4>2 · Atenção do último token ("{{ vocab(ids[ids.length - 1]) }}")</h4>
        <div class="sel">
          <span>Camada</span>
          <button v-for="l in c.camadas" :key="l" type="button" :class="{ on: camada === l - 1 }" @click="camada = l - 1">{{ l }}</button>
        </div>
        <div class="cabecas">
          <div v-for="(a, h) in ultima" :key="h" class="cab">
            <p>cabeça {{ h + 1 }}</p>
            <div v-for="(t, j) in ids" :key="j" class="lin">
              <span class="tk">{{ vocab(t) }}</span><span class="b"><i :style="{ width: (a[j] ?? 0) * 100 + '%' }" /></span>
            </div>
          </div>
        </div>

        <h4>3 · O palpite se formando, bloco a bloco</h4>
        <p class="rot">Se o modelo parasse depois de cada bloco e lesse o resultado ("lente dos logits"):</p>
        <table class="lente">
          <tr v-for="(t, k) in r.lente" :key="k">
            <th>{{ k === 0 ? 'só embedding' : 'após bloco ' + k }}</th>
            <td v-for="x in t" :key="x.id"><code>{{ vocab(x.id) }}</code> <small>{{ br(x.p * 100, 0) }}%</small></td>
          </tr>
        </table>

        <h4>4 · Resposta final</h4>
        <div class="final">
          <div v-for="x in r.top" :key="x.id" class="fl"><code>{{ vocab(x.id) }}</code><span class="b"><i :style="{ width: x.p * 100 + '%' }" /></span><span class="num">{{ br(x.p * 100, 1) }}%</span></div>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.ficha { font-size: 13px; font-family: var(--vp-font-family-mono); color: var(--vp-c-text-2); margin: 0 0 8px; }
.topo { display: flex; gap: 8px; }
.topo input { flex: 1; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 6px 8px; background: var(--vp-c-bg); font-size: 15px; }
.topo button { background: var(--vp-c-brand-1); color: #fff; border-radius: 8px; padding: 0 14px; font-weight: 600; }
h4 { margin: 18px 0 6px; font-size: 15px; }
.toks { display: flex; flex-wrap: wrap; gap: 3px; font-family: var(--vp-font-family-mono); font-size: 14px; margin: 0; }
.toks span { padding: 2px 5px; border-radius: 5px; white-space: pre; }
.toks sub { font-size: 9.5px; color: var(--vp-c-text-3); margin-left: 2px; }
.sel { display: flex; gap: 4px; align-items: center; font-size: 13px; margin-bottom: 8px; }
.sel span { color: var(--vp-c-text-2); margin-right: 4px; }
.sel button { width: 28px; height: 28px; border: 1px solid var(--exp-borda); border-radius: 6px; background: var(--vp-c-bg); font-family: var(--vp-font-family-mono); }
.sel button.on { background: var(--c-saida); color: #fff; border-color: var(--c-saida); }
.cabecas { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.cab { border: 1px solid var(--exp-borda); border-radius: 8px; padding: 6px 8px; background: var(--vp-c-bg); }
.cab p { margin: 0 0 4px; font-size: 12px; font-weight: 700; color: var(--vp-c-text-2); }
.lin { display: grid; grid-template-columns: 70px 1fr; gap: 4px; align-items: center; }
.lin .tk { font-family: var(--vp-font-family-mono); font-size: 10.5px; white-space: pre; overflow: hidden; text-overflow: ellipsis; }
.b { height: 8px; background: var(--vp-c-bg-soft); border-radius: 2px; overflow: hidden; }
.b i { display: block; height: 100%; background: var(--c-saida); }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 0 0 4px; }
.lente { display: table; width: 100%; font-size: 13.5px; margin: 0; }
.lente th { text-align: left; font-weight: 600; white-space: nowrap; }
.lente td small { color: var(--vp-c-text-3); font-family: var(--vp-font-family-mono); }
.lente code { white-space: pre; }
.final { display: grid; gap: 3px; }
.fl { display: grid; grid-template-columns: 120px 1fr 60px; gap: 8px; align-items: center; }
.fl code { white-space: pre; }
.fl .b { height: 10px; }
.num { font-family: var(--vp-font-family-mono); font-size: 13px; text-align: right; }
</style>

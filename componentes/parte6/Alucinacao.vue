<script setup lang="ts">
import { ref } from 'vue'
import { br } from '@nucleo/neuronio'
import { usarModelo, type NomeModelo } from '../base/usarModelo'
import { visivel } from '../base/dados'

// A mesma pergunta, sem e com a resposta no contexto.
const props = withDefaults(defineProps<{ modelo?: NomeModelo; semFonte: string; fonte: string }>(), { modelo: 'historias' })
const m = usarModelo(props.modelo)
const a = ref(props.semFonte)
const b = ref(props.fonte + props.semFonte)
type Res = { top: { id: number; p: number }[]; texto: string }
const ra = ref<Res | null>(null), rb = ref<Res | null>(null)
const ocupado = ref(false)

async function rodar(t: string): Promise<Res> {
  const ids = m.tok.value!.codificar(t)
  const r = await m.ablacao(ids, {}, 12)
  return { top: r.top, texto: m.tok.value!.decodificar(r.gerados.filter((i) => i > 3)) }
}
async function comparar() {
  ocupado.value = true
  ra.value = await rodar(a.value)
  rb.value = await rodar(b.value)
  ocupado.value = false
}
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <template v-if="m.estado.value === 'pronto'">
      <div class="duas">
        <div v-for="(lado, k) in [{ t: a, r: ra, nome: 'Sem a fonte' }, { t: b, r: rb, nome: 'Com a fonte no texto' }]" :key="k" class="lado">
          <p class="tit">{{ lado.nome }}</p>
          <textarea v-if="k === 0" v-model="a" rows="4" :aria-label="lado.nome" />
          <textarea v-else v-model="b" rows="4" :aria-label="lado.nome" />
          <template v-if="lado.r">
            <p class="cont">… <b>{{ lado.r.texto }}</b></p>
            <div v-for="x in lado.r.top" :key="x.id" class="op">
              <code>{{ visivel(m.tok.value!.vocab[x.id]) }}</code><span class="bar"><i :style="{ width: x.p * 100 + '%' }" /></span><span class="num">{{ br(x.p * 100, 1) }}%</span>
            </div>
          </template>
        </div>
      </div>
      <button type="button" class="ir" :disabled="ocupado" @click="comparar">Comparar</button>
    </template>
  </div>
</template>

<style scoped>
.duas { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.lado { border: 1px solid var(--exp-borda); border-radius: 10px; padding: 10px; background: var(--vp-c-bg); }
.tit { font-weight: 700; margin: 0 0 6px; font-size: 14px; }
textarea { width: 100%; font-size: 14px; border: 1px solid var(--exp-borda); border-radius: 6px; padding: 6px; background: var(--vp-c-bg-soft); resize: vertical; }
.cont { font-size: 14.5px; color: var(--c-saida); }
.op { display: grid; grid-template-columns: 100px 1fr 50px; gap: 6px; align-items: center; font-size: 12.5px; }
.op code { white-space: pre; }
.bar { height: 8px; background: var(--vp-c-bg-soft); border-radius: 2px; overflow: hidden; }
.bar i { display: block; height: 100%; background: var(--c-saida); }
.num { font-family: var(--vp-font-family-mono); text-align: right; }
.ir { margin-top: 10px; background: var(--vp-c-brand-1); color: #fff; border-radius: 8px; padding: 6px 16px; font-weight: 600; }
@media (max-width: 640px) { .duas { grid-template-columns: 1fr; } }
</style>

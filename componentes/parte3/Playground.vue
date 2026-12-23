<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { br } from '@nucleo/neuronio'
import { conjunto, MLP, type AtivacaoMLP, type Ponto } from '@nucleo/mlp'

// Uma rede pequena treinando ao vivo. O fundo mostra o que ela responde em cada ponto do plano.
const props = withDefaults(defineProps<{ inicial?: 'xor' | 'circulo' | 'espiral' | 'linear' }>(), { inicial: 'xor' })
const dados = ref<'xor' | 'circulo' | 'espiral' | 'linear'>(props.inicial)
const ocultos = ref(4)
const camadas = ref(1)
const ativacao = ref<AtivacaoMLP>('tanh')
const lr = ref(0.03)
const rodando = ref(false)
const epoca = ref(0)
const perdas = ref<number[]>([])
const pontos = shallowRef<Ponto[]>([])
const rede = shallowRef<MLP>()
const canvas = ref<HTMLCanvasElement>()
const mini = ref<HTMLCanvasElement[]>([])
let raf = 0

function reiniciar() {
  pontos.value = conjunto(dados.value, dados.value === 'espiral' ? 240 : 160, 0.08)
  rede.value = new MLP([2, ...Array(camadas.value).fill(ocultos.value), 1], ativacao.value, 7)
  epoca.value = 0; perdas.value = []
  desenhar()
}
watch([dados, ocultos, camadas, ativacao], reiniciar)

function treinarUm() {
  const r = rede.value!
  const xs = pontos.value.map((p) => [p.x, p.y]), ys = pontos.value.map((p) => p.classe)
  let perda = 0
  for (let k = 0; k < 4; k++) perda = r.passo(xs, ys, lr.value)
  epoca.value += 4
  perdas.value = [...perdas.value.slice(-199), perda]
}
function laco() {
  if (!rodando.value) return
  treinarUm(); desenhar()
  raf = requestAnimationFrame(laco)
}
function alternar() { rodando.value = !rodando.value; if (rodando.value) laco() }
function passoUnico() { treinarUm(); desenhar() }
onMounted(reiniciar)
onBeforeUnmount(() => cancelAnimationFrame(raf))

const acerto = computed(() => {
  void epoca.value
  const r = rede.value
  if (!r) return 0
  return pontos.value.filter((p) => (r.prever([p.x, p.y]) > 0.5 ? 1 : 0) === p.classe).length / pontos.value.length
})

// Cores: classe 0 laranja, classe 1 azul; intensidade = certeza.
const C0 = [208, 100, 13], C1 = [31, 111, 209]
function pintar(cv: HTMLCanvasElement, f: (x: number, y: number) => number, N: number) {
  const ctx = cv.getContext('2d')!
  const img = ctx.createImageData(N, N)
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = (j / (N - 1)) * 2.4 - 1.2, y = 1.2 - (i / (N - 1)) * 2.4
    const p = f(x, y), c = p > 0.5 ? C1 : C0, a = Math.abs(p - 0.5) * 2
    const o = (i * N + j) * 4
    img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 30 + a * 120
  }
  ctx.putImageData(img, 0, 0)
}
function desenhar() {
  const r = rede.value
  if (!r || !canvas.value) return
  pintar(canvas.value, (x, y) => r.prever([x, y]), 60)
  // O que cada neurônio da primeira camada oculta "vê".
  mini.value.forEach((cv, k) => {
    if (cv) pintar(cv, (x, y) => {
      const a = r.frente([x, y]).as[1][k]
      return ativacao.value === 'relu' ? Math.min(1, a) : ativacao.value === 'tanh' ? (a + 1) / 2 : a
    }, 24)
  })
}
const S = 300
const px = (v: number) => ((v + 1.2) / 2.4) * S
const py = (v: number) => ((1.2 - v) / 2.4) * S
const curvaPerda = computed(() => {
  const p = perdas.value
  if (p.length < 2) return ''
  const max = Math.max(...p, 0.01)
  return p.map((v, i) => `${(i / (p.length - 1)) * 200},${50 - (v / max) * 46}`).join(' ')
})
</script>

<template>
  <div class="play">
    <div class="topo">
      <label>Dados
        <select v-model="dados"><option value="linear">reta</option><option value="xor">XOR</option><option value="circulo">círculo</option><option value="espiral">espiral</option></select>
      </label>
      <label>Camadas ocultas
        <select v-model.number="camadas"><option :value="1">1</option><option :value="2">2</option></select>
      </label>
      <label>Neurônios por camada
        <select v-model.number="ocultos"><option v-for="n in [1, 2, 3, 4, 6, 8]" :key="n" :value="n">{{ n }}</option></select>
      </label>
      <label>Ativação
        <select v-model="ativacao"><option value="tanh">tanh</option><option value="relu">ReLU</option><option value="sigmoide">sigmoide</option></select>
      </label>
    </div>
    <div class="layout">
      <div class="quadro" :style="{ width: S + 'px', height: S + 'px' }">
        <canvas ref="canvas" width="60" height="60" class="fundo" />
        <svg :viewBox="`0 0 ${S} ${S}`" class="pts" aria-hidden="true">
          <circle v-for="(p, i) in pontos" :key="i" :cx="px(p.x)" :cy="py(p.y)" r="4" :class="p.classe ? 'c1' : 'c0'" />
        </svg>
      </div>
      <div class="lado">
        <div class="botoes">
          <button type="button" class="principal" @click="alternar">{{ rodando ? '❚❚ Pausar' : '▶ Treinar' }}</button>
          <button type="button" :disabled="rodando" @click="passoUnico">+4 passos</button>
          <button type="button" @click="rodando = false; reiniciar()">Recomeçar</button>
        </div>
        <Slider v-model="lr" rotulo="Taxa de aprendizado" :min="0.003" :max="0.3" :passo="0.003" :casas="3" />
        <div class="stats">
          <span>passos: <b>{{ epoca }}</b></span>
          <span>perda: <b>{{ perdas.length ? br(perdas[perdas.length - 1], 3) : '—' }}</b></span>
          <span>acerto: <b>{{ br(acerto * 100, 0) }}%</b></span>
          <span>parâmetros: <b>{{ rede?.parametros ?? 0 }}</b></span>
        </div>
        <svg viewBox="0 0 200 52" class="sparkline" role="img" aria-label="Curva da perda"><polyline :points="curvaPerda" /></svg>
        <p class="rot">O que cada neurônio da 1ª camada oculta separa:</p>
        <div class="minis">
          <canvas v-for="k in ocultos" :key="k" :ref="(el) => { if (el) mini[k - 1] = el as HTMLCanvasElement }" width="24" height="24" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.topo { display: flex; flex-wrap: wrap; gap: 10px 16px; margin-bottom: 12px; }
.topo label { display: flex; flex-direction: column; font-size: 12.5px; color: var(--vp-c-text-2); gap: 2px; }
select { border: 1px solid var(--exp-borda); border-radius: 6px; padding: 3px 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 14px; }
.layout { display: grid; grid-template-columns: auto 1fr; gap: 18px; align-items: start; }
.quadro { position: relative; border-radius: 10px; overflow: hidden; border: 1px solid var(--exp-borda); max-width: 100%; }
.fundo, .pts { position: absolute; inset: 0; width: 100%; height: 100%; }
.fundo { image-rendering: auto; }
.c0 { fill: var(--c-neg); stroke: #fff; stroke-width: 1; }
.c1 { fill: var(--c-entrada); stroke: #fff; stroke-width: 1; }
.botoes { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.botoes button { border: 1px solid var(--exp-borda); border-radius: 8px; padding: 5px 12px; background: var(--vp-c-bg); font-size: 14px; }
.botoes .principal { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); min-width: 104px; }
.botoes button:disabled { opacity: .4; }
.stats { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 12px; font-size: 13.5px; margin: 8px 0; }
.stats b { font-family: var(--vp-font-family-mono); }
.sparkline { width: 100%; height: 52px; background: var(--vp-c-bg-soft); border-radius: 6px; }
.sparkline polyline { fill: none; stroke: var(--c-neg); stroke-width: 1.8; }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 10px 0 4px; }
.minis { display: flex; gap: 6px; flex-wrap: wrap; }
.minis canvas { width: 52px; height: 52px; border-radius: 6px; border: 1px solid var(--exp-borda); }
@media (max-width: 720px) { .layout { grid-template-columns: 1fr; } .quadro { width: 100% !important; height: auto !important; aspect-ratio: 1; } }
</style>

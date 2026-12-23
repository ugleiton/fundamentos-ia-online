<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { withBase } from 'vitepress'
import { br } from '@nucleo/neuronio'
import { aplicar, relu, softmax } from '@nucleo/matriz'

// Desenhe um dígito; a rede 784 → 32 → 16 → 10 diz qual é, camada por camada.
type Modelo = { camadas: { W: number[][]; b: number[] }[]; acuracia_teste: number; exemplos: { rotulo: number; pixels: number[] }[] }
const modelo = shallowRef<Modelo>()
const erro = ref('')
const tela = ref<HTMLCanvasElement>()
const entrada = ref<number[]>(new Array(784).fill(0))
const desenhando = ref(false)
const neuronioSel = ref(-1)

onMounted(async () => {
  try {
    modelo.value = await (await fetch(withBase('/modelos/digitos.json'))).json()
    limpar()
  } catch { erro.value = 'Não foi possível carregar o modelo.' }
})

const ativ = computed(() => {
  const m = modelo.value
  if (!m) return null
  const h1 = relu(aplicar(m.camadas[0].W, entrada.value, m.camadas[0].b))
  const h2 = relu(aplicar(m.camadas[1].W, h1, m.camadas[1].b))
  const z = aplicar(m.camadas[2].W, h2, m.camadas[2].b)
  return { h1, h2, p: softmax(z) }
})
const vazio = computed(() => entrada.value.every((v) => v === 0))
const palpite = computed(() => (ativ.value ? ativ.value.p.indexOf(Math.max(...ativ.value.p)) : -1))

// Desenho livre num quadro grande, depois reduzido a 28×28 como no MNIST:
// o traço é enquadrado em 20×20 e centralizado pelo centro de massa.
function ctx() { return tela.value!.getContext('2d')! }
function limpar() {
  const c = ctx(); c.fillStyle = '#000'; c.fillRect(0, 0, 280, 280)
  entrada.value = new Array(784).fill(0)
}
let ultimo: [number, number] | null = null
function ponto(e: PointerEvent): [number, number] {
  const r = tela.value!.getBoundingClientRect()
  return [((e.clientX - r.left) / r.width) * 280, ((e.clientY - r.top) / r.height) * 280]
}
function comecar(e: PointerEvent) { desenhando.value = true; ultimo = ponto(e); tracar(e) }
function tracar(e: PointerEvent) {
  if (!desenhando.value) return
  const p = ponto(e), c = ctx()
  c.strokeStyle = '#fff'; c.lineWidth = 20; c.lineCap = 'round'; c.lineJoin = 'round'
  c.beginPath(); c.moveTo(...(ultimo ?? p)); c.lineTo(...p); c.stroke()
  ultimo = p
}
function terminar() { if (!desenhando.value) return; desenhando.value = false; ultimo = null; converter() }

function converter() {
  const src = ctx().getImageData(0, 0, 280, 280).data
  let x0 = 280, y0 = 280, x1 = -1, y1 = -1
  for (let y = 0; y < 280; y++) for (let x = 0; x < 280; x++) if (src[(y * 280 + x) * 4] > 30) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  if (x1 < 0) return
  const lado = Math.max(x1 - x0, y1 - y0) + 1
  const tmp = document.createElement('canvas'); tmp.width = 28; tmp.height = 28
  const t = tmp.getContext('2d')!
  t.fillStyle = '#000'; t.fillRect(0, 0, 28, 28)
  t.imageSmoothingQuality = 'high'
  const w = ((x1 - x0 + 1) / lado) * 20, h = ((y1 - y0 + 1) / lado) * 20
  t.drawImage(tela.value!, x0, y0, x1 - x0 + 1, y1 - y0 + 1, (28 - w) / 2, (28 - h) / 2, w, h)
  const d = t.getImageData(0, 0, 28, 28).data
  let px = Array.from({ length: 784 }, (_, i) => d[i * 4] / 255)
  // centro de massa no centro da imagem
  let sm = 0, cx = 0, cy = 0
  px.forEach((v, i) => { sm += v; cx += v * (i % 28); cy += v * Math.floor(i / 28) })
  const dx = Math.round(14 - cx / sm), dy = Math.round(14 - cy / sm)
  const mov = new Array(784).fill(0)
  px.forEach((v, i) => { const x = (i % 28) + dx, y = Math.floor(i / 28) + dy; if (x >= 0 && x < 28 && y >= 0 && y < 28) mov[y * 28 + x] = v })
  px = mov
  entrada.value = px
}
function exemplo() {
  const m = modelo.value!
  const ex = m.exemplos[Math.floor(Math.random() * m.exemplos.length)]
  entrada.value = ex.pixels.map((v) => v / 255)
  const c = ctx(); const img = c.createImageData(280, 280)
  for (let y = 0; y < 280; y++) for (let x = 0; x < 280; x++) {
    const v = ex.pixels[Math.floor(y / 10) * 28 + Math.floor(x / 10)], o = (y * 280 + x) * 4
    img.data[o] = img.data[o + 1] = img.data[o + 2] = v; img.data[o + 3] = 255
  }
  c.putImageData(img, 0, 0)
}
// Pesos de um neurônio da 1ª camada como imagem 28×28: o "molde" que ele procura.
const molde = computed(() => {
  const m = modelo.value
  if (!m || neuronioSel.value < 0) return null
  const w = m.camadas[0].W[neuronioSel.value]
  const max = Math.max(...w.map(Math.abs))
  return w.map((v) => v / max)
})
</script>

<template>
  <div v-if="erro" class="erro">{{ erro }}</div>
  <div v-else class="digitos">
    <div class="col">
      <canvas ref="tela" width="280" height="280" class="tela" aria-label="Área para desenhar um dígito"
              @pointerdown="comecar" @pointermove="tracar" @pointerup="terminar" @pointerleave="terminar" />
      <div class="botoes">
        <button type="button" @click="limpar">Limpar</button>
        <button type="button" :disabled="!modelo" @click="exemplo">Exemplo real</button>
      </div>
      <p class="rot">O que a rede recebe (28×28 = 784 números):</p>
      <div class="mini">
        <span v-for="(v, i) in entrada" :key="i" :style="{ opacity: 0.08 + v * 0.92 }" />
      </div>
    </div>
    <div v-if="ativ" class="col camadas">
      <p class="rot">Camada oculta 1 (32 neurônios) · clique num deles</p>
      <div class="grade g32">
        <button v-for="(v, i) in ativ.h1" :key="i" type="button" :class="{ sel: neuronioSel === i }" :aria-label="`neurônio ${i + 1}: ${br(v, 2)}`"
                :style="{ '--a': Math.min(1, v / 4) }" @click="neuronioSel = neuronioSel === i ? -1 : i" />
      </div>
      <div v-if="molde" class="molde-box">
        <div class="molde"><span v-for="(v, i) in molde" :key="i" :style="{ background: v >= 0 ? `rgba(19,138,74,${v})` : `rgba(208,100,13,${-v})` }" /></div>
        <p class="rot">Pesos do neurônio {{ neuronioSel + 1 }}: verde = "quero tinta aqui", laranja = "não quero".</p>
      </div>
      <p class="rot">Camada oculta 2 (16 neurônios)</p>
      <div class="grade g16">
        <span v-for="(v, i) in ativ.h2" :key="i" :style="{ '--a': Math.min(1, v / 6) }" />
      </div>
      <p class="rot">Saída (softmax)</p>
      <div class="barras">
        <div v-for="(p, d) in ativ.p" :key="d" class="barra" :class="{ top: d === palpite && !vazio }">
          <span class="d">{{ d }}</span><span class="b"><i :style="{ width: (vazio ? 0 : p * 100) + '%' }" /></span><span class="v">{{ vazio ? '' : br(p * 100, 0) + '%' }}</span>
        </div>
      </div>
      <p v-if="!vazio" class="palpite">Palpite: <b>{{ palpite }}</b></p>
      <p class="rot">Acurácia nos 10 mil dígitos de teste: {{ br((modelo?.acuracia_teste ?? 0) * 100, 1) }}%</p>
    </div>
    <div v-else class="col">Carregando a rede…</div>
  </div>
</template>

<style scoped>
.digitos { display: grid; grid-template-columns: 300px 1fr; gap: 20px; }
.tela { width: 100%; max-width: 280px; aspect-ratio: 1; border-radius: 10px; touch-action: none; cursor: crosshair; background: #000; }
.botoes { display: flex; gap: 8px; margin: 8px 0; }
.botoes button { border: 1px solid var(--exp-borda); border-radius: 8px; padding: 4px 12px; background: var(--vp-c-bg); }
.rot { font-size: 12.5px; color: var(--vp-c-text-2); margin: 8px 0 4px; }
.mini { display: grid; grid-template-columns: repeat(28, 1fr); width: 112px; height: 112px; border: 1px solid var(--exp-borda); }
.mini span { background: var(--c-entrada); }
.grade { display: grid; gap: 3px; }
.g32 { grid-template-columns: repeat(16, 1fr); }
.g16 { grid-template-columns: repeat(16, 1fr); }
.grade > * { aspect-ratio: 1; border-radius: 4px; border: 1px solid var(--exp-borda); background: rgba(122, 63, 216, var(--a)); padding: 0; }
.grade button.sel { outline: 2px solid var(--vp-c-brand-1); outline-offset: 1px; }
.molde-box { display: flex; gap: 10px; align-items: center; }
.molde { display: grid; grid-template-columns: repeat(28, 1fr); width: 112px; height: 112px; flex: none; border: 1px solid var(--exp-borda); }
.barras { display: grid; gap: 3px; }
.barra { display: grid; grid-template-columns: 16px 1fr 44px; gap: 6px; align-items: center; font-family: var(--vp-font-family-mono); font-size: 13px; }
.barra .b { height: 12px; background: var(--vp-c-bg-soft); border-radius: 4px; overflow: hidden; }
.barra .b i { display: block; height: 100%; background: var(--c-saida); opacity: .55; transition: width .2s; }
.barra.top .b i { opacity: 1; }
.barra.top .d { font-weight: 800; color: var(--c-saida); }
.palpite { font-size: 18px; margin: 8px 0 0; }
.palpite b { color: var(--c-saida); font-size: 26px; }
.erro { color: var(--c-neg); }
@media (max-width: 720px) { .digitos { grid-template-columns: 1fr; } }
</style>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { usarModelo } from '../base/usarModelo'
import { visivel } from '../base/dados'

// Um chat de verdade com o modelo de conversa, mostrando o texto cru que ele recebe.
const m = usarModelo('conversa')
type Turno = { usuario: string; assistente: string }
const turnos = ref<Turno[]>([])
const msg = ref('')
const temperatura = ref(0.7)
const gerando = ref(false)
const mostrar = ref(true)
const lista = ref<HTMLElement>()
const ORCAMENTO = 140 // tokens de histórico; o resto do contexto fica para a resposta

const U = '<|usuario|>', A = '<|assistente|>'
function montar(hist: Turno[], nova: string) {
  const tok = m.tok.value!
  const novaIds = tok.codificar(U + nova + A)
  const partes: number[][] = []
  let total = novaIds.length
  for (let i = hist.length - 1; i >= 0; i--) {
    const ids = tok.codificar(U + hist[i].usuario + A + hist[i].assistente)
    if (total + ids.length > ORCAMENTO) break
    partes.unshift(ids); total += ids.length
  }
  return { ids: [...partes.flat(), ...novaIds], usados: partes.length }
}
const atual = ref<{ ids: number[]; usados: number } | null>(null)

async function enviar(texto?: string) {
  const t = (texto ?? msg.value).trim()
  if (!t || gerando.value) return
  msg.value = ''
  const pedido = montar(turnos.value, t)
  atual.value = pedido
  turnos.value = [...turnos.value, { usuario: t, assistente: '' }]
  gerando.value = true
  const k = turnos.value.length - 1
  const max = (m.config.value?.contexto ?? 256) - pedido.ids.length
  await m.gerar(pedido.ids, max, { temperatura: temperatura.value, topK: 40 }, (r) => {
    if (r.token > 3) {
      turnos.value[k] = { ...turnos.value[k], assistente: turnos.value[k].assistente + m.tok.value!.vocab[r.token] }
      atual.value = { ...atual.value!, ids: [...atual.value!.ids, r.token] }
      nextTick(() => lista.value?.scrollTo({ top: lista.value.scrollHeight }))
    }
  }, [1, 2])
  gerando.value = false
}
async function parar() { await m.parar(); gerando.value = false }
const ctx = computed(() => m.config.value?.contexto ?? 256)
const usados = computed(() => atual.value?.ids.length ?? 0)
const esquecidos = computed(() => (atual.value ? turnos.value.length - 1 - atual.value.usados : 0))
const SUGESTOES = ['Oi!', 'Me conta uma história sobre um dragão.', 'Quem é você?', 'Qual é a capital da França?', 'Continue esta história: Era uma vez um coelho que tinha medo do escuro.']
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <div v-if="m.estado.value === 'pronto'" class="chat" :class="{ comlado: mostrar }">
      <div class="janela">
        <div ref="lista" class="msgs" aria-live="polite">
          <p v-if="!turnos.length" class="vazio">Mande uma mensagem ou escolha uma sugestão abaixo.</p>
          <template v-for="(t, i) in turnos" :key="i">
            <p class="bolha usu" :class="{ esquecido: i < esquecidos }">{{ t.usuario }}</p>
            <p class="bolha ass" :class="{ esquecido: i < esquecidos }">{{ t.assistente }}<span v-if="gerando && i === turnos.length - 1" class="cursor">▌</span></p>
          </template>
        </div>
        <div class="sugs"><button v-for="s in SUGESTOES" :key="s" type="button" :disabled="gerando" @click="enviar(s)">{{ s }}</button></div>
        <form class="entrada" @submit.prevent="enviar()">
          <input v-model="msg" placeholder="Escreva uma mensagem" aria-label="Mensagem" :disabled="gerando" />
          <button v-if="!gerando" type="submit">Enviar</button>
          <button v-else type="button" @click="parar">Parar</button>
        </form>
        <div class="opcoes">
          <Slider v-model="temperatura" rotulo="Temperatura" :min="0" :max="1.5" :passo="0.05" :casas="2" cor="saida" />
          <label><input v-model="mostrar" type="checkbox" /> mostrar o que o modelo recebe</label>
          <button type="button" :disabled="gerando" @click="turnos = []; atual = null">Nova conversa</button>
        </div>
      </div>
      <aside v-if="mostrar" class="cru">
        <p class="rot">Contexto: <b>{{ usados }}</b> de {{ ctx }} tokens</p>
        <div class="barra"><i :style="{ width: (usados / ctx) * 100 + '%' }" /></div>
        <p v-if="esquecidos > 0" class="aviso">{{ esquecidos }} troca(s) antiga(s) não cabem mais e foram deixadas de fora.</p>
        <div class="toks">
          <span v-for="(id, i) in atual?.ids ?? []" :key="i" :class="{ esp: id <= 3 }">{{ id <= 3 ? m.tok.value!.vocab[id] : visivel(m.tok.value!.vocab[id]) }}</span>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.chat { display: grid; gap: 14px; }
.chat.comlado { grid-template-columns: 1fr 260px; }
.janela { border: 1px solid var(--exp-borda); border-radius: 12px; background: var(--vp-c-bg); padding: 10px; display: grid; gap: 8px; }
.msgs { height: 340px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding: 4px; }
.vazio { color: var(--vp-c-text-3); font-size: 14px; text-align: center; margin-top: 120px; }
.bolha { padding: 8px 12px; border-radius: 14px; font-size: 14.5px; max-width: 85%; white-space: pre-wrap; margin: 0; }
.usu { background: var(--vp-c-brand-1); color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }
.ass { background: var(--vp-c-bg-soft); align-self: flex-start; border-bottom-left-radius: 4px; }
.esquecido { opacity: .45; }
.cursor { color: var(--vp-c-brand-1); }
.sugs { display: flex; flex-wrap: wrap; gap: 4px; }
.sugs button { border: 1px solid var(--exp-borda); border-radius: 999px; padding: 2px 10px; font-size: 12.5px; background: var(--vp-c-bg); }
.entrada { display: flex; gap: 6px; }
.entrada input { flex: 1; border: 1px solid var(--exp-borda); border-radius: 999px; padding: 6px 14px; background: var(--vp-c-bg-soft); font-size: 15px; }
.entrada button { background: var(--vp-c-brand-1); color: #fff; border-radius: 999px; padding: 0 16px; font-weight: 600; }
.opcoes { display: grid; gap: 4px; font-size: 13.5px; }
.opcoes > button { justify-self: start; border: 1px solid var(--exp-borda); border-radius: 8px; padding: 3px 10px; background: var(--vp-c-bg); }
.cru { font-size: 12.5px; }
.rot { margin: 0 0 4px; color: var(--vp-c-text-2); }
.barra { height: 8px; background: var(--vp-c-bg-soft); border-radius: 4px; overflow: hidden; }
.barra i { display: block; height: 100%; background: var(--c-saida); }
.aviso { color: var(--c-neg); }
.toks { display: flex; flex-wrap: wrap; gap: 2px; margin-top: 8px; font-family: var(--vp-font-family-mono); font-size: 11px; max-height: 420px; overflow-y: auto; }
.toks span { padding: 0 3px; border-radius: 3px; background: var(--vp-c-bg-soft); white-space: pre; }
.toks span.esp { outline: 1.5px solid var(--c-saida); color: var(--c-saida); font-weight: 700; }
@media (max-width: 760px) { .chat.comlado { grid-template-columns: 1fr; } }
</style>

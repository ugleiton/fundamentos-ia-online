<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { br } from '@nucleo/neuronio'
import { usarModelo } from '../base/usarModelo'
import { carregarJSON } from '../base/dados'
import { usarPython, type ResultadoPython } from './usarPython'

// O modelo de código escreve o corpo da função; o Python de verdade roda os testes.
type Tarefa = { familia: number; nome: string; prompt: string; testes: string[]; gerado: string; passou: boolean }
const m = usarModelo('codigo')
const py = usarPython()
const tarefas = shallowRef<Tarefa[]>([])
const taxa = ref(0)
const sel = ref(0)
const prompt = ref('')
const testesTxt = ref('')
const corpo = ref('')
const temperatura = ref(0)
const gerando = ref(false)
const res = ref<ResultadoPython | null>(null)
const tentativas = ref<boolean[]>([])

onMounted(async () => {
  try {
    const d = await carregarJSON<{ taxa_gulosa: number; tarefas: Tarefa[] }>('tarefas-codigo.json')
    tarefas.value = d.tarefas; taxa.value = d.taxa_gulosa; escolher(0)
  } catch { /* sem dados ainda */ }
})
function escolher(i: number) {
  sel.value = i
  const t = tarefas.value[i]
  prompt.value = t.prompt; testesTxt.value = t.testes.join('\n'); corpo.value = ''; res.value = null; tentativas.value = []
}
const nome = computed(() => prompt.value.match(/def\s+(\w+)/)?.[1] ?? 'f')
const testes = computed(() => testesTxt.value.split('\n').map((t) => t.trim()).filter(Boolean))

async function gerarUm(): Promise<string> {
  const ids = m.tok.value!.codificar(prompt.value.endsWith('\n') ? prompt.value : prompt.value + '\n')
  let saida = ''
  await m.gerar(ids, 160, { temperatura: temperatura.value, topK: 20 }, (r) => {
    if (r.token > 3) { saida += m.tok.value!.vocab[r.token]; corpo.value = saida }
  }, [1])
  return saida.replace(/\n+$/, '')
}
async function gerar() {
  gerando.value = true; res.value = null; corpo.value = ''
  corpo.value = await gerarUm()
  gerando.value = false
  await testar()
}
async function testar() {
  const p = prompt.value.endsWith('\n') ? prompt.value : prompt.value + '\n'
  res.value = await py.rodar(p + corpo.value, nome.value, testes.value)
}
const passou = computed(() => !!res.value && !res.value.erro && res.value.testes.length > 0 && res.value.testes.every((t) => t === true))
async function cincoVezes() {
  tentativas.value = []
  const t0 = temperatura.value
  if (t0 === 0) temperatura.value = 0.8
  gerando.value = true
  for (let k = 0; k < 5; k++) {
    corpo.value = await gerarUm()
    await testar()
    tentativas.value = [...tentativas.value, passou.value]
  }
  gerando.value = false
  temperatura.value = t0
}
const porFamilia = computed(() => {
  const g = new Map<number, { nome: string; ok: number; n: number }>()
  for (const t of tarefas.value) {
    const x = g.get(t.familia) ?? { nome: t.nome, ok: 0, n: 0 }
    x.n++; if (t.passou) x.ok++
    g.set(t.familia, x)
  }
  return [...g.values()]
})
</script>

<template>
  <div>
    <CarregarModelo :estado="m.estado.value" :progresso="m.progresso.value" :titulo="m.info.titulo" :mb="m.info.mb" :erro="m.erro.value" @carregar="m.carregar" />
    <template v-if="m.estado.value === 'pronto' && tarefas.length">
      <label class="lin">Tarefa nunca vista no treino:
        <select :value="sel" @change="escolher(+($event.target as HTMLSelectElement).value)">
          <option v-for="(t, i) in tarefas" :key="i" :value="i">{{ t.nome }} — {{ t.prompt.split('"""')[1] }}</option>
        </select>
      </label>
      <div class="editor">
        <textarea v-model="prompt" rows="3" spellcheck="false" aria-label="Assinatura e descrição da função" />
        <pre class="corpo" :class="{ ok: passou, falha: res && !passou }">{{ corpo || '    # o modelo escreve aqui' }}<span v-if="gerando" class="cursor">▌</span></pre>
      </div>
      <Slider v-model="temperatura" rotulo="Temperatura" :min="0" :max="1.5" :passo="0.05" :casas="2" cor="saida" />
      <div class="botoes">
        <button type="button" class="pri" :disabled="gerando" @click="gerar">Escrever e testar</button>
        <button type="button" :disabled="gerando" @click="cincoVezes">5 tentativas com sorteio</button>
        <span v-if="py.estado.value === 'baixando'" class="nota">Baixando o Python (≈ 11 MB, só na primeira vez)…</span>
      </div>
      <details>
        <summary>Testes ({{ testes.length }}) — editáveis; a função se chama <code>f</code> neles</summary>
        <textarea v-model="testesTxt" rows="3" spellcheck="false" aria-label="Testes" />
      </details>
      <div v-if="res" class="res">
        <p v-if="res.erro" class="falha">Erro ao rodar: <code>{{ res.erro }}</code></p>
        <ul v-else>
          <li v-for="(t, i) in testes" :key="i" :class="res.testes[i] === true ? 'ok' : 'falha'">{{ res.testes[i] === true ? '✓' : '✗' }} <code>{{ t }}</code><span v-if="typeof res.testes[i] === 'string'"> — {{ res.testes[i] }}</span></li>
        </ul>
      </div>
      <p v-if="tentativas.length" class="tent">Tentativas: <span v-for="(t, i) in tentativas" :key="i" :class="t ? 'ok' : 'falha'">{{ t ? '✓' : '✗' }}</span> — {{ tentativas.filter(Boolean).length }} de {{ tentativas.length }} passaram</p>
      <details class="placar">
        <summary>Placar do treino: o modelo resolveu {{ br(taxa * 100, 1) }}% das {{ tarefas.length }} tarefas novas (sempre o token mais provável)</summary>
        <div class="fam"><span v-for="f in porFamilia" :key="f.nome" :class="f.ok === f.n ? 'ok' : f.ok ? 'meio' : 'falha'">{{ f.nome }} {{ f.ok }}/{{ f.n }}</span></div>
      </details>
    </template>
  </div>
</template>

<style scoped>
.lin { font-size: 14px; display: grid; gap: 4px; }
select { border: 1px solid var(--exp-borda); border-radius: 6px; padding: 4px; background: var(--vp-c-bg); font-size: 13px; max-width: 100%; }
.editor { margin: 10px 0; border: 1px solid var(--exp-borda); border-radius: 8px; overflow: hidden; background: var(--vp-c-bg); }
.editor textarea, details textarea { width: 100%; font-family: var(--vp-font-family-mono); font-size: 13.5px; padding: 8px 10px; border: none; background: var(--vp-c-bg-soft); resize: vertical; }
details textarea { border: 1px solid var(--exp-borda); border-radius: 6px; margin-top: 6px; }
.corpo { margin: 0; padding: 8px 10px; font-family: var(--vp-font-family-mono); font-size: 13.5px; min-height: 60px; white-space: pre-wrap; border-left: 4px solid var(--vp-c-divider); }
.corpo.ok { border-left-color: var(--c-pos); } .corpo.falha { border-left-color: var(--c-neg); }
.cursor { color: var(--vp-c-brand-1); }
.botoes { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 6px 0; }
.botoes button { border: 1px solid var(--exp-borda); border-radius: 8px; padding: 5px 12px; background: var(--vp-c-bg); font-size: 14px; }
.botoes .pri { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); font-weight: 600; }
.nota { font-size: 13px; color: var(--vp-c-text-2); }
details { font-size: 13.5px; margin: 8px 0; }
.res ul { list-style: none; padding: 0; font-size: 13.5px; }
.ok { color: var(--c-pos); } .falha { color: var(--c-neg); } .meio { color: #b7791f; }
.tent span { font-weight: 800; margin-right: 4px; }
.fam { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.fam span { font-family: var(--vp-font-family-mono); font-size: 12px; padding: 2px 6px; border-radius: 4px; background: var(--vp-c-bg-soft); }
</style>

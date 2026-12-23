<script setup lang="ts">
import { withBase } from 'vitepress'

// As seis partes do livro, cada uma com um desenho próprio.
const partes = [
  { n: 1, titulo: 'Um neurônio decide', texto: 'Pesos, viés e ativação. Ajuste os controles e veja a decisão mudar.', caps: '1 a 4', link: '/parte-1/01-neuronio', cor: 'var(--c-entrada)' },
  { n: 2, titulo: 'Matrizes sem medo', texto: 'Muitos neurônios de uma vez são uma multiplicação de matrizes. Linha por coluna, animado.', caps: '5 a 8', link: '/parte-2/05-vetores', cor: 'var(--c-pos)' },
  { n: 3, titulo: 'Como a rede aprende', texto: 'Erro, descida do gradiente e backpropagation, com uma rede treinando ao vivo.', caps: '9 a 14', link: '/parte-3/09-erro', cor: 'var(--c-neg)' },
  { n: 4, titulo: 'Palavras viram números', texto: 'Tokens, embeddings e um mapa onde palavras parecidas moram perto.', caps: '15 a 18', link: '/parte-4/15-tokens', cor: '#c2410c' },
  { n: 5, titulo: 'Por dentro do GPT', texto: 'Atenção, o bloco Transformer e um modelo de verdade aberto camada por camada.', caps: '19 a 26', link: '/parte-5/19-atencao', cor: 'var(--vp-c-brand-1)' },
  { n: 6, titulo: 'Conversa, música e código', texto: 'O mesmo GPT, com outros dados, conversa, compõe e programa no seu navegador.', caps: '27 a 32', link: '/parte-6/27-ajuste-fino', cor: 'var(--c-saida)' },
]
</script>

<template>
  <section class="trilha">
    <a v-for="p in partes" :key="p.n" :href="withBase(p.link)" class="parte" :style="{ '--cor': p.cor }">
      <svg viewBox="0 0 160 90" class="ilus" aria-hidden="true">
        <!-- 1: neurônio -->
        <g v-if="p.n === 1">
          <line v-for="y in [20, 45, 70]" :key="y" x1="22" :y1="y" x2="92" y2="45" class="fio" />
          <circle v-for="y in [20, 45, 70]" :key="'c' + y" cx="22" :cy="y" r="7" class="ent" />
          <circle cx="98" cy="45" r="18" class="corpo" />
          <text x="98" y="51" class="simb">Σ</text>
          <path d="M118 45 H140" class="fio" /><path d="M136 39 L144 45 L136 51" class="fio" />
        </g>
        <!-- 2: matriz -->
        <g v-else-if="p.n === 2">
          <rect v-for="k in 12" :key="k" :x="20 + ((k - 1) % 4) * 24" :y="12 + Math.floor((k - 1) / 4) * 24" width="20" height="20" rx="4"
            class="cel" :style="{ opacity: 0.25 + ((k * 37) % 10) / 13 }" />
          <text x="128" y="51" class="simb">×</text>
        </g>
        <!-- 3: montanha -->
        <g v-else-if="p.n === 3">
          <path d="M8 18 C 40 18, 50 78, 82 78 S 130 30, 152 22" class="curva" />
          <circle cx="44" cy="46" r="7" class="bola" />
          <path d="M52 52 L66 66" class="fio seta" />
        </g>
        <!-- 4: tokens viram pontos -->
        <g v-else-if="p.n === 4">
          <rect v-for="(w, k) in [34, 22, 30]" :key="k" :x="8" :y="12 + k * 26" :width="w" height="18" rx="5" class="chip" />
          <path d="M56 45 H76" class="fio" /><path d="M72 39 L80 45 L72 51" class="fio" />
          <circle v-for="(q, k) in [[100, 24], [112, 32], [104, 40], [134, 62], [142, 54], [128, 70], [140, 22]]" :key="'p' + k" :cx="q[0]" :cy="q[1]" r="5" class="ponto" />
        </g>
        <!-- 5: atenção -->
        <g v-else-if="p.n === 5">
          <path v-for="(a, k) in [[20, 140, 1], [52, 140, 2.5], [84, 140, 4], [52, 108, 1.5]]" :key="k" :d="`M${a[0]} 60 Q ${(a[0] + a[1]) / 2} ${10 + k * 6}, ${a[1]} 60`" class="arco" :stroke-width="a[2]" />
          <rect v-for="x in [8, 40, 72, 104, 128]" :key="x" :x="x" y="62" width="24" height="16" rx="4" class="chip" />
        </g>
        <!-- 6: três ofícios -->
        <g v-else>
          <path d="M10 18 h42 a8 8 0 0 1 8 8 v20 a8 8 0 0 1 -8 8 h-26 l-10 9 v-9 h-6 a8 8 0 0 1 -8 -8 v-20 a8 8 0 0 1 8 -8 z" class="balao" />
          <text x="72" y="62" class="nota">♫</text>
          <text x="112" y="54" class="cod">{ }</text>
        </g>
      </svg>
      <span class="num">Parte {{ p.n }} · caps. {{ p.caps }}</span>
      <strong>{{ p.titulo }}</strong>
      <span class="txt">{{ p.texto }}</span>
    </a>
  </section>
</template>

<style scoped>
.trilha { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
@media (max-width: 900px) { .trilha { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 560px) { .trilha { grid-template-columns: 1fr; } }
.parte { display: grid; gap: 4px; padding: 16px 18px 18px; border-radius: 16px; border: 1px solid var(--exp-borda); background: var(--exp-fundo);
  text-decoration: none !important; color: var(--vp-c-text-1) !important; transition: transform .18s, box-shadow .18s, border-color .18s; position: relative; overflow: hidden; }
.parte::before { content: ''; position: absolute; inset: 0 0 auto 0; height: 4px; background: var(--cor); }
.parte:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(0, 0, 0, .08); border-color: var(--cor); }
.ilus { width: 100%; height: 92px; margin-bottom: 4px; }
.num { font: 600 12px var(--fonte-titulo); letter-spacing: .05em; text-transform: uppercase; color: var(--cor); }
strong { font: 700 19px/1.25 var(--fonte-titulo); }
.txt { font-size: 15px; line-height: 1.5; color: var(--vp-c-text-2); }
.fio { stroke: var(--vp-c-text-3); stroke-width: 2.5; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.ent { fill: var(--c-entrada); }
.corpo { fill: var(--cor); }
.simb { font: 700 22px var(--fonte-titulo); fill: #fff; text-anchor: middle; }
.parte:nth-child(2) .simb { fill: var(--cor); font-size: 30px; }
.cel { fill: var(--cor); }
.curva { fill: none; stroke: var(--cor); stroke-width: 4; stroke-linecap: round; }
.bola { fill: var(--vp-c-brand-1); }
.seta { stroke-dasharray: 3 4; }
.chip { fill: var(--vp-c-bg); stroke: var(--cor); stroke-width: 2; }
.ponto { fill: var(--cor); }
.arco { fill: none; stroke: var(--cor); opacity: .7; stroke-linecap: round; }
.balao { fill: var(--c-saida-soft); stroke: var(--cor); stroke-width: 2.5; }
.nota { font: 700 34px var(--fonte-titulo); fill: var(--c-pos); }
.cod { font: 700 26px var(--vp-font-family-mono); fill: var(--c-entrada); }
@media (prefers-reduced-motion: reduce) { .parte { transition: none; } }
</style>

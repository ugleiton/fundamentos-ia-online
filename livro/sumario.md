<script setup>
import { capitulos } from './.vitepress/sidebar'
import { withBase } from 'vitepress'
</script>

# Sumário

<p class="abertura">32 capítulos em seis partes. As quatro primeiras constroem
as peças; as duas últimas montam um modelo de linguagem e o colocam para
conversar, compor e programar.</p>

<div v-for="p in capitulos" :key="p.parte">
  <h2>Parte {{ p.parte }}: {{ p.titulo }}</h2>
  <ol :start="p.itens[0].text.split('.')[0]">
    <li v-for="c in p.itens" :key="c.link"><a :href="withBase(c.link)">{{ c.text.replace(/^\d+\.\s*/, '') }}</a></li>
  </ol>
</div>

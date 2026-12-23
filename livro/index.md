---
layout: home
hero:
  name: Fundamentos de IA
  text: Do neurônio ao LLM, mexendo em cada peça
  tagline: Um livro interativo em português. Cada ideia vem com um experimento na própria página, e a fórmula só aparece depois que você já sentiu o que ela faz.
  actions:
    - theme: brand
      text: Começar pelo neurônio
      link: /parte-1/01-neuronio
    - theme: alt
      text: Ver o sumário
      link: /sumario
---

<div class="inicio">

## Seis partes, uma escada

<p class="sub">Cada parte usa só o que veio antes. Clique para começar de onde quiser.</p>

<TrilhaInicio />

<div class="duas">
<div>

## Experimente agora

<p class="sub">Este é o primeiro experimento do livro. Mexa nos controles: um
neurônio pesa três informações e decide se vale levar o guarda-chuva.</p>

A ideia toda do livro está aqui: um neurônio **pesa informações e toma uma
decisão**. Um modelo de linguagem faz isso milhões de vezes para escolher
**o próximo pedaço** de texto. Se o pedaço é uma palavra, ele conversa; se é
uma nota, compõe; se é código, programa.

Para chegar lá, basta saber somar, multiplicar e ler um gráfico. O resto é
explicado no caminho.

</div>
<div>

<Experimento titulo="Levo o guarda-chuva?" numero="1.1">
  <NeuronioGuardaChuva :missoes="false" />
</Experimento>

</div>
</div>

## Modelos de verdade, no seu navegador

<p class="sub">Treinados do zero para este livro, com dados abertos. Rodam na
sua máquina, sem servidor: nada do que você digita sai daqui.</p>

<ModelosInicio />

</div>

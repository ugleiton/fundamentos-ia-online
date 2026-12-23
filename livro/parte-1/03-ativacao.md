<script setup>
const perguntas = [
  {
    pergunta: 'A soma de um neurônio deu z = 0. Qual é a saída da sigmoide?',
    opcoes: ['0', '0,5', '1'],
    certa: 1,
    explicacao: 'A sigmoide de 0 é 1 / (1 + e⁰) = 1 / 2 = 0,5: o ponto de dúvida total, metade do caminho entre 0 e 1.',
  },
  {
    pergunta: 'Qual é a saída da ReLU para z = −3 e para z = 2?',
    opcoes: ['0 e 2', '−3 e 2', '0 e 1'],
    certa: 0,
    explicacao: 'A ReLU troca negativos por zero e deixa positivos passar sem mudança: max(0, −3) = 0 e max(0, 2) = 2.',
  },
  {
    pergunta: 'Por que o degrau atrapalha o aprendizado?',
    opcoes: [
      'Porque é lento de calcular',
      'Porque é plano em quase todo lugar: um ajuste pequeno no peso não muda a saída, e a rede fica sem pista de para onde ir',
      'Porque só funciona com números positivos',
    ],
    certa: 1,
    explicacao: 'Com inclinação zero, mexer um pouquinho nos pesos não muda nada na saída. Aprender, como veremos, é seguir a inclinação.',
  },
]
</script>

# Ativação: do número à decisão

<span class="etiqueta">Parte 1 · Capítulo 3</span>

<p class="abertura">No capítulo anterior, uma soma de −0,1 e uma de −50 deram
a mesma resposta: "não leva". Mas uma foi por um triz e a outra foi certeza
absoluta. Este capítulo é sobre o passo que transforma a soma em resposta, e
por que esse passo define se a rede consegue aprender.</p>

## A pergunta

**Como dizer "quase sim" em vez de só "sim" ou "não"?** Se alguém pergunta se
vai chover, "70% de chance" informa muito mais do que "sim". Queremos que o
neurônio também consiga responder com essa nuance.

## A intuição

::: tip Intuição: interruptor e dimmer
Um **interruptor** só tem duas posições: ligado e desligado. Um **dimmer**
regula a luz aos poucos, do apagado ao máximo.

A função de ativação é o que fica entre a soma e a resposta. O degrau do
capítulo 2 é um interruptor. A sigmoide é um dimmer: quanto maior a soma, mais
"acesa" a resposta, mas sem saltos.
:::

As quatro ativações mais conhecidas:

| Nome | Resposta | Usada para |
|---|---|---|
| Degrau | 0 ou 1 | Explicar a ideia; quase não se usa na prática |
| Sigmoide | entre 0 e 1, suave | Chances ("probabilidade de ser spam") |
| Tangente hiperbólica | entre −1 e 1, suave | Redes antigas e algumas partes de redes atuais |
| ReLU | 0 para negativos; o próprio valor para positivos | O padrão das camadas internas das redes modernas |

## Mexa

Escolha uma função e arraste a soma $z$. O ponto roxo mostra a saída. A linha
laranja tracejada mostra a **inclinação** naquele ponto: quanto a saída muda
quando a soma muda um pouquinho.

<Experimento titulo="Quatro jeitos de responder" numero="3.1">
  <Ativacoes />
</Experimento>

Faça três observações:

1. No **degrau**, arraste $z$ de −0,1 para −3: a saída não muda. O neurônio
   não percebe que ficou "mais longe de levar o guarda-chuva".
2. Na **sigmoide**, $z = -0{,}1$ dá cerca de 0,475: "quase metade". É o "por
   pouco" do capítulo 2, agora visível.
3. Compare as inclinações. No degrau ela é **zero** em todo lugar (menos no
   salto). Na sigmoide, é maior perto de zero e vai sumindo nas pontas.

## Na ponta do lápis

A sigmoide é definida por:

$$
\sigma(z) = \frac{1}{1 + e^{-z}}
$$

O $e$ é um número fixo, cerca de 2,718. Não precisa decorar nada: basta ver
o que acontece em três pontos.

- $z = 0$: $e^{0} = 1$, então $\sigma(0) = \tfrac{1}{1+1} = 0{,}5$.
- $z = 2$: $e^{-2} \approx 0{,}135$, então $\sigma(2) \approx \tfrac{1}{1{,}135} \approx 0{,}88$.
- $z = -2$: $e^{2} \approx 7{,}39$, então $\sigma(-2) \approx \tfrac{1}{8{,}39} \approx 0{,}12$.

Note a simetria: 0,88 e 0,12 somam 1. Soma positiva é "provavelmente sim";
negativa, "provavelmente não"; zero, "não sei".

Para o guarda-chuva, com $z = -0{,}1$: $\sigma(-0{,}1) \approx 0{,}475$. Em
vez de "não leva", o neurônio diz **47,5% de vontade de levar**.

## A fórmula

As quatro funções lado a lado:

$$
\begin{aligned}
\text{degrau}(z) &= \begin{cases} 1 & z \ge 0 \\ 0 & z < 0 \end{cases} &
\sigma(z) &= \frac{1}{1 + e^{-z}} \\[6pt]
\tanh(z) &= \frac{e^{z} - e^{-z}}{e^{z} + e^{-z}} &
\text{ReLU}(z) &= \max(0, z)
\end{aligned}
$$

E o neurônio completo, juntando o capítulo 2 com este:

$$
\text{saída} = f\Big(\sum_{i} x_i w_i + b\Big)
$$

onde $f$ é a ativação escolhida.

### A inclinação

A inclinação que aparece no experimento tem nome: **derivada**. Ela responde
"se eu aumentar $z$ um tiquinho, quanto muda a saída?". Para a sigmoide,
existe um atalho bonito:

$$
\sigma'(z) = \sigma(z)\,\big(1 - \sigma(z)\big)
$$

Em $z = 0$: $0{,}5 \times 0{,}5 = 0{,}25$, o maior valor possível. Em
$z = 5$: $0{,}993 \times 0{,}007 \approx 0{,}007$, quase nada.

## Como o computador faz

A ativação é a parte mais barata do neurônio: **uma** operação para cada
neurônio, contra uma multiplicação e uma soma para **cada entrada**. Com 1.000
entradas, são 2.000 operações na soma ponderada e 1 na ativação.

Por isso a ReLU venceu nas redes grandes. Ela é só uma comparação, `z > 0`,
enquanto a sigmoide precisa calcular uma exponencial. E a inclinação da ReLU
é 1 para qualquer positivo: não desaparece nas pontas como a da sigmoide, o
que ajuda redes muito profundas a aprender.

## Onde a analogia falha

::: warning Onde a analogia falha
- **A sigmoide não é uma probabilidade verdadeira por natureza.** Ela dá um
  número entre 0 e 1. Ele só vira uma chance confiável se a rede for treinada
  para isso.
- **ReLU não é um dimmer.** Ela não tem teto: a saída cresce sem limite. Nas
  camadas internas, isso é uma vantagem; para dar uma resposta final, não.
- **Não existe ativação "certa".** É uma escolha de projeto. O importante é
  que ela seja **não linear**, e o capítulo 8 mostra por quê.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Agora temos um neurônio completo: soma ponderada, viés e ativação. Ele parece
poderoso. No [capítulo 4](./04-limites) você vai tentar fazê-lo resolver um
problema de quatro pontos e descobrir que um neurônio sozinho não consegue.
:::

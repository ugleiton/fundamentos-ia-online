<script setup>
const perguntas = [
  {
    pergunta: 'Uma pessoa tem peso 0 para "previsão de chuva". O que isso significa?',
    opcoes: [
      'Ela sempre leva guarda-chuva quando a previsão diz que vai chover',
      'A previsão não muda em nada a decisão dela',
      'Ela nunca leva guarda-chuva',
    ],
    certa: 1,
    explicacao: 'Qualquer valor multiplicado por 0 dá 0. A previsão pode ser 0 ou 1: a soma não muda, e a decisão também não.',
  },
  {
    pergunta: 'Entradas: 1 e 0,5. Pesos: 2 e −4. Viés: 1. Qual é a soma?',
    opcoes: ['1', '−1', '5', '0'],
    certa: 0,
    explicacao: '1 × 2 = 2; 0,5 × (−4) = −2; soma dos produtos = 0; mais o viés 1 dá <b>1</b>.',
  },
  {
    pergunta: 'Qual é a diferença entre um peso e o viés?',
    opcoes: [
      'Nenhuma: os dois são multiplicados pelas entradas',
      'O peso multiplica uma entrada; o viés é somado sempre, mesmo com todas as entradas em zero',
      'O viés só pode ser negativo',
    ],
    certa: 1,
    explicacao: 'O viés é a tendência que existe antes de olhar qualquer informação. Com todas as entradas em zero, a soma é exatamente o viés.',
  },
]
</script>

# Pesos e viés

<span class="etiqueta">Parte 1 · Capítulo 2</span>

<p class="abertura">Duas pessoas olham para o mesmo céu nublado: uma leva
guarda-chuva e a outra não. Elas viram a mesma coisa; o que muda é quanto cada
uma se importa com o que viu. Neste capítulo, essa importância vira número.</p>

## A pergunta

**Levo guarda-chuva?** Antes de sair, você junta algumas informações, dá a
cada uma uma importância e decide. Faz isso em um segundo, sem pensar em
números. Um neurônio artificial faz a mesma coisa, só que com contas
explícitas, e é isso que permite a um computador fazer o mesmo.

## A intuição

::: tip Intuição: o conselho de três amigos
Imagine que você pergunta a três amigos se deve levar guarda-chuva. Cada um
responde com base em uma informação: um olha o céu, outro leu a previsão, o
terceiro lembra que você vai de carro.

Você não confia igualmente nos três. A opinião de quem leu a previsão vale
muito; a de quem olhou o céu vale um pouco; a lembrança do carro puxa para o
lado contrário, porque de carro você quase não se molha.

Essa confiança é o **peso**. E existe ainda a sua própria tendência, antes de
ouvir qualquer um: se você tem preguiça de carregar guarda-chuva, já começa
inclinado a não levar. Essa tendência é o **viés**.
:::

Em resumo, três ingredientes:

- <span class="t-entrada">entradas</span>: as informações, números entre 0 e 1
  (0 = "nada", 1 = "totalmente");
- <span class="t-pos">pesos</span>: a importância de cada informação. Positivo
  empurra para "levar", <span class="t-neg">negativo</span> empurra para "não
  levar";
- **viés**: a tendência inicial, somada sempre.

## Mexa

Os valores iniciais são os do exemplo que vamos calcular à mão logo abaixo.
Comece pelas missões; depois, mexa à vontade.

<Experimento titulo="O neurônio do guarda-chuva" numero="2.1">
  <NeuronioGuardaChuva />
</Experimento>

Repare em três coisas enquanto mexe:

1. A **espessura** de cada linha mostra o tamanho do peso; a **cor**, o sinal.
2. Uma linha fica apagada quando a entrada é 0: um peso enorme não serve de
   nada se a informação não está presente.
3. Mudar as entradas é mudar **a situação**. Mudar pesos e viés é mudar **a
   pessoa**. Treinar uma rede neural, como veremos na Parte 3, é encontrar os
   pesos e o viés certos.

## Na ponta do lápis

Vamos refazer a conta do estado inicial do experimento. Para cada informação,
multiplique o valor pelo peso:

| Informação | Valor | Peso | Valor × peso |
|---|---|---|---|
| Céu nublado | 0,9 | +2,0 | 1,8 |
| Previsão de chuva | 0,7 | +3,0 | 2,1 |
| Vou de carro | 1 | −2,5 | −2,5 |

Some os produtos: 1,8 + 2,1 − 2,5 = **1,4**.

Agora some o viés, a sua preguiça, que vale −1,5: 1,4 − 1,5 = **−0,1**.

A regra de decisão é simples: **se a soma for zero ou mais, leva; se for
menor que zero, não leva**. Como −0,1 é menor que zero, você **não leva**, mas
foi por pouco.

Agora troque "vou de carro" para 0, como na primeira missão. O terceiro
produto vira 0 × (−2,5) = 0, e a soma passa a ser 1,8 + 2,1 + 0 − 1,5 =
**2,4**. A decisão muda para **levar**. Você não mudou a pessoa, só a
situação.

## A fórmula

Agora que você fez a conta, a fórmula é só um jeito curto de escrevê-la.
Chamando as entradas de $x$, os pesos de $w$ (do inglês *weight*) e o viés de
$b$ (de *bias*):

$$
z = x_1 w_1 + x_2 w_2 + x_3 w_3 + b
$$

Com quantas entradas houver, usamos o símbolo de somatório, $\sum$, que quer
dizer apenas "some todos":

$$
z = \sum_{i=1}^{n} x_i \, w_i + b
$$

Leia assim: "para cada informação $i$, de 1 até $n$, multiplique $x_i$ por
$w_i$; some tudo; some $b$". O $z$ é a **soma ponderada**, o número que
aparecia no círculo do experimento.

A decisão vem de comparar $z$ com zero:

$$
\text{saída} =
\begin{cases}
1 \ (\text{leva}) & \text{se } z \ge 0 \\
0 \ (\text{não leva}) & \text{se } z < 0
\end{cases}
$$

Essa regra de "virar decisão" se chama **função de ativação**. A que usamos
aqui é a mais simples de todas, o degrau. O próximo capítulo mostra outras.

## Como o computador faz

O computador guarda as entradas numa lista `x`, os pesos numa lista `w` e o
viés num número `b`. Depois, percorre as listas, uma posição por vez, guardando
o resultado parcial num lugar chamado **acumulador**. Avance os passos para
ver a ordem exata:

<Experimento titulo="A soma ponderada, passo a passo" numero="2.2">
  <ComoComputadorSoma :x="[0.9, 0.7, 1]" :w="[2, 3, -2.5]" :b="-1.5" />
</Experimento>

Com 3 entradas, são 3 multiplicações e 3 somas. Com $n$ entradas, são $n$ de
cada. Guarde esse número: um modelo de linguagem pequeno, como os do fim deste
livro, faz alguns **milhões** dessas multiplicações para escolher uma única
palavra. A conta é a mesma; muda a quantidade.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Ninguém escolhe os pesos.** Aqui, você ajustou os pesos à mão. Numa rede
  de verdade eles começam aleatórios e são **aprendidos** a partir de
  exemplos: é o assunto da Parte 3.
- **Os números não têm nome.** Demos nomes às entradas ("céu nublado") para
  ajudar. Numa rede de verdade, a entrada é só um número numa posição, e o
  significado aparece, quando aparece, depois do treino.
- **Um neurônio não "pensa".** Ele faz uma soma e uma comparação. Tudo o que
  parecer inteligência nos próximos capítulos vem de juntar muitos neurônios,
  não de um neurônio esperto.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
O degrau só diz "sim" ou "não". Uma soma de −0,1 e uma de −50 dão a mesma
resposta, embora a primeira tenha sido por um triz. No
[capítulo 3](./03-ativacao) você troca o degrau por funções que respondem
"quanto": o primeiro passo para que uma rede consiga aprender.
:::

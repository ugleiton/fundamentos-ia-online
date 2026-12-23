<script setup>
const perguntas = [
  {
    pergunta: 'O modelo de bigramas olha para quantas palavras antes de sugerir a próxima?',
    opcoes: ['Todas as anteriores', 'Uma só: a última', 'Nenhuma'],
    certa: 1,
    explicacao: 'Bigrama é par: ele só sabe o que costuma vir depois da última palavra. "Ela comeu um" e "ele viu um" dão a mesma sugestão.',
  },
  {
    pergunta: 'Por que não contar trios, quartetos e assim por diante, em vez de treinar uma rede?',
    opcoes: [
      'Porque contar é lento',
      'Porque a maioria das sequências longas nunca apareceu no texto de treino; a tabela ficaria vazia justamente onde precisamos',
      'Porque não é permitido',
    ],
    certa: 1,
    explicacao: 'Combinações de 5 palavras são astronômicas. A rede generaliza: usa o que aprendeu de sequências parecidas, mesmo sem ter visto aquela exata.',
  },
  {
    pergunta: 'O que um modelo de linguagem devolve a cada passo?',
    opcoes: ['Uma frase inteira', 'Uma probabilidade para cada token do vocabulário', 'Só o próximo token, sem probabilidades'],
    certa: 1,
    explicacao: 'O modelo devolve uma distribuição sobre todo o vocabulário. Escolher um token dessa distribuição é outra etapa (capítulo 26).',
  },
]
</script>

# Prever a próxima palavra

<span class="etiqueta">Parte 4 · Capítulo 18</span>

<p class="abertura">Todo modelo de linguagem, do teclado do celular ao maior
chatbot, faz uma coisa só: dado o texto até aqui, dar uma probabilidade para
cada próximo pedaço possível. Escrever uma frase é repetir isso, um pedaço de
cada vez.</p>

## A pergunta

**Como uma máquina continua uma frase?** "Era uma ___": quase todo mundo diz
"vez". "Ela abriu a geladeira e pegou o ___": leite, suco, queijo. Para
completar, é preciso olhar o que veio antes. Quanto antes?

## A intuição

::: tip Intuição: o teclado do celular
O teclado do celular sugere três palavras enquanto você digita. Os mais
simples olham só a última palavra e mostram o que mais costuma vir depois
dela. Funciona bem para "bom ___" (dia) e mal para frases longas, porque o
teclado esqueceu o começo.
:::

## Mexa

Um teclado de celular feito com as histórias da amostra. Ele só conhece pares
de palavras (**bigramas**). Clique nas sugestões ou sorteie.

<Experimento titulo="O teclado que só lembra a última palavra" numero="18.1">
  <TecladoCelular />
</Experimento>

As frases começam bem e logo perdem o rumo: cada palavra combina com a
anterior, mas o conjunto não faz sentido. O teclado não tem memória.

Agora o mesmo jogo com o GPT treinado para este livro. Ele recebe o texto
**inteiro** e devolve a probabilidade de cada um dos 4.096 tokens.

<Experimento titulo="Um GPT olhando a frase inteira" numero="18.2">
  <ProximaPalavraGPT />
</Experimento>

Teste a força do contexto. Escreva "A menina foi à padaria e comprou um" e
depois "A menina foi ao parque e viu um". A última palavra é a mesma ("um");
as sugestões mudam completamente. É isso que o teclado não consegue.

## Na ponta do lápis

Na amostra, suponha que "uma" aparece 200 vezes e é seguida por "vez" 70
vezes, "menina" 30 vezes e "bola" 10 vezes. As probabilidades do bigrama são as
frequências:

$$
P(\text{vez} \mid \text{uma}) = \frac{70}{200} = 0{,}35 \qquad
P(\text{menina} \mid \text{uma}) = \frac{30}{200} = 0{,}15
$$

A barra vertical $\mid$ se lê "dado que". Para uma frase inteira, multiplicam-se
as probabilidades de cada passo:

$$
P(\text{era uma vez}) = P(\text{era}) \times P(\text{uma} \mid \text{era}) \times P(\text{vez} \mid \text{uma})
$$

## A fórmula

O que todo modelo de linguagem estima é a probabilidade do próximo token
$x_{t+1}$ dado **todo** o texto anterior:

$$
P(x_{t+1} \mid x_1, x_2, \dots, x_t)
$$

O bigrama simplifica para $P(x_{t+1} \mid x_t)$: só o último. Um GPT usa os
últimos $T$ tokens, o **contexto** (256 no modelo deste livro).

E o treino? Para cada posição de cada texto de treino, a rede dá uma
distribuição, e a perda é a entropia cruzada do capítulo 9, aplicada ao token
que de fato veio:

$$
L = -\frac{1}{T} \sum_{t=1}^{T} \ln P(x_{t+1} \mid x_1, \dots, x_t)
$$

Um único trecho de 256 tokens vira 256 exemplos de treino de uma vez: cada
posição é uma pergunta "o que vem agora?". Ninguém precisa rotular nada; o
próprio texto é o gabarito. Por isso dá para treinar com bilhões de páginas.

## Como o computador faz

O teclado guarda uma tabela: para cada palavra, uma contagem de quem veio
depois. Consultar é instantâneo.

O GPT faz, para cada token do texto, a passagem por 6 camadas que veremos na
Parte 5, e no fim multiplica um vetor de 256 números pela tabela de embeddings
(4.096 × 256): são cerca de 1 milhão de multiplicações só nessa última etapa,
para produzir as 4.096 notas. O softmax transforma as notas em probabilidades,
e a lista acima mostra as 10 maiores.

Quando você digita mais uma letra, o modelo não refaz o texto todo: ele
guarda as contas das posições anteriores (o **cache**, capítulo 24) e só
calcula a posição nova.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Tokens, não palavras.** O GPT prevê pedaços. Às vezes a "próxima palavra"
  sai em dois ou três passos.
- **Probabilidade alta não é verdade.** O modelo prevê o que é **comum** no
  texto de treino, não o que é correto. Se o treino só tem histórias felizes,
  ele vai achar finais felizes muito prováveis.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
O GPT usa o texto todo. Mas como uma rede de camadas fixas "olha" para um
número variável de palavras, e decide quais delas importam? A resposta é o
mecanismo de **atenção**, o coração da Parte 5. Começamos no
[capítulo 19](../parte-5/19-atencao).
:::

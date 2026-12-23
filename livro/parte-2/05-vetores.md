<script setup>
const perguntas = [
  {
    pergunta: 'Quanto vale o produto escalar de (1, 2, 3) e (4, 0, −1)?',
    opcoes: ['1', '4', '−3', '7'],
    certa: 0,
    explicacao: '1×4 + 2×0 + 3×(−1) = 4 + 0 − 3 = <b>1</b>.',
  },
  {
    pergunta: 'Dois vetores têm produto escalar 0. O que isso diz sobre eles?',
    opcoes: ['Um deles é o vetor zero, obrigatoriamente', 'São perpendiculares (ou um deles é zero): não "concordam" nem "discordam"', 'São iguais'],
    certa: 1,
    explicacao: 'O produto escalar é zero quando as direções formam 90°. É o "tanto faz": nenhum dos dois puxa o outro.',
  },
  {
    pergunta: 'Qual é a relação entre o produto escalar e o neurônio?',
    opcoes: [
      'Nenhuma: são assuntos diferentes',
      'A soma ponderada do neurônio é o produto escalar entre o vetor de entradas e o vetor de pesos (mais o viés)',
      'O neurônio usa só o tamanho dos vetores',
    ],
    certa: 1,
    explicacao: 'Σ xᵢwᵢ é exatamente x·w. O neurônio mede o quanto as entradas "concordam" com o padrão guardado nos pesos.',
  },
]
</script>

# Vetores e produto escalar

<span class="etiqueta">Parte 2 · Capítulo 5</span>

<p class="abertura">Você já fez um produto escalar hoje, ou fará na próxima ida
ao mercado. É a mesma conta da soma ponderada do neurônio, com outro nome. A
diferença é que agora vamos olhar para ela como geometria: duas setas que
concordam ou discordam.</p>

## A pergunta

**Como medir se duas listas de números "concordam"?** Uma lista pode descrever
seus gostos (quanto você gosta de ação, comédia, drama). Outra descreve um
filme (quanto ele tem de cada um). Queremos um número só que diga se o filme
combina com você.

## A intuição

::: tip Intuição: a conta do mercado
Uma lista diz quantos itens você leva; outra, o preço de cada um. O total é:
multiplique item por item e some. Isso é o **produto escalar**: duas listas
entram, um número sai.
:::

Uma lista de números em ordem se chama **vetor**. A posição importa: (2, 1, 3)
quer dizer "2 pães, 1 leite, 3 maçãs"; trocar a ordem muda o significado.

<Experimento titulo="A conta do mercado" numero="5.1">
  <ListaCompras />
</Experimento>

## Mexa

Com dois números, um vetor vira uma **seta** no plano: o primeiro número diz
quanto ir para a direita; o segundo, quanto subir. Arraste as pontas e observe
o produto escalar.

<Experimento titulo="Duas setas que concordam (ou não)" numero="5.2">
  <VetoresSetas />
</Experimento>

O que dá para perceber:

- **Mesma direção**: produto grande e positivo. As setas "concordam".
- **Perpendiculares (90°)**: produto zero. Uma não tem nada a ver com a outra.
- **Direções opostas**: produto negativo. Elas "discordam".
- Esticar uma seta multiplica o produto: ele mede direção **e** tamanho.

A faixa azul clara sobre a seta b é a **sombra** de a sobre b. O produto
escalar é o tamanho dessa sombra vezes o tamanho de b.

## Na ponta do lápis

Com a = (3, 1) e b = (1, 2):

$$
a \cdot b = 3 \times 1 + 1 \times 2 = 5
$$

Agora gire b para (−1, 3): $3 \times (-1) + 1 \times 3 = 0$. Perpendiculares.

E o mercado: quantidades (2, 1, 3) e preços (5, 8, 2):

$$
2 \times 5 + 1 \times 8 + 3 \times 2 = 10 + 8 + 6 = 24
$$

## A fórmula

Para vetores com $n$ números:

$$
a \cdot b = \sum_{i=1}^{n} a_i \, b_i
$$

Compare com a soma ponderada do capítulo 2: $z = \sum_i x_i w_i + b$. É o
produto escalar das entradas com os pesos, mais o viés:

$$
z = x \cdot w + b
$$

Existe também a versão geométrica, que explica o "concordar":

$$
a \cdot b = |a| \, |b| \cos \theta
$$

onde $|a|$ é o tamanho da seta e $\theta$ o ângulo entre elas. O cosseno vale
1 com ângulo 0°, 0 com 90° e −1 com 180°. Dividindo o produto pelos tamanhos,
sobra só o cosseno: a **similaridade de cosseno**, que vai medir a semelhança
entre palavras no capítulo 16.

## Como o computador faz

O laço é o mesmo do neurônio: uma multiplicação e uma soma por posição.

<Experimento titulo="Produto escalar, passo a passo" numero="5.3">
  <ComoComputadorSoma :x="[2, 1, 3]" :w="[5, 8, 2]" :b="0" sem-vies />
</Experimento>

Os processadores modernos fazem muitas dessas multiplicações **ao mesmo
tempo**: um único comando multiplica 8, 16 ou mais pares de uma vez. As placas
de vídeo (GPUs) levam isso ao extremo, com milhares de multiplicações em
paralelo. É por isso que IA e placas de vídeo andam juntas.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Setas só existem até 3 dimensões.** Uma palavra num modelo de linguagem é
  um vetor com centenas de números. Não dá para desenhar, mas a conta e a
  ideia de "concordar" continuam valendo.
- **Concordar não é ser igual.** (1, 1) e (100, 100) têm a mesma direção, mas
  tamanhos muito diferentes; o produto escalar mistura as duas coisas.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Um neurônio é um produto escalar. Uma camada tem vários neurônios, cada um
com seus pesos, olhando para as mesmas entradas. Empilhando os vetores de
pesos, nasce uma **matriz**. É o [capítulo 6](./06-matrizes).
:::

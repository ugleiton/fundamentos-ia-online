<script setup>
const perguntas = [
  {
    pergunta: 'As notas finais da rede foram 2 e 0. Qual é, aproximadamente, a porcentagem da primeira classe depois do softmax?',
    opcoes: ['100%', '88%', '67%', '50%'],
    certa: 1,
    explicacao: 'e² ≈ 7,39 e e⁰ = 1. A primeira fica com 7,39 / 8,39 ≈ 0,88: 88%.',
  },
  {
    pergunta: 'Por que precisamos de uma ativação entre as camadas?',
    opcoes: [
      'Para deixar a conta mais rápida',
      'Sem ela, duas camadas equivalem a uma só, e a rede não ganha poder nenhum com a profundidade',
      'Para os números ficarem positivos',
    ],
    certa: 1,
    explicacao: 'W₂(W₁x) = (W₂W₁)x: o produto de duas matrizes é outra matriz. A ativação quebra essa equivalência.',
  },
  {
    pergunta: 'Uma rede 3 → 4 → 2 tem quantos parâmetros (pesos e vieses)?',
    opcoes: ['14', '20', '26', '24'],
    certa: 2,
    explicacao: 'Camada 1: 4×3 pesos + 4 vieses = 16. Camada 2: 2×4 + 2 = 10. Total: 26.',
  },
]
</script>

# A rede inteira, até a decisão

<span class="etiqueta">Parte 2 · Capítulo 8</span>

<p class="abertura">Juntando tudo o que vimos: entradas viram um vetor, cada
camada é uma matriz seguida de uma ativação e, no fim, um último passo
transforma notas em porcentagens. É assim que a rede responde "88% gato".</p>

## A pergunta

**Como várias camadas chegam a uma decisão?** No capítulo 4, um neurônio não
deu conta do XOR. A promessa era que, juntando neurônios em camadas, o
problema se resolveria. Vamos ver como a informação atravessa uma rede.

## A intuição

::: tip Intuição: uma linha de montagem
Pense numa fábrica. A primeira estação recebe a matéria-prima (as entradas) e
produz peças intermediárias: "parece grande", "parece barulhento". A segunda
estação combina essas peças num produto final: uma nota para "cachorro" e
outra para "gato".

No fim, um **avaliador** transforma as notas em porcentagens que somam 100%.
Esse avaliador é a função **softmax**.
:::

As camadas do meio se chamam **ocultas**: ninguém diz a elas o que detectar.
Neste experimento, os pesos foram escolhidos à mão para que tenham algum
sentido; numa rede treinada, cada neurônio oculto descobre sozinho o que vale a
pena detectar.

## Mexa

Avance as etapas para ver a informação passar da esquerda para a direita.
Depois, mexa nas entradas.

<Experimento titulo="Gato ou cachorro?" numero="8.1" alto>
  <RedeCompleta />
</Experimento>

Repare nos neurônios ocultos tracejados: são os que a ReLU "desligou" porque a
soma deu negativa. Mudando as entradas, neurônios diferentes ligam e
desligam. É essa troca de quem está ativo que permite à rede desenhar
fronteiras que não são retas.

## Na ponta do lápis

Vamos acompanhar a entrada inicial: tamanho 0,6, late 0,8, mia 0,1.

**Camada 1.** Para o primeiro neurônio oculto, com pesos (2, 3, −2) e viés −1:

$$
2 \times 0{,}6 + 3 \times 0{,}8 - 2 \times 0{,}1 - 1 = 1{,}2 + 2{,}4 - 0{,}2 - 1 = 2{,}4
$$

Fazendo o mesmo para os quatro: $z_1 = (2{,}4;\ -2{,}4;\ 0{,}4;\ -0{,}7)$.

**ReLU.** Negativos viram zero: $h = (2{,}4;\ 0;\ 0{,}4;\ 0)$.

**Camada 2.** Nota de "cachorro", com pesos (2; −1,5; 1; −1):

$$
2 \times 2{,}4 - 1{,}5 \times 0 + 1 \times 0{,}4 - 1 \times 0 = 5{,}2
$$

Nota de "gato", com pesos (−1,5; 2; −0,5; 1,5): $-3{,}6 + 0 - 0{,}2 + 0 = -3{,}8$.

**Softmax.** Transforma as notas 5,2 e −3,8 em porcentagens:

$$
P(\text{cachorro}) = \frac{e^{5{,}2}}{e^{5{,}2} + e^{-3{,}8}} \approx \frac{181{,}3}{181{,}3 + 0{,}022} \approx 99{,}99\%
$$

## A fórmula

A rede inteira em três linhas:

$$
\begin{aligned}
h &= \text{ReLU}(W_1 x + b_1) \\
z &= W_2 h + b_2 \\
p &= \text{softmax}(z)
\end{aligned}
$$

E o softmax, para $K$ classes:

$$
\text{softmax}(z)_k = \frac{e^{z_k}}{\sum_{j=1}^{K} e^{z_j}}
$$

A exponencial deixa tudo positivo e exagera diferenças; a divisão faz a soma
dar 1. As notas $z$, antes do softmax, se chamam **logits**. Esse nome vai
aparecer muito na Parte 5.

### Por que a ativação é indispensável

Sem a ReLU:

$$
W_2 (W_1 x + b_1) + b_2 = (W_2 W_1)\, x + (W_2 b_1 + b_2)
$$

O produto $W_2 W_1$ é uma única matriz. A rede de duas camadas vira uma
camada só, e uma camada só, como vimos no capítulo 4, só traça retas. Abra o
quadro "Sem ativação" no experimento para ver essa matriz.

## Como o computador faz

Para cada camada: uma multiplicação de matriz por vetor, uma soma de vetor e
a ativação em cada número. Contando as multiplicações desta rede: 4 × 3 = 12
na primeira camada e 2 × 4 = 8 na segunda. Vinte multiplicações para decidir.

Os parâmetros (todos os pesos e vieses) somam 26 números. O modelo de
histórias deste livro tem cerca de 5,8 milhões. Os grandes modelos
comerciais passam de centenas de bilhões. A estrutura, no fundo, é a mesma:
matrizes, ativações e um softmax no fim.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Os neurônios ocultos raramente têm nomes claros.** Aqui, os pesos foram
  escolhidos para que "parecesse cachorro" fizesse sentido. Numa rede
  treinada, o que cada um detecta costuma ser uma mistura difícil de
  descrever.
- **Porcentagem alta não é garantia.** O softmax sempre devolve números que
  somam 100%, até para uma entrada absurda. Certeza da rede não é
  correção.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Até agora, nós escolhemos os pesos. Com 26 parâmetros ainda dá; com milhões,
nem pensar. A Parte 3 mostra como a rede **aprende** os próprios pesos,
começando por um jeito de medir o tamanho do erro no
[capítulo 9](../parte-3/09-erro).
:::

<script setup>
const perguntas = [
  {
    pergunta: 'Quantos pesos tem a primeira camada da rede deste capítulo (784 entradas, 32 neurônios)?',
    opcoes: ['816', '25.088', '784', '32'],
    certa: 1,
    explicacao: '784 × 32 = 25.088 pesos, mais 32 vieses. É de longe a maior camada da rede.',
  },
  {
    pergunta: 'Por que a imagem desenhada é reduzida para 28×28 e centralizada antes de entrar na rede?',
    opcoes: [
      'Para economizar memória',
      'Porque a rede foi treinada com dígitos nesse formato; dados num formato diferente do treino confundem a rede',
      'Porque a rede só aceita números inteiros',
    ],
    certa: 1,
    explicacao: 'A rede só conhece o mundo que viu no treino. Entradas fora desse padrão (descentralizadas, em outra escala) geram erros.',
  },
  {
    pergunta: 'O que a imagem dos pesos de um neurônio da primeira camada mostra?',
    opcoes: [
      'O dígito que o neurônio reconhece',
      'O "molde" que ele compara com a entrada: onde tinta aumenta e onde diminui a sua ativação',
      'A ordem em que os pixels foram desenhados',
    ],
    certa: 1,
    explicacao: 'O neurônio faz o produto escalar da imagem com seus pesos. A ativação é alta quando a tinta cai sobre os pesos verdes e evita os laranja.',
  },
]
</script>

# Projeto: ler dígitos

<span class="etiqueta">Parte 3 · Capítulo 14</span>

<p class="abertura">Uma rede de três camadas, treinada com 60 mil dígitos
escritos à mão por pessoas de verdade. Desenhe um número e veja a decisão
nascer: dos pixels às camadas ocultas, das camadas às porcentagens.</p>

## A pergunta

**Como uma rede reconhece um número desenhado à mão?** Ninguém escreve o 7
igual. Uns cortam a perna, outros inclinam, outros fazem a barra curva.
Escrever regras para todos os jeitos é impossível. Mas dá para mostrar
exemplos.

## A intuição

::: tip Intuição: um comitê de detectores
Na primeira camada, cada neurônio procura um padrão: um traço vertical à
esquerda, uma curva em cima, um buraco no meio. Na segunda, cada neurônio
combina alguns desses padrões. Na saída, cada um dos 10 dígitos soma as
evidências e o softmax dá as porcentagens.

Ninguém disse a cada neurônio o que procurar. Os padrões apareceram sozinhos,
durante o treino, porque ajudavam a diminuir a perda.
:::

## Mexa

Desenhe um dígito no quadro preto (com o mouse ou o dedo). Os quadradinhos
roxos mostram quanto cada neurônio oculto "acendeu". Clique num neurônio da
primeira camada para ver os pesos dele.

<Experimento titulo="Desenhe um número" numero="14.1" alto>
  <LeitorDigitos />
</Experimento>

Experimente:

- Desenhe um **1** fino e depois um **1** com base e chapéu. Os neurônios
  acesos mudam.
- Desenhe um **4** aberto e um **4** fechado em cima, parecido com um 9. Veja
  as porcentagens dividirem.
- Desenhe algo que não é dígito: um X, uma carinha. A rede responde mesmo
  assim, às vezes com muita certeza. Ela só conhece dez respostas.

## Na ponta do lápis

A imagem tem 28 × 28 = 784 pixels, cada um entre 0 (preto) e 1 (branco). A
rede é:

| Camada | Forma dos pesos | Pesos + vieses | Ativação |
|---|---|---|---|
| Entrada → oculta 1 | 32 × 784 | 25.088 + 32 | ReLU |
| Oculta 1 → oculta 2 | 16 × 32 | 512 + 16 | ReLU |
| Oculta 2 → saída | 10 × 16 | 160 + 10 | softmax |
| **Total** | | **25.818** | |

Quase todos os parâmetros estão na primeira camada: cada um dos 32 neurônios
tem um peso para cada pixel. É por isso que dá para desenhar os pesos de um
neurônio como uma imagem: são 784 números, um por pixel.

## A fórmula

É a rede do capítulo 8, só que maior:

$$
\begin{aligned}
h_1 &= \text{ReLU}(W_1 x + b_1) && x \in \mathbb{R}^{784} \\
h_2 &= \text{ReLU}(W_2 h_1 + b_2) \\
p &= \text{softmax}(W_3 h_2 + b_3) && p \in \mathbb{R}^{10}
\end{aligned}
$$

O símbolo $\mathbb{R}^{784}$ quer dizer "um vetor de 784 números reais".

O treino usou entropia cruzada (cap. 9), backpropagation (cap. 11) e o
otimizador Adam, por 30 épocas. Para que a rede aguentasse desenhos feitos
com mouse, cada imagem de treino foi levemente girada, aumentada ou
deslocada ao acaso: a técnica de **aumento de dados** do capítulo 13.

## Como o computador faz

Quando você solta o mouse, a página:

1. acha o retângulo que contém o traço;
2. reduz esse retângulo para caber em 20 × 20 pixels, centrado num quadro de
   28 × 28, como foram preparadas as imagens do MNIST;
3. desloca a imagem para que o "centro de massa" da tinta fique no meio;
4. passa os 784 números pela rede: são cerca de 25.700 multiplicações, menos
   de um milésimo de segundo.

O passo 2 importa mais do que parece. Sem ele, um dígito desenhado pequeno
num canto vira um conjunto de pixels que a rede nunca viu, e ela erra.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Os detectores não são tão limpos.** Alguns moldes parecem traços; muitos
  parecem ruído. A rede usa combinações que fazem sentido para a perda, não
  para nós.
- **Esta rede ignora a vizinhança.** Para ela, a imagem é uma lista de 784
  números; o pixel 30 e o pixel 31 não são "vizinhos". Redes convolucionais,
  usadas em visão computacional, aproveitam essa vizinhança e acertam mais
  com menos pesos.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Imagens já são números. E o texto? "Gato" não tem pixels. Para uma rede ler
português, primeiro é preciso cortar o texto em pedaços e transformar cada
pedaço em número. A Parte 4 começa no [capítulo 15](../parte-4/15-tokens).
:::

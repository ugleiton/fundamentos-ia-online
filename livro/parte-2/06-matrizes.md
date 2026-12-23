<script setup>
const perguntas = [
  {
    pergunta: 'Uma camada tem 5 neurônios, e cada um recebe 3 entradas. Qual é a forma da matriz de pesos W?',
    opcoes: ['3×5', '5×3', '5×5', '15×1'],
    certa: 1,
    explicacao: 'Uma linha por neurônio (5) e uma coluna por entrada (3): 5×3.',
  },
  {
    pergunta: 'Para calcular C = A·B, de onde vem o número C₂₁?',
    opcoes: ['Linha 2 de A com coluna 1 de B', 'Linha 1 de A com coluna 2 de B', 'Do produto de A₂₁ por B₂₁'],
    certa: 0,
    explicacao: 'C₂₁ é o produto escalar da linha 2 de A com a coluna 1 de B.',
  },
  {
    pergunta: 'Quantas multiplicações há em A·B, com A de forma 2×3 e B de forma 3×4?',
    opcoes: ['12', '24', '9', '36'],
    certa: 1,
    explicacao: 'O resultado tem 2×4 = 8 células, e cada uma é um produto escalar de 3 termos: 8 × 3 = 24 multiplicações.',
  },
]
</script>

# Multiplicação de matrizes

<span class="etiqueta">Parte 2 · Capítulo 6</span>

<p class="abertura">Se um neurônio é um produto escalar, uma camada inteira de
neurônios é uma pilha de produtos escalares. A matriz é só o jeito arrumado
de escrever essa pilha, e multiplicar matrizes é a operação que mais consome
energia em toda a inteligência artificial.</p>

## A pergunta

**Como calcular vários neurônios de uma vez?** Uma rede de verdade tem
camadas com centenas de neurônios, todos olhando para as mesmas entradas.
Escrever a conta de cada um separadamente seria interminável.

## A intuição

::: tip Intuição: uma planilha de pesos
Cada neurônio tem sua lista de pesos. Escreva essas listas uma embaixo da
outra, como linhas de uma planilha: cada **linha** é um neurônio; cada
**coluna**, uma entrada. Essa planilha é a **matriz de pesos** W.

Para calcular a camada, cada linha faz o produto escalar com o vetor de
entradas. Um resultado por linha, um resultado por neurônio.
:::

## Mexa

Uma camada com 3 entradas e 2 neurônios. Clique num neurônio da direita: as
conexões dele acendem, e a linha correspondente da matriz também.

<Experimento titulo="Uma camada é uma matriz" numero="6.1">
  <CamadaComoMatriz />
</Experimento>

Agora, a multiplicação de duas matrizes, célula por célula. Use **▶ Animar**
ou avance um passo de cada vez:

<Experimento titulo="Linha encontra coluna" numero="6.2">
  <MultiplicacaoMatriz />
</Experimento>

## Na ponta do lápis

Com a camada do experimento 6.1 no estado inicial:

$$
W = \begin{bmatrix} 0{,}5 & 2 & 0 \\ -1 & 1 & 1{,}5 \end{bmatrix},\quad
x = \begin{bmatrix} 1 \\ 0{,}5 \\ -1 \end{bmatrix},\quad
b = \begin{bmatrix} 0 \\ 0{,}5 \end{bmatrix}
$$

- Neurônio 1 (linha 1): $0{,}5 \times 1 + 2 \times 0{,}5 + 0 \times (-1) + 0 = 1{,}5$
- Neurônio 2 (linha 2): $-1 \times 1 + 1 \times 0{,}5 + 1{,}5 \times (-1) + 0{,}5 = -1{,}5$

Resultado: $y = (1{,}5;\ -1{,}5)$.

E por que multiplicar **duas** matrizes? Porque, na prática, a rede processa
vários exemplos de uma vez. Coloque cada exemplo como uma **coluna** de uma
matriz X: o produto W·X calcula a camada para todos ao mesmo tempo. Cada
coluna do resultado é a resposta da camada a um exemplo.

## A fórmula

Para $C = A \cdot B$:

$$
C_{ij} = \sum_{k} A_{ik} \, B_{kj}
$$

"A célula da linha $i$, coluna $j$ de C é o produto escalar da linha $i$ de A
com a coluna $j$ de B."

A regra de encaixe: o número de **colunas** de A precisa ser igual ao número
de **linhas** de B. As formas se combinam assim:

$$
(m \times \underline{n}) \cdot (\underline{n} \times p) = (m \times p)
$$

O $n$ do meio "some": ele é o tamanho de cada produto escalar.

E a camada inteira, com a ativação $f$ aplicada a cada número:

$$
y = f(W x + b)
$$

## Como o computador faz

São três laços, um dentro do outro: para cada linha $i$, para cada coluna
$j$, para cada termo $k$, multiplica e acumula. Com $A$ de forma $m \times n$
e $B$ de forma $n \times p$, são $m \times n \times p$ multiplicações.

Isso cresce depressa. Uma camada do modelo de conversa deste livro multiplica
um vetor de 256 números por uma matriz de 256×1.024: são 262.144
multiplicações para **uma** palavra numa **única** camada. A GPU dá conta
porque as células são independentes: milhares delas podem ser calculadas ao
mesmo tempo.

## Onde a analogia falha

::: warning Onde a analogia falha
- **A ordem importa.** A·B e B·A são, em geral, diferentes, e muitas vezes
  um deles nem encaixa. Não é como multiplicar números.
- **Linha ou coluna?** Alguns livros e bibliotecas guardam os exemplos como
  linhas (X·W) e outros como colunas (W·X). A conta é a mesma, transposta.
  Fique de olho nas formas.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Vetor tem uma dimensão; matriz, duas. Uma imagem colorida tem três (altura,
largura, cor); um lote de frases também. No [capítulo 7](./07-tensores) você
conhece o **tensor**, a caixa de números de qualquer número de dimensões.
:::

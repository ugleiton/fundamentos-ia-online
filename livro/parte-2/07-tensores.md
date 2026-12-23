<script setup>
const perguntas = [
  {
    pergunta: 'Uma foto colorida tem 100 pixels de altura e 200 de largura. Quantos números ela guarda?',
    opcoes: ['20.000', '60.000', '300'],
    certa: 1,
    explicacao: 'São 3 canais de cor (vermelho, verde, azul): 3 × 100 × 200 = 60.000.',
  },
  {
    pergunta: 'Um tensor tem forma (8, 16, 64). Quantas dimensões ele tem?',
    opcoes: ['3', '88', '8.192'],
    certa: 0,
    explicacao: 'O número de dimensões é a quantidade de números na forma: 3. O total de números guardados é 8 × 16 × 64 = 8.192.',
  },
  {
    pergunta: 'Tire uma fatia do eixo 0 de um tensor de forma (3, 4, 5). Qual é a forma da fatia?',
    opcoes: ['(3, 4)', '(4, 5)', '(3, 5)'],
    certa: 1,
    explicacao: 'Fatiar fixa um índice num eixo, e esse eixo some: sobram (4, 5).',
  },
]
</script>

# Tensores multidimensionais

<span class="etiqueta">Parte 2 · Capítulo 7</span>

<p class="abertura">Um número, uma fila de números, uma planilha, uma pilha de
planilhas. Os quatro são a mesma coisa com mais ou menos dimensões. Os
programas de IA chamam tudo isso de <strong>tensor</strong>, e o detalhe que mais
causa erro é saber a <em>forma</em> de cada um.</p>

## A pergunta

**Como guardar uma imagem, um vídeo ou uma frase em números?** Uma imagem não
é uma lista: tem altura, largura e cor. Uma frase tem palavras, e cada palavra
vira vários números. Precisamos de uma caixa que aceite quantas direções forem
necessárias.

## A intuição

::: tip Intuição: do número ao prédio
- Um **número** sozinho é um ponto.
- Uma **fila** de números é uma rua: vetor, 1 dimensão.
- Uma **planilha** é um bairro, com ruas e avenidas: matriz, 2 dimensões.
- Uma **pilha de planilhas** é um prédio de andares iguais: tensor de 3
  dimensões.

Para achar um número, você precisa de um endereço com uma coordenada por
dimensão: andar, linha, coluna.
:::

A **forma** (em inglês, *shape*) lista o tamanho de cada dimensão. Uma imagem
colorida de 4×4 pixels tem forma (3, 4, 4): 3 canais de cor, 4 linhas, 4
colunas.

## Mexa

Escolha um tipo de tensor, gire e fatie. A forma e o total de números se
atualizam.

<Experimento titulo="Uma caixa de números" numero="7.1" alto>
  <Tensores />
</Experimento>

Faça o teste no "Tensor 3D": fatie pelo eixo 0 (canal) e escolha a fatia 0.
O que sobra é só o andar vermelho da imagem, uma matriz 4×4.

## Na ponta do lápis

Os tensores que aparecem neste livro:

| O que é | Forma | Números |
|---|---|---|
| Entradas de um neurônio | (3,) | 3 |
| Pesos de uma camada, 4 neurônios com 3 entradas | (4, 3) | 12 |
| Imagem de dígito em preto e branco (cap. 14) | (28, 28) | 784 |
| Uma frase de 16 tokens, cada um com 256 números | (16, 256) | 4.096 |
| Um lote de 64 frases como essa | (64, 16, 256) | 262.144 |

Para multiplicar tensores com mais de duas dimensões, a regra do capítulo 6
vale nas **duas últimas** dimensões; as da frente funcionam como "repita para
cada um". Por exemplo:

$$
(8, \underline{16}, \underline{64}) \;@\; (\underline{64}, 32) = (8, 16, 32)
$$

São 8 frases; para cada uma, uma multiplicação (16 × 64)·(64 × 32). O símbolo
@ é o que as bibliotecas usam para multiplicação de matrizes.

Treine o olho:

<Experimento titulo="Encaixa ou não encaixa?" numero="7.2">
  <EncaixaOuNao />
</Experimento>

## A fórmula

Um tensor de forma $(d_1, d_2, \dots, d_k)$ tem $k$ dimensões e guarda

$$
d_1 \times d_2 \times \dots \times d_k
$$

números. Cada número tem um endereço $(i_1, i_2, \dots, i_k)$, com cada
$i_j$ indo de 0 até $d_j - 1$. As bibliotecas contam a partir do 0.

## Como o computador faz

A memória do computador é uma fila só, sem andares nem linhas. Um tensor é
guardado **achatado**: primeiro todos os números da primeira linha, depois os
da segunda, e assim por diante. A forma é só a "etiqueta" que diz como
reencontrar cada número.

Para uma forma (D, L, C), o número no endereço (d, l, c) mora na posição:

$$
\text{posição} = d \cdot (L \cdot C) + l \cdot C + c
$$

Por isso **mudar a forma** de (3, 4, 4) para (3, 16) não custa nada: os
números não se mexem; só a etiqueta muda. Já **transpor** (trocar linhas por
colunas) mexe na ordem de leitura, e às vezes exige copiar tudo.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Acima de 3 dimensões não dá para desenhar.** Um lote de vídeos tem forma
  (lote, quadro, cor, altura, largura): 5 dimensões. Pense nele como "uma
  lista de prédios" e siga a forma.
- **"Tensor" na física é outra coisa.** Lá, a palavra carrega regras de
  transformação. Em IA, é só "caixa de números com forma".
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Já temos todas as peças: neurônio, ativação, matriz e tensor. No
[capítulo 8](./08-rede) elas se juntam numa rede de duas camadas que pega
três números e chega a uma decisão com porcentagens.
:::

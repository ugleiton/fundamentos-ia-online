<script setup>
const perguntas = [
  {
    pergunta: 'Na analogia da biblioteca, o que é K (key)?',
    opcoes: ['O que eu procuro', 'A etiqueta na lombada de cada livro, comparada com a minha busca', 'O conteúdo do livro'],
    certa: 1,
    explicacao: 'Q é a busca, K é a etiqueta que decide se o livro combina com a busca, V é o que se leva para casa.',
  },
  {
    pergunta: 'Por que dividir as notas por √d?',
    opcoes: [
      'Para economizar memória',
      'Porque produtos escalares de vetores longos ficam grandes, e o softmax viraria uma escolha única antes da hora',
      'Por tradição, sem efeito',
    ],
    certa: 1,
    explicacao: 'Com d grande, as notas crescem. Dividir por √d as traz de volta a uma escala em que o softmax ainda distribui atenção.',
  },
  {
    pergunta: 'Com 3 tokens, qual é a forma da matriz de pesos de atenção?',
    opcoes: ['3 × 3', '3 × 2', '1 × 3'],
    certa: 0,
    explicacao: 'Uma linha por token que pergunta, uma coluna por token consultado.',
  },
]
</script>

# Consulta, chave e valor

<span class="etiqueta">Parte 5 · Capítulo 20</span>

<p class="abertura">No capítulo anterior, cada palavra usava o mesmo vetor
para procurar, para ser encontrada e para contribuir. Separar essas três
funções é a ideia que transformou a atenção na peça central dos modelos de
linguagem.</p>

## A pergunta

**Como cada palavra decide para onde olhar?** "Ela" procura um nome
feminino que veio antes. "Lia" não precisa procurar nada, mas precisa ser
encontrável como "nome feminino". E o que "Lia" entrega a quem a encontra não
precisa ser o mesmo que a fez ser encontrada.

## A intuição

::: tip Intuição: a biblioteca
- **Q, a consulta (*query*)**: o que você escreve no buscador. "Quero algo
  sobre dinossauros."
- **K, a chave (*key*)**: a etiqueta de cada livro. O buscador compara a sua
  consulta com cada etiqueta.
- **V, o valor (*value*)**: o conteúdo do livro. Você leva mais conteúdo dos
  livros cuja etiqueta combinou melhor.

Cada token produz os três, multiplicando o seu vetor por três matrizes de
pesos aprendidas: $W_Q$, $W_K$ e $W_V$.
:::

## Mexa

Três tokens, cada um com um vetor de 2 números. Avance passo a passo; os
números de $X$ e das matrizes $W$ são editáveis.

<Experimento titulo="Uma cabeça de atenção, conta por conta" numero="20.1" alto>
  <QKVPassoAPasso />
</Experimento>

Tente:

- trocar $W_Q$ por $\begin{bmatrix}0 & 0\\0 & 0\end{bmatrix}$: todas as notas
  viram 0 e a atenção fica igual para todos (33% cada);
- multiplicar $W_Q$ por 5: o mapa de calor fica mais "decidido";
- mudar só $W_V$: os pesos não mudam, mas a saída muda. Quem decide **para
  onde olhar** (Q e K) está separado de **o que se traz** (V).

## Na ponta do lápis

Com os valores iniciais, $X = \begin{bmatrix}1&0\\0&1\\1&1\end{bmatrix}$ e
$W_Q = \begin{bmatrix}1&1\\0&1\end{bmatrix}$,
$W_K = \begin{bmatrix}1&0\\1&1\end{bmatrix}$,
$W_V = \begin{bmatrix}2&0\\0&1\end{bmatrix}$:

$$
Q = \begin{bmatrix}1&1\\0&1\\1&2\end{bmatrix}\quad
K = \begin{bmatrix}1&0\\1&1\\2&1\end{bmatrix}\quad
V = \begin{bmatrix}2&0\\0&1\\2&1\end{bmatrix}
$$

Notas, $QK^\top$ (linha = quem pergunta, coluna = quem responde):

$$
QK^\top = \begin{bmatrix}1&2&3\\0&1&1\\1&3&4\end{bmatrix}
$$

Divididas por $\sqrt{2} \approx 1{,}41$, a primeira linha vira
$(0{,}71;\ 1{,}41;\ 2{,}12)$. O softmax dá $(14\%;\ 28\%;\ 58\%)$: o
token "a" presta mais atenção em "dorme". A saída dele é

$$
0{,}14\,(2;0) + 0{,}28\,(0;1) + 0{,}58\,(2;1) \approx (1{,}43;\ 0{,}86)
$$

## A fórmula

Tudo numa linha, com as matrizes inteiras:

$$
\text{Atenção}(Q, K, V) = \text{softmax}\!\left(\frac{Q K^\top}{\sqrt{d}}\right) V
$$

onde $Q = X W_Q$, $K = X W_K$, $V = X W_V$ e $d$ é o tamanho de cada vetor de
consulta.

**Por que $\sqrt{d}$?** Um produto escalar soma $d$ termos. Com vetores de
números aleatórios, a soma cresce com $d$, e o desvio, com $\sqrt{d}$. Sem
dividir, vetores de 64 números dariam notas 8 vezes maiores que vetores de 1,
e o softmax praticamente escolheria um token só, sem gradiente útil para os
outros.

## Como o computador faz

No modelo de histórias, $X$ tem uma linha por token e 256 colunas. As três
multiplicações $XW_Q$, $XW_K$, $XW_V$ são feitas juntas, com uma matriz de
256 × 768, e o resultado é cortado em três pedaços.

Na geração, há um atalho importante: as chaves e os valores dos tokens antigos
não mudam quando chega um token novo. O programa guarda K e V de cada posição
(o **cache KV**) e, a cada token novo, calcula só uma linha de Q, K e V. É por
isso que o modelo deste livro consegue gerar texto no seu navegador sem
recalcular a frase inteira a cada palavra.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Não há busca exata.** Uma biblioteca devolve os livros certos. A atenção
  sempre devolve uma mistura de **todos**, só que com pesos diferentes.
- **Ninguém escreve as etiquetas.** $W_Q$, $W_K$ e $W_V$ começam aleatórias e
  são ajustadas pelo gradiente, como qualquer outro peso.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Duas peças faltam: impedir que o modelo espie o futuro durante o treino, e
deixar que ele faça várias perguntas ao mesmo tempo. É o
[capítulo 21](./21-mascara-e-cabecas).
:::

# A matemática do livro

<span class="etiqueta">Apêndice</span>

<p class="abertura">Toda a matemática do livro cabe em poucas ideias: somar com
pesos, multiplicar tabelas, a exponencial e o logaritmo, e a derivada. Aqui
está cada uma, com um exemplo pequeno e a indicação de onde ela aparece.</p>

## Notação

| Símbolo | Leia como | Exemplo |
|---|---|---|
| $x_i$ | "x índice i": o item $i$ de uma lista | em $x = (3;\ 5)$, $x_2 = 5$ |
| $\sum_{i=1}^{n} x_i$ | a soma de $x_1$ até $x_n$ | $\sum_{i=1}^{3} i = 1 + 2 + 3 = 6$ |
| $W_{ij}$ | o número na linha $i$, coluna $j$ da matriz $W$ | |
| $W^\top$ | $W$ transposta: linhas viram colunas | |
| $\mathbb{R}^{m \times n}$ | matrizes de $m$ linhas e $n$ colunas | |
| $P(a \mid b)$ | probabilidade de $a$, dado que $b$ aconteceu | cap. 18 |
| $\nabla L$ | gradiente de $L$: as derivadas em relação a cada peso | cap. 10 |
| $\leftarrow$ | "recebe": o valor da esquerda é substituído | $w \leftarrow w - 0{,}1$ |

## Soma ponderada

O coração de tudo. Entradas $x_i$, pesos $w_i$, viés $b$:

$$
z = \sum_i w_i x_i + b = w_1 x_1 + w_2 x_2 + \dots + b
$$

Exemplo: $x = (1;\ 0)$, $w = (0{,}8;\ -0{,}5)$, $b = 0{,}1$ dá
$z = 0{,}8 - 0 + 0{,}1 = 0{,}9$. [Capítulos 1 e 2](../parte-1/02-pesos-e-vies).

## Vetores e produto escalar

O produto escalar de dois vetores do mesmo tamanho é uma soma ponderada:

$$
a \cdot b = \sum_i a_i b_i
$$

O tamanho (norma) de um vetor e o cosseno entre dois vetores:

$$
|a| = \sqrt{a \cdot a} \qquad \cos(a, b) = \frac{a \cdot b}{|a|\,|b|}
$$

Exemplo: $a = (3;\ 4)$ tem $|a| = 5$. Com $b = (4;\ 3)$, $a \cdot b = 24$ e
$\cos = 24/25 = 0{,}96$. [Capítulo 5](../parte-2/05-vetores).

## Multiplicação de matrizes

Para $C = A\,B$, cada número de $C$ é o produto escalar de uma linha de $A$
com uma coluna de $B$:

$$
C_{ij} = \sum_k A_{ik} B_{kj}
$$

A regra das formas: $(m \times n) \cdot (n \times p) = (m \times p)$. O número
do meio precisa bater.

$$
\begin{bmatrix}1 & 2\\3 & 4\end{bmatrix}
\begin{bmatrix}5\\6\end{bmatrix}
=
\begin{bmatrix}1\cdot5 + 2\cdot6\\3\cdot5 + 4\cdot6\end{bmatrix}
=
\begin{bmatrix}17\\39\end{bmatrix}
$$

Uma camada inteira de neurônios é $y = Wx + b$.
[Capítulo 6](../parte-2/06-matrizes).

## Exponencial e logaritmo

$e \approx 2{,}718$. A exponencial $e^x$ cresce muito rápido e é sempre
positiva; o logaritmo natural $\ln$ desfaz a exponencial:

| $x$ | $e^x$ | | $p$ | $\ln p$ |
|---|---|---|---|---|
| −2 | 0,135 | | 1 | 0 |
| 0 | 1 | | 0,5 | −0,69 |
| 1 | 2,718 | | 0,1 | −2,30 |
| 2 | 7,389 | | 0,01 | −4,61 |

Propriedades usadas no livro: $e^{a+b} = e^a e^b$, $\ln(ab) = \ln a + \ln b$
e $\ln e^x = x$.

## Sigmoide e softmax

A sigmoide leva qualquer número para entre 0 e 1:

$$
\sigma(z) = \frac{1}{1 + e^{-z}} \qquad \sigma(0) = 0{,}5
$$

O softmax faz o mesmo para uma lista inteira, e as saídas somam 1:

$$
\text{softmax}(z)_i = \frac{e^{z_i}}{\sum_j e^{z_j}}
$$

Exemplo: notas $(2;\ 1;\ 0)$ viram $(0{,}665;\ 0{,}245;\ 0{,}090)$. Somar a
mesma constante a todas as notas não muda o resultado; por isso os programas
subtraem a maior nota antes de exponenciar, para não estourar.
[Capítulos 3, 8 e 26](../parte-2/08-rede).

## Erro

Erro quadrático médio, para prever números:

$$
\text{EQM} = \frac{1}{n} \sum_{i=1}^{n} (\hat{y}_i - y_i)^2
$$

Entropia cruzada, para escolher entre opções; $p_{\text{certa}}$ é a
probabilidade dada à resposta certa:

$$
L = -\ln p_{\text{certa}}
$$

Acertar com 90% de confiança custa $0{,}105$; com 10%, custa $2{,}30$.
[Capítulo 9](../parte-3/09-erro).

## Derivada

A derivada $f'(x)$ é a inclinação da curva em $x$: quanto $f$ muda quando $x$
muda um pouquinho.

$$
f'(x) \approx \frac{f(x + h) - f(x)}{h} \quad \text{para } h \text{ pequeno}
$$

As que o livro usa:

| $f(x)$ | $f'(x)$ |
|---|---|
| $c$ (constante) | $0$ |
| $a x$ | $a$ |
| $x^2$ | $2x$ |
| $e^x$ | $e^x$ |
| $\ln x$ | $1/x$ |
| $\sigma(x)$ | $\sigma(x)\,(1 - \sigma(x))$ |
| $\text{ReLU}(x)$ | $1$ se $x > 0$; $0$ se não |

[Capítulo 10](../parte-3/10-gradiente).

## Regra da cadeia

Se $y$ depende de $u$, e $u$ depende de $x$:

$$
\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}
$$

Exemplo: $y = (3x + 1)^2$. Com $u = 3x + 1$, $\frac{dy}{du} = 2u$ e
$\frac{du}{dx} = 3$. Em $x = 1$: $u = 4$, e $\frac{dy}{dx} = 8 \times 3 = 24$.

O backpropagation é a regra da cadeia aplicada de trás para frente, por toda a
rede, reaproveitando as contas. [Capítulo 11](../parte-3/11-backpropagation).

## Descida do gradiente

$$
w \leftarrow w - \eta\, \frac{\partial L}{\partial w}
$$

$\eta$ é a taxa de aprendizado. O $\partial$ ("derivada parcial") só indica
que $L$ depende de muitos pesos e estamos olhando um de cada vez.
[Capítulo 10](../parte-3/10-gradiente).

## Atenção, numa linha

$$
\text{Atenção}(Q, K, V) = \text{softmax}\!\left(\frac{Q K^\top}{\sqrt{d}} + M\right) V
$$

Tudo o que aparece nela está neste apêndice: multiplicação de matrizes,
transposta, raiz quadrada, softmax e soma da máscara $M$.
[Capítulos 19 a 21](../parte-5/20-qkv).

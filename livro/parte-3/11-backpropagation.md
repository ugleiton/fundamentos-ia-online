<script setup>
const perguntas = [
  {
    pergunta: 'Em L = (a − y)², com a = 0,8 e y = 1, quanto vale ∂L/∂a?',
    opcoes: ['−0,4', '0,04', '−0,2', '1,6'],
    certa: 0,
    explicacao: '∂L/∂a = 2(a − y) = 2 × (−0,2) = −0,4. Negativo: aumentar a diminui a perda.',
  },
  {
    pergunta: 'O gradiente que chega numa caixa é 3, e a derivada local da caixa em relação a uma entrada é 0,5. Qual é o gradiente dessa entrada?',
    opcoes: ['3,5', '1,5', '6', '0,5'],
    certa: 1,
    explicacao: 'Regra da cadeia: multiplica. 3 × 0,5 = 1,5.',
  },
  {
    pergunta: 'Por que o backpropagation começa pelo fim?',
    opcoes: [
      'Porque é mais fácil de programar',
      'Porque o gradiente de cada caixa depende do gradiente das caixas que vêm depois dela; começando pela perda, cada conta é feita uma vez só',
      'Porque as primeiras camadas não têm gradiente',
    ],
    certa: 1,
    explicacao: 'Começando pela perda, cada caixa recebe o gradiente pronto da seguinte e só multiplica pela derivada local. Uma volta resolve todos os pesos.',
  },
]
</script>

# Backpropagation

<span class="etiqueta">Parte 3 · Capítulo 11</span>

<p class="abertura">A descida do gradiente precisa da inclinação de cada peso.
O backpropagation é o algoritmo que calcula todas elas numa única passada de
trás para a frente. Sem ele, não existiria deep learning.</p>

## A pergunta

**Quem é o culpado pelo erro?** A rede errou. Na conta da saída entraram
todos os pesos, de todas as camadas. Cada um contribuiu um pouco. Para
corrigir, precisamos saber quanto da culpa é de cada peso.

## A intuição

::: tip Intuição: repartir a culpa de trás para a frente
Uma pizza chegou fria. O cliente reclama com o entregador. O entregador diz:
"saí na hora, mas a pizza ficou 10 minutos no balcão". O balcão aponta para a
cozinha: "o forno atrasou". Cada etapa repassa à anterior **a parte dela** na
culpa.

O backpropagation faz isso com a perda: começa no fim, onde o erro é
medido, e cada conta repassa para as suas entradas a parcela de culpa que
lhes cabe.
:::

## Mexa

Um neurônio com uma entrada, sigmoide e perda quadrática, desenhado como um
**grafo de contas**: cada caixa é uma operação. Avance os passos para ver a
volta: o gradiente de cada caixa aparece em laranja, e sobre cada aresta
aparece a derivada local, o número pelo qual a culpa é multiplicada ao passar
por ela.

<Experimento titulo="A culpa voltando pelo grafo" numero="11.1" alto>
  <GrafoBackprop />
</Experimento>

No fim da volta, clique em **Corrigir** algumas vezes: é a descida do
gradiente do capítulo anterior, agora com gradientes calculados pelo grafo.
Veja a perda diminuir.

## Na ponta do lápis

Valores iniciais: $x = 2$, $w = -0{,}5$, $b = 0{,}3$, alvo $y = 1$.

**Ida.**

| Caixa | Conta | Valor |
|---|---|---|
| w·x | −0,5 × 2 | −1 |
| z | −1 + 0,3 | −0,7 |
| a | σ(−0,7) | 0,332 |
| a − y | 0,332 − 1 | −0,668 |
| L | (−0,668)² | 0,446 |

**Volta.** Cada linha multiplica o gradiente da linha anterior pela derivada
local:

| Caixa | Derivada local | Gradiente |
|---|---|---|
| L | — | 1 |
| a − y | 2 × (−0,668) = −1,336 | −1,336 |
| a | 1 | −1,336 |
| z | a(1 − a) = 0,222 | −0,296 |
| b | 1 | **−0,296** |
| w·x | 1 | −0,296 |
| w | x = 2 | **−0,593** |

O gradiente de $w$ é negativo: aumentar $w$ diminui a perda. Faz sentido: a
saída 0,33 está abaixo do alvo 1, e $w$ maior aumenta $z$ e, com ele, a saída.

## A fórmula

O motor de tudo é a **regra da cadeia**. Se $L$ depende de $a$, que depende de
$z$, que depende de $w$:

$$
\frac{\partial L}{\partial w} = \frac{\partial L}{\partial a} \cdot \frac{\partial a}{\partial z} \cdot \frac{\partial z}{\partial w}
$$

Cada fator é uma derivada **local**, fácil de calcular olhando só uma caixa.
O backpropagation calcula o produto da esquerda para a direita, começando por
$\partial L / \partial L = 1$.

Duas regras completam o algoritmo:

- Numa **soma**, o gradiente passa igual para todas as parcelas.
- Se um valor é usado **em dois lugares**, os gradientes que voltam dos dois
  caminhos se **somam**.

Numa camada inteira, com $z = Wx + b$, as mesmas regras viram contas de
matrizes. O gradiente dos pesos é o produto do gradiente da saída pela entrada
transposta:

$$
\frac{\partial L}{\partial W} = \delta \, x^\top, \qquad \frac{\partial L}{\partial x} = W^\top \delta
$$

onde $\delta = \partial L / \partial z$ é a "culpa" que chegou à camada.

## Como o computador faz

Na ida, o computador **guarda** o valor de cada caixa, porque a volta precisa
deles (a derivada da sigmoide usa $a$; a da multiplicação usa a outra
entrada). Isso tem um custo: durante o treino, a memória usada é muito maior
do que para só usar o modelo.

Depois, percorre as caixas em ordem inversa, cada uma uma única vez. O custo
total da volta é parecido com o da ida, multiplicado por cerca de dois. É
essa eficiência que torna possível treinar redes com bilhões de pesos: em vez
de uma conta por peso, uma volta resolve todos.

As bibliotecas de IA fazem isso automaticamente: você escreve só a ida, e
elas montam o grafo e fazem a volta. É o **autograd**. O experimento acima
usa um autograd de umas 80 linhas, escrito para este livro.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Culpa não é justiça.** O gradiente diz quanto a perda **mudaria** se um
  peso mudasse um pouquinho. Um peso pode ter gradiente zero e ainda assim
  ser importante (como um neurônio ReLU desligado).
- **Gradientes podem sumir ou explodir.** Multiplicando muitas derivadas
  locais pequenas (a da sigmoide é no máximo 0,25), a culpa chega quase zerada
  às primeiras camadas. ReLU, atalhos residuais (capítulo 23) e normalização
  foram inventados para combater isso.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Temos todas as peças: perda, gradiente e backpropagation. No
[capítulo 12](./12-treino) elas giram juntas, num laço, e você assiste a uma
rede resolver sozinha o XOR que derrotou o neurônio do capítulo 4.
:::

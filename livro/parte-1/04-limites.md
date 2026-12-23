<script setup>
const perguntas = [
  {
    pergunta: 'O que um neurônio com duas entradas faz, geometricamente?',
    opcoes: ['Desenha um círculo em volta dos pontos 1', 'Divide o plano em dois lados com uma reta', 'Liga os pontos com uma curva qualquer'],
    certa: 1,
    explicacao: 'A soma w₁x₁ + w₂x₂ + b vale zero exatamente sobre uma reta. De um lado ela é positiva (saída 1), do outro, negativa (saída 0).',
  },
  {
    pergunta: 'Quais pesos e viés resolvem a porta "OU"?',
    opcoes: ['w₁ = 1, w₂ = 1, b = −0,5', 'w₁ = 1, w₂ = 1, b = −1,5', 'w₁ = −1, w₂ = −1, b = 0,5'],
    certa: 0,
    explicacao: 'Com b = −0,5, basta uma entrada valer 1 para a soma passar de zero (1 − 0,5 = 0,5). Com b = −1,5 você teria a porta "E".',
  },
  {
    pergunta: 'Por que o XOR não tem solução com um neurônio?',
    opcoes: [
      'Porque os pesos precisariam ser maiores que 3',
      'Porque os pontos 1 ficam em cantos opostos, e nenhuma reta separa dois cantos opostos dos outros dois',
      'Porque o degrau não aceita entradas 0',
    ],
    certa: 1,
    explicacao: '(0,1) e (1,0) ficam na diagonal; (0,0) e (1,1) na outra. Qualquer reta que deixe uma diagonal de um lado corta a outra ao meio.',
  },
]
</script>

# O que um neurônio não consegue

<span class="etiqueta">Parte 1 · Capítulo 4</span>

<p class="abertura">Em 1969, um livro mostrou que um neurônio sozinho não
resolve um problema de quatro pontos que uma criança resolve. A notícia
esfriou a pesquisa em redes neurais por mais de uma década. Neste capítulo
você vai tentar, falhar e entender por quê.</p>

## A pergunta

**Existe decisão que um neurônio sozinho não aprende?** Até aqui, ajustando
pesos e viés, conseguimos fazer o neurônio decidir quase tudo. Será que é
sempre possível?

## A intuição

::: tip Intuição: separar com uma régua
Espalhe bolinhas pretas e brancas numa mesa e coloque uma régua reta sobre
ela. Se der para deixar todas as pretas de um lado e as brancas do outro, o
problema é fácil. Mas, se as pretas estiverem em dois cantos opostos, nenhuma
posição da régua resolve.

Um neurônio com duas entradas é exatamente essa régua.
:::

Vamos testar com três "portas lógicas", regras com duas entradas que valem 0
ou 1:

| x₁ | x₂ | E | OU | XOR (ou exclusivo) |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 | **1** |
| 1 | 0 | 0 | 1 | **1** |
| 1 | 1 | 1 | 1 | **0** |

O XOR responde 1 quando as entradas são **diferentes**: "um ou outro, mas não
os dois". Exemplo do dia a dia: "vou de ônibus ou de bicicleta" (nunca os
dois ao mesmo tempo).

## Mexa

Cada ponto do gráfico é uma linha da tabela. A região roxa é onde o neurônio
diz 1; a borda dela é a reta. Os pontos marcados com ✗ estão do lado errado.

<Experimento titulo="Uma reta para separar" numero="4.1">
  <SeparadorLinear />
</Experimento>

O "E" e o "OU" saem com algum esforço. O XOR não sai: não é falta de
paciência.

## Na ponta do lápis

Por que a fronteira é uma reta? Com duas entradas, o neurônio muda de
resposta exatamente onde a soma vale zero:

$$
w_1 x_1 + w_2 x_2 + b = 0
$$

Isso é a equação de uma reta. Com $w_1 = 1$, $w_2 = 1$ e $b = -1{,}5$ (a porta
E), a reta é $x_1 + x_2 = 1{,}5$. Confira os quatro pontos:

| x₁ | x₂ | soma = x₁ + x₂ − 1,5 | saída |
|---|---|---|---|
| 0 | 0 | −1,5 | 0 |
| 0 | 1 | −0,5 | 0 |
| 1 | 0 | −0,5 | 0 |
| 1 | 1 | 0,5 | **1** |

Agora a prova de que o XOR é impossível. Precisaríamos de:

1. $(0,0) \to 0$: $b < 0$
2. $(0,1) \to 1$: $w_2 + b \ge 0$
3. $(1,0) \to 1$: $w_1 + b \ge 0$
4. $(1,1) \to 0$: $w_1 + w_2 + b < 0$

Some as condições 2 e 3: $w_1 + w_2 + 2b \ge 0$. Mas, pela 4,
$w_1 + w_2 + b < 0$, e pela 1, $b < 0$, então $w_1 + w_2 + 2b$ é ainda menor:
também é negativo. Contradição. **Nenhum** valor de pesos e viés satisfaz as
quatro condições.

## A fórmula

Com $n$ entradas, a fronteira $\sum_i w_i x_i + b = 0$ continua "reta": num
espaço de 3 entradas é um plano; com mais, um **hiperplano**. Problemas que
podem ser separados assim se chamam **linearmente separáveis**. Um neurônio
sozinho só resolve esses.

## Como o computador faz

Para o computador, testar um ponto é a mesma soma ponderada de sempre: duas
multiplicações, duas somas e uma comparação. O experimento acima faz isso
para os quatro pontos sempre que você mexe num controle, e pinta a região
roxa calculando onde a reta corta as bordas do quadro.

Não importa quanto poder de cálculo você dê: a limitação é de **forma**, não
de velocidade.

## Onde a analogia falha

::: warning Onde a analogia falha
- **A régua não é o fim da história.** A saída do impasse é usar **mais de um
  neurônio**: um detecta "pelo menos um" (OU), outro detecta "os dois" (E), e
  um terceiro combina: "OU, mas não E". Isso é o XOR. Você verá essa rede
  aprendendo sozinha no capítulo 12.
- **Ativação suave não salva.** Trocar o degrau pela sigmoide deixa a borda
  borrada, mas ela continua sendo uma reta.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
A solução é juntar neurônios. Mas, com muitos neurônios, fazer as contas um
por um fica impraticável. A Parte 2 apresenta a ferramenta que organiza essas
contas: vetores e matrizes. Começamos no [capítulo 5](../parte-2/05-vetores).
:::

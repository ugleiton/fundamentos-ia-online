<script setup>
const perguntas = [
  {
    pergunta: 'A rede previu 7 e a resposta era 4. Qual é o erro quadrático desse exemplo?',
    opcoes: ['3', '9', '−3', '49'],
    certa: 1,
    explicacao: 'O erro é 7 − 4 = 3; ao quadrado, 9. Elevar ao quadrado tira o sinal e pune mais os erros grandes.',
  },
  {
    pergunta: 'Por que não usar simplesmente "quantos acertos" como medida de erro durante o treino?',
    opcoes: [
      'Porque contar acertos é lento',
      'Porque ela muda aos saltos: um ajuste pequeno nos pesos quase nunca muda o número de acertos, e a rede fica sem pista de direção',
      'Porque acertos podem ser negativos',
    ],
    certa: 1,
    explicacao: 'Como o degrau do capítulo 3, a contagem de acertos é plana quase em toda parte. A perda precisa variar suavemente.',
  },
  {
    pergunta: 'A rede deu 1% de chance para a resposta certa. Quanto vale a entropia cruzada?',
    opcoes: ['0,01', 'cerca de 0,99', 'cerca de 4,6'],
    certa: 2,
    explicacao: '−ln(0,01) ≈ 4,6. Ter certeza do errado sai caro, e é isso que a entropia cruzada quer punir.',
  },
]
</script>

# Medindo o erro

<span class="etiqueta">Parte 3 · Capítulo 9</span>

<p class="abertura">Para aprender, a rede precisa saber o quanto errou. Não
basta "errou" ou "acertou": precisa de um número que diga <em>quanto</em>, e que
mude suavemente quando os pesos mudam um pouco. Esse número se chama
<strong>perda</strong>.</p>

## A pergunta

**Como saber se a rede errou muito ou pouco?** Uma previsão de nota 7 quando
o aluno tirou 6,9 é quase certa; uma de 2 é péssima. Precisamos de uma régua
que diferencie os dois casos e que some os erros de todos os exemplos num
número só.

## A intuição

::: tip Intuição: "está frio, está quente"
Lembra da brincadeira de esconder um objeto e guiar alguém com "frio",
"morno", "quente", "pelando"? Sem essas pistas, a pessoa procuraria às
cegas. Com elas, cada passo diz se ela está chegando perto.

A perda é o "frio ou quente" da rede: um número que diminui quando ela chega
perto da resposta.
:::

## Mexa

Oito alunos: horas de estudo e nota. Uma reta tenta prever a nota a partir das
horas. A reta é um neurônio de uma entrada, sem ativação: nota prevista =
peso × horas + viés.

<Experimento titulo="Ajuste a reta à mão" numero="9.1">
  <AjusteReta />
</Experimento>

Algumas coisas para notar:

- Cada traço laranja é o erro de um aluno. Os quadrados mostram o **erro ao
  quadrado**: um erro duas vezes maior vira um quadrado quatro vezes maior.
- O erro quadrático médio é a média das áreas desses quadrados.
- Ajustar dois controles é fácil. Agora imagine fazer isso com 5,8 milhões
  de controles, como no modelo de histórias deste livro. É impossível à mão,
  e é por isso que o próximo capítulo existe.

## Na ponta do lápis

Com peso 1 e viés 1, a reta prevê nota = horas + 1. Para os três primeiros
alunos:

| Horas | Nota real | Prevista | Erro | Erro² |
|---|---|---|---|---|
| 1 | 2,1 | 2 | −0,1 | 0,01 |
| 2 | 3,9 | 3 | −0,9 | 0,81 |
| 3 | 4,2 | 4 | −0,2 | 0,04 |

Repetindo para os oito e tirando a média dos erros ao quadrado, você chega ao
erro quadrático médio da reta. Experimente: coloque peso 1 e viés 1 no
experimento e compare.

## A fórmula

Para $N$ exemplos, com resposta certa $y_i$ e previsão $\hat y_i$ (lê-se "y
chapéu"):

$$
\text{EQM} = \frac{1}{N} \sum_{i=1}^{N} (\hat y_i - y_i)^2
$$

### Quando a resposta é uma porcentagem

Na rede do capítulo 8, a saída é uma distribuição: "88% gato, 12%
cachorro". Para isso, a perda mais usada é a **entropia cruzada**: olhe só a
probabilidade $p$ que a rede deu para a resposta certa e calcule

$$
\text{perda} = -\ln p
$$

O $\ln$ é o logaritmo natural. Não precisa saber calculá-lo; o que importa é a
forma da curva:

<Experimento titulo="O preço da certeza errada" numero="9.2">
  <PerdaCruzada />
</Experimento>

Com $p = 1$ (certeza no certo), a perda é zero. Com $p$ indo para zero
(certeza no errado), a perda dispara. O erro quadrático, em cinza, mal
diferencia "1% de chance" de "10% de chance"; a entropia cruzada diferencia
bem. **Todo modelo de linguagem é treinado com entropia cruzada**: para cada
palavra, ele é punido pelo $-\ln$ da probabilidade que deu à palavra que de
fato veio a seguir.

## Como o computador faz

Calcular a perda é barato: para cada exemplo, uma subtração e um quadrado
(ou um logaritmo), e uma média no fim. O caro é calcular a previsão, que
passa pela rede inteira.

Na prática, a perda nunca é calculada sobre todos os exemplos de uma vez. O
treino sorteia um **lote** (por exemplo, 64 trechos de texto), calcula a
perda média só dele e corrige os pesos. O lote seguinte é outro sorteio. A
perda de um lote é uma estimativa barulhenta da perda total, mas boa o
suficiente para dar a direção.

## Onde a analogia falha

::: warning Onde a analogia falha
- **A perda não é o objetivo final.** Queremos que a rede funcione em
  exemplos novos, não só nos de treino. Uma perda zero no treino pode ser um
  mau sinal: o capítulo 13 mostra por quê.
- **"Frio ou quente" é uma pista só.** A perda é um número, mas o que a rede
  precisa saber é **em que direção** mexer cada peso. Esse é o trabalho do
  gradiente.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Temos a régua. Agora, como usar o número da perda para decidir se cada peso
deve subir ou descer, e quanto? No [capítulo 10](./10-gradiente) a rede
aprende a descer a montanha do erro.
:::

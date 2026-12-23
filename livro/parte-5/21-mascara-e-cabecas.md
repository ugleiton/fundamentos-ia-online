<script setup>
const perguntas = [
  {
    pergunta: 'O que a máscara causal faz?',
    opcoes: [
      'Esconde palavras feias',
      'Impede que cada posição olhe para as posições seguintes',
      'Escolhe aleatoriamente quais palavras ignorar',
    ],
    certa: 1,
    explicacao: 'As notas das posições futuras viram −∞ antes do softmax, e os pesos delas ficam exatamente zero.',
  },
  {
    pergunta: 'O modelo de histórias tem vetores de 256 números e 8 cabeças. Quantos números tem cada cabeça?',
    opcoes: ['256', '32', '8'],
    certa: 1,
    explicacao: 'O vetor é dividido entre as cabeças: 256 ÷ 8 = 32. O custo total fica parecido com o de uma cabeça grande.',
  },
  {
    pergunta: 'Por que várias cabeças em vez de uma?',
    opcoes: [
      'Para o modelo prestar atenção em vários tipos de relação ao mesmo tempo',
      'Para gastar mais memória',
      'Porque uma cabeça não consegue fazer softmax',
    ],
    certa: 0,
    explicacao: 'Uma cabeça pode seguir a palavra anterior, outra o sujeito, outra a pontuação. Os pesos de cada uma são independentes.',
  },
]
</script>

# Máscara e várias cabeças

<span class="etiqueta">Parte 5 · Capítulo 21</span>

<p class="abertura">Um modelo de linguagem escreve da esquerda para a direita.
Durante o treino, ele vê o texto todo de uma vez, então é preciso tapar os
olhos dele para o que ainda não foi escrito. E, para entender bem uma frase,
é útil fazer várias perguntas ao mesmo tempo.</p>

## A pergunta

**Como impedir que o modelo "cole" do futuro, e como deixá-lo prestar atenção
em várias coisas de uma vez?** São dois ajustes pequenos na conta do capítulo
20, e os dois são essenciais.

## A intuição

::: tip Intuição: a prova e os especialistas
**Máscara.** Num treino de ditado, o professor lê a frase inteira para a
classe, mas cada aluno só pode usar o que já ouviu para adivinhar a próxima
palavra. A máscara é uma folha de papel que cobre o resto da frase.

**Várias cabeças.** Em vez de um leitor tentando notar tudo, há oito leitores
especializados lendo a mesma frase: um presta atenção em quem fez a ação,
outro na palavra anterior, outro na pontuação. No fim, as anotações de todos
são juntadas.
:::

## Mexa

A máscara, numa conta de brinquedo. As listras marcam as posições proibidas.

<Experimento titulo="Sem espiar o futuro" numero="21.1">
  <MascaraCausal />
</Experimento>

Clique em cada palavra (à esquerda do mapa). Com a máscara, a primeira palavra
só pode olhar para si mesma; a última pode olhar para todas.

Agora, as cabeças de verdade. Estes são os pesos de atenção do modelo de
histórias, camada por camada e cabeça por cabeça.

<Experimento titulo="As 48 cabeças do modelo de histórias" numero="21.2" alto>
  <CabecasReais />
</Experimento>

Algumas coisas costumam aparecer (os detalhes dependem do treino):

- cabeças que olham quase só para o **token anterior**: uma linha escura logo
  abaixo da diagonal;
- cabeças que se concentram no **primeiro token**, usado como "lugar de
  descanso" quando não há nada de útil para olhar;
- cabeças que ligam "nele" a "gato", ou "Ela" a "menina", nas camadas do meio.

## Na ponta do lápis

Voltando ao exemplo do capítulo 20, a primeira linha das notas escaladas era
$(0{,}71;\ 1{,}41;\ 2{,}12)$. Com a máscara, o token 1 só vê a si mesmo:

$$
(0{,}71;\ -\infty;\ -\infty) \xrightarrow{\text{softmax}} (1;\ 0;\ 0)
$$

pois $e^{-\infty} = 0$. A segunda linha, $(0;\ 0{,}71;\ -\infty)$, vira
$(33\%;\ 67\%;\ 0)$. A terceira não muda: o último token já podia ver todos.

## A fórmula

A máscara é uma matriz $M$ somada às notas antes do softmax:

$$
M_{ij} = \begin{cases} 0 & \text{se } j \le i \\ -\infty & \text{se } j > i \end{cases}
\qquad
\text{softmax}\!\left(\frac{QK^\top}{\sqrt{d}} + M\right) V
$$

Com $h$ cabeças, o vetor de cada token é dividido em $h$ fatias de $d/h$
números. Cada fatia faz a atenção sozinha, com seus próprios $W_Q$, $W_K$,
$W_V$. Os resultados são colados lado a lado e passam por mais uma matriz,
$W_O$, que mistura o que cada cabeça encontrou:

$$
\text{saída} = [\,\text{cabeça}_1;\ \dots;\ \text{cabeça}_h\,]\; W_O
$$

## Como o computador faz

A máscara não custa quase nada: na prática, o programa nem calcula as notas do
futuro. Ao gerar o token $t$, ele só tem as chaves de $0$ a $t$ no cache.

As cabeças também saem baratas. Como cada uma trabalha com uma fatia de 32
números, oito cabeças fazem a mesma quantidade de multiplicações que uma
cabeça de 256. O que muda é que cada fatia tem o seu próprio softmax, e por
isso pode olhar para um lugar diferente.

A máscara é o que torna o treino eficiente. Um trecho de 256 tokens vira 256
exemplos ("o que vem depois de 1 token? de 2? ... de 255?"), todos calculados
numa única passada, sem que um exemplo veja a resposta do outro.

## Onde a analogia falha

::: warning Onde a analogia falha
- **As cabeças não têm cargo fixo.** Dizer que "a cabeça 3 cuida do sujeito"
  é uma interpretação de quem olha os pesos. Muitas cabeças fazem coisas
  misturadas ou difíceis de nomear.
- **Ver o peso não é ver a informação.** Um peso alto mostra **de onde** veio
  a informação, mas não **qual** informação veio. Isso depende de V e de
  $W_O$.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Há um problema escondido: a atenção mistura vetores com pesos, e uma média não
depende da ordem. Para ela, "o cão mordeu o homem" e "o homem mordeu o cão"
podem ser a mesma coisa. O [capítulo 22](./22-posicao) resolve isso.
:::

<script setup>
const perguntas = [
  {
    pergunta: 'Qual parte de um GPT cresce com o quadrado do tamanho dos vetores?',
    opcoes: ['A tabela de posições', 'As matrizes de atenção e do MLP dentro de cada bloco', 'O vocabulário'],
    certa: 1,
    explicacao: 'Cada bloco tem cerca de 12·d² parâmetros. Dobrar d quadruplica o bloco; por isso modelos grandes são dominados pelos blocos.',
  },
  {
    pergunta: 'Um modelo de 7 bilhões de parâmetros em 16 bits ocupa uns…',
    opcoes: ['14 GB', '7 MB', '700 GB'],
    certa: 0,
    explicacao: '2 bytes por parâmetro × 7 bilhões = 14 GB. Em 4 bits, cerca de 3,5 GB: por isso a quantização é tão usada para rodar modelos em casa.',
  },
  {
    pergunta: 'O que transforma um modelo que completa texto num assistente que segue instruções?',
    opcoes: [
      'Só aumentar o tamanho',
      'Etapas extras de treino com exemplos de instruções e respostas, e com preferências humanas',
      'Um programa separado que traduz as respostas',
    ],
    certa: 1,
    explicacao: 'O pré-treino dá o conhecimento da língua; o ajuste fino com instruções e o ajuste por preferências dão o comportamento de assistente (capítulo 27).',
  },
]
</script>

# Do nosso modelo aos grandes

<span class="etiqueta">Parte 6 · Capítulo 31</span>

<p class="abertura">O modelo de histórias deste livro tem 5,85 milhões de
parâmetros. Os modelos de linguagem mais conhecidos têm dezenas ou centenas de
bilhões. A arquitetura é, no essencial, a mesma da Parte 5. O que muda é a
escala, e algumas etapas de treino depois do pré-treino.</p>

## A pergunta

**O que muda dos nossos modelos para os grandes?** Se a receita é a mesma,
por que um modelo grande responde perguntas difíceis e o nosso mal escreve uma
história de cinco frases?

## A intuição

::: tip Intuição: a mesma receita, outra cozinha
Um bolo caseiro e o bolo de uma fábrica usam farinha, ovos e forno. A fábrica
não tem uma receita mágica: tem fornos maiores, ingredientes em toneladas e
anos de ajustes finos no processo. Os modelos grandes são assim: mais
parâmetros, muito mais texto, muito mais computação, e várias etapas de
acabamento.
:::

## Mexa

Uma calculadora de tamanho de GPT. Os botões carregam configurações
publicadas: os dois modelos deste livro e três modelos da OpenAI cujos
tamanhos foram divulgados em artigos. Mexa nos controles para ver como cada
um pesa.

<Experimento titulo="Do tamanho de um livro ao tamanho de uma biblioteca" numero="31.1" alto>
  <Escala />
</Experimento>

Coisas para notar:

- No modelo de **histórias**, a tabela de embeddings é quase 20% dos
  parâmetros. No **GPT-3**, é menos de 0,4%: os blocos dominam.
- Dobrar os **números por vetor** quase quadruplica o modelo. Dobrar os
  **blocos**, só dobra.
- O **contexto** quase não muda o número de parâmetros (só a tabela de
  posições). O custo dele aparece na conta da atenção, que cresce com o
  quadrado do texto (capítulo 19).

## Na ponta do lápis

O GPT-2 pequeno tem 12 blocos, vetores de 768 números, 50.257 tokens e contexto
de 1.024. Pela fórmula do capítulo 23:

$$
\underbrace{12 \times 12 \times 768^2}_{\text{blocos}} + \underbrace{50.257 \times 768}_{\text{embeddings}} + \underbrace{1.024 \times 768}_{\text{posições}} + \dots \approx 124{,}4 \text{ milhões}
$$

que é exatamente o tamanho publicado. Gerar um token custa cerca de 2
operações por parâmetro: uns 250 milhões de operações. Um celular faz isso
dezenas de vezes por segundo.

## A fórmula

Duas regras práticas que ajudam a pensar em escala:

**Custo de treino.** Treinar $N$ parâmetros com $D$ tokens custa cerca de

$$
C \approx 6\, N\, D \ \text{operações}
$$

(2 para a ida, 4 para a volta do backpropagation, por parâmetro e por token).
O nosso modelo de histórias: $6 \times 5{,}85\text{M} \times 655\text{M}
\approx 2{,}3 \times 10^{16}$. O GPT-3: $6 \times 175\text{B} \times
300\text{B} \approx 3{,}2 \times 10^{23}$, mais de dez milhões de vezes mais.

**Leis de escala.** Pesquisas entre 2020 e 2022 mediram que a perda cai de
forma previsível, como uma potência, quando se aumentam parâmetros, dados e
computação juntos. Um resultado conhecido (o estudo "Chinchilla", de 2022)
sugere, para um orçamento fixo de computação, treinar com cerca de **20
tokens por parâmetro**. Modelos abertos mais recentes costumam usar bem mais
que isso, porque um modelo menor e mais treinado sai mais barato para usar
depois.

## Como o computador faz

O que os modelos grandes têm a mais, além do tamanho:

| | Este livro | Modelos grandes |
|---|---|---|
| Tokenizador | 4.096 tokens, só português | 50 mil a 250 mil tokens, muitas línguas e código |
| Contexto | 256 tokens | de milhares a mais de um milhão de tokens |
| Posição | tabela aprendida | rotações em Q e K, que se estendem melhor para textos longos |
| Dados | 1,4 milhão de histórias infantis | trilhões de tokens: páginas da web, livros, código, artigos |
| Treino | 1 GPU, 1 hora | milhares de GPUs, semanas ou meses |
| Depois do pré-treino | um ajuste fino com diálogos (capítulo 27) | ajuste com instruções, ajuste por preferências humanas, treino para usar ferramentas |
| Estrutura | todos os pesos usados a cada token | às vezes "misturas de especialistas": só uma parte dos MLPs é usada por token |

E o computador que roda tudo isso: modelos com dezenas de bilhões de
parâmetros não cabem numa GPU só. Os pesos são divididos entre várias, e cada
token passa por elas em sequência ou em paralelo.

## Onde a analogia falha

::: warning Onde a analogia falha
- **"Só escala" é simplificar.** Dados bem escolhidos e limpos, ajustes na
  arquitetura e as etapas depois do pré-treino fazem muita diferença. Dois
  modelos do mesmo tamanho podem ser muito diferentes.
- **Mais não é sempre melhor.** Modelos pequenos, bem treinados para uma
  tarefa estreita, muitas vezes vencem modelos gigantes de uso geral naquela
  tarefa, e custam uma fração para rodar.
- **Muitos tamanhos não são públicos.** Para vários modelos comerciais, as
  empresas não divulgam parâmetros nem dados. Por isso a calculadora usa só
  modelos com números publicados.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Grandes ou pequenos, os modelos de linguagem erram de jeitos parecidos, e
pelos mesmos motivos. O [capítulo 32](./32-limites-e-proximos-passos) mostra
os principais limites, e um truque que ajuda muito.
:::

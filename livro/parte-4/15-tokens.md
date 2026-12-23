<script setup>
const perguntas = [
  {
    pergunta: 'Por que não usar uma palavra inteira como token, sempre?',
    opcoes: [
      'Porque palavras são longas demais para o computador',
      'Porque o vocabulário ficaria enorme e qualquer palavra nova, com erro de digitação ou de outra língua, ficaria sem representação',
      'Porque as redes só aceitam letras',
    ],
    certa: 1,
    explicacao: 'Com pedaços de palavra, um vocabulário de poucos milhares de tokens cobre qualquer texto: o que não existe inteiro é montado com pedaços.',
  },
  {
    pergunta: 'No BPE, qual par vira o próximo token?',
    opcoes: ['O par mais raro', 'O par de caracteres em ordem alfabética', 'O par de símbolos vizinhos que mais aparece no texto de treino'],
    certa: 2,
    explicacao: 'A cada passo, o BPE conta os pares vizinhos e funde o mais frequente num símbolo novo.',
  },
  {
    pergunta: 'Um modelo tem contexto de 256 tokens. Com o tokenizador de histórias, isso dá mais ou menos quantas palavras?',
    opcoes: ['256', 'Uns 180 a 200', '1.000'],
    certa: 1,
    explicacao: 'Palavras comuns viram um token só (com o espaço); palavras raras viram vários. Em português simples, a média fica entre 1,2 e 1,4 token por palavra.',
  },
]
</script>

# Tokens

<span class="etiqueta">Parte 4 · Capítulo 15</span>

<p class="abertura">Uma rede neural só entende números. Antes de ler uma frase,
ela precisa cortá-la em pedaços e trocar cada pedaço por um número. Esses
pedaços são os <strong>tokens</strong>, e o jeito de cortar muda bastante o que o
modelo consegue fazer.</p>

## A pergunta

**Como transformar texto em pedaços que a rede entende?** Poderíamos usar uma
letra por pedaço, ou uma palavra por pedaço. As duas ideias têm problemas.
Este capítulo mostra o meio-termo que todos os modelos de linguagem usam.

## A intuição

::: tip Intuição: peças de Lego
Com peças de Lego de um tamanho só, as minúsculas, dá para montar qualquer
coisa, mas leva uma eternidade. Com peças enormes já prontas (um carro
inteiro, uma casa inteira), monta-se rápido, mas só o que já existe.

O tokenizador escolhe um conjunto de peças de tamanhos variados: as
combinações mais comuns ("que", "ção", " menina") viram uma peça só; o
resto é montado com peças menores, até letras isoladas.
:::

## Mexa

Digite qualquer coisa. Cada cor é um token; o ponto (·) marca um espaço, e o ↵,
uma quebra de linha.

<Experimento titulo="Cortando o texto" numero="15.1">
  <TokenizadorVivo />
</Experimento>

Experimente:

- uma palavra comum ("menina") e uma rara ("otorrinolaringologista");
- a mesma palavra com e sem espaço antes;
- um erro de digitação ("menjna"): nada quebra, só sai em mais pedaços;
- trocar para o tokenizador de **música**: ali, cada caractere é um token.

## Como o vocabulário é escolhido

O algoritmo se chama **BPE** (*Byte Pair Encoding*, codificação por pares).
Ele começa com cada caractere como um símbolo e repete:

1. conta, no texto de treino, todos os pares de símbolos vizinhos;
2. funde o par mais frequente num símbolo novo;
3. volta ao passo 1.

Arraste o controle para treinar um BPE com 150 histórias, aqui mesmo:

<Experimento titulo="O BPE aprendendo as peças" numero="15.2">
  <BPEaoVivo />
</Experimento>

As primeiras fusões costumam juntar um espaço com uma letra comum, ou
terminações frequentes. Com algumas centenas de fusões, as palavras mais
usadas já viram um token só, e a frase encolhe pela metade.

## Na ponta do lápis

Imagine um texto minúsculo: "pato pato rato". Pares de vizinhos dentro das
palavras, contados nas três palavras:

| Par | Vezes |
|---|---|
| a + t | 3 |
| t + o | 3 |
| p + a | 2 |
| r + a | 1 |

Empate entre "at" e "to"; digamos que vença "at". As palavras viram
`p·at·o`, `p·at·o`, `r·at·o`. Recontando: "at + o" aparece 3 vezes e vira
`ato`. Depois, "p + ato" aparece 2 vezes e vira `pato`. Com três fusões, "pato"
é um token só, e "rato" fica em dois: `r` e `ato`.

## A fórmula

Não há fórmula, há duas tabelas:

- o **vocabulário**: a lista de todos os tokens, cada um com um número (o
  **id**);
- as **fusões**, em ordem de prioridade.

Para tokenizar um texto novo, o modelo aplica as fusões na mesma ordem em que
foram aprendidas. A saída é uma lista de ids, por exemplo:

$$
\text{"Era uma vez"} \;\longrightarrow\; [\,612,\ 389,\ 1.045\,]
$$

(os números exatos dependem do tokenizador).

## Como o computador faz

O tokenizador deste livro faz isso em duas etapas:

1. **Pré-corte**: uma expressão regular separa o texto em palavras (cada uma
   com o espaço da frente), números (um dígito por vez), pontuação e quebras
   de linha. As fusões nunca atravessam essas fronteiras.
2. **Fusões**: dentro de cada pedaço, aplica a fusão de maior prioridade
   disponível, e repete até não haver mais nenhuma.

Como as mesmas palavras se repetem muito, o resultado de cada palavra fica
guardado num cache, e o tokenizador quase nunca refaz a conta.

Um detalhe que importa mais adiante: o modelo de histórias usa 4.096 tokens.
A última camada dele precisa dar uma probabilidade para **cada** um, a cada
palavra gerada. Um vocabulário maior representa o texto em menos tokens, mas
deixa essa camada mais cara.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Tokens não são sílabas.** O BPE não sabe gramática; corta pelo que é
  frequente. "Comeram" pode virar "com" + "eram".
- **Cada língua paga um preço.** Um tokenizador treinado em inglês corta
  português em mais pedaços, e o modelo "lê" menos texto no mesmo contexto.
  O deste livro foi treinado em português, por isso é eficiente aqui.
- **Números são estranhos.** Como os dígitos são separados um a um, fazer
  contas exige que o modelo aprenda a combinar dígitos, e modelos pequenos
  quase não conseguem.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Um id é só um número de etiqueta: o token 612 não é "maior" que o 389, nem
"parecido" com o 613. Para a rede trabalhar com significado, cada token
precisa virar um vetor. É o [capítulo 16](./16-embeddings).
:::

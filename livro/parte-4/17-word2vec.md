<script setup>
const perguntas = [
  {
    pergunta: 'Qual é a tarefa que o word2vec (skip-gram) usa para aprender?',
    opcoes: [
      'Traduzir palavras',
      'Dada uma palavra, adivinhar quais palavras aparecem perto dela',
      'Contar quantas letras cada palavra tem',
    ],
    certa: 1,
    explicacao: 'O treino é um jogo de adivinhar vizinhos. Os vetores são um subproduto: palavras com vizinhos parecidos acabam com vetores parecidos.',
  },
  {
    pergunta: 'Por que "gato" e "cachorro" terminam próximos no mapa?',
    opcoes: ['Porque têm letras em comum', 'Porque aparecem cercados pelas mesmas palavras ("o ___ comeu", "abraçou o ___")', 'Porque alguém os rotulou como animais'],
    certa: 1,
    explicacao: 'Ninguém disse que são animais. Eles dividem contextos, e é isso que o treino aproxima.',
  },
  {
    pergunta: 'Para que servem os exemplos negativos?',
    opcoes: [
      'Para o modelo aprender a separar: além de aproximar vizinhos reais, afasta pares sorteados ao acaso',
      'Para deixar os números negativos',
      'Para apagar palavras raras',
    ],
    certa: 0,
    explicacao: 'Sem negativos, a solução mais fácil seria colocar todas as palavras no mesmo ponto. Os negativos empurram as palavras sem relação para longe.',
  },
]
</script>

# De onde vêm os embeddings

<span class="etiqueta">Parte 4 · Capítulo 17</span>

<p class="abertura">"Diga-me com quem andas e te direi quem és." Esse ditado é,
literalmente, o algoritmo que deu origem aos embeddings. Uma palavra é
conhecida pelas companhias que tem.</p>

## A pergunta

**Quem decide onde cada palavra mora no mapa?** Escrever à mão as coordenadas
de milhares de palavras seria impossível e arbitrário. Precisamos de uma tarefa
que obrigue a rede a descobrir as coordenadas sozinha, a partir de texto comum.

## A intuição

::: tip Intuição: diga-me com quem andas
Você nunca viu a palavra "quokka". Mas lê: "o quokka pulou no mato", "o
quokka comeu folhas", "tiramos uma foto com o quokka". Sem dicionário, você
já sabe que é um bicho, pequeno, provavelmente fofo.

O **word2vec** faz isso em escala: ajusta o vetor de cada palavra para que ele
seja bom em prever as palavras que costumam aparecer em volta.
:::

## Mexa

Um corpus pequeno, com frases como "o gato comeu o bolo" e "a menina viu o
pato no parque". Cada palavra começa num lugar sorteado do plano. Aperte
**Treinar** e veja o que acontece.

<Experimento titulo="As palavras se agrupando" numero="17.1" alto>
  <Word2VecVivo />
</Experimento>

Os grupos aparecem sem que o algoritmo conheça as categorias: as cores na
tela são só para você conferir. Bichos ficam com bichos porque "comem",
"correm" e são "abraçados"; comidas ficam com comidas porque "são comidas" e
"são gostosas". Clique em **Embaralhar de novo**: o desenho final muda, mas os
grupos se formam de novo.

## Na ponta do lápis

Pegue a frase "o gato comeu o bolo", com janela 2 (olhar duas palavras para
cada lado), ignorando "o":

| Palavra do meio | Vizinhos |
|---|---|
| gato | comeu, bolo |
| comeu | gato, bolo |
| bolo | gato, comeu |

Cada linha vira pares de treino: (gato, comeu), (gato, bolo) e assim por
diante. Para cada par verdadeiro, o treino também sorteia alguns pares falsos,
como (gato, azul), que devem ser rejeitados.

A pergunta que o modelo responde para cada par é: "estas duas palavras
aparecem juntas?". A resposta é a sigmoide do produto escalar dos vetores: alta
se eles apontam para o mesmo lado.

## A fórmula

Cada palavra tem dois vetores: $w$ (quando está no meio) e $c$ (quando é
vizinha). Para um par verdadeiro $(a, b)$ e $k$ pares falsos $(a, n_j)$:

$$
\text{perda} = -\ln \sigma(w_a \cdot c_b) \;-\; \sum_{j=1}^{k} \ln \sigma(-\,w_a \cdot c_{n_j})
$$

O primeiro termo puxa $w_a$ e $c_b$ para a mesma direção; o segundo empurra
$w_a$ para longe dos falsos. A descida do gradiente faz o resto. No fim, os
vetores $w$ são os embeddings.

Nos modelos de linguagem, como o GPT da Parte 5, não há treino separado de
embeddings: a tabela é só mais uma camada, ajustada junto com todo o resto
para prever a próxima palavra. A ideia de fundo é a mesma: o contexto define o
vetor.

## Como o computador faz

O experimento acima treina **direto em duas dimensões**, para dar para ver.
A cada quadro da animação, sorteia 300 pares do corpus, calcula 4 produtos
escalares por par (1 verdadeiro e 3 falsos) e atualiza os vetores. Em poucos
segundos, são centenas de milhares de pares.

O mapa do capítulo 16 foi feito do mesmo jeito, mas com 48 dimensões, cerca de
900 mil histórias e menos de uma hora de CPU. Duas dimensões são pouco para
representar bem muitas palavras; com 48, sobra espaço para "gato" estar perto
de "cachorro" numa direção e perto de "miau" em outra.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Andar junto não é ser igual.** "Quente" e "frio" andam nas mesmas
  frases e terminam vizinhos. O word2vec não sabe distinguir opostos.
- **Os vieses do texto viram geometria.** Se as histórias falam mais de
  meninas cozinhando e meninos jogando bola, o mapa aprende essa associação.
  Embeddings refletem os dados, inclusive os preconceitos.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Temos tokens e vetores. Falta o objetivo de todo modelo de linguagem:
continuar o texto. No [capítulo 18](./18-proxima-palavra), um teclado de
celular de verdade e um GPT disputam a próxima palavra.
:::

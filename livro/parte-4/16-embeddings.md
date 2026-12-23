<script setup>
const perguntas = [
  {
    pergunta: 'O que é um embedding?',
    opcoes: ['O id do token', 'Um vetor de números que representa o token, aprendido no treino', 'A frequência da palavra no texto'],
    certa: 1,
    explicacao: 'O id é só a etiqueta. O embedding é a linha da tabela que o id aponta: um vetor que a rede ajusta durante o treino.',
  },
  {
    pergunta: 'Duas palavras têm cosseno 0,95 entre seus vetores. O que isso sugere?',
    opcoes: ['São usadas em contextos muito parecidos', 'Têm a mesma quantidade de letras', 'Nunca aparecem juntas'],
    certa: 0,
    explicacao: 'Vetores quase na mesma direção indicam palavras que aparecem em situações parecidas no texto de treino.',
  },
  {
    pergunta: 'A tabela de embeddings do modelo de histórias tem 4.096 tokens e 256 números por token. Quantos parâmetros ela tem?',
    opcoes: ['4.352', '1.048.576', '256'],
    certa: 1,
    explicacao: '4.096 × 256 = 1.048.576, cerca de 18% de todos os parâmetros do modelo.',
  },
]
</script>

# Embeddings

<span class="etiqueta">Parte 4 · Capítulo 16</span>

<p class="abertura">Depois do tokenizador, " gato" (com o espaço) é o número 839. Mas esse
número não diz nada: não está perto de "cachorro" nem longe de "parede". O
embedding transforma cada token num ponto de um mapa onde a distância tem
significado.</p>

## A pergunta

**Como uma palavra vira um número com significado?** Precisamos de uma
representação em que palavras parecidas fiquem parecidas, para que o que a rede
aprende sobre "gato" valha um pouco para "cachorro" também.

## A intuição

::: tip Intuição: um mapa das palavras
Imagine um mapa onde cada palavra é uma cidade. Palavras de bichos ficam numa
região; de comidas, em outra; de cores, em outra. Dentro da região dos bichos,
"gato" fica pertinho de "cachorro" e um pouco mais longe de "elefante".

O endereço de uma palavra nesse mapa é o seu **embedding**: uma lista de
coordenadas. Num mapa de papel bastam duas; os modelos usam dezenas ou
centenas.
:::

## Mexa

Este é um mapa real, com 2.500 palavras das histórias usadas no treino. Cada
palavra tem 48 coordenadas; para caber na tela, elas foram projetadas em duas
dimensões, mantendo perto o que estava perto. Procure uma palavra, aproxime e
arraste.

<Experimento titulo="O mapa das palavras" numero="16.1" alto>
  <MapaPalavras />
</Experimento>

Coisas para tentar:

- Procure **gato**, **sorvete**, **correu**, **vermelho**, **dragão**. Veja
  quem são os vizinhos: bichos com bichos, doces com doces, verbos de
  movimento com verbos de movimento.
- Nas contas, o exemplo é **rei − homem + mulher**: "o que está para mulher
  assim como rei está para homem?". A resposta do mapa é **rainha**, com
  cosseno 0,96. Ninguém ensinou isso: a diferença entre "homem" e "mulher"
  virou uma direção no espaço, e somar essa direção a "rei" leva perto de
  "rainha".
- Tente **menino − menina + rainha**, ou **cachorro − cachorrinho +
  gatinho**. As contas nem sempre funcionam: o mapa foi feito com histórias
  infantis, não com o português inteiro.
- As 40 palavras mais comuns ("o", "e", "mãe", "menino"...) ficaram de fora:
  aparecem em quase todo contexto e acabam no meio de tudo.

## Na ponta do lápis

Imagine embeddings de 2 números, à mão:

| Palavra | Coordenadas |
|---|---|
| gato | (0,9; 0,1) |
| cachorro | (0,8; 0,2) |
| bolo | (0,1; 0,9) |

Cosseno entre gato e cachorro (capítulo 5):

$$
\frac{0{,}9 \times 0{,}8 + 0{,}1 \times 0{,}2}{\sqrt{0{,}82}\,\sqrt{0{,}68}} = \frac{0{,}74}{0{,}906 \times 0{,}825} \approx 0{,}99
$$

Entre gato e bolo: $\frac{0{,}09 + 0{,}09}{0{,}906 \times 0{,}906} \approx 0{,}22$.

Gato e cachorro apontam quase na mesma direção; gato e bolo, não.

## A fórmula

A tabela de embeddings é uma matriz $E$ com uma linha por token:

$$
E \in \mathbb{R}^{V \times d}
$$

com $V$ tokens no vocabulário e $d$ números por token. Para o token de id $i$,
o embedding é simplesmente a linha $i$:

$$
\text{embedding}(i) = E_{i,:}
$$

Não há conta, só uma consulta à tabela. E a semelhança entre dois embeddings
é o cosseno:

$$
\text{sim}(a, b) = \frac{a \cdot b}{|a|\,|b|}
$$

## Como o computador faz

Pegar o embedding é ler 256 números seguidos na memória, a partir da posição
$i \times 256$. É a operação mais barata do modelo inteiro.

Mas a tabela é grande: no modelo de histórias, 4.096 × 256 ≈ 1 milhão de
números. Esse modelo usa um truque comum: a **mesma** tabela serve na entrada
(token → vetor) e na saída (vetor → nota para cada token). Na saída, a nota de
cada token é o produto escalar do vetor final com o embedding daquele token:
"o quanto o que eu quero dizer se parece com cada palavra". Isso economiza um
milhão de parâmetros.

Para a busca de vizinhos no mapa acima, a página calcula o cosseno da palavra
escolhida com as 2.500 palavras: 2.500 produtos escalares de 48 números, umas
120 mil multiplicações, em menos de um milésimo de segundo.

É o algoritmo dos k vizinhos mais próximos, do
[capítulo 13](../parte-3/13-overfitting#um-modelo-que-so-guarda-exemplos-os-k-vizinhos),
com o cosseno no lugar da régua. A diferença é o que ele procura: lá, os
vizinhos votavam numa classe; aqui, os vizinhos são a resposta.

## Onde a analogia falha

::: warning Onde a analogia falha
- **O mapa 2D engana um pouco.** Projetar 48 dimensões em 2 sempre distorce.
  Duas palavras podem parecer próximas no desenho e ter cosseno baixo. Confie
  na lista de vizinhos, que usa os 48 números.
- **Parecido não é sinônimo.** "Subiu" e "desceu" têm cosseno 0,86 neste mapa,
  porque aparecem nos mesmos lugares ("o gato ___ da árvore"). O mapa mede
  contexto, não significado.
- **Num LLM, o embedding é só o começo.** O vetor de "manga" é o mesmo em
  "manga da camisa" e "manga madura". Quem resolve isso é a atenção, na
  Parte 5.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Ninguém escreveu as coordenadas desse mapa. Elas foram aprendidas. Como uma
rede descobre que "gato" e "cachorro" são parecidos sem que ninguém diga? A
resposta está no [capítulo 17](./17-word2vec).
:::

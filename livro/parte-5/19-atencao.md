<script setup>
const perguntas = [
  {
    pergunta: 'O que a atenção faz com o vetor de uma palavra?',
    opcoes: [
      'Apaga o vetor e o substitui por um novo',
      'Mistura nele informação das outras palavras, com mais peso para as mais relevantes',
      'Ordena as palavras em ordem alfabética',
    ],
    certa: 1,
    explicacao: 'O resultado é uma média ponderada: cada palavra contribui conforme o peso que recebeu.',
  },
  {
    pergunta: 'Os pesos de atenção de uma palavra, somados, dão quanto?',
    opcoes: ['Depende da frase', '100% (eles vêm de um softmax)', 'Zero'],
    certa: 1,
    explicacao: 'O softmax transforma as notas em proporções que somam 1, como no capítulo 9.',
  },
  {
    pergunta: 'O que acontece com a temperatura bem baixa no experimento?',
    opcoes: ['A palavra olha quase só para a mais parecida com ela', 'Todas as palavras recebem o mesmo peso', 'Nada muda'],
    certa: 0,
    explicacao: 'Dividir as notas por um número pequeno aumenta as diferenças; o softmax vira quase uma escolha única.',
  },
]
</script>

# Por que atenção

<span class="etiqueta">Parte 5 · Capítulo 19</span>

<p class="abertura">"Peguei a manga da camisa." "Comi a manga madura." A
palavra é a mesma, o embedding é o mesmo, e o sentido é outro. Para entender
uma palavra, é preciso olhar em volta. A atenção é o jeito de cada palavra
olhar em volta.</p>

## A pergunta

**Como saber de qual "manga" a frase está falando?** No capítulo 16, cada
token ganhou um vetor fixo. "Manga" tem o mesmo vetor em qualquer frase. Falta
um mecanismo que ajuste esse vetor conforme o contexto.

## A intuição

::: tip Intuição: perguntar à sala
Imagine que cada palavra da frase é uma pessoa numa sala. "Manga" está em
dúvida: é roupa ou fruta? Ela olha para as outras e presta mais atenção em
quem parece ter a ver com ela. Se "camisa" está na sala, "manga" escuta
"camisa" e sai dali um pouco mais "roupa".

Ninguém é ignorado por completo: cada um contribui com uma fração. Mas as
frações dependem de quanto cada pessoa parece relevante.
:::

## Mexa

Os vetores aqui têm três números: o quanto a palavra tem de **roupa**, de
**fruta** e de **ação**. "Manga" começa no meio: (0,5; 0,5; 0).

<Experimento titulo="Manga de camisa ou manga madura?" numero="19.1">
  <AtencaoManga />
</Experimento>

Troque de frase e veja o ponto roxo andar para um lado ou para o outro. O
ponto cinza é a "manga" sozinha, que nunca sai do meio.

Depois, clique em outras palavras. "Camisa" também olha em volta, mas já sabe
o que é: muda pouco.

## Na ponta do lápis

Frase: "peguei a manga da camisa". Para a palavra **manga**, $(0{,}5;\ 0{,}5;\ 0)$:

1. **Notas**: o produto escalar de manga com cada palavra.

| Palavra | Vetor | Nota com manga |
|---|---|---|
| peguei | (0; 0; 1) | 0 |
| a | (0,1; 0,1; 0,1) | 0,1 |
| manga | (0,5; 0,5; 0) | 0,5 |
| da | (0,1; 0,1; 0) | 0,1 |
| camisa | (1; 0; 0) | 0,5 |

2. **Pesos**: softmax das notas (com temperatura 1, as notas são usadas como
   estão). $e^0 = 1$, $e^{0{,}1} \approx 1{,}105$, $e^{0{,}5} \approx 1{,}649$.
   A soma é $1 + 1{,}105 + 1{,}649 + 1{,}105 + 1{,}649 = 6{,}508$. Manga e
   camisa recebem $1{,}649 / 6{,}508 \approx 25\%$ cada.

3. **Mistura**: a soma dos vetores, cada um multiplicado pelo seu peso. O
   componente "roupa" ganha os 25% de camisa inteiros; o componente "fruta" não
   ganha nada parecido. Resultado: manga puxa para roupa.

## A fórmula

Para a palavra $i$, com vetores $x_1, \dots, x_n$ na frase:

$$
\text{nota}_{ij} = x_i \cdot x_j \qquad
\alpha_{ij} = \text{softmax}_j(\text{nota}_{ij}) \qquad
\text{saída}_i = \sum_{j} \alpha_{ij}\, x_j
$$

Em palavras: compare, transforme em proporções, misture. A saída tem o mesmo
tamanho da entrada, então dá para empilhar várias camadas assim.

## Como o computador faz

Para uma frase de $n$ palavras, cada uma compara com todas: são $n \times n$
produtos escalares. Com 5 palavras, 25; com 256 tokens, 65.536 por camada e por
cabeça. Por isso o contexto dos modelos tem limite: dobrar o texto quadruplica
essa conta.

Esses produtos são independentes entre si. Uma GPU faz milhares ao mesmo tempo,
como uma única multiplicação de matrizes (capítulo 6). Foi essa facilidade de
paralelizar que fez a atenção substituir as redes anteriores, que liam uma
palavra de cada vez.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Ninguém escolheu os eixos "roupa" e "fruta".** No modelo real, os
  vetores têm 256 números sem nome, e o que cada direção significa é
  aprendido.
- **Comparar o vetor bruto é pouco.** Aqui, manga compara a si mesma com as
  outras usando o próprio vetor. Isso é limitado: "manga" não quer encontrar
  palavras parecidas com ela, quer encontrar palavras que **esclareçam** o
  sentido dela. O próximo capítulo separa essas funções.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
O que uma palavra procura não é o mesmo que ela oferece. No
[capítulo 20](./20-qkv), cada token ganha três vetores: uma **pergunta**, uma
**etiqueta** e um **conteúdo**.
:::

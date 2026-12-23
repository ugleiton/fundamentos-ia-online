<script setup>
const perguntas = [
  {
    pergunta: 'O que é o atalho residual?',
    opcoes: [
      'Somar a saída de cada peça ao vetor que entrou nela, em vez de substituí-lo',
      'Pular a atenção quando a frase é curta',
      'Uma forma de compactar o modelo',
    ],
    certa: 0,
    explicacao: 'x ← x + atenção(x). Cada peça acrescenta uma correção; a informação original segue em frente.',
  },
  {
    pergunta: 'Qual parte do bloco deixa os tokens trocarem informação entre si?',
    opcoes: ['O MLP', 'A atenção', 'A normalização'],
    certa: 1,
    explicacao: 'O MLP e a normalização trabalham em cada token separadamente. Só a atenção mistura posições.',
  },
  {
    pergunta: 'Desligar um bloco do meio costuma estragar menos o texto do que desligar o atalho residual. Por quê?',
    opcoes: [
      'Porque blocos do meio não fazem nada',
      'Porque, com o residual, os outros blocos ainda recebem o vetor original; sem ele, cada bloco destrói o que veio antes',
      'É coincidência',
    ],
    certa: 1,
    explicacao: 'O residual é a "estrada principal". Os blocos só fazem desvios e voltam para ela. Tirar a estrada desmonta tudo.',
  },
]
</script>

# O bloco Transformer

<span class="etiqueta">Parte 5 · Capítulo 23</span>

<p class="abertura">Atenção para os tokens conversarem, uma pequena rede para
cada um pensar, e um atalho que mantém tudo de pé. Juntas, essas peças formam
um bloco. Empilhe seis e você tem o modelo deste livro; empilhe cem, e tem
os grandes.</p>

## A pergunta

**Como as peças se encaixam?** Já vimos a atenção (capítulos 19 a 22) e a rede
de camadas (Parte 2). Falta o jeito de ligá-las para que uma pilha profunda
continue treinável.

## A intuição

::: tip Intuição: a esteira com estações
Pense numa esteira de fábrica. Cada token é uma peça passando por ela. Em
cada estação:

1. **Atenção**: a peça olha as outras da esteira e pega o que precisar.
2. **MLP**: a peça é trabalhada sozinha, com o que coletou.

Cada estação **acrescenta** algo à peça, sem trocá-la por outra. Esse
acréscimo é o **atalho residual**: a esteira continua levando a peça original,
e cada estação só soma uma correção.
:::

## Mexa

O caminho dentro de um bloco. Passe o mouse ou toque em cada peça.

<Experimento titulo="Dentro de um bloco" numero="23.1">
  <DiagramaBloco />
</Experimento>

Agora, o modelo de histórias de verdade, com seis blocos. Desligue blocos ou o
atalho residual e gere a continuação.

<Experimento titulo="Desmontando o modelo" numero="23.2" alto>
  <BlocoGPT />
</Experimento>

Tente, nesta ordem:

1. tudo ligado: o texto de referência;
2. desligue só o bloco 6, depois só o 3: o texto piora, mas ainda lembra
   português;
3. desligue só o bloco 1: costuma piorar bem mais (os primeiros blocos fazem
   trabalho de base);
4. desligue o **atalho residual**: o texto vira lixo, e o tamanho do vetor
   despenca ou explode.

## Na ponta do lápis

Um vetor de 2 números, $x = (1;\ 2)$, passa por um bloco. Suponha que a
atenção devolve $(0{,}3;\ -0{,}1)$ e o MLP devolve $(-0{,}2;\ 0{,}4)$.

Com o atalho residual:

$$
x \to (1;\ 2) + (0{,}3;\ -0{,}1) = (1{,}3;\ 1{,}9) \to (1{,}3;\ 1{,}9) + (-0{,}2;\ 0{,}4) = (1{,}1;\ 2{,}3)
$$

A informação original $(1;\ 2)$ continua lá, levemente ajustada. Sem o atalho,
$x$ viraria só $(-0{,}2;\ 0{,}4)$: o que entrou se perde.

## A fórmula

Um bloco, para o vetor $x$ de cada token:

$$
\begin{aligned}
x &\leftarrow x + \text{Atenção}(\text{LN}(x)) \\
x &\leftarrow x + \text{MLP}(\text{LN}(x))
\end{aligned}
$$

LN é a normalização de camada (*layer norm*): subtrai a média dos 256
números, divide pelo desvio padrão e aplica uma escala e um deslocamento
aprendidos. O MLP é

$$
\text{MLP}(x) = W_2\, \text{GELU}(W_1 x + b_1) + b_2
$$

com $W_1$ de 256 → 1.024 e $W_2$ de 1.024 → 256. A GELU é uma ReLU
arredondada (capítulo 3).

O modelo completo: embedding + posição, seis blocos, uma última
normalização e o produto com a tabela de embeddings para obter as notas de cada
token do vocabulário.

## Como o computador faz

Onde ficam os 5,85 milhões de parâmetros do modelo de histórias:

| Peça | Conta | Parâmetros |
|---|---|---|
| Embeddings de token | 4.096 × 256 | 1.048.576 |
| Embeddings de posição | 256 × 256 | 65.536 |
| Atenção, por bloco | 256 × 768 + 256 × 256 (+ vieses) | 263.168 |
| MLP, por bloco | 256 × 1.024 + 1.024 × 256 (+ vieses) | 525.568 |
| Normalizações, por bloco | 4 × 256 | 1.024 |
| 6 blocos | 6 × 789.760 | 4.738.560 |
| Normalização final | 2 × 256 | 512 |
| **Total** | | **5.853.184** |

Repare que o MLP tem o dobro dos parâmetros da atenção. Em modelos grandes, a
proporção é parecida: a maior parte do "conhecimento" fica nos MLPs.

Para cada token gerado, o computador faz cerca de 2 multiplicações por
parâmetro: uns 12 milhões de operações. Um celular faz isso em poucos
milésimos de segundo.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Os blocos não têm funções definidas.** Dizer que "o bloco 1 faz
  gramática" é simplificar. A divisão de trabalho é aprendida e confusa.
- **Desligar não é medir importância.** Um bloco pode parecer dispensável
  porque outro compensa. Os experimentos de "desligar" dão pistas, não
  respostas.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Todas as peças estão no lugar. No [capítulo 24](./24-raio-x), passamos uma
frase pelo modelo inteiro e olhamos cada etapa: tokens, atenção, o palpite se
formando bloco a bloco, e a resposta final.
:::

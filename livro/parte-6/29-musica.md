<script setup>
const perguntas = [
  {
    pergunta: 'O modelo de música é diferente do modelo de histórias em quê?',
    opcoes: [
      'Usa outra arquitetura, feita para som',
      'Mesma arquitetura GPT; muda o texto de treino (melodias em notação ABC) e o tokenizador (um caractere por token)',
      'Ele ouve áudio',
    ],
    certa: 1,
    explicacao: 'Para o GPT, música em ABC é só mais um texto. Ele aprende a prever o próximo caractere, exatamente como antes.',
  },
  {
    pergunta: 'Em M:6/8 com L:1/8, quanto deve somar cada compasso, em unidades de L?',
    opcoes: ['6', '8', '3'],
    certa: 0,
    explicacao: 'O compasso dura 6/8 de semibreve; cada unidade é 1/8. Logo, (6/8) ÷ (1/8) = 6 unidades: por exemplo, "def gfe" ou "d2A FDD".',
  },
  {
    pergunta: 'O modelo acerta a duração dos compassos em cerca de 90% dos casos. Como ele "sabe" contar tempos?',
    opcoes: [
      'Alguém programou a regra de contagem',
      'Ele não conta como nós: aprendeu, de 200 mil exemplos, quais sequências de caracteres costumam aparecer entre duas barras',
      'É sorte',
    ],
    certa: 1,
    explicacao: 'Ninguém ensinou a regra. Prever bem o próximo caractere exige, na prática, respeitar a métrica, e a rede aprendeu isso dos dados.',
  },
]
</script>

# Laboratório: música

<span class="etiqueta">Parte 6 · Capítulo 29</span>

<p class="abertura">Uma melodia pode ser escrita como texto. Se pode ser
escrita como texto, um modelo de linguagem pode aprender a continuá-la. Este
capítulo usa a mesma receita do modelo de histórias, com um alfabeto de
notas, e o modelo resultante compõe no seu navegador.</p>

## A pergunta

**Uma rede de texto consegue compor?** Não temos uma arquitetura nova para
música. Temos o GPT da Parte 5. A pergunta é se o mesmo mecanismo, só trocando
os dados, aprende ritmo, tonalidade e forma.

## A intuição

::: tip Intuição: partitura é texto
Músicos tradicionais da Irlanda e da Escócia trocam melodias há décadas numa
notação de texto chamada **ABC**: `d2e fed` quer dizer "ré longo, mi, fá, mi,
ré". Uma linha de cabeçalho diz o compasso e a tonalidade, e barras `|`
separam os compassos.

Para o modelo, isso é só uma sequência de caracteres, como uma história. Ele
aprende que depois de `|` vem uma nota, que depois de muitas notas vem outra
`|`, e quantas notas cabem entre duas barras.
:::

## Mexa

Primeiro, uma melodia de verdade, do conjunto usado no treino. O texto e a
partitura são a mesma coisa; ao tocar, a nota da vez acende nos dois.

<Experimento titulo="Uma melodia como texto" numero="29.1" alto>
  <MelodiaComoTexto />
</Experimento>

Como ler o texto, na versão simplificada que o modelo aprendeu:

| Símbolo | Significado |
|---|---|
| `L:1/8` | a unidade de tempo é a colcheia |
| `M:6/8` | fórmula de compasso |
| `K:D` | tonalidade (Ré maior) |
| `C D E ... B` | notas na oitava do meio; minúsculas (`c d e`) uma oitava acima |
| `,` e `'` | uma oitava abaixo / acima |
| `2`, `3`, `/` | duração: dobro, triplo, metade da unidade |
| `^` `_` `=` | sustenido, bemol, bequadro |
| `\|` `:\|` `\|:` | barra de compasso e repetições |

Agora, o modelo compõe. Escolha um tipo de dança, ajuste a temperatura e
clique em **Compor**. No fim, o programa confere cada compasso.

<Experimento titulo="O modelo compõe" numero="29.2" alto>
  <Compositor />
</Experimento>

## Na ponta do lápis

Melodia em `M:6/8`, `L:1/8`. Cada compasso precisa somar 6 unidades:

| Compasso | Conta | Total |
|---|---|---|
| `def gfe` | 1+1+1+1+1+1 | 6 ✓ |
| `d2A FDD` | 2+1+1+1+1 | 6 ✓ |
| `d3 d2` | 3+2 | 5 ✗ |
| `(3ABc d/e/f` | em `M:2/4`: tercina = 3 notas no tempo de 2 → 2; mais ½+½+1 | 4 ✓ |

O conferidor do experimento faz exatamente essas contas, para cada compasso
do meio da música (o primeiro e o último costumam ser incompletos de propósito,
como anacruse).

## A fórmula

Nada de novo: a mesma probabilidade do capítulo 18, agora sobre caracteres
ABC.

$$
P(c_{t+1} \mid c_1, \dots, c_t)
$$

O que muda é a escala:

| | Histórias | Música |
|---|---|---|
| Tokens | 4.096 (BPE) | 71 (um por caractere) |
| Contexto | 256 tokens | 512 caracteres |
| Vetores | 256 números | 192 números |
| Blocos × cabeças | 6 × 8 | 6 × 6 |
| Parâmetros | 5,85 milhões | 2,78 milhões |
| Dados | 1,4 milhão de histórias | 213 mil melodias (55 milhões de caracteres) |

Por que um caractere por token? A notação ABC tem poucos símbolos, e quase
todos carregam significado sozinhos. Juntar `d2` num token esconderia do
modelo que é "ré" mais "dobro".

## Como o computador faz

O treino levou cerca de 33 minutos numa GPU T4, com 20.000 passos. A perda
de validação caiu de 4,4 (chutando entre ~80 caracteres) para 0,62.

Para medir se o modelo aprendeu ritmo, o programa gerou 200 melodias e
conferiu os compassos. O resultado:

| | Compassos com a duração certa |
|---|---|
| Melodias reais (500 do conjunto de validação) | 88,5% |
| Melodias geradas pelo modelo | 90,1% |

O modelo erra **menos** que as melodias reais! Não porque seja melhor músico:
as reais têm ornamentos, ritmos pontuados e anacruses que o conferidor
simplificado não entende, e o modelo, mais conservador, usa menos esses
recursos.

No navegador, a partitura é desenhada por uma biblioteca de notação ABC
(abcjs), e o som vem de um sintetizador simples, feito com uma onda
triangular para cada nota. O tom de cada nota é

$$
f = 440 \times 2^{(n - 69)/12} \text{ Hz}
$$

onde $n$ é o número da nota no padrão MIDI (69 é o Lá central).

## Onde a analogia falha

::: warning Onde a analogia falha
- **O modelo nunca ouviu música.** Ele aprendeu símbolos, não sons. Uma
  melodia correta na métrica pode soar sem graça.
- **Compasso certo não é música boa.** O conferidor mede só uma regra
  simples. Frases musicais, repetição com variação e tensão e resolução são
  bem mais difíceis de medir, e o modelo pequeno acerta só parte delas.
- **O estilo é estreito.** O modelo aprendeu música tradicional irlandesa e
  escocesa, porque esse é o conjunto de dados. Pedir samba vai dar uma jiga.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Se música é texto, código também é, e tem uma vantagem: dá para testar se o
resultado funciona. O [capítulo 30](./30-codigo) treina um modelo que escreve
pequenas funções em Python e confere cada uma com testes.
:::

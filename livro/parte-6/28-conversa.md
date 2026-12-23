<script setup>
const perguntas = [
  {
    pergunta: 'Como o modelo "lembra" o que foi dito antes na conversa?',
    opcoes: [
      'Ele guarda um resumo na memória interna',
      'O programa reenvia o histórico inteiro junto com cada mensagem nova',
      'Ele não lembra',
    ],
    certa: 1,
    explicacao: 'O modelo em si não guarda nada entre uma resposta e outra. Quem lembra é o programa do chat, que monta o texto com as falas anteriores.',
  },
  {
    pergunta: 'O que acontece quando a conversa passa do tamanho do contexto?',
    opcoes: [
      'O modelo fica mais lento, mas lembra de tudo',
      'As falas mais antigas precisam ser deixadas de fora, e o modelo deixa de "vê-las"',
      'A conversa é apagada inteira',
    ],
    certa: 1,
    explicacao: 'O contexto é uma janela fixa (256 tokens aqui). O que não cabe, não existe para o modelo.',
  },
  {
    pergunta: 'Como o programa sabe que a resposta terminou?',
    opcoes: [
      'Depois de um número fixo de palavras',
      'Quando o modelo gera o token <|fim|> ou <|usuario|>',
      'Quando aparece um ponto final',
    ],
    certa: 1,
    explicacao: 'O ajuste fino ensinou o modelo a gerar um desses tokens ao terminar a fala. O programa para assim que vê um deles.',
  },
]
</script>

# Laboratório: conversa

<span class="etiqueta">Parte 6 · Capítulo 28</span>

<p class="abertura">Um chat parece uma conversa entre duas pessoas. Por dentro,
é um único texto que cresce, com marcadores de quem fala, e um modelo que
continua esse texto um token de cada vez. Aqui você conversa com o modelo
ajustado no capítulo 27 e vê o texto cru ao lado.</p>

## A pergunta

**Como funciona um chat por dentro?** Onde fica a memória da conversa? Por
que os chats "esquecem" o começo de conversas longas? Como o modelo sabe que é
a vez dele, e quando parar?

## A intuição

::: tip Intuição: o roteiro de teatro
Imagine um roteiro de teatro sendo escrito ao vivo. Cada fala tem o nome do
personagem antes: "USUÁRIO: ...", "ASSISTENTE: ...". O modelo é um ator que
lê o roteiro inteiro do começo e escreve a próxima fala do assistente. Ele não
lembra de ensaios anteriores: tudo o que sabe da conversa está escrito no
roteiro à sua frente.

E o papel tem tamanho limitado. Quando acaba o espaço, as primeiras páginas
são arrancadas.
:::

## Mexa

Converse com o modelo. Ele foi treinado para contar histórias infantis,
continuar histórias e recusar o que estiver fora disso. Ao lado, o texto
exato que o modelo recebe, token por token.

<Experimento titulo="Um chat, por dentro" numero="28.1" alto>
  <Chat />
</Experimento>

Coisas para observar:

- **Os papéis.** Cada mensagem sua vira `<|usuario|>` + texto +
  `<|assistente|>`. Esse último token é o "sua vez" para o modelo.
- **A memória.** Peça uma história, depois "Conta outra!". A segunda pedida só
  faz sentido porque a primeira continua no texto.
- **O limite.** Depois de algumas histórias, a barra de contexto enche, e as
  trocas mais antigas ficam esmaecidas: foram deixadas de fora.
- **Fora do assunto.** Pergunte a capital da França, ou peça uma receita. O
  modelo foi treinado para recusar, mas, com temperatura alta, às vezes
  inventa.
- **Temperatura 0.** A mesma mensagem dá sempre a mesma resposta.

## Na ponta do lápis

Uma conversa de duas trocas, como o modelo a recebe:

```
<|usuario|>Oi!<|assistente|>Olá! Quer ouvir uma história?<|usuario|>Sim, sobre um dragão.<|assistente|>
```

O modelo continua a partir do último `<|assistente|>`. Suponha que, em
tokens, o histórico some 40, a mensagem nova 8, e o contexto seja de 256: sobram
$256 - 48 = 208$ tokens para a resposta.

Este chat reserva no máximo 140 tokens para o histórico. Se as trocas
anteriores passam disso, as mais antigas saem primeiro, até caber.

## A fórmula

A cada token da resposta, a mesma conta do capítulo 18, com tudo o que está
no contexto:

$$
P(\text{próximo} \mid \underbrace{\text{falas anteriores}}_{\text{o que coube}},\ \text{mensagem nova})
$$

A resposta acaba quando o token sorteado é `<|fim|>` ou `<|usuario|>`.

## Como o computador faz

O programa do chat faz quatro coisas, a cada mensagem:

1. **Monta o texto**: junta as trocas anteriores que cabem e a mensagem nova,
   com os tokens especiais.
2. **Processa o texto**: passa todos os tokens pelo modelo, guardando chaves
   e valores (capítulo 20). Se o começo do texto é igual ao da mensagem
   anterior, o programa reaproveita as contas já feitas.
3. **Gera a resposta**: um token por vez, com o sorteio do capítulo 26,
   mostrando cada um assim que sai.
4. **Para**: no token de fim, ou quando o contexto acaba.

É exatamente o que acontece nos chats que você usa, em escala maior: contextos
de milhares a milhões de tokens, papéis extras (como uma mensagem de
"sistema", com instruções que o usuário não vê) e, às vezes, um resumo
automático das partes antigas da conversa, para caber na janela.

## Onde a analogia falha

::: warning Onde a analogia falha
- **O modelo não sabe que é uma conversa.** Ele só vê tokens. "Ser o
  assistente" é o padrão que ele aprendeu a continuar depois de
  `<|assistente|>`.
- **Este modelo é pequeno e estreito.** Com 5,85 milhões de parâmetros e
  histórias infantis, ele conversa sobre muito pouco. Espere frases que
  começam bem e perdem o rumo, e personagens que mudam de nome.
- **Lembrar não é entender.** Mesmo com o histórico no contexto, o modelo pode
  ignorá-lo. Estar no texto é condição para ser usado, não garantia.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Um diálogo é um texto com papéis. E se o texto for uma partitura? No
[capítulo 29](./29-musica), o mesmo tipo de modelo aprende a compor.
:::

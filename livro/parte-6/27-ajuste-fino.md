<script setup>
const perguntas = [
  {
    pergunta: 'O que muda na arquitetura do modelo no ajuste fino para conversa?',
    opcoes: ['Ganha camadas novas de diálogo', 'Nada: o mesmo modelo continua sendo treinado, com outros textos', 'Perde os blocos de atenção'],
    certa: 1,
    explicacao: 'O ajuste fino só continua a descida do gradiente, a partir dos pesos já treinados, com exemplos no formato de diálogo.',
  },
  {
    pergunta: 'Para que servem os tokens <|usuario|> e <|assistente|>?',
    opcoes: [
      'Para marcar quem está falando, de um jeito que nunca se confunde com texto comum',
      'Para deixar o texto mais bonito',
      'Para o modelo saber o nome do usuário',
    ],
    certa: 0,
    explicacao: 'São tokens especiais, com ids próprios. Depois de <|assistente|>, o modelo aprendeu que vem uma resposta; e que, ao terminar, vem <|fim|> ou a vez do usuário.',
  },
  {
    pergunta: 'Por que a perda só conta nos tokens do assistente?',
    opcoes: [
      'Para o modelo aprender a responder, e não a imitar as perguntas do usuário',
      'Para o treino ficar mais lento',
      'Porque as perguntas são sempre iguais',
    ],
    certa: 0,
    explicacao: 'As falas do usuário entram como contexto, mas o modelo não é cobrado por prevê-las. Toda a correção vai para o papel de assistente.',
  },
]
</script>

# De completar texto a responder

<span class="etiqueta">Parte 6 · Capítulo 27</span>

<p class="abertura">O modelo de histórias sabe escrever, mas não sabe conversar.
Mande "Oi!" e ele continua o texto como se fosse o começo de uma história. Para
virar um assistente, ele precisa de mais um treino curto, com exemplos de
conversa. Esse treino é o ajuste fino.</p>

## A pergunta

**Como um modelo que completa texto aprende a conversar?** Ele já sabe
português e sabe contar histórias. Falta entender que existe alguém do outro
lado, que cada fala tem dono, e que depois de uma pergunta vem uma resposta.

## A intuição

::: tip Intuição: o escritor que vai trabalhar num balcão
Um escritor que leu milhares de livros conhece a língua de cor. No primeiro
dia atendendo num balcão, ele ainda precisa aprender o roteiro: o cliente
fala, você responde; responde ao que foi perguntado; não fala pelo cliente; e
para quando terminou.

Não é preciso ensinar português de novo. Bastam alguns milhares de exemplos
de atendimento.
:::

## Mexa

As mesmas mensagens, enviadas ao modelo de histórias puro e ao mesmo modelo
depois do ajuste fino. As respostas foram geradas no fim do treino, com o
mesmo sorteio.

<Experimento titulo="Antes e depois do ajuste fino" numero="27.1" alto>
  <AntesDepois />
</Experimento>

Antes do ajuste, "Oi!" vira o começo de um texto qualquer, e a pergunta é
tratada como parte de uma história. Depois do ajuste, o modelo responde
**como** assistente, dentro do que sabe: contar histórias.

Agora, por dentro do treino. Cada diálogo de treino vira uma única sequência de
tokens. Os tokens especiais (contornados) marcam quem fala:

<Experimento titulo="Onde o modelo é cobrado" numero="27.2">
  <MascaraPerda />
</Experimento>

Em verde, os tokens em que o modelo leva "nota" no treino: só as falas do
assistente, incluindo o token que encerra a fala. As falas do usuário estão
lá como contexto, mas errar a previsão delas não custa nada.

## Na ponta do lápis

O formato de um diálogo de treino, de uma ponta a outra:

```
<|usuario|>Oi!<|assistente|>Olá! Quer ouvir uma história?<|usuario|>Sim, de um gato.<|assistente|>Era uma vez um gato...<|fim|>
```

Para a perda, cada token recebe peso 1 ou 0:

| Trecho | Peso na perda |
|---|---|
| `<\|usuario\|>Oi!` | 0 |
| `<\|assistente\|>` | 0 (é o sinal de que a vez é do assistente) |
| `Olá! Quer ouvir uma história?` | 1 |
| `<\|usuario\|>` seguinte | 1 (o modelo precisa aprender a **parar**) |
| `Sim, de um gato.` | 0 |
| `<\|assistente\|>` | 0 |
| `Era uma vez um gato...` e `<\|fim\|>` | 1 |

Ensinar a parar é tão importante quanto ensinar a falar. Sem isso, o modelo
responderia e seguiria escrevendo a próxima fala do usuário.

## A fórmula

A mesma entropia cruzada do capítulo 18, com uma máscara $m_t \in \{0, 1\}$:

$$
L = -\frac{\sum_t m_t \,\ln P(x_{t+1} \mid x_{\le t})}{\sum_t m_t}
$$

Só os termos com $m_t = 1$ entram na soma, e a divisão faz a média só sobre
eles.

## Como o computador faz

O ponto de partida é o arquivo de pesos do modelo de histórias, exatamente
como saiu do pré-treino. O ajuste fino continua dali:

| | Pré-treino | Ajuste fino |
|---|---|---|
| Dados | 1,4 milhão de histórias | 60 mil diálogos gerados + 8 mil histórias |
| Passos | 40.000 | 6.000 |
| Taxa de aprendizado máxima | 0,0015 | 0,0003 |
| Perda | todos os tokens | só as falas do assistente |

A taxa menor evita que o modelo "desaprenda" o português. As 8 mil
histórias misturadas aos diálogos servem para o mesmo fim: sem elas, o modelo
pode ficar bom em diálogo e pior em escrever histórias, um problema chamado
**esquecimento catastrófico**.

Os diálogos não vêm de pessoas: um programa os gera, combinando saudações,
pedidos de histórias sobre ~70 temas (respondidos com histórias reais do
conjunto), pedidos para continuar uma história, perguntas sobre o próprio
modelo e perguntas fora do assunto, com recusas educadas. O
[apêndice](../apendices/como-foram-feitos) tem os detalhes.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Os assistentes grandes passam por mais etapas.** Depois do ajuste com
  exemplos, costuma vir um ajuste por **preferências**: pessoas comparam duas
  respostas e escolhem a melhor, e o modelo é treinado para preferir o tipo de
  resposta escolhida. É assim que eles aprendem tom, cuidado e recusa.
- **O ajuste fino não dá conhecimento novo de graça.** Ele ensina
  principalmente formato e comportamento. Se o modelo não aprendeu geografia
  no pré-treino, uma dúzia de exemplos de geografia não resolve.
- **O assistente deste livro é pequeno de propósito.** Ele só conta
  histórias infantis e recusa o resto. Fora disso, ele vai errar, e é bom
  ver isso de perto.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
No [capítulo 28](./28-conversa), você conversa com o modelo ajustado, vendo
ao lado o texto cru que ele recebe a cada mensagem.
:::

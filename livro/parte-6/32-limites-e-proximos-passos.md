<script setup>
const perguntas = [
  {
    pergunta: 'Por que um modelo de linguagem "alucina" (inventa fatos com confiança)?',
    opcoes: [
      'Porque foi programado para mentir',
      'Porque ele foi treinado para produzir continuações prováveis, não para checar se são verdadeiras',
      'Porque está com defeito',
    ],
    certa: 1,
    explicacao: 'Um texto plausível e um texto verdadeiro costumam coincidir, mas não sempre. Quando o modelo não tem a informação, ele ainda produz algo com cara de resposta.',
  },
  {
    pergunta: 'Por que pôr a fonte no texto de entrada ajuda?',
    opcoes: [
      'Porque copiar do contexto é algo que a atenção faz muito bem; a resposta deixa de depender do que ficou guardado nos pesos',
      'Porque o modelo fica mais inteligente',
      'Não ajuda',
    ],
    certa: 0,
    explicacao: 'Esse é o princípio dos sistemas que buscam documentos e os colocam no contexto antes de responder.',
  },
  {
    pergunta: 'Por que modelos de linguagem erram ao contar letras de uma palavra?',
    opcoes: ['Porque não sabem o alfabeto', 'Porque leem tokens (pedaços), não letras; a palavra inteira pode ser um único token', 'Porque contar é proibido'],
    certa: 1,
    explicacao: 'Para o modelo, " morango" pode ser um único número. Saber quantos "r" há nele exige ter aprendido a soletrar esse token.',
  },
]
</script>

# Limites e próximos passos

<span class="etiqueta">Parte 6 · Capítulo 32</span>

<p class="abertura">Ao longo do livro, montamos um modelo de linguagem peça por
peça. Sabendo como ele funciona, fica mais fácil entender onde ele falha. Os
erros não são defeitos aleatórios: são consequências diretas da receita.</p>

## A pergunta

**Em que um modelo de linguagem erra, e por quê?** E o que dá para fazer a
respeito?

## A intuição

::: tip Intuição: um ótimo palpiteiro, não um oráculo
Imagine alguém que leu uma biblioteca inteira, mas não pode consultar nada
agora. Pergunte algo e ele responde de memória, com fluência e confiança. Na
maioria das vezes acerta. Quando não lembra, não diz "não sei": produz a
resposta que **soaria** certa.

Agora, dê a ele a página do livro que tem a resposta. De repente, ele acerta
quase sempre.
:::

## Mexa

O modelo de histórias nunca leu sobre geografia. À esquerda, uma pergunta
sem a resposta no texto. À direita, a mesma pergunta, mas com a informação
dada antes. Os textos são editáveis.

<Experimento titulo="Alucinação e fonte" numero="32.1">
  <Alucinacao
    sem-fonte="Lia perguntou à professora: qual é a capital da Austrália? A professora sorriu e respondeu: a capital da Austrália é"
    fonte="Na aula de geografia, a professora contou que a capital da Austrália é Camberra. No dia seguinte, " />
</Experimento>

Sem a fonte, o modelo completa com qualquer palavra que **pareça** um lugar.
Com a fonte, ele tende a copiar a resposta, porque uma das coisas que a
atenção aprende primeiro é procurar no texto o que veio depois de um trecho
parecido. Tente trocar "Camberra" por outro nome, até inventado: o modelo copia
o que estiver lá. Ele não sabe qual é a verdade, só o que está no contexto.

## Na ponta do lápis

Os limites, e a peça da receita que causa cada um:

| Limite | De onde vem | Capítulo |
|---|---|---|
| Inventa fatos com confiança | o objetivo é prever texto provável, não verdadeiro | 18 |
| Não sabe de nada depois do treino | o conhecimento fica congelado nos pesos | 25 |
| Esquece o começo de conversas longas | o contexto tem tamanho fixo | 22 |
| Erra contas e contagem de letras | lê tokens, não dígitos ou letras soltas | 15 |
| Reproduz preconceitos | aprende as associações do texto de treino | 17 |
| Muda a resposta se a pergunta muda um pouco | a saída é um sorteio sobre probabilidades | 26 |
| Parece entender mais do que entende | fluência vem de padrões; não há checagem interna | 24 |

## A fórmula

Uma forma de ver a alucinação: o modelo escolhe a continuação $y$ que maximiza

$$
P(y \mid \text{contexto})
$$

e não $P(y \text{ é verdade})$. As duas coisas andam juntas quando o
contexto e os dados de treino têm a informação certa. Colocar a fonte no
contexto muda o termo condicionado:

$$
P(y \mid \text{fonte},\ \text{pergunta})
$$

e o jeito mais provável de continuar passa a ser repetir o que a fonte diz.
É a ideia por trás da **geração aumentada por busca** (em inglês, RAG): antes
de responder, um programa busca documentos relevantes e os coloca no contexto.

## Como o computador faz

Os sistemas de IA de hoje combinam o modelo de linguagem com outras peças, cada
uma tapando um dos buracos da tabela acima:

- **Busca**: documentos e páginas são buscados e colocados no contexto antes
  da resposta (fatos e informação recente).
- **Ferramentas**: o modelo aprende a escrever um pedido de cálculo, de busca
  ou de execução de código; um programa executa e devolve o resultado para o
  contexto (contas exatas).
- **Verificação**: para código, rodar testes, como no capítulo 30; para
  outras tarefas, um segundo modelo ou um humano revisa.
- **Ajuste por preferências**: treinar o modelo para preferir dizer "não sei"
  a inventar, e para recusar pedidos danosos (capítulo 27).

Nada disso muda a natureza do modelo, que continua prevendo o próximo token.
Muda o que está no contexto quando ele prevê.

## Onde a analogia falha

::: warning Onde a analogia falha
- **O palpiteiro sabe que está chutando; o modelo, não.** Não há uma parte do
  modelo que diga "esta informação eu não tenho". A probabilidade do próximo
  token dá uma pista, mas fraca: um modelo pode estar muito seguro e errado.
- **"Entender" é uma palavra difícil.** Modelos grandes resolvem problemas que
  pareciam exigir entendimento. Se isso é entender, ou outra coisa, é uma
  discussão aberta. O que dá para dizer com segurança é **como** a conta é
  feita, e foi isso que este livro mostrou.
:::

## Confira

<Quiz :perguntas="perguntas" />

## E agora?

Você viu, com as contas à mostra:

1. **Parte 1**: um neurônio soma entradas com pesos e decide.
2. **Parte 2**: camadas de neurônios são multiplicações de matrizes.
3. **Parte 3**: a rede aprende descendo o gradiente do erro.
4. **Parte 4**: texto vira tokens, e tokens viram vetores.
5. **Parte 5**: a atenção deixa os tokens conversarem, e empilhar blocos dá
   um GPT.
6. **Parte 6**: o mesmo GPT, com outros dados e outro ajuste, conversa,
   compõe e programa.

Para continuar estudando, os [apêndices](../apendices/referencias) reúnem as
referências originais (os artigos da atenção, do GPT e das leis de escala),
cursos abertos e os conjuntos de dados usados aqui. O
[apêndice de matemática](../apendices/matematica) revisa as contas, e o
[glossário](../apendices/glossario) reúne os termos.

::: info Obrigado por ler
Se algum experimento não funcionou, alguma explicação ficou confusa ou você
achou um erro, abra uma *issue* no repositório do livro. Os textos e os
experimentos melhoram com cada leitor.
:::

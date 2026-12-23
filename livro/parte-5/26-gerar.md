<script setup>
const perguntas = [
  {
    pergunta: 'O que acontece com temperatura 0?',
    opcoes: ['O modelo sempre escolhe o token mais provável (geração gulosa)', 'O modelo escolhe ao acaso', 'O modelo para de gerar'],
    certa: 0,
    explicacao: 'Dividir as notas por um número que tende a zero faz o maior dominar tudo. O resultado é sempre o mesmo para o mesmo começo.',
  },
  {
    pergunta: 'Com top-p = 0,9, quais tokens podem ser sorteados?',
    opcoes: [
      'Os 90 primeiros',
      'Os mais prováveis, em ordem, até a soma das probabilidades chegar a 90%',
      'Todos com probabilidade acima de 90%',
    ],
    certa: 1,
    explicacao: 'O tamanho da lista se adapta: quando o modelo está seguro, poucos tokens bastam; quando está em dúvida, entram mais.',
  },
  {
    pergunta: 'Por que não usar sempre o token mais provável?',
    opcoes: [
      'Porque é lento',
      'Porque o texto tende a ficar repetitivo e previsível, às vezes preso num laço',
      'Porque o mais provável está sempre errado',
    ],
    certa: 1,
    explicacao: 'Textos humanos não escolhem sempre a palavra mais provável. Um pouco de sorteio deixa o texto mais variado e natural.',
  },
]
</script>

# Gerar texto

<span class="etiqueta">Parte 5 · Capítulo 26</span>

<p class="abertura">O modelo não escreve. Ele só diz: "a próxima palavra tem
30% de chance de ser esta, 12% daquela...". Quem escreve é um pequeno
programa que sorteia uma palavra com essas chances, acrescenta ao texto e pede
a próxima. Os botões desse programa mudam a personalidade do texto.</p>

## A pergunta

**Como o modelo escolhe a palavra que vai escrever?** Sempre a mais provável?
Ao acaso? Há um meio-termo, e ele tem três controles com nomes que você vai
encontrar em qualquer serviço de IA: temperatura, top-k e top-p.

## A intuição

::: tip Intuição: um dado viciado, com o vício ajustável
As probabilidades do modelo são um dado viciado com 4.096 faces. A
**temperatura** ajusta o vício: fria, o dado quase sempre cai na face
favorita; quente, as faces ficam mais parelhas.

**Top-k** e **top-p** apagam faces do dado antes de jogar: só as $k$ mais
prováveis, ou só as que, juntas, somam $p$ da probabilidade. Assim, as
opções absurdas da cauda nunca saem.
:::

## Mexa

A distribuição real do modelo de histórias para o próximo token. Mexa nos
controles e veja as barras mudarem; depois, gere.

<Experimento titulo="Os botões do sorteio" numero="26.1" alto>
  <Amostragem />
</Experimento>

Experimente:

- **temperatura 0**: só sobra 1 token. Gere duas vezes: o texto é idêntico.
  Muitas vezes ele entra num laço ("e ele brincou e brincou e...");
- **temperatura 1,0, sem cortes**: o modelo puro. Bom, mas às vezes sai uma
  palavra estranha (fundo laranja);
- **temperatura 1,8**: a cauda ganha força e o texto desanda;
- **temperatura 1,2 com top-p 0,9**: mais criativo, sem a cauda absurda.

## Na ponta do lápis

Três tokens com notas $(2;\ 1;\ 0)$.

Com **temperatura 1**: $e^2 = 7{,}39$, $e^1 = 2{,}72$, $e^0 = 1$. A soma é
$11{,}11$, e as probabilidades são $(66\%;\ 24\%;\ 9\%)$.

Com **temperatura 0,5**, as notas viram $(4;\ 2;\ 0)$: $e^4 = 54{,}6$, $e^2 =
7{,}39$, $e^0 = 1$. Probabilidades: $(87\%;\ 12\%;\ 2\%)$. Mais decidido.

Com **temperatura 2**, as notas viram $(1;\ 0{,}5;\ 0)$: probabilidades
$(51\%;\ 31\%;\ 19\%)$. Mais parelho.

Com **top-p 0,8** e temperatura 1: o primeiro token tem 66%, menos que 80%;
com o segundo, 90%, e a lista para aí. O terceiro é cortado, e os dois
restantes são redivididos: $66/90 = 73\%$ e $24/90 = 27\%$.

## A fórmula

Com notas $z_i$ e temperatura $T$:

$$
p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}
$$

Depois, os cortes:

- **top-k**: zera todos fora dos $k$ maiores e divide os restantes pela nova
  soma;
- **top-p** (*nucleus sampling*): ordena do maior para o menor, mantém o menor
  conjunto cuja soma passa de $p$, zera o resto e redivide.

Por fim, sorteia um token com as probabilidades que sobraram, acrescenta-o ao
texto e repete tudo para a próxima posição.

## Como o computador faz

O sorteio é simples: gerar um número aleatório entre 0 e 1 e ir subtraindo
as probabilidades, em ordem, até passar de zero. O token em que isso acontece é
o sorteado.

A geração tem um limite natural: o contexto de 256 tokens. Além disso, o
modelo de histórias aprendeu um token especial que marca o fim da história.
Quando ele é sorteado, a geração para sozinha.

Cada novo token exige uma passada pelo modelo inteiro, mas só para a posição
nova, graças ao cache de chaves e valores (capítulo 20). É por isso que os
serviços de IA mostram a resposta aparecendo aos poucos: cada pedaço é um
sorteio, feito assim que o anterior termina.

## Onde a analogia falha

::: warning Onde a analogia falha
- **"Temperatura" é só um nome.** Vem da física, onde a mesma fórmula descreve
  partículas em equilíbrio. Nada esquenta de verdade.
- **Criatividade não é aleatoriedade.** Temperatura alta deixa o texto
  surpreendente, mas não necessariamente bom. Os ajustes só escolhem entre o
  que o modelo já considera possível.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Um modelo que continua histórias ainda não conversa. Para virar um assistente,
ele precisa de um segundo treino, com exemplos de diálogo. A Parte 6 começa
no [capítulo 27](../parte-6/27-ajuste-fino).
:::

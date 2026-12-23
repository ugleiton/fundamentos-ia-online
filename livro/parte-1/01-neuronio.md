<script setup>
const perguntas = [
  {
    pergunta: 'No experimento do júri, o que acontece se nenhuma prova estiver ligada?',
    opcoes: ['A soma é 0, e o júri absolve (com limiar acima de 0)', 'O júri condena, porque não há álibi', 'O neurônio não consegue calcular nada'],
    certa: 0,
    explicacao: 'Com todas as entradas em 0, todos os produtos são 0. A soma é 0, que fica abaixo de qualquer limiar positivo.',
  },
  {
    pergunta: 'Qual parte do neurônio artificial corresponde às sinapses do biológico?',
    opcoes: ['As entradas', 'Os pesos', 'A saída'],
    certa: 1,
    explicacao: 'A sinapse define quanto um sinal influencia o próximo neurônio. No artificial, é o peso que multiplica cada entrada.',
  },
  {
    pergunta: 'Por que o peso do álibi é negativo?',
    opcoes: ['Porque é uma prova falsa', 'Porque empurra a decisão para o lado contrário: absolver', 'Porque pesos negativos são mais fortes'],
    certa: 1,
    explicacao: 'O sinal do peso diz para que lado a informação empurra. Positivo puxa para condenar; negativo, para absolver.',
  },
]
</script>

# O que é um neurônio artificial

<span class="etiqueta">Parte 1 · Capítulo 1</span>

<p class="abertura">Toda inteligência artificial que você já usou, do corretor
do celular ao chat que escreve poemas, é feita de uma peça só, repetida
milhões de vezes. Essa peça cabe numa frase: <strong>junte informações, dê a
cada uma uma importância e decida</strong>.</p>

## A pergunta

**Como uma máquina pode tomar uma decisão?** Computadores são ótimos em seguir
regras escritas por alguém: "se a senha estiver certa, entre". Mas ninguém
consegue escrever a regra para "isto é a foto de um gato" ou "esta é a
próxima palavra de uma frase". A saída foi inventar uma peça simples que
toma decisões pequenas e, depois, ensiná-la com exemplos.

## A intuição

::: tip Intuição: um jurado
Pense num jurado. Ele ouve as provas, uma por uma. Algumas pesam muito (uma
impressão digital na arma), outras pesam pouco (alguém que acha que viu o
réu) e outras puxam para o lado contrário (um álibi). No fim, ele junta tudo
e dá um veredito: culpado ou inocente.

O jurado também tem uma **exigência**: precisa de provas suficientes, não de
qualquer indício. Só condena se o conjunto passar desse ponto.
:::

O neurônio artificial é esse jurado escrito em números:

1. recebe <span class="t-entrada">entradas</span>: cada prova vale 1 (presente) ou 0 (ausente);
2. multiplica cada entrada pelo seu <span class="t-pos">peso</span>, a importância da prova;
3. soma tudo;
4. compara a soma com um limiar e dá a <span class="t-saida">saída</span>.

## Mexa

<Experimento titulo="O júri de um neurônio só" numero="1.1">
  <NeuronioAnimado />
</Experimento>

Os pesos estão fixos neste experimento: testemunha vale +2, digital vale +3 e
álibi vale −4. Experimente também mudar a exigência do júri: um júri muito
exigente não condena nem com todas as provas; um júri pouco exigente condena
com quase nada.

## De onde veio a ideia

O nome não é por acaso. Em 1943, Warren McCulloch e Walter Pitts propuseram um
modelo matemático do neurônio do cérebro: ele recebe sinais, soma e, se a soma
passar de um ponto, dispara. Clique em cada parte para ver a correspondência:

<Experimento titulo="Do biológico ao artificial" numero="1.2">
  <BiologicoArtificial />
</Experimento>

## Na ponta do lápis

Liguemos a testemunha e a digital, sem álibi. As entradas são 1, 1 e 0:

| Prova | Entrada | Peso | Entrada × peso |
|---|---|---|---|
| Testemunha viu | 1 | +2 | 2 |
| Digital na arma | 1 | +3 | 3 |
| Tem álibi | 0 | −4 | 0 |

Soma: 2 + 3 + 0 = **5**. Com exigência 2,5, como 5 ≥ 2,5, o júri **condena**.

Agora ligue o álibi também: a soma vira 2 + 3 − 4 = **1**, abaixo de 2,5. O
júri **absolve**. Um álibi forte derrubou duas provas.

## A fórmula

Com entradas $x_1, x_2, x_3$ e pesos $w_1, w_2, w_3$, a soma é:

$$
z = x_1 w_1 + x_2 w_2 + x_3 w_3
$$

e a saída é 1 (condena) se $z$ for maior ou igual ao limiar $\theta$ (a letra
grega *teta*), e 0 se não for.

## Como o computador faz

Para o computador, o neurônio é só uma lista de entradas, uma lista de pesos e
um laço que multiplica e soma. Ele não sabe o que é "testemunha" nem
"álibi": vê três números numa fila. Avance os passos:

<Experimento titulo="O júri por dentro" numero="1.3">
  <ComoComputadorSoma :x="[1, 1, 0]" :w="[2, 3, -4]" :b="0" sem-vies />
</Experimento>

O que torna isso poderoso não é a conta, que é trivial. É que dá para **ajustar
os pesos automaticamente** a partir de exemplos, e é para chegar lá que
existem as Partes 2 e 3.

## Onde a analogia falha

::: warning Onde a analogia falha
- **O cérebro é muito mais complicado.** Neurônios biológicos disparam em
  pulsos ao longo do tempo, têm química, formas variadas e se reorganizam. O
  artificial é uma caricatura útil, não uma cópia.
- **O jurado entende as provas; o neurônio não.** Ele multiplica números. Os
  nomes das entradas estão aí só para você.
- **Um jurado não é o júri.** A força das redes neurais vem de ligar muitos
  neurônios em camadas, como veremos na Parte 2.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Aqui os pesos e a exigência estavam prontos. No [capítulo 2](./02-pesos-e-vies)
você mesmo ajusta os pesos e descobre o **viés**, o jeito de colocar a
exigência dentro da própria soma.
:::

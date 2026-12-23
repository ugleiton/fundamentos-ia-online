<script setup>
const perguntas = [
  {
    pergunta: 'Num ponto, a inclinação da perda em relação a um peso é +2. Para diminuir a perda, o peso deve...',
    opcoes: ['Subir', 'Descer', 'Ficar igual'],
    certa: 1,
    explicacao: 'Inclinação positiva quer dizer que aumentar o peso aumenta a perda. Para descer, ande no sentido contrário: diminua o peso.',
  },
  {
    pergunta: 'Peso 3, inclinação 4, taxa de aprendizado 0,1. Qual é o peso depois de um passo?',
    opcoes: ['2,6', '3,4', '2,9', '−1'],
    certa: 0,
    explicacao: 'w ← w − taxa × inclinação = 3 − 0,1 × 4 = 2,6.',
  },
  {
    pergunta: 'O que acontece com uma taxa de aprendizado grande demais?',
    opcoes: [
      'O treino fica mais preciso',
      'Os passos pulam o vale de um lado para o outro e podem até se afastar dele',
      'A rede para de calcular a inclinação',
    ],
    certa: 1,
    explicacao: 'Passos grandes passam do ponto. Se a inclinação do outro lado for ainda maior, cada passo é maior que o anterior e o treino diverge.',
  },
]
</script>

# Descida do gradiente

<span class="etiqueta">Parte 3 · Capítulo 10</span>

<p class="abertura">Este capítulo traz a ideia mais importante do livro. Todo
modelo de IA que aprende, do leitor de dígitos ao maior modelo de linguagem,
aprende do mesmo jeito: olha para a inclinação do erro e dá um passo
pequeno morro abaixo.</p>

## A pergunta

**Em que direção mudar os pesos?** A perda diz o quanto a rede errou, mas não
diz o que fazer. Com milhões de pesos, testar mudanças ao acaso não acaba
nunca. Precisamos de uma regra que diga, para cada peso, se ele deve subir ou
descer, e quanto.

## A intuição

::: tip Intuição: descer a montanha no nevoeiro
Você está numa montanha, num nevoeiro tão denso que só enxerga os próprios
pés. Quer chegar ao vale. O que fazer? Tatear o chão: sentir para que lado ele
desce e dar um passo nessa direção. Repetir.

A altura é a perda; a sua posição são os pesos; o "chão sob os pés" é a
inclinação naquele ponto, o **gradiente**. Você nunca vê a montanha inteira.
Só a inclinação de onde está.
:::

## Mexa

A curva mostra a perda para cada valor de um único peso. A bola é o peso
atual; a linha laranja, a inclinação; a seta verde embaixo, o próximo passo.

<Experimento titulo="A bola que desce o morro" numero="10.1">
  <Montanha />
</Experimento>

Faça quatro testes:

1. **Taxa pequena (0,02)**: a bola chega ao fundo, mas devagar.
2. **Taxa média (0,1)**: chega rápido e para.
3. **Taxa grande (1,0)**: a bola salta de um lado para o outro do vale e não
   para nunca. Com 1,2, os saltos ficam ainda maiores.
4. **Comece à direita**: a bola para no vale raso e nunca descobre que existe
   um mais fundo à esquerda. É um **mínimo local**.

## Na ponta do lápis

A regra do passo é uma linha:

$$
\text{peso novo} = \text{peso atual} - \text{taxa} \times \text{inclinação}
$$

Com peso −3,2, inclinação ≈ −5,0 e taxa 0,1:

$$
-3{,}2 - 0{,}1 \times (-5{,}0) = -3{,}2 + 0{,}5 = -2{,}7
$$

A inclinação negativa diz "à direita o chão desce"; o sinal de menos da regra
transforma isso num passo **para a direita**. Perto do fundo, a inclinação
fica pequena, e os passos encolhem sozinhos.

## A fórmula

A inclinação da perda $L$ em relação a um peso $w$ é a derivada parcial
$\frac{\partial L}{\partial w}$: "quanto $L$ muda se só $w$ mudar um
tiquinho". Com muitos pesos, juntamos todas essas inclinações num vetor, o
**gradiente**, escrito $\nabla L$ (lê-se "nabla L"):

$$
\nabla L = \left( \frac{\partial L}{\partial w_1}, \frac{\partial L}{\partial w_2}, \dots, \frac{\partial L}{\partial w_n} \right)
$$

O gradiente aponta para onde a perda **sobe** mais depressa. A descida do
gradiente anda no sentido contrário, com uma taxa de aprendizado $\eta$ (a
letra grega *eta*):

$$
w \leftarrow w - \eta \, \nabla L
$$

Para a reta do capítulo 9, dá para calcular as inclinações à mão:

$$
\frac{\partial\, \text{EQM}}{\partial w} = \frac{2}{N} \sum_i (\hat y_i - y_i)\, x_i
\qquad
\frac{\partial\, \text{EQM}}{\partial b} = \frac{2}{N} \sum_i (\hat y_i - y_i)
$$

"Some os erros, cada um ponderado pela sua entrada." Se a reta prevê alto
demais, os erros são positivos, e o passo diminui o peso.

## Como o computador faz

Para cada passo de treino:

1. sorteia um lote de exemplos;
2. calcula as previsões e a perda (a "ida");
3. calcula o gradiente de cada peso (a "volta", do próximo capítulo);
4. atualiza cada peso com a regra acima.

Na prática, quase ninguém usa a regra pura. O otimizador **Adam**, usado em
todos os modelos deste livro, guarda uma média dos gradientes recentes, como
uma bola que ganha embalo e não para em qualquer buraquinho, e ajusta o
tamanho do passo de cada peso separadamente. A ideia de fundo é a mesma:
andar contra a inclinação.

Quanto custa? Calcular o gradiente custa cerca de **duas vezes** a ida. Um
passo de treino inteiro sai por umas três idas. Treinar o modelo de histórias
deste livro levou 40 mil passos, com 64 trechos de 256 tokens em cada um.

## Onde a analogia falha

::: warning Onde a analogia falha
- **A montanha tem milhões de dimensões.** Com dois pesos, a paisagem é um
  terreno; com milhões, nem dá para imaginar. Curiosamente, mínimos locais
  ruins são raros em redes grandes: com tantas direções possíveis, quase
  sempre existe alguma que desce.
- **O chão muda a cada passo.** Como cada passo usa um lote diferente, a
  montanha "treme" um pouco. Esse ruído até ajuda a escapar de buracos rasos.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Com um peso, achar a inclinação é fácil. Numa rede de várias camadas, um peso
da primeira camada influencia a perda por um caminho longo, passando por
todas as outras. Como calcular a inclinação de cada um sem refazer a conta
milhões de vezes? A resposta é o [capítulo 11](./11-backpropagation).
:::

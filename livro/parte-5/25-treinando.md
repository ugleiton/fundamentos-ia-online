<script setup>
const perguntas = [
  {
    pergunta: 'Com perda 8,3 no início do treino, o modelo está mais ou menos como quem…',
    opcoes: [
      'Escolhe entre ~4.000 tokens ao acaso (e^8,3 ≈ 4.000)',
      'Já sabe a resposta certa',
      'Escolhe entre 8 tokens',
    ],
    certa: 0,
    explicacao: 'e^perda dá a "perplexidade": de quantas opções igualmente prováveis o modelo parece estar escolhendo. Com pesos aleatórios, ele não prefere nenhum dos 4.096 tokens.',
  },
  {
    pergunta: 'Por que acompanhar a perda em histórias que o modelo nunca viu?',
    opcoes: [
      'Para saber se ele está aprendendo a escrever ou só decorando o treino (capítulo 13)',
      'Porque é mais rápida de calcular',
      'Não tem motivo',
    ],
    certa: 0,
    explicacao: 'Se a perda de treino cai e a de validação sobe, é overfitting. Com 1,4 milhão de histórias, as duas curvas andam juntas.',
  },
  {
    pergunta: 'O que o modelo aprende primeiro?',
    opcoes: [
      'O enredo das histórias',
      'Coisas simples e frequentes: tokens comuns, espaços, pontuação; depois, combinações e, por último, coerência',
      'Tudo ao mesmo tempo',
    ],
    certa: 1,
    explicacao: 'A descida do gradiente ataca primeiro o que reduz mais a perda: as regularidades mais frequentes.',
  },
]
</script>

# Assistindo ao treino

<span class="etiqueta">Parte 5 · Capítulo 25</span>

<p class="abertura">O modelo dos últimos capítulos começou como 5,85 milhões de
números sorteados. Ninguém lhe ensinou gramática, nomes ou o que é um
cachorro. Ele leu histórias e ajustou os pesos, um passo de cada vez, para
errar menos a próxima palavra. Aqui você vê esse caminho.</p>

## A pergunta

**Como um modelo vai do ruído ao português?** Já vimos o treino de redes
pequenas na Parte 3. Aqui, a receita é a mesma, numa escala maior: milhões de
pesos, milhões de histórias, dezenas de milhares de passos.

## A intuição

::: tip Intuição: uma criança aprendendo a escrever
Primeiro vêm as letras soltas, depois as sílabas, as palavras comuns, as
frases curtas e, por último, as histórias com começo, meio e fim. O modelo
passa por fases parecidas. Ninguém as programou: elas aparecem porque cada
etapa reduz mais o erro do que a seguinte.
:::

## Mexa

Durante o treino, o modelo foi pausado em alguns momentos para escrever a
continuação de três começos de frase (com o sorteio do capítulo 26,
temperatura 0,8 e top-k 40, sempre com a mesma semente). Arraste o controle.

<Experimento titulo="Do ruído às histórias" numero="25.1" alto>
  <LinhaDoTempo />
</Experimento>

Repare nas fases:

1. **Passo 0**: palavras aleatórias do vocabulário. Como o tokenizador só tem
   pedaços de português, até o ruído parece português picado.
2. **Primeiras dezenas de passos**: a perda despenca. O modelo descobre que
   alguns tokens ("o", "a", ".", "e") são muito mais comuns que outros e
   passa a repeti-los.
3. **Algumas centenas**: pares e trios de palavras fazem sentido ("era uma
   vez"), mas as frases não se ligam.
4. **Alguns milhares**: frases inteiras, com sujeito e verbo, e personagens
   com nome.
5. **Até o fim**: a perda cai devagar, e o ganho vai para a coerência: o
   personagem do começo é o mesmo do fim, e a história tem um desfecho.

## Na ponta do lápis

A perda é a entropia cruzada média por token (capítulo 9). Com pesos
aleatórios, o modelo dá mais ou menos a mesma chance a cada um dos 4.096
tokens:

$$
L = -\ln\frac{1}{4.096} = \ln 4.096 \approx 8{,}32
$$

É exatamente onde a curva começa. A **perplexidade**, $e^{L}$, traduz a perda
num número fácil de imaginar: "o modelo hesita, em média, entre quantas
opções?". Com $L = 2$, são $e^2 \approx 7{,}4$ opções.

E quanto texto passa pelo modelo? Cada passo usa 64 trechos de 256 tokens:

$$
64 \times 256 = 16.384 \text{ tokens por passo} \qquad 40.000 \times 16.384 \approx 655 \text{ milhões de tokens}
$$

## A fórmula

Nada de novo: é a descida do gradiente da Parte 3, com o otimizador Adam e
alguns cuidados.

$$
w \leftarrow w - \eta_t \cdot \text{Adam}\big(\nabla_w L\big)
$$

- **Taxa de aprendizado variável** ($\eta_t$): começa perto de zero, sobe
  nos primeiros 300 passos (aquecimento) até 0,0015 e depois desce suavemente,
  numa curva de cosseno, até um décimo disso. Passos grandes no início estragam os pesos; passos
  grandes no fim impedem o ajuste fino.
- **Decaimento de pesos**: puxa os pesos levemente para zero a cada passo, o
  que ajuda a evitar overfitting (capítulo 13).
- **Corte do gradiente**: se o gradiente fica grande demais num passo, ele é
  encolhido, para um lote estranho não desmontar o modelo.

## Como o computador faz

O treino rodou numa GPU alugada (uma NVIDIA T4, de uso gratuito com limite de
horas, num serviço de notebooks na nuvem), por pouco mais de uma hora.

| | |
|---|---|
| Dados | 1,4 milhão de histórias infantis em português |
| Lote | 64 trechos de 256 tokens |
| Passos | 40.000 |
| Precisão | números de 16 bits nas contas, 32 bits nos pesos |
| Parâmetros | 5,85 milhões |

Num computador comum, sem GPU, o mesmo treino levaria alguns dias. A GPU
ganha porque quase tudo é multiplicação de matrizes, e ela faz milhares de
multiplicações ao mesmo tempo.

Para comparação: modelos grandes de hoje têm dezenas de milhares de vezes mais
parâmetros, leem dezenas de milhares de vezes mais texto e treinam em milhares
de GPUs por meses. A receita é a mesma.

## Onde a analogia falha

::: warning Onde a analogia falha
- **A criança entende; o modelo calcula.** O modelo não "sabe" que cachorros
  existem. Ele sabe que, depois de "o cachorro", "latiu" é provável.
- **As fases não têm fronteira.** Elas se sobrepõem, e a divisão acima é só
  um jeito de descrever a curva.
- **Perda baixa não é história boa.** Um modelo pode ter perda ótima e
  escrever histórias chatas. A perda mede previsão, não qualidade.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
O modelo treinado devolve probabilidades. Para escrever, alguém precisa
escolher um token de cada vez. Esse "alguém" tem botões de ajuste, e eles
mudam muito o resultado. É o [capítulo 26](./26-gerar).
:::

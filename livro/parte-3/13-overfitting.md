<script setup>
const perguntas = [
  {
    pergunta: 'O erro de treino caiu para quase zero, mas o de validação subiu. O que está acontecendo?',
    opcoes: ['A rede está aprendendo muito bem', 'A rede está decorando os exemplos de treino (sobreajuste)', 'A validação está errada'],
    certa: 1,
    explicacao: 'Quando o treino melhora e a validação piora, a rede está se adaptando ao ruído dos exemplos, e não ao padrão.',
  },
  {
    pergunta: 'Qual destas medidas costuma reduzir o sobreajuste?',
    opcoes: ['Treinar por mais tempo', 'Usar mais dados de treino', 'Aumentar o modelo'],
    certa: 1,
    explicacao: 'Com mais dados, fica mais difícil decorar todos, e o jeito mais barato de errar pouco passa a ser aprender o padrão.',
  },
  {
    pergunta: 'Para que serve o conjunto de validação?',
    opcoes: [
      'Para treinar o modelo mais depressa',
      'Para medir o desempenho em exemplos que o modelo nunca usou para ajustar os pesos',
      'Para guardar os pesos',
    ],
    certa: 1,
    explicacao: 'Ele é a "prova surpresa": exemplos guardados à parte, que mostram se o modelo generaliza.',
  },
]
</script>

# Decorar não é aprender

<span class="etiqueta">Parte 3 · Capítulo 13</span>

<p class="abertura">Um modelo pode acertar todos os exemplos de treino e errar
quase tudo o que é novo. Parece contraditório, mas é o problema mais comum de
quem treina modelos. Tem nome: <strong>sobreajuste</strong> (em inglês,
<em>overfitting</em>).</p>

## A pergunta

**Por que uma rede que acerta tudo no treino pode errar no mundo?** O objetivo
nunca foi acertar os exemplos de treino. Esses já sabemos. O objetivo é acertar
os exemplos que **ainda não vimos**.

## A intuição

::: tip Intuição: o aluno que decorou o gabarito
Dois alunos estudam pela mesma lista de exercícios. Um entende o raciocínio;
o outro decora as respostas. Na lista, os dois tiram 10. Na prova, com
exercícios parecidos mas diferentes, só o primeiro vai bem.

Um modelo grande demais, treinado com poucos exemplos, é o segundo aluno:
tem "memória" de sobra para guardar cada resposta, inclusive os erros de
anotação, em vez de aprender a regra.
:::

## Mexa

Os pontos azuis são o treino: poucos, com ruído. Os cinzas são a
**validação**, exemplos que o modelo não usa para se ajustar. A curva roxa é o
modelo; o controle muda a sua complexidade (aqui, o grau de um polinômio:
quanto maior, mais curvas ele pode fazer).

<Experimento titulo="A curva que decora" numero="13.1">
  <Overfitting />
</Experimento>

Observe:

1. **Grau 1** (uma reta): simples demais. Erra no treino e na validação. É o
   **subajuste**.
2. **Grau 3 a 5**: acompanha a tendência. Os dois erros ficam baixos.
3. **Grau 9 a 12**: a curva passa por cima de cada ponto azul, fazendo
   acrobacias entre eles. O erro de treino vai a quase zero, e o de
   validação explode.
4. Agora marque **60 pontos de treino** e volte ao grau 12. Com mais dados,
   as acrobacias não cabem mais, e o sobreajuste quase some.

No gráfico da direita, a linha azul (treino) só desce; a laranja
(validação) desce e depois sobe. O melhor modelo está no fundo da laranja.

## Na ponta do lápis

Por que o grau 9 acerta os 10 pontos de treino? Um polinômio de grau 9 tem 10
coeficientes, e com 10 números livres dá para passar exatamente por 10
pontos. É como ter uma incógnita para cada equação: sempre há solução, não
importa o que os pontos digam. Ele não aprendeu nada; só tinha liberdade
suficiente para copiar.

A regra prática: quando o modelo tem tantos "botões" quanto exemplos, ele pode
decorar. Por isso modelos grandes precisam de muitos dados.

## A fórmula

Separe os dados em três partes:

| Conjunto | Para que serve |
|---|---|
| **Treino** | Ajustar os pesos (o gradiente só vê estes) |
| **Validação** | Escolher tamanho do modelo, taxa de aprendizado e quando parar |
| **Teste** | Medir uma vez, no fim, o desempenho real |

E acompanhe as duas perdas durante o treino. O sinal de sobreajuste é a
distância entre elas crescendo:

$$
\text{distância} = L_{\text{validação}} - L_{\text{treino}}
$$

As defesas mais usadas:

- **Mais dados**, ou dados variados artificialmente (girar e deslocar
  imagens, por exemplo).
- **Parar cedo**: guardar os pesos do momento em que a validação foi
  melhor.
- **Regularização**: punir pesos grandes, somando à perda um termo como
  $\lambda \sum w^2$ (o *weight decay* usado nos modelos deste livro).
- **Dropout**: desligar neurônios ao acaso durante o treino, para que
  nenhum fique indispensável.

## Como o computador faz

Medir a validação custa só a ida da rede, sem volta nem atualização. Por isso
o treino dos modelos deste livro faz uma pausa a cada 500 passos, calcula a
perda em alguns lotes de validação e grava as duas curvas. No capítulo 25 você
verá essas curvas para o modelo de histórias.

Um detalhe: a validação precisa ser realmente separada. Se um mesmo trecho de
texto aparecer no treino e na validação, a medida fica otimista sem que
ninguém perceba. Esse "vazamento" é um dos erros mais comuns na prática.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Modelos grandes nem sempre decoram.** Redes enormes, com mais parâmetros
  do que exemplos, muitas vezes generalizam bem, contrariando a intuição do
  polinômio. O motivo ainda é pesquisado; parte dele está no próprio jeito
  como a descida do gradiente escolhe entre as muitas soluções possíveis.
- **Decorar às vezes é desejável.** Um modelo de linguagem que sabe a
  capital da França "decorou" um fato. O problema é decorar ruído, não
  decorar fatos.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Hora de juntar a Parte 3 num projeto. No [capítulo 14](./14-digitos), uma rede
treinada com 60 mil dígitos escritos à mão lê o número que você desenhar, e
você pode olhar dentro de cada camada.
:::

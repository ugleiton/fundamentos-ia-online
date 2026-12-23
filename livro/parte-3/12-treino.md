<script setup>
const perguntas = [
  {
    pergunta: 'Qual é a ordem de um passo de treino?',
    opcoes: [
      'Atualizar pesos → calcular perda → calcular previsão',
      'Calcular previsão → calcular perda → backpropagation → atualizar pesos',
      'Backpropagation → previsão → perda → atualizar pesos',
    ],
    certa: 1,
    explicacao: 'Ida (previsão), medida (perda), volta (gradientes) e correção (atualização). E de novo.',
  },
  {
    pergunta: 'Com 1 neurônio oculto, a rede não resolve o XOR. Por quê?',
    opcoes: [
      'Porque a taxa de aprendizado está errada',
      'Porque um neurônio oculto só traça uma reta, e o XOR precisa de pelo menos duas',
      'Porque o XOR não tem solução',
    ],
    certa: 1,
    explicacao: 'Cada neurônio oculto contribui com uma "dobra" na fronteira. O XOR precisa de duas retas combinadas.',
  },
  {
    pergunta: 'Uma rede 2 → 4 → 1 tem quantos parâmetros?',
    opcoes: ['9', '12', '17', '13'],
    certa: 2,
    explicacao: 'Camada oculta: 4 × 2 pesos + 4 vieses = 12. Saída: 1 × 4 pesos + 1 viés = 5. Total: 17.',
  },
]
</script>

# O laço de treino

<span class="etiqueta">Parte 3 · Capítulo 12</span>

<p class="abertura">Agora é só girar a manivela: prever, medir o erro, repartir
a culpa, corrigir. De novo e de novo. Neste capítulo, uma rede treina
dentro da sua página, e você vê a fronteira de decisão tomar forma.</p>

## A pergunta

**Como juntar tudo e treinar de verdade?** Temos a perda (cap. 9), a descida
do gradiente (cap. 10) e o backpropagation (cap. 11). Falta colocá-los num
laço e decidir quando parar.

## A intuição

::: tip Intuição: chutar, medir, corrigir, repetir
Aprender a arremessar uma bola de papel no cesto: você arremessa, vê que
passou longe à direita, corrige um pouco para a esquerda e arremessa de novo.
Nenhum arremesso isolado ensina tudo; é a repetição de pequenas correções
que calibra o braço.
:::

O laço de treino, em quatro linhas:

1. **Prever**: passe um lote de exemplos pela rede.
2. **Medir**: calcule a perda.
3. **Culpar**: faça o backpropagation e obtenha o gradiente de cada peso.
4. **Corrigir**: dê um passo de descida do gradiente.

## Mexa

Pontos de duas cores. A rede recebe as duas coordenadas de cada ponto e tenta
dizer a cor. O fundo mostra a resposta da rede em cada lugar do plano. Os
quadradinhos à direita mostram o que cada neurônio da camada oculta separa
sozinho.

<Experimento titulo="Uma rede treinando ao vivo" numero="12.1" alto>
  <Playground />
</Experimento>

Roteiro sugerido:

1. Com **XOR** e 4 neurônios, aperte **Treinar**. Em poucos segundos, o fundo
   se divide em quatro quadrantes. É o problema do capítulo 4, resolvido.
2. Reduza para **1 neurônio**: a rede não consegue mais. Com **2**, às vezes
   consegue. Olhe os quadradinhos: cada neurônio traça uma reta, e a camada
   de saída combina as retas.
3. Tente o **círculo**: quantos neurônios são precisos?
4. Tente a **espiral** com 1 camada de 8 e depois com 2 camadas de 8. A
   segunda camada combina as combinações da primeira.
5. Aumente muito a taxa de aprendizado e veja a perda ficar instável.

## Na ponta do lápis

O que a rede descobre no XOR pode ser escrito à mão com dois neurônios
ocultos e degraus (sem treino):

- $h_1 = \text{degrau}(x_1 + x_2 - 0{,}5)$: "pelo menos um" (OU)
- $h_2 = \text{degrau}(x_1 + x_2 - 1{,}5)$: "os dois" (E)
- $\text{saída} = \text{degrau}(h_1 - h_2 - 0{,}5)$: "OU, mas não E"

| x₁ | x₂ | h₁ | h₂ | h₁ − h₂ − 0,5 | saída |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | −0,5 | 0 |
| 0 | 1 | 1 | 0 | 0,5 | 1 |
| 1 | 0 | 1 | 0 | 0,5 | 1 |
| 1 | 1 | 1 | 1 | −0,5 | 0 |

A rede treinada chega a algo parecido, só que com ativações suaves e números
menos redondos, e sem ninguém ter dito "use um OU e um E".

## A fórmula

O laço inteiro, para cada passo $t$:

$$
\begin{aligned}
&\text{lote } B_t \text{ sorteado} \\
&L_t = \frac{1}{|B_t|} \sum_{(x, y) \in B_t} \text{perda}\big(\text{rede}_w(x),\, y\big) \\
&w \leftarrow w - \eta\, \nabla_w L_t
\end{aligned}
$$

Uma passada completa por todos os exemplos de treino se chama **época**.
Neste playground, cada passo usa todos os pontos de uma vez (o lote é o
conjunto inteiro), então um passo é uma época.

## Como o computador faz

Este experimento roda inteiro no seu navegador: a cada quadro da animação,
cerca de 60 vezes por segundo, a página faz 4 passos de treino nos 160 pontos
e redesenha o fundo calculando a rede em 3.600 pontos do plano.

Com 4 neurônios, a rede tem 17 parâmetros. Cada passo faz 160 idas e 160
voltas: alguns milhares de multiplicações. Para o processador, é nada. O
modelo de histórias deste livro, com 5,8 milhões de parâmetros, precisou de
uma placa de vídeo por cerca de uma hora; os grandes modelos comerciais usam
milhares de placas por meses. O laço é o mesmo.

## Onde a analogia falha

::: warning Onde a analogia falha
- **A rede não "entende" o XOR.** Ela encontra pesos que separam os pontos
  que viu. Fora da região dos dados, o fundo pode ter qualquer cor.
- **Começar de outro lugar muda o fim.** Os pesos iniciais são sorteados.
  Com outra semente, a rede pode chegar a outra solução, ou empacar.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Com neurônios suficientes, a rede acerta qualquer conjunto de treino. Isso é
bom? Nem sempre. No [capítulo 13](./13-overfitting) você vai ver um modelo
decorar o treino e errar tudo o que é novo.
:::

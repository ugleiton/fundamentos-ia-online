<script setup>
const perguntas = [
  {
    pergunta: 'Por que a atenção sozinha não percebe a ordem das palavras?',
    opcoes: [
      'Porque ela soma vetores com pesos, e uma soma não muda se trocarmos a ordem das parcelas',
      'Porque ela lê de trás para frente',
      'Porque ela ignora verbos',
    ],
    certa: 0,
    explicacao: 'Notas, softmax e média ponderada não dependem de onde cada palavra está. Sem posição, a frase é um saco de palavras.',
  },
  {
    pergunta: 'Como o modelo de histórias recebe a posição de cada token?',
    opcoes: [
      'Um número inteiro colado ao final do vetor',
      'Um vetor aprendido para cada posição (0 a 255), somado ao embedding do token',
      'Não recebe',
    ],
    certa: 1,
    explicacao: 'É uma segunda tabela, como a de embeddings, mas indexada pela posição. As duas linhas são somadas.',
  },
  {
    pergunta: 'No mapa de semelhança entre as posições aprendidas, o que se vê?',
    opcoes: [
      'As primeiras posições são bem diferentes das demais; depois, cada posição é quase igual às vizinhas',
      'Todas as posições são idênticas',
      'As posições pares são parecidas entre si e as ímpares também',
    ],
    certa: 0,
    explicacao: 'Nas primeiras posições há pouquíssimo contexto, e o modelo precisa se comportar diferente; depois, a posição muda devagar, e posições vizinhas ficam com cosseno acima de 0,9.',
  },
]
</script>

# Posição

<span class="etiqueta">Parte 5 · Capítulo 22</span>

<p class="abertura">"O cão mordeu o homem" é notícia comum. "O homem mordeu o
cão" é manchete. As palavras são as mesmas; só a ordem mudou. Uma rede que não
sabe a ordem das palavras não sabe quem fez o quê.</p>

## A pergunta

**Como a rede sabe a ordem das palavras?** A atenção compara e mistura
vetores. Nenhuma dessas contas sabe se uma palavra veio antes ou depois da
outra. Essa informação precisa ser colocada dentro dos próprios vetores.

## A intuição

::: tip Intuição: o crachá com o número da cadeira
Num auditório, todos usam crachá com o nome. Se cada um também tiver o número
da cadeira no crachá, quem olhar o crachá sabe **quem** é e **onde** está
sentado.

O vetor de posição é esse número da cadeira, escrito como um vetor e somado ao
vetor da palavra.
:::

## Mexa

Primeiro, o problema. Duas frases com as mesmas palavras em outra ordem; olhe
o que a atenção faz com "mordeu".

<Experimento titulo="Quem mordeu quem?" numero="22.1">
  <OrdemPalavras />
</Experimento>

Sem posição, os vetores de saída são idênticos até a última casa. Ligue a
posição e eles se separam.

Agora, o modelo de histórias. À esquerda, a semelhança entre os vetores de
posição que ele aprendeu. À direita, o texto que ele gera com e sem esses
vetores.

<Experimento titulo="As posições que o modelo aprendeu" numero="22.2" alto>
  <PosicoesGPT />
</Experimento>

No mapa, cada quadradinho compara duas posições: quanto mais forte a cor, mais
parecidos os vetores. As primeiras posições (canto de cima, à esquerda) são
bem diferentes de todas as outras: ali há pouquíssimo texto para olhar, e o
modelo precisa agir de outro jeito. Depois, a cor muda devagar: cada posição é
quase igual às vizinhas e vai se afastando das distantes. Ninguém programou
isso; o modelo aprendeu que a distância no texto importa.

À direita, sem as posições, o modelo ainda sabe palavras e combinações, mas
perde a noção de sequência e entra em laço: "de um menino de um menino de um
menino...".

## Na ponta do lápis

No experimento 22.1, "mordeu" é $(0{,}5;\ 0{,}5;\ 1;\ 0)$ e está na posição 2
nas duas frases. As outras palavras são as mesmas ("o" duas vezes, "cão",
"homem"), só em posições trocadas.

A nota de "mordeu" com "cão" é a mesma nas duas frases, porque nenhum dos dois
vetores mudou. O mesmo vale para "homem" e "o". Pesos iguais, vetores iguais:
a soma ponderada é idêntica, só com as parcelas em outra ordem.

Com posição, "cão" na posição 1 vira $\text{cão} + p_1$; na posição 4, vira
$\text{cão} + p_4$. Os vetores já não são os mesmos, e a nota muda.

## A fórmula

A entrada do primeiro bloco, para o token $x_t$ na posição $t$:

$$
h_t = E_{x_t} + P_t
$$

$E$ é a tabela de embeddings (capítulo 16) e $P$ é a tabela de posições, com
uma linha para cada posição possível, até o contexto máximo.

O artigo original do Transformer usava vetores fixos, feitos de senos e
cossenos de frequências diferentes (é o que o experimento 22.1 usa):

$$
P_{t,2k} = \sin\!\left(\frac{t}{10000^{2k/d}}\right) \qquad P_{t,2k+1} = \cos\!\left(\frac{t}{10000^{2k/d}}\right)
$$

Os modelos GPT, incluindo o deste livro, simplesmente **aprendem** a tabela
$P$, como qualquer peso. Modelos maiores costumam usar variações que giram os
vetores Q e K conforme a posição, em vez de somar.

## Como o computador faz

É mais uma consulta de tabela e uma soma: 256 números somados a outros 256.
Custo quase zero.

O preço está em outro lugar: a tabela $P$ só tem 256 linhas. O modelo não tem
como representar a posição 257, e por isso o contexto tem um limite rígido.
Quando a conversa passa disso, o programa precisa descartar o começo.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Não é um número, é um vetor.** "Posição 7" não é o número 7 colado no
  vetor. É uma direção no espaço de 256 dimensões, misturada ao significado
  da palavra.
- **A rede não lê "cadeira 7".** Ela aprende a usar esses vetores da forma que
  for útil. Algumas cabeças usam a posição para olhar o token anterior; outras
  a ignoram.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Temos atenção com Q, K e V, máscara, várias cabeças e posição. No
[capítulo 23](./23-bloco), montamos o bloco completo, empilhamos seis deles e
vemos o que acontece quando desligamos peças.
:::

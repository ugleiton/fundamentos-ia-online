<script setup>
const perguntas = [
  {
    pergunta: 'O que o modelo de código recebe e o que ele escreve?',
    opcoes: [
      'Recebe testes e escreve a docstring',
      'Recebe a assinatura da função com a descrição (docstring) e escreve o corpo',
      'Recebe o corpo e escreve a assinatura',
    ],
    certa: 1,
    explicacao: 'Cada exemplo de treino é "def nome(params): + docstring + corpo + fim". Na hora de usar, damos a primeira parte e o modelo continua.',
  },
  {
    pergunta: 'Se cada tentativa passa nos testes com chance de 40%, qual a chance de pelo menos uma de 3 tentativas independentes passar?',
    opcoes: ['40%', 'Cerca de 78%', '120%'],
    certa: 1,
    explicacao: '1 − (1 − 0,4)³ = 1 − 0,216 ≈ 0,78. Sortear várias vezes e testar cada uma é uma estratégia poderosa quando existe um juiz automático.',
  },
  {
    pergunta: 'A perda de validação do modelo de código subiu no fim do treino, mas ele continuou resolvendo 100% das tarefas novas. Como?',
    opcoes: [
      'É um erro de medida',
      'A perda cobra uma resposta exata de referência; o modelo passou a preferir outra forma de escrever, igualmente correta',
      'Os testes estão errados',
    ],
    certa: 1,
    explicacao: '"return sum(numeros)" e um laço somando dão o mesmo resultado. A perda pune escolher o outro jeito; os testes, não.',
  },
]
</script>

# Laboratório: código

<span class="etiqueta">Parte 6 · Capítulo 30</span>

<p class="abertura">Código é texto com uma vantagem enorme: dá para saber se
está certo. Basta rodar e testar. Este capítulo treina um GPT pequeno para
escrever funções curtas em Python e confere cada uma com Python de verdade,
dentro do seu navegador.</p>

## A pergunta

**Como um modelo escreve código que funciona?** Para o modelo, código é só
mais uma sequência de tokens. Mas, diferente de uma história, um código errado
falha de um jeito que dá para medir.

## A intuição

::: tip Intuição: um juiz que não se engana
Numa redação, dois professores podem dar notas diferentes. Num exercício de
programação, o professor roda os testes: passou ou não passou.

O modelo continua sendo um palpiteiro (capítulo 32). Mas, com um juiz
automático, dá para pedir vários palpites e ficar só com os que passam.
:::

## Mexa

Escolha uma tarefa que o modelo **nunca viu** no treino e clique em
**Escrever e testar**. Na primeira vez, o navegador baixa o Python (cerca de
11 MB).

<Experimento titulo="O modelo programa, o Python confere" numero="30.1" alto>
  <LabCodigo />
</Experimento>

O modelo acerta todas as tarefas da lista. Antes de se impressionar, faça
o teste de verdade: **mude a descrição**. Tente, por exemplo:

- trocar o nome da função ou dos parâmetros por outros (ele costuma se
  adaptar);
- trocar a descrição por outra parecida, com palavras diferentes ("Calcula o
  total dos valores.");
- pedir algo que não está em nenhuma das 33 famílias de tarefas do treino,
  como "Devolve o número de consoantes da palavra." Edite também os testes,
  para conferir o resultado.

E clique em **5 tentativas com sorteio**: com temperatura acima de zero, cada
tentativa sai diferente, e algumas podem passar onde a gulosa falhou.

## Na ponta do lápis

Como o conjunto de treino foi montado:

| | |
|---|---|
| Famílias de tarefas | 33 (somar uma lista, inverter um texto, contar vogais, fatorial...) |
| Combinações de treino | 1.864 tarefas (nome da função × parâmetros × descrição) |
| Corpos de referência | 1 ou 2 por tarefa, 3.381 exemplos ao todo |
| Combinações separadas para teste | 196, nunca vistas no treino |
| Tokens de treino | 8,2 milhões (os exemplos repetidos 60 vezes, embaralhados) |

Cada exemplo é um texto assim, seguido do token de fim:

```
def soma_lista(numeros):
    """Devolve a soma dos números da lista."""
    return sum(numeros)
```

## A fórmula

A medida padrão para modelos de código é a **pass@k**: a chance de pelo menos
uma de $k$ tentativas passar nos testes. Se uma tentativa passa com
probabilidade $p$, e as tentativas são independentes:

$$
\text{pass@}k = 1 - (1 - p)^k
$$

Com $p = 0{,}3$: uma tentativa acerta 30% das vezes; cinco tentativas,
$1 - 0{,}7^5 \approx 83\%$. Por isso a temperatura importa (capítulo 26): com
temperatura 0, todas as tentativas são iguais, e $k$ tentativas valem uma.

## Como o computador faz

O modelo tem 4,98 milhões de parâmetros, o mesmo formato do modelo de
histórias, com um tokenizador próprio de 696 tokens treinado em código (há
tokens para quatro espaços de recuo, para ` return`, para ` range`...). O treino levou
cerca de 11 minutos numa GPU T4.

A curva de perda tem uma surpresa. A perda de treino parou em 0,22, mas a de
validação caiu até o passo 2.500 e depois **subiu**, de 0,27 para 0,38. Pelo
capítulo 13, seria overfitting. Mesmo assim, no fim, o modelo resolveu **100%**
das 196 tarefas novas. A perda compara a resposta com **um** corpo de
referência; quando o modelo prefere outra forma de escrever, igualmente certa,
a perda sobe e os testes continuam passando. Para código, o que importa é o
teste.

No navegador:

1. O modelo gera o corpo no Web Worker de sempre.
2. Outro Web Worker roda o **Pyodide**, o interpretador Python oficial
   compilado para WebAssembly, um formato que o navegador executa direto.
3. O programa junta assinatura e corpo, executa e avalia cada teste.
4. Se a execução passa de 3 segundos (um laço infinito, por exemplo), o
   worker é destruído e recriado. O código gerado nunca roda fora dessa
   caixa de areia.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Teste passando não prova que o código está certo.** Prova que ele acerta
  aqueles casos. Testes fracos deixam passar código errado.
- **Este modelo é um especialista minúsculo.** Ele conhece 33 tipos de
  função. Os modelos de código de verdade leram bilhões de linhas, em dezenas
  de linguagens, e mesmo assim erram, inventam funções que não existem e
  precisam de revisão.
- **Nunca rode código gerado sem isolamento.** Aqui ele roda numa caixa de
  areia, no seu navegador. Em sistemas reais, o código gerado por modelos
  precisa da mesma cautela que código de um desconhecido.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Histórias, conversa, música e código: quatro usos do mesmo GPT pequeno. Como
eles se comparam aos modelos grandes que você usa no dia a dia? É o
[capítulo 31](./31-modelos-grandes).
:::

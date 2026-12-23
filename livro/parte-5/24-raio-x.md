<script setup>
const perguntas = [
  {
    pergunta: 'O que a "lente dos logits" mostra?',
    opcoes: [
      'O que o modelo preveria se a conta parasse depois de um certo bloco',
      'Os pesos da última camada',
      'A probabilidade de cada letra',
    ],
    certa: 0,
    explicacao: 'Aplica a normalização final e a tabela de saída ao vetor intermediário. É uma espiada no palpite parcial.',
  },
  {
    pergunta: 'Para gerar o próximo token, o modelo processa qual vetor na saída?',
    opcoes: ['A média de todos os tokens', 'O vetor do último token, depois do último bloco', 'O vetor do primeiro token'],
    certa: 1,
    explicacao: 'Graças à atenção, o vetor do último token já carrega o que importa da frase. É ele que vira as notas do vocabulário.',
  },
  {
    pergunta: 'O modelo de histórias tem cerca de 5,85 milhões de parâmetros. Em int8 (1 byte cada), quanto ocupa?',
    opcoes: ['Cerca de 6 MB', 'Cerca de 600 MB', 'Cerca de 60 KB'],
    certa: 0,
    explicacao: 'Um byte por parâmetro, mais as escalas de cada linha: uns 6 MB, o que se baixa ao abrir este capítulo.',
  },
]
</script>

# Raio-X de um GPT

<span class="etiqueta">Parte 5 · Capítulo 24</span>

<p class="abertura">Este capítulo não traz peça nova. Ele junta tudo: uma
frase entra, passa pelo tokenizador, pelos embeddings, por seis blocos de
atenção e MLP, e sai como uma lista de probabilidades. Você pode ver cada
etapa, com os números de verdade.</p>

## A pergunta

**O que acontece dentro do modelo, do texto à resposta?** Vamos seguir uma
única frase pelo caminho inteiro, com o modelo de histórias rodando no seu
navegador.

## A intuição

::: tip Intuição: o laboratório de exames
Um raio-X mostra o que está dentro sem abrir. Aqui é igual: o modelo roda
normalmente, mas a cada etapa guardamos uma cópia do que passou por ela. Não
muda nada na conta, só deixa ver.
:::

## Mexa

Escreva uma frase e clique em **Raio-X**.

<Experimento titulo="O GPT por dentro" numero="24.1" alto>
  <RaioX />
</Experimento>

Roteiro de observação:

1. **Tokens.** Cada pedaço com o seu id. Palavras comuns são um token só.
2. **Atenção do último token.** Troque de camada. Nas primeiras, a atenção
   costuma ser mais espalhada ou presa ao token anterior; nas do meio, aparecem
   ligações com palavras específicas da frase.
3. **O palpite se formando.** Logo após o embedding, o palpite é quase
   aleatório, ou repete a própria palavra. Bloco a bloco, ele se aproxima da
   resposta final.
4. **Resposta final.** As probabilidades dos 8 tokens mais prováveis.

Compare "O cachorro latiu porque estava com" e "A menina chorou porque estava
com". O final ("estava com") é igual; as previsões não.

## Na ponta do lápis

O caminho completo, com as formas das matrizes, para uma frase de 7 tokens:

| Etapa | O que entra | O que sai |
|---|---|---|
| Tokenizador | texto | 7 ids |
| Embedding + posição | 7 ids | 7 × 256 |
| Bloco 1 a 6 | 7 × 256 | 7 × 256 |
| Normalização final | 7 × 256 | 7 × 256 |
| Saída (só o último token) | 1 × 256 | 1 × 4.096 notas |
| Softmax | 4.096 notas | 4.096 probabilidades |

A forma não muda ao longo dos blocos: é sempre "um vetor de 256 por token".
Cada bloco só reescreve esses vetores.

## A fórmula

Juntando os capítulos 16 a 23:

$$
\begin{aligned}
h^{(0)}_t &= E_{x_t} + P_t \\
h^{(\ell)} &= \text{Bloco}_\ell\big(h^{(\ell-1)}\big), \quad \ell = 1,\dots,6 \\
P(x_{t+1} \mid x_{\le t}) &= \text{softmax}\big(E \cdot \text{LN}(h^{(6)}_t)\big)
\end{aligned}
$$

A **lente dos logits** aplica a última linha a $h^{(\ell)}_t$ para um $\ell$
intermediário. Funciona porque o atalho residual mantém todos os $h^{(\ell)}$
no "mesmo idioma": cada bloco só soma correções a ele.

## Como o computador faz

Os pesos do modelo ficam num arquivo binário de uns 6 MB. Cada linha de cada
matriz foi guardada em **int8**, números inteiros de −127 a 127, com uma escala
por linha: o peso de verdade é $\text{inteiro} \times \text{escala}$. Isso
divide o tamanho por 4 em relação a números de 32 bits, com perda pequena de
precisão.

As contas rodam num **Web Worker**, uma linha de execução separada do
navegador, para a página não travar. O programa é o mesmo que gera texto nos
próximos capítulos, escrito em TypeScript, com uma conta por vez, sem GPU.

Para confirmar que ele faz a conta certa, o projeto tem um teste automático:
para três frases, compara as notas calculadas no navegador com as calculadas
pelo PyTorch no treino. As notas têm que bater até a segunda casa decimal.

## Onde a analogia falha

::: warning Onde a analogia falha
- **Ver não é entender.** Olhar pesos de atenção e palpites intermediários dá
  pistas, mas não explica o modelo. Entender redes por dentro é uma área de
  pesquisa ativa, a **interpretabilidade**, e está longe de resolvida.
- **Um modelo pequeno é mais simples de olhar.** Modelos grandes têm
  dezenas de camadas, milhares de dimensões e comportamentos que não aparecem
  aqui.
:::

## Confira

<Quiz :perguntas="perguntas" />

## Próximo passo

::: info Próximo capítulo
Este modelo nem sempre soube escrever. Começou com pesos aleatórios. No
[capítulo 25](./25-treinando), assistimos ao treino dele, do ruído às
histórias.
:::

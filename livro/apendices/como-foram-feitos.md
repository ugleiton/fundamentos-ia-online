# Como os modelos foram feitos

<span class="etiqueta">Apêndice</span>

<p class="abertura">Todos os modelos que rodam neste livro foram treinados do
zero, com dados abertos, e o código de treino está no repositório. Este
apêndice conta como, com os números de cada um.</p>

## Onde foram treinados

Os treinos rodaram em notebooks na nuvem com uma GPU NVIDIA T4, gratuita com
limite de horas semanais. Cada treino é um programa Python (PyTorch) que baixa
os dados, treina, mede e exporta o resultado. Os modelos pequenos (dígitos e
mapa de palavras) rodaram só em CPU.

## Os modelos

| Modelo | Capítulos | Arquitetura | Parâmetros | Dados | Treino |
|---|---|---|---|---|---|
| Dígitos | 14 | rede 784 → 32 → 16 → 10, ReLU | 25.818 | MNIST: 60 mil imagens, com pequenas rotações e deslocamentos | 30 épocas, Adam; 96,6% de acerto no teste |
| Mapa de palavras | 16 | word2vec skip-gram, 48 dimensões | — | 900 mil histórias; 2.500 palavras no mapa | CPU; projeção em 2D com t-SNE |
| Histórias | 15 a 26, 32 | GPT, 6 blocos, 8 cabeças, vetores de 256, contexto 256 | 5,85 milhões | 1,4 milhão de histórias; tokenizador BPE de 4.096 tokens | 40.000 passos, lotes de 64 × 256 tokens |
| Conversa | 27, 28 | o modelo de histórias, ajustado | 5,85 milhões | 60 mil diálogos gerados + 8 mil histórias | 6.000 passos, ~6 minutos, perda só nas falas do assistente |
| Música | 29 | GPT, 6 blocos, 6 cabeças, vetores de 192, contexto 512 | 2,78 milhões | 213 mil melodias ABC; um caractere por token (71) | 20.000 passos, ~33 minutos |
| Código | 30 | GPT, 6 blocos, 8 cabeças, vetores de 256, contexto 256 | 4,98 milhões | 3.381 funções Python geradas; BPE de 696 tokens | 8.000 passos, ~11 minutos |

Os GPTs seguem o desenho do GPT-2: posições aprendidas, normalização antes
de cada peça, ativação GELU, atalho residual e a mesma tabela de embeddings na
entrada e na saída.

## Receita de treino

Comum a todos os GPTs:

- **Otimizador**: AdamW, com decaimento de pesos 0,1 nas matrizes.
- **Taxa de aprendizado**: aquecimento linear, depois descida em cosseno até
  um décimo do máximo.
- **Corte do gradiente**: norma máxima 1,0.
- **Precisão mista**: contas em 16 bits, pesos em 32.
- **Avaliação**: a cada 500 passos, a perda em textos separados do treino.

## Os dados de cada modelo

**Histórias.** O conjunto *Pequenas Estórias* é uma tradução para o português
do TinyStories, histórias curtas escritas com vocabulário de criança. O
tokenizador foi treinado em 150 mil delas.

**Conversa.** Não existe um conjunto aberto de diálogos simples em português
nesse estilo, então os diálogos foram **gerados por um programa**: saudações,
perguntas sobre o próprio modelo, pedidos de histórias sobre ~70 temas (a
resposta é uma história real do conjunto que fala daquele tema), pedidos para
continuar uma história e perguntas fora do assunto, com recusas educadas. A
perda só conta nos tokens do assistente (capítulo 27).

**Música.** As melodias do IrishMAN foram limpas: ficam só os cabeçalhos de
unidade, compasso e tom (`L:`, `M:`, `K:`), saem acordes cifrados,
ornamentos escritos entre `!` e melodias com várias vozes, e entram só as de
até 900 caracteres.

**Código.** Um programa gera funções a partir de 33 famílias (somar lista,
inverter texto, fatorial...), combinando nomes, parâmetros e descrições. Cada
corpo de referência foi conferido com testes. Uma em cada dez combinações foi
separada para avaliação e nunca aparece no treino.

## Do treino ao navegador

1. **Quantização.** Cada matriz de pesos é guardada em inteiros de 8 bits,
   com uma escala por linha: o peso é $\text{inteiro} \times \text{escala}$.
   O arquivo fica 4 vezes menor que em 32 bits.
2. **Manifesto.** Um JSON descreve cada tensor (nome, forma, posição no
   arquivo), a configuração e frases de referência.
3. **Referências.** Antes de exportar, o modelo troca os próprios pesos pelos
   quantizados e calcula as notas de três frases. Assim, a referência é
   exatamente o que o navegador deve reproduzir.
4. **Teste de paridade.** Um teste automático roda o código TypeScript do
   livro com o arquivo exportado e compara com as referências: as notas devem
   bater até a segunda casa decimal, e a geração gulosa deve ser idêntica. O
   mesmo teste confere se o tokenizador em TypeScript corta o texto igual ao
   de Python.

## O que roda no seu navegador

- Os modelos rodam num Web Worker, em TypeScript puro, sem GPU e sem
  bibliotecas de IA. Cada passo processa só o token novo, graças ao cache de
  chaves e valores.
- Os arquivos dos modelos (de 3 a 6 MB) só são baixados quando você clica
  para carregar um experimento.
- O Python do capítulo 30 é o Pyodide, baixado de um CDN público só quando
  você usa o laboratório.
- Nada do que você digita sai do seu computador.

## Reproduzir

O repositório tem, na pasta `treino/`, um programa por modelo e um script que
envia cada treino para o serviço de notebooks. Os treinos de GPT pedem uma
GPU; os de dígitos e palavras rodam em CPU.

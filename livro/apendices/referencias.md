# Referências e licenças

<span class="etiqueta">Apêndice</span>

<p class="abertura">As ideias deste livro vêm de décadas de pesquisa. Aqui
estão os trabalhos originais de cada peça, os conjuntos de dados usados nos
modelos e as licenças de tudo.</p>

## Artigos, na ordem em que aparecem no livro

**Parte 1 · O neurônio**

- McCulloch, W. S. e Pitts, W. (1943). *A logical calculus of the ideas
  immanent in nervous activity*. O primeiro modelo matemático de neurônio.
- Rosenblatt, F. (1958). *The perceptron: a probabilistic model for
  information storage and organization in the brain*. O neurônio que aprende.
- Minsky, M. e Papert, S. (1969). *Perceptrons*. Os limites de um neurônio
  sozinho, como o XOR (capítulo 4).

**Parte 3 · Aprender**

- Rumelhart, D. E., Hinton, G. E. e Williams, R. J. (1986). *Learning
  representations by back-propagating errors*. O backpropagation.
- LeCun, Y., Bottou, L., Bengio, Y. e Haffner, P. (1998). *Gradient-based
  learning applied to document recognition*. Inclui a base MNIST de dígitos.
- Kingma, D. P. e Ba, J. (2015). *Adam: a method for stochastic
  optimization*. O otimizador usado em todos os treinos do livro.
- Srivastava, N. et al. (2014). *Dropout: a simple way to prevent neural
  networks from overfitting*.

**Parte 4 · Palavras viram números**

- Mikolov, T. et al. (2013). *Efficient estimation of word representations
  in vector space* e *Distributed representations of words and phrases and
  their compositionality*. O word2vec.
- Sennrich, R., Haddow, B. e Birch, A. (2016). *Neural machine translation
  of rare words with subword units*. O BPE aplicado a modelos de linguagem.
- van der Maaten, L. e Hinton, G. (2008). *Visualizing data using t-SNE*. A
  técnica usada para desenhar o mapa de palavras em 2D.

**Parte 5 · Atenção e o GPT**

- Bahdanau, D., Cho, K. e Bengio, Y. (2015). *Neural machine translation by
  jointly learning to align and translate*. A primeira atenção em redes de
  linguagem.
- Vaswani, A. et al. (2017). *Attention is all you need*. O Transformer.
- Ba, J. L., Kiros, J. R. e Hinton, G. E. (2016). *Layer normalization*.
- He, K. et al. (2016). *Deep residual learning for image recognition*. O
  atalho residual.
- Hendrycks, D. e Gimpel, K. (2016). *Gaussian error linear units (GELUs)*.
- Radford, A. et al. (2018). *Improving language understanding by generative
  pre-training*. O primeiro GPT.
- Radford, A. et al. (2019). *Language models are unsupervised multitask
  learners*. O GPT-2, cuja arquitetura os modelos deste livro seguem.
- Holtzman, A. et al. (2020). *The curious case of neural text
  degeneration*. O top-p (capítulo 26).
- nostalgebraist (2020). *interpreting GPT: the logit lens*. A "lente dos
  logits" do capítulo 24.
- Olsson, C. et al. (2022). *In-context learning and induction heads*. As
  cabeças que copiam do contexto (capítulos 21 e 32).
- Eldan, R. e Li, Y. (2023). *TinyStories: how small can language models be
  and still speak coherent English?* A ideia de treinar modelos pequenos com
  histórias simples.

**Parte 6 · Do modelo ao assistente**

- Brown, T. et al. (2020). *Language models are few-shot learners*. O GPT-3.
- Kaplan, J. et al. (2020). *Scaling laws for neural language models*.
- Hoffmann, J. et al. (2022). *Training compute-optimal large language
  models*. O estudo "Chinchilla" (capítulo 31).
- Ouyang, L. et al. (2022). *Training language models to follow instructions
  with human feedback*. Ajuste com instruções e preferências (capítulo 27).
- Lewis, P. et al. (2020). *Retrieval-augmented generation for
  knowledge-intensive NLP tasks*. Buscar antes de responder (capítulo 32).
- Chen, M. et al. (2021). *Evaluating large language models trained on
  code*. Medir modelos de código com testes (capítulo 30).
- Wu, S. et al. (2023). *TunesFormer: forming Irish tunes with control codes
  by bar patching*. Apresenta o conjunto de melodias IrishMAN.

## Conjuntos de dados

| Modelo | Conjunto | Licença |
|---|---|---|
| Histórias e conversa | [Pequenas Estórias](https://huggingface.co/datasets/DominuZ/TinyStories-pt-BR), tradução para o português do TinyStories | CDLA-Sharing-1.0 |
| Mapa de palavras | o mesmo conjunto acima | CDLA-Sharing-1.0 |
| Música | [IrishMAN](https://huggingface.co/datasets/sander-wood/irishman), melodias em notação ABC | MIT; as melodias são de domínio público |
| Dígitos | [MNIST](https://huggingface.co/datasets/ylecun/mnist) | MIT, conforme a página do conjunto |
| Código | gerado por programa próprio do livro (funções curtas em Python com testes) | MIT, como o código do livro |
| Diálogos | gerados por programa próprio, a partir das histórias acima | CDLA-Sharing-1.0, por derivar delas |

A licença **CDLA-Sharing-1.0** permite usar e modificar os dados, inclusive
para treinar modelos, e pede que dados derivados sejam compartilhados nos
mesmos termos.

## Bibliotecas usadas no site

| Biblioteca | Para quê | Licença |
|---|---|---|
| VitePress e Vue | o site e os componentes interativos | MIT |
| MathJax (via markdown-it-mathjax3) | as fórmulas | Apache-2.0 / MIT |
| abcjs | a partitura do capítulo 29 | MIT |
| Pyodide | o Python no navegador, no capítulo 30, baixado só quando usado | MPL-2.0 |
| Bricolage Grotesque, Source Serif 4, JetBrains Mono | as fontes | SIL Open Font License |

Os modelos rodam com um código próprio, em TypeScript, escrito para este livro;
nenhuma biblioteca de IA é usada no navegador.

## Licenças deste livro

- **Texto**: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br).
  Pode copiar, adaptar e usar, inclusive comercialmente, citando a fonte.
- **Código** (componentes, núcleo, scripts de treino): MIT.
- **Modelos treinados**: seguem a licença dos dados de cada um, conforme a
  tabela acima.

## Para continuar estudando

- **3Blue1Brown**, série em vídeo *Neural networks*: redes, gradiente,
  backpropagation e Transformers, com animações excelentes.
- **Andrej Karpathy**, série *Neural Networks: Zero to Hero*: constrói um
  GPT do zero, em código, passo a passo.
- **Jay Alammar**, *The Illustrated Transformer*: o Transformer em
  diagramas.
- **Dive into Deep Learning** (d2l.ai): livro aberto, com teoria e código.

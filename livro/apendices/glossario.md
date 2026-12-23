# Glossário

<span class="etiqueta">Apêndice</span>

<p class="abertura">Os termos do livro, em ordem alfabética, com uma definição
curta e o capítulo onde aparecem pela primeira vez.</p>

**Adam.** Otimizador que ajusta o tamanho do passo de cada peso conforme o
histórico dos gradientes. Usado em todos os treinos do livro.
[Cap. 10](../parte-3/10-gradiente)

**Ajuste fino** (*fine-tuning*). Continuar o treino de um modelo já treinado,
com dados de uma tarefa específica, como diálogos. [Cap. 27](../parte-6/27-ajuste-fino)

**Alucinação.** Resposta fluente e confiante, mas falsa. Consequência de o
modelo prever texto provável, não verdadeiro. [Cap. 32](../parte-6/32-limites-e-proximos-passos)

**Atalho residual.** Somar a saída de uma peça ao vetor que entrou nela, em
vez de substituí-lo. Mantém redes profundas treináveis. [Cap. 23](../parte-5/23-bloco)

**Atenção.** Mecanismo em que cada token mistura informação dos outros, com
pesos que dependem de quanto cada um é relevante. [Cap. 19](../parte-5/19-atencao)

**Ativação** (função de). Função aplicada à soma ponderada de um neurônio:
degrau, sigmoide, ReLU, tanh, GELU. Dá à rede a capacidade de dobrar o espaço.
[Cap. 3](../parte-1/03-ativacao)

**Backpropagation.** Algoritmo que calcula o gradiente do erro em relação a
cada peso, de trás para frente, pela regra da cadeia. [Cap. 11](../parte-3/11-backpropagation)

**Bigrama.** Par de palavras (ou tokens) vizinhas. Um modelo de bigramas prevê
a próxima palavra olhando só a anterior. [Cap. 18](../parte-4/18-proxima-palavra)

**BPE** (*Byte Pair Encoding*). Algoritmo que constrói o vocabulário de tokens
fundindo, repetidamente, o par de símbolos vizinhos mais frequente. [Cap. 15](../parte-4/15-tokens)

**Cabeça** (de atenção). Uma das atenções paralelas de um bloco, cada uma com
os seus próprios Q, K e V. [Cap. 21](../parte-5/21-mascara-e-cabecas)

**Cache KV.** Guardar as chaves e os valores das posições já processadas, para
gerar cada token novo sem recalcular o texto inteiro. [Cap. 20](../parte-5/20-qkv)

**Camada.** Conjunto de neurônios que recebem as mesmas entradas. Em conta, é
uma multiplicação de matriz mais o viés. [Cap. 6](../parte-2/06-matrizes)

**Chave** (K, *key*). Vetor de cada token que é comparado com as consultas dos
outros para decidir a atenção. [Cap. 20](../parte-5/20-qkv)

**Consulta** (Q, *query*). Vetor de cada token que representa "o que estou
procurando". [Cap. 20](../parte-5/20-qkv)

**Contexto.** O texto que o modelo enxerga de uma vez, medido em tokens. Tem
tamanho máximo fixo. [Cap. 18](../parte-4/18-proxima-palavra)

**Cosseno** (semelhança). Medida de quanto dois vetores apontam para a mesma
direção, de −1 a 1. [Cap. 5](../parte-2/05-vetores)

**Descida do gradiente.** Ajustar os pesos um pouco na direção contrária ao
gradiente do erro, repetidas vezes. [Cap. 10](../parte-3/10-gradiente)

**Embedding.** Vetor de números que representa um token (ou outra coisa),
aprendido no treino. [Cap. 16](../parte-4/16-embeddings)

**Entropia cruzada.** Medida de erro para classificação: $-\ln$ da
probabilidade dada à resposta certa. [Cap. 9](../parte-3/09-erro)

**Época.** Uma passada completa por todos os exemplos de treino. [Cap. 12](../parte-3/12-treino)

**Gradiente.** Vetor com a derivada do erro em relação a cada peso: diz para
onde o erro cresce mais rápido. [Cap. 10](../parte-3/10-gradiente)

**GPT** (*Generative Pre-trained Transformer*). Pilha de blocos Transformer
com máscara causal, treinada para prever o próximo token. [Cap. 24](../parte-5/24-raio-x)

**Guloso** (geração). Escolher sempre o token mais provável. Equivale a
temperatura 0. [Cap. 26](../parte-5/26-gerar)

**kNN** (*k-nearest neighbors*, k vizinhos mais próximos). Classificar um
caso novo pela votação dos k exemplos guardados mais parecidos com ele. Não
tem treino; o k controla o quanto ele decora. [Cap. 13](../parte-3/13-overfitting)

**Lente dos logits.** Aplicar a saída do modelo a um vetor intermediário para
ver o palpite parcial depois de cada bloco. [Cap. 24](../parte-5/24-raio-x)

**Logit.** Nota de cada opção antes do softmax. [Cap. 8](../parte-2/08-rede)

**Lote** (*batch*). Grupo de exemplos processados juntos num passo de treino.
[Cap. 12](../parte-3/12-treino)

**Máscara causal.** Impede que cada posição olhe para as posições seguintes.
[Cap. 21](../parte-5/21-mascara-e-cabecas)

**Matriz.** Tabela de números. Uma camada inteira de pesos é uma matriz.
[Cap. 6](../parte-2/06-matrizes)

**MLP** (*multilayer perceptron*). Rede de camadas totalmente conectadas, com
ativação entre elas. Dentro de cada bloco do Transformer. [Cap. 8](../parte-2/08-rede)

**Normalização de camada** (*layer norm*). Ajusta um vetor para média 0 e
desvio 1, depois aplica escala e deslocamento aprendidos. [Cap. 23](../parte-5/23-bloco)

**Overfitting.** Quando a rede decora o treino e piora em exemplos novos.
[Cap. 13](../parte-3/13-overfitting)

**Parâmetro.** Qualquer número ajustado pelo treino: pesos e vieses.
[Cap. 2](../parte-1/02-pesos-e-vies)

**Perplexidade.** $e^{\text{perda}}$: de quantas opções igualmente prováveis o
modelo parece estar escolhendo. [Cap. 25](../parte-5/25-treinando)

**Peso.** Número que diz quanto uma entrada importa para um neurônio.
[Cap. 2](../parte-1/02-pesos-e-vies)

**Pré-treino.** O treino longo, em muito texto, para prever o próximo token.
Vem antes do ajuste fino. [Cap. 25](../parte-5/25-treinando)

**Produto escalar.** Soma dos produtos de dois vetores, posição por posição.
[Cap. 5](../parte-2/05-vetores)

**Quantização.** Guardar os pesos com menos bits (por exemplo, inteiros de 8
bits com uma escala), para ocupar menos espaço. [Cap. 24](../parte-5/24-raio-x)

**RAG** (geração aumentada por busca). Buscar documentos e colocá-los no
contexto antes de o modelo responder. [Cap. 32](../parte-6/32-limites-e-proximos-passos)

**ReLU.** Ativação que zera os negativos e mantém os positivos.
[Cap. 3](../parte-1/03-ativacao)

**Sigmoide.** Ativação em forma de S que leva qualquer número para entre 0 e
1. [Cap. 3](../parte-1/03-ativacao)

**Skip-gram.** Versão do word2vec que, dada uma palavra, prevê as vizinhas.
[Cap. 17](../parte-4/17-word2vec)

**Softmax.** Transforma uma lista de notas em probabilidades que somam 1.
[Cap. 8](../parte-2/08-rede)

**Taxa de aprendizado.** Tamanho do passo na descida do gradiente.
[Cap. 10](../parte-3/10-gradiente)

**Temperatura.** Divide os logits antes do softmax: baixa deixa a escolha mais
certa; alta, mais variada. [Cap. 26](../parte-5/26-gerar)

**Tensor.** Generalização de vetores e matrizes para mais dimensões.
[Cap. 7](../parte-2/07-tensores)

**Token.** Pedaço de texto (palavra, parte de palavra, caractere) que o modelo
lê e escreve. [Cap. 15](../parte-4/15-tokens)

**Top-k / top-p.** Cortes da distribuição antes do sorteio: só os $k$ mais
prováveis, ou os mais prováveis até somar $p$. [Cap. 26](../parte-5/26-gerar)

**Transformer.** Arquitetura feita de blocos de atenção e MLP com atalhos
residuais. [Cap. 23](../parte-5/23-bloco)

**Validação** (conjunto de). Exemplos separados do treino, usados para medir
se o modelo generaliza. [Cap. 13](../parte-3/13-overfitting)

**Valor** (V, *value*). Vetor de cada token que é efetivamente misturado na
saída da atenção. [Cap. 20](../parte-5/20-qkv)

**Vetor.** Lista ordenada de números; um ponto ou uma seta num espaço.
[Cap. 5](../parte-2/05-vetores)

**Viés.** Número somado ao resultado do neurônio, que desloca o ponto de
decisão. [Cap. 2](../parte-1/02-pesos-e-vies)

**Vocabulário.** O conjunto de todos os tokens que o modelo conhece.
[Cap. 15](../parte-4/15-tokens)

**Word2vec.** Método que aprende embeddings fazendo cada palavra prever as
vizinhas. [Cap. 17](../parte-4/17-word2vec)

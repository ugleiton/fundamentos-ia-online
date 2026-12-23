type Item = { text: string; link: string }
const cap = (n: number, slug: string, titulo: string, parte: number): Item => ({
  text: `${n}. ${titulo}`,
  link: `/parte-${parte}/${String(n).padStart(2, '0')}-${slug}`,
})

export const capitulos = [
  { parte: 1, titulo: 'Um neurônio toma uma decisão', itens: [
    cap(1, 'neuronio', 'O que é um neurônio artificial', 1),
    cap(2, 'pesos-e-vies', 'Pesos e viés', 1),
    cap(3, 'ativacao', 'Ativação: do número à decisão', 1),
    cap(4, 'limites', 'O que um neurônio não consegue', 1),
  ] },
  { parte: 2, titulo: 'Matrizes: muitos neurônios de uma vez', itens: [
    cap(5, 'vetores', 'Vetores e produto escalar', 2),
    cap(6, 'matrizes', 'Multiplicação de matrizes', 2),
    cap(7, 'tensores', 'Tensores multidimensionais', 2),
    cap(8, 'rede', 'A rede inteira, até a decisão', 2),
  ] },
  { parte: 3, titulo: 'Como a rede aprende', itens: [
    cap(9, 'erro', 'Medindo o erro', 3),
    cap(10, 'gradiente', 'Descida do gradiente', 3),
    cap(11, 'backpropagation', 'Backpropagation', 3),
    cap(12, 'treino', 'O laço de treino', 3),
    cap(13, 'overfitting', 'Decorar não é aprender', 3),
    cap(14, 'digitos', 'Projeto: ler dígitos', 3),
  ] },
  { parte: 4, titulo: 'Palavras em números', itens: [
    cap(15, 'tokens', 'Tokens', 4),
    cap(16, 'embeddings', 'Embeddings', 4),
    cap(17, 'word2vec', 'De onde vêm os embeddings', 4),
    cap(18, 'proxima-palavra', 'Prever a próxima palavra', 4),
  ] },
  { parte: 5, titulo: 'Construindo o LLM', itens: [
    cap(19, 'atencao', 'Por que atenção', 5),
    cap(20, 'qkv', 'Query, Key e Value', 5),
    cap(21, 'mascara-e-cabecas', 'Máscara e múltiplas cabeças', 5),
    cap(22, 'posicao', 'Posição', 5),
    cap(23, 'bloco', 'O bloco Transformer', 5),
    cap(24, 'raio-x', 'Raio-X do GPT', 5),
    cap(25, 'treinando', 'Treinando o GPT', 5),
    cap(26, 'gerar', 'Gerar é escolher', 5),
  ] },
  { parte: 6, titulo: 'A mesma máquina, três ofícios', itens: [
    cap(27, 'ajuste-fino', 'De completar texto a responder', 6),
    cap(28, 'conversa', 'Laboratório: conversa', 6),
    cap(29, 'musica', 'Laboratório: música', 6),
    cap(30, 'codigo', 'Laboratório: código', 6),
    cap(31, 'modelos-grandes', 'Do nosso modelo aos grandes', 6),
    cap(32, 'limites-e-proximos-passos', 'Limites e próximos passos', 6),
  ] },
]

export const sidebar = [
  { text: 'Início', items: [
    { text: 'Apresentação', link: '/' },
    { text: 'Como ler este livro', link: '/como-ler' },
    { text: 'Sumário', link: '/sumario' },
  ] },
  ...capitulos.map((p) => ({
    text: `Parte ${p.parte}: ${p.titulo}`,
    collapsed: false,
    items: p.itens,
  })),
  { text: 'Apêndices', collapsed: true, items: [
    { text: 'A. Matemática de bolso', link: '/apendices/matematica' },
    { text: 'B. Glossário', link: '/apendices/glossario' },
    { text: 'C. Como os modelos foram feitos', link: '/apendices/como-foram-feitos' },
    { text: 'D. Referências e licenças', link: '/apendices/referencias' },
  ] },
]

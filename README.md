# Fundamentos de IA

Um livro interativo, em português, que vai do neurônio artificial até modelos
de linguagem que conversam, compõem música e escrevem código, todos rodando
dentro da página.

**Leia online:** <https://ugleiton.github.io/fundamentos-ia-online/>

## Como é o livro

Cada capítulo parte de uma pergunta do dia a dia, passa por uma intuição e um
experimento interativo, refaz a conta à mão e só então mostra a fórmula. Não é
preciso programar nem instalar nada.

## Os modelos

Todos foram treinados do zero, com dados abertos, e rodam no navegador em
TypeScript puro (sem GPU e sem bibliotecas de IA). Os arquivos só são baixados
quando o leitor abre o experimento.

| Modelo | Tamanho | Dados |
|---|---|---|
| Histórias (GPT) | 5,85 milhões de parâmetros | Pequenas Estórias (TinyStories em português) |
| Conversa | o de histórias, ajustado com diálogos | diálogos gerados a partir das histórias |
| Música (GPT) | 2,78 milhões | IrishMAN, melodias em notação ABC |
| Código (GPT) | 4,98 milhões | funções Python geradas, com testes |
| Dígitos | 25 mil | MNIST |
| Mapa de palavras | word2vec, 48 dimensões | Pequenas Estórias |

Detalhes no apêndice "Como os modelos foram feitos".

## Como rodar o site localmente

Só é preciso Docker.

```bash
make imagem     # uma vez: imagem Node com git
make instalar   # dependências
make dev        # http://localhost:5173/fundamentos-ia-online/
make conferir   # tipos, testes e build
```

## Organização

| Pasta | Conteúdo |
|---|---|
| `livro/` | Os capítulos em Markdown (VitePress) |
| `componentes/` | Os experimentos interativos (Vue) |
| `nucleo/` | As contas (neurônio, matrizes, autograd, GPT), separadas do desenho e testadas |
| `testes/` | Testes das contas |
| `treino/` | Como os modelos publicados no livro foram treinados |

## Licenças

Texto sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br);
código sob a licença MIT (arquivo `LICENSE`). Os dados usados no treino e as
respectivas licenças estão no apêndice "Referências e licenças".

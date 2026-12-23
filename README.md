# Fundamentos de IA

Um livro interativo, em português, que vai do neurônio artificial até modelos
de linguagem que conversam, compõem música e escrevem código, todos rodando
dentro da página.

**Leia online:** <https://ugleiton.github.io/fundamentos-ia-online/>

## Como é o livro

Cada capítulo parte de uma pergunta do dia a dia, passa por uma intuição e um
experimento interativo, refaz a conta à mão e só então mostra a fórmula. Não é
preciso programar nem instalar nada.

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

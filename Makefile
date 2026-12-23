# Tudo roda no Docker: não é preciso ter Node instalado.
IMAGEM = fundamentos-ia-node

imagem: ; docker build -q -t $(IMAGEM) docker
RODAR = docker run --rm -u $$(id -u):$$(id -g) -e HOME=/tmp -v $(CURDIR):/app -w /app

.PHONY: imagem instalar dev test tipos build preview conferir
instalar: ; $(RODAR) $(IMAGEM) npm ci
dev: ; $(RODAR) -it -p 5173:5173 $(IMAGEM) npm run dev
test: ; $(RODAR) $(IMAGEM) npm test
tipos: ; $(RODAR) $(IMAGEM) npm run tipos
build: ; $(RODAR) $(IMAGEM) npm run build
preview: ; $(RODAR) -it -p 4173:4173 $(IMAGEM) npm run preview
conferir: tipos test build

# Capturas de tela (Playwright em Docker) de um build servido em URL.
PW = mcr.microsoft.com/playwright:v1.66.1-noble
capturas: ; docker run --rm --network host -u $$(id -u):$$(id -g) -e HOME=/tmp -v $(CURDIR):/app -w /app $(PW) node ferramentas/capturar.mjs $(URL) capturas $(PAGINAS)

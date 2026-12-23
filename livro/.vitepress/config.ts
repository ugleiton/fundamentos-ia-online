import { defineConfig } from 'vitepress'
import { fileURLToPath } from 'node:url'
import { sidebar } from './sidebar'

const raiz = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  lang: 'pt-BR',
  title: 'Fundamentos de IA',
  description: 'Do neurônio ao LLM: um livro interativo, em português, para entender IA mexendo nela.',
  base: '/fundamentos-ia-online/',
  cleanUrls: true,
  lastUpdated: true,
  markdown: { math: true, lineNumbers: false },
  head: [
    ['link', { rel: 'icon', href: '/fundamentos-ia-online/favicon.svg', type: 'image/svg+xml' }],
    ['meta', { name: 'theme-color', content: '#5b3fd0' }],
  ],
  themeConfig: {
    logo: '/favicon.svg',
    nav: [
      { text: 'Começar', link: '/parte-1/01-neuronio' },
      { text: 'Sumário', link: '/sumario' },
      { text: 'Glossário', link: '/apendices/glossario' },
    ],
    sidebar,
    outline: { level: [2, 3], label: 'Nesta página' },
    docFooter: { prev: 'Anterior', next: 'Próximo' },
    darkModeSwitchLabel: 'Aparência',
    lightModeSwitchTitle: 'Mudar para o tema claro',
    darkModeSwitchTitle: 'Mudar para o tema escuro',
    sidebarMenuLabel: 'Menu',
    returnToTopLabel: 'Voltar ao topo',
    lastUpdated: { text: 'Atualizado em', formatOptions: { dateStyle: 'short' } },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Buscar', buttonAriaLabel: 'Buscar' },
          modal: {
            noResultsText: 'Nada encontrado para',
            resetButtonTitle: 'Limpar',
            footer: { selectText: 'abrir', navigateText: 'navegar', closeText: 'fechar' },
          },
        },
      },
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/ugleiton/fundamentos-ia-online' }],
    footer: {
      message: 'Texto sob CC BY 4.0, código sob MIT.',
      copyright: 'Fundamentos de IA',
    },
  },
  vite: {
    resolve: {
      alias: {
        '@nucleo': raiz('../../nucleo'),
        '@comp': raiz('../../componentes'),
      },
    },
    worker: { format: 'es' },
  },
})

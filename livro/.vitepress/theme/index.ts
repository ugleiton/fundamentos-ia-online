import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { defineAsyncComponent, type Component } from 'vue'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/jetbrains-mono'
import './style.css'

// Cada experimento vira um componente global com o nome do arquivo.
// Carrega só quando a página o usa.
const modulos = import.meta.glob('../../../componentes/**/*.vue')

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    for (const [caminho, carregar] of Object.entries(modulos)) {
      const nome = caminho.split('/').pop()!.replace('.vue', '')
      app.component(nome, defineAsyncComponent(carregar as () => Promise<Component>))
    }
  },
} satisfies Theme

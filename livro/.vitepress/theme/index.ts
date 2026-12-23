import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { defineAsyncComponent, h, type Component } from 'vue'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import HeroIlustracao from '../../../componentes/inicio/HeroIlustracao.vue'

// Cada experimento vira um componente global com o nome do arquivo.
// Carrega só quando a página o usa.
const modulos = import.meta.glob('../../../componentes/**/*.vue')

export default {
  extends: DefaultTheme,
  // A ilustração animada ocupa o lugar da imagem no topo da página inicial.
  Layout: () => h(DefaultTheme.Layout, null, { 'home-hero-image': () => h(HeroIlustracao) }),
  enhanceApp({ app }) {
    for (const [caminho, carregar] of Object.entries(modulos)) {
      const nome = caminho.split('/').pop()!.replace('.vue', '')
      app.component(nome, defineAsyncComponent(carregar as () => Promise<Component>))
    }
  },
} satisfies Theme

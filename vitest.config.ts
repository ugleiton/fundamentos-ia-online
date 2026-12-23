import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  resolve: { alias: { '@nucleo': fileURLToPath(new URL('./nucleo', import.meta.url)) } },
  test: { include: ['testes/**/*.test.ts'] },
})

// Abre páginas do site, espera os experimentos e salva capturas.
// Uso: node ferramentas/capturar.mjs <url-base> <pasta> caminho1 [caminho2 ...]
import { chromium } from 'playwright'
const [base, pasta, ...caminhos] = process.argv.slice(2)
const nav = await chromium.launch()
let falhas = 0
for (const largura of [1280, 390]) {
  for (const tema of ['light', 'dark']) {
    if (largura === 390 && tema === 'dark') continue
    const ctx = await nav.newContext({ viewport: { width: largura, height: 900 }, colorScheme: tema, deviceScaleFactor: 1 })
    const pag = await ctx.newPage()
    pag.on('pageerror', (e) => { falhas++; console.log('ERRO', pag.url(), e.message) })
    pag.on('console', (m) => { if (m.type() === 'error') { falhas++; console.log('CONSOLE', pag.url(), m.text()) } })
    for (const c of caminhos) {
      await pag.goto(base + c, { waitUntil: 'networkidle' })
      await pag.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) } window.scrollTo(0, 0) })
      await pag.waitForTimeout(800)
      const nome = c.replace(/[\/.]/g, '_').replace(/^_+/, '') || 'inicio'
      await pag.screenshot({ path: `${pasta}/${nome}-${largura}-${tema}.png`, fullPage: true })
      const exps = await pag.locator('.experimento, .quiz').all()
      for (let i = 0; i < exps.length; i++) await exps[i].screenshot({ path: `${pasta}/${nome}-${largura}-${tema}-exp${i + 1}.png` })
    }
    await ctx.close()
  }
}
await nav.close()
console.log(falhas ? `${falhas} erro(s)` : 'sem erros no console')

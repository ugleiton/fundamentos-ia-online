// Abre uma página, clica no botão de carregar modelo (se houver), espera e captura os experimentos.
// Uso: node ferramentas/clicar.mjs <url> <pasta> <prefixo> [texto-do-botao]
import { chromium } from 'playwright'
const [url, pasta, prefixo, botao = 'Carregar o'] = process.argv.slice(2)
const nav = await chromium.launch()
const pag = await nav.newPage({ viewport: { width: 1280, height: 900 } })
const erros = []
pag.on('pageerror', (e) => erros.push(e.message))
pag.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()) })
await pag.goto(url, { waitUntil: 'networkidle' })
await pag.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)) } })
for (const b of await pag.getByRole('button', { name: new RegExp(botao) }).all()) { await b.click(); }
await pag.waitForTimeout(5000)
for (const b of await pag.getByRole('button', { name: /^(Analisar|Raio-X|Comparar|Gerar|▶ Gerar.*|♪ Compor|Escrever e testar|Me conta uma história sobre um dragão\.)$/ }).all()) { await b.click(); await pag.waitForTimeout(1500) }
await pag.waitForTimeout(Number(process.env.ESPERA ?? 3000))
const exps = await pag.locator('.experimento').all()
for (let i = 0; i < exps.length; i++) await exps[i].screenshot({ path: `${pasta}/${prefixo}-exp${i + 1}.png` })
console.log(erros.length ? 'ERROS: ' + erros.join(' | ') : 'sem erros')
await nav.close()

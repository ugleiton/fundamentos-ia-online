/// <reference lib="webworker" />
/**
 * Python de verdade no navegador (Pyodide), isolado num Web Worker.
 * Quem chama encerra o worker se a resposta demorar (laço infinito).
 */
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
type Pyodide = { runPython: (c: string) => unknown; globals: { set: (k: string, v: unknown) => void } }
let py: Pyodide | null = null

const RODAR = `
import json
_r = {"testes": [], "erro": None}
try:
    _escopo = {}
    exec(_codigo, _escopo)
    _f = _escopo[_nome]
    for _t in json.loads(_testes):
        try:
            _r["testes"].append(bool(eval(_t, {"f": _f})))
        except Exception as e:
            _r["testes"].append(type(e).__name__ + ": " + str(e))
except Exception as e:
    _r["erro"] = type(e).__name__ + ": " + str(e)
json.dumps(_r)
`

self.onmessage = async (e: MessageEvent<{ id: number; tipo: 'carregar' } | { id: number; tipo: 'rodar'; codigo: string; nome: string; testes: string[] }>) => {
  const m = e.data
  const responder = (d: object) => (self as unknown as Worker).postMessage({ id: m.id, ...d })
  try {
    if (!py) {
      const mod = await import(/* @vite-ignore */ PYODIDE + 'pyodide.mjs')
      py = (await mod.loadPyodide({ indexURL: PYODIDE })) as Pyodide
    }
    if (m.tipo === 'carregar') { responder({ pronto: true }); return }
    py.globals.set('_codigo', m.codigo)
    py.globals.set('_nome', m.nome)
    py.globals.set('_testes', JSON.stringify(m.testes))
    responder({ pronto: true, resultado: JSON.parse(String(py.runPython(RODAR))) })
  } catch (err) {
    responder({ erro: String(err) })
  }
}

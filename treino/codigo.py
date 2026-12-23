"""Modelo de código: aprende a escrever o corpo de funções Python a partir da docstring."""

from __future__ import annotations

import argparse
import json
import os
import random
import signal

import numpy as np
import torch

import tokenizador as tk
from exportar import exportar
from gpt import Config
from tarefas_codigo import passa, tarefas
from treinar import lotes, novo_modelo, treinar


def com_limite(seg, f, *a):
    def estourou(*_):
        raise TimeoutError
    signal.signal(signal.SIGALRM, estourou)
    signal.alarm(seg)
    try:
        return f(*a)
    except Exception:
        return False
    finally:
        signal.alarm(0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--saida", default="saida")
    ap.add_argument("--rapido", action="store_true")
    a = ap.parse_args()
    os.makedirs(a.saida, exist_ok=True)
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    treino_t, aval_t = tarefas()
    exemplos = [t["prompt"] + c + "\n" for t in treino_t for c in t["corpos"]]
    print(f"{len(exemplos)} exemplos de treino, {len(aval_t)} tarefas de avaliação", flush=True)

    dados_tok = tk.treinar(exemplos, 1024, min_freq_char=1)
    caminho_tok = os.path.join(a.saida, "tokenizador-codigo.json")
    with open(caminho_tok, "w", encoding="utf-8") as f:
        json.dump(dados_tok, f, ensure_ascii=False)
    tok = tk.Tokenizador(dados_tok)
    print(f"vocabulário: {len(dados_tok['vocab'])}", flush=True)

    rng_py = random.Random(0)
    ids = []
    for _ in range(60):
        rng_py.shuffle(exemplos)
        for e in exemplos:
            ids += tok.codificar(e) + [1]
    dados = np.array(ids, dtype=np.uint16)
    val_ids = []
    for t in aval_t:
        val_ids += tok.codificar(t["prompt"] + t["corpos"][0] + "\n") + [1]
    val = np.array(val_ids * 4, dtype=np.uint16)
    print(f"{len(dados) / 1e6:.1f} M tokens de treino", flush=True)

    c = Config(vocab=len(dados_tok["vocab"]), contexto=256, dim=256, camadas=6, cabecas=8, dropout=0.1)
    modelo = novo_modelo(c, dev)
    rng, rng_val = np.random.default_rng(0), np.random.default_rng(1)
    lotes_val = [lotes(val, c.contexto, 32, rng_val, dev) for _ in range(8)]
    passos = 200 if a.rapido else 8000
    hist = treinar(modelo, lambda: lotes(dados, c.contexto, 64, rng, dev), lambda k: lotes_val[k], passos,
                   lr=1e-3, aquecimento=200, avaliar_a_cada=50 if a.rapido else 500,
                   registro=os.path.join(a.saida, "historico-codigo.json"))

    modelo.eval()
    resultados = []
    for t in aval_t:
        p_ids = tok.codificar(t["prompt"])
        out = modelo.gerar(p_ids, 160, temperatura=0, fim=1)
        corpo = tok.decodificar([x for x in out[len(p_ids):] if x != 1]).rstrip("\n")
        ok = bool(com_limite(2, passa, t["prompt"], corpo, t["nome"], t["testes"]))
        resultados.append({"familia": t["familia"], "nome": t["nome"], "prompt": t["prompt"], "testes": t["testes"], "gerado": corpo, "passou": ok})
    taxa = sum(r["passou"] for r in resultados) / len(resultados)
    print(f"tarefas nunca vistas resolvidas (gulosa): {taxa:.3f}", flush=True)
    with open(os.path.join(a.saida, "tarefas-codigo.json"), "w", encoding="utf-8") as f:
        json.dump({"taxa_gulosa": round(taxa, 4), "tarefas": resultados}, f, ensure_ascii=False)

    prompts = [aval_t[i]["prompt"] for i in range(3)]
    exportar(modelo, a.saida, "codigo", [tok.codificar(p) for p in prompts],
             extra={"tokenizador": "tokenizador-codigo.json", "prompts": prompts, "perda_validacao": hist["validacao"][-1], "taxa_gulosa": round(taxa, 4)})
    print("pronto", flush=True)


if __name__ == "__main__":
    main()

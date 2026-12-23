"""Ajuste fino da conversa: parte do modelo de histórias e aprende o formato de diálogo.

A perda só conta nos trechos do assistente: o modelo aprende a responder,
não a imitar o usuário. Um pouco de história pura entra junto para ele não
esquecer o português.
"""

from __future__ import annotations

import argparse
import glob
import json
import os
import random

import numpy as np
import pandas as pd
import torch
from huggingface_hub import hf_hub_download

import tokenizador as tk
from dialogos import A, PROMPTS_AVALIACAO, U, gerar
from exportar import exportar
from gpt import GPT, Config
from treinar import lotes_com_mascara, treinar


def mascarar(tok: tk.Tokenizador, dialogo: str):
    """ids do diálogo e máscara: 1 onde o modelo deve aprender (falas do assistente)."""
    ids = tok.codificar(dialogo)
    mascara, falando = [], False
    for i in ids:
        if i == tok.id["<|assistente|>"]:
            mascara.append(0); falando = True
        elif i == tok.id["<|usuario|>"]:
            mascara.append(1 if falando else 0); falando = False
        else:
            mascara.append(1 if falando else 0)
    return ids, mascara


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--saida", default="saida")
    ap.add_argument("--rapido", action="store_true")
    a = ap.parse_args()
    os.makedirs(a.saida, exist_ok=True)
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    base = glob.glob("/kaggle/input/**/historias.pt", recursive=True) + glob.glob("saida/historias.pt")
    caminho_tok = glob.glob("/kaggle/input/**/tokenizador-historias.json", recursive=True) + glob.glob("saida/tokenizador-historias.json")
    print("base:", base[0], flush=True)
    ck = torch.load(base[0], map_location=dev)
    c = Config(**ck["config"])
    modelo = GPT(c).to(dev)
    modelo.load_state_dict(ck["estado"])
    tok = tk.Tokenizador.carregar(caminho_tok[0])

    p = hf_hub_download("DominuZ/TinyStories-pt-BR", "data/train-00007-of-00008.parquet", repo_type="dataset")
    historias = [h.strip() for h in pd.read_parquet(p, columns=["text"])["text"].dropna().tolist() if 80 < len(h) < 1400]
    random.Random(0).shuffle(historias)
    historias = historias[: 20_000 if a.rapido else 120_000]
    dialogos = gerar(historias, 4000 if a.rapido else 60_000)
    print(f"{len(dialogos)} diálogos; exemplo:\n{dialogos[0][:400]}", flush=True)

    exemplos = [mascarar(tok, d) for d in dialogos]
    exemplos = [e for e in exemplos if len(e[0]) <= c.contexto + 1]
    puras = [tok.codificar(h) + [1] for h in historias[-8000:]]
    exemplos += [(ids, [1] * len(ids)) for ids in puras if len(ids) <= c.contexto + 1]
    random.Random(1).shuffle(exemplos)
    val, tr = exemplos[:400], exemplos[400:]
    print(f"{len(tr)} exemplos de treino", flush=True)

    rng, rng_val = np.random.default_rng(0), np.random.default_rng(1)
    lotes_val = [lotes_com_mascara(val, c.contexto, 32, rng_val, dev, 1) for _ in range(8)]
    passos = 100 if a.rapido else 6000

    # Antes do ajuste: o que o modelo base responde aos mesmos pedidos (cap. 27).
    def responder(texto: str, n=80):
        ids = tok.codificar(f"{U}{texto}{A}")
        out = modelo.gerar(ids, n, temperatura=0.7, top_k=40, fim=1, gerador=torch.Generator(device=dev).manual_seed(3))
        return tok.decodificar([x for x in out[len(ids):] if x not in (1,)])
    modelo.eval()
    antes = {p: tok.decodificar([x for x in modelo.gerar(tok.codificar(p), 60, 0.7, 40, 1, torch.Generator(device=dev).manual_seed(3))]) for p in PROMPTS_AVALIACAO}
    modelo.train()

    hist = treinar(modelo, lambda: lotes_com_mascara(tr, c.contexto, 48, rng, dev, 1), lambda k: lotes_val[k], passos,
                   lr=3e-4, aquecimento=100, avaliar_a_cada=50 if a.rapido else 500,
                   registro=os.path.join(a.saida, "historico-conversa.json"))
    modelo.eval()
    depois = {p: responder(p) for p in PROMPTS_AVALIACAO}
    for p in PROMPTS_AVALIACAO:
        print(f"> {p}\n  {depois[p][:200]!r}", flush=True)
    with open(os.path.join(a.saida, "antes-depois-conversa.json"), "w", encoding="utf-8") as f:
        json.dump({"antes": antes, "depois": depois}, f, ensure_ascii=False)

    prompts = [f"{U}{p}{A}" for p in PROMPTS_AVALIACAO[:3]]
    exportar(modelo, a.saida, "conversa", [tok.codificar(p) for p in prompts],
             extra={"tokenizador": "tokenizador-historias.json", "prompts": prompts, "perda_validacao": hist["validacao"][-1]})
    print("pronto", flush=True)


if __name__ == "__main__":
    main()

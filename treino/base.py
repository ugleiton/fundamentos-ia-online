"""Modelo base: aprende português lendo histórias curtas (Pequenas Estórias).

Saídas (em --saida):
  tokenizador-historias.json   vocabulário e fusões do BPE
  historias.bin / .json        pesos int8 e manifesto
  historias.pt                 checkpoint completo, usado no ajuste fino da conversa
  linha-do-tempo.json          o que o modelo escrevia em cada momento do treino (cap. 25)
  amostra-historias.json       algumas centenas de histórias curtas para os experimentos da página
"""

from __future__ import annotations

import argparse
import json
import os
import random
from multiprocessing import Pool

import numpy as np
import pandas as pd
import torch
from huggingface_hub import hf_hub_download

import tokenizador as tk
from exportar import exportar
from gpt import Config
from treinar import lotes, novo_modelo, treinar

REPO = "DominuZ/TinyStories-pt-BR"
PROMPTS = ["Era uma vez", "Lia foi ao parque e", "O cachorro estava triste porque"]
_tok = None


def _iniciar(caminho):
    global _tok
    _tok = tk.Tokenizador.carregar(caminho)


def _codificar(textos):
    saida = []
    for t in textos:
        saida.extend(_tok.codificar(t.strip()))
        saida.append(1)  # <|fim|>
    return np.array(saida, dtype=np.uint16)


def carregar_textos(arquivos: int) -> tuple[list[str], list[str]]:
    treino = []
    for i in range(arquivos):
        p = hf_hub_download(REPO, f"data/train-0000{i}-of-00008.parquet", repo_type="dataset")
        treino += pd.read_parquet(p, columns=["text"])["text"].tolist()
    p = hf_hub_download(REPO, "data/validation-00000-of-00001.parquet", repo_type="dataset")
    val = pd.read_parquet(p, columns=["text"])["text"].tolist()
    limpar = lambda xs: [x for x in xs if isinstance(x, str) and 50 < len(x) < 3000]
    return limpar(treino), limpar(val)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--saida", default="saida")
    ap.add_argument("--rapido", action="store_true")
    a = ap.parse_args()
    os.makedirs(a.saida, exist_ok=True)
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    treino_txt, val_txt = carregar_textos(1 if a.rapido else 8)
    print(f"{len(treino_txt)} histórias de treino, {len(val_txt)} de validação", flush=True)
    random.seed(0)
    random.shuffle(treino_txt)

    caminho_tok = os.path.join(a.saida, "tokenizador-historias.json")
    dados_tok = tk.treinar(treino_txt[: 20_000 if a.rapido else 150_000], 4096)
    with open(caminho_tok, "w", encoding="utf-8") as f:
        json.dump(dados_tok, f, ensure_ascii=False)
    print(f"vocabulário: {len(dados_tok['vocab'])}", flush=True)

    n_hist = 30_000 if a.rapido else 1_400_000
    blocos = [treino_txt[i:i + 5000] for i in range(0, min(n_hist, len(treino_txt)), 5000)]
    with Pool(os.cpu_count(), initializer=_iniciar, initargs=(caminho_tok,)) as pool:
        treino = np.concatenate(pool.map(_codificar, blocos))
        val = np.concatenate(pool.map(_codificar, [val_txt[i:i + 5000] for i in range(0, len(val_txt), 5000)]))
    print(f"{len(treino) / 1e6:.1f} M tokens de treino, {len(val) / 1e6:.2f} M de validação", flush=True)

    _iniciar(caminho_tok)
    c = Config(vocab=len(dados_tok["vocab"]), contexto=256, dim=256, camadas=6, cabecas=8)
    modelo = novo_modelo(c, dev)
    rng = np.random.default_rng(0)
    rng_val = np.random.default_rng(1)
    lote = 64
    proximo = lambda: lotes(treino, c.contexto, lote, rng, dev)
    lotes_val = [lotes(val, c.contexto, lote, rng_val, dev) for _ in range(8)]

    passos = 300 if a.rapido else 40_000
    marcos = [0, 50, 100, 200, 400, 800, 1600, 3200, 6400, 12800, 25000, passos]
    marcos = sorted({m for m in marcos if m <= passos})
    linha = {"prompts": PROMPTS, "marcos": []}
    ger = torch.Generator(device=dev)

    def ao_marco(passo):
        ger.manual_seed(7)
        textos = []
        for p in PROMPTS:
            ids = _tok.codificar(p)
            out = modelo.gerar(ids, 60, temperatura=0.8, top_k=40, fim=1, gerador=ger)
            textos.append(_tok.decodificar([i for i in out if i != 1]))
        linha["marcos"].append({"passo": passo, "tokens_vistos": passo * lote * c.contexto, "textos": textos})
        print(f"[marco {passo}] {textos[0]!r}", flush=True)

    hist = treinar(
        modelo, proximo, lambda k: lotes_val[k], passos, lr=1.5e-3, aquecimento=300 if not a.rapido else 20,
        avaliar_a_cada=500 if not a.rapido else 50, marcos=marcos, ao_marco=ao_marco,
        registro=os.path.join(a.saida, "historico-historias.json"),
    )
    linha["historico"] = hist
    with open(os.path.join(a.saida, "linha-do-tempo.json"), "w", encoding="utf-8") as f:
        json.dump(linha, f, ensure_ascii=False)
    torch.save({"config": c.dict(), "estado": modelo.state_dict()}, os.path.join(a.saida, "historias.pt"))

    prompts_ids = [_tok.codificar(p) for p in PROMPTS]
    exportar(modelo, a.saida, "historias", prompts_ids, extra={"tokenizador": "tokenizador-historias.json", "prompts": PROMPTS, "perda_validacao": hist["validacao"][-1]})

    curtas = [t.strip() for t in val_txt if 200 < len(t) < 700]
    random.seed(3)
    with open(os.path.join(a.saida, "amostra-historias.json"), "w", encoding="utf-8") as f:
        json.dump({"fonte": REPO, "licenca": "CDLA-Sharing-1.0", "historias": random.sample(curtas, min(400, len(curtas)))}, f, ensure_ascii=False)
    print("pronto", flush=True)


if __name__ == "__main__":
    main()

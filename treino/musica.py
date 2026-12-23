"""Modelo de música: aprende melodias folclóricas escritas em notação ABC.

O tokenizador é o mesmo dos outros modelos, mas sem nenhuma fusão: cada
caractere é um token.
"""

from __future__ import annotations

import argparse
import json
import os
import random

import numpy as np
import torch
from huggingface_hub import hf_hub_download

import tokenizador as tk
from notacao_abc import compassos_certos, limpar
from exportar import exportar
from gpt import Config
from treinar import lotes, novo_modelo, treinar

REPO = "sander-wood/irishman"
PROMPTS = ["L:1/8\nM:6/8\nK:D\n", "L:1/8\nM:4/4\nK:G\n", "L:1/8\nM:3/4\nK:Ador\n"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--saida", default="saida")
    ap.add_argument("--rapido", action="store_true")
    a = ap.parse_args()
    os.makedirs(a.saida, exist_ok=True)
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    def ler(nome):
        with open(hf_hub_download(REPO, nome, repo_type="dataset"), encoding="utf-8") as f:
            brutos = [x["abc notation"] for x in json.load(f)]
        limpos = [limpar(x) for x in brutos]
        return [x for x in limpos if x and len(x) <= 900]

    treino_txt, val_txt = ler("train.json"), ler("validation.json")
    if a.rapido:
        treino_txt = treino_txt[:20000]
    print(f"{len(treino_txt)} melodias de treino, {len(val_txt)} de validação", flush=True)

    # Vocabulário de caracteres, sem fusões.
    chars: dict[str, int] = {}
    for t in treino_txt:
        for c in t:
            chars[c] = chars.get(c, 0) + 1
    alfabeto = sorted(c for c, n in chars.items() if n >= 50)
    dados_tok = {"vocab": tk.ESPECIAIS + alfabeto, "fusoes": [], "especiais": tk.ESPECIAIS}
    caminho_tok = os.path.join(a.saida, "tokenizador-musica.json")
    with open(caminho_tok, "w", encoding="utf-8") as f:
        json.dump(dados_tok, f, ensure_ascii=False)
    tok = tk.Tokenizador(dados_tok)
    print(f"vocabulário: {len(alfabeto)} caracteres", flush=True)

    def codificar(textos):
        ids = []
        for t in textos:
            ids += [tok.id.get(c, 0) for c in t] + [1]
        return np.array(ids, dtype=np.uint16)

    treino, val = codificar(treino_txt), codificar(val_txt)
    print(f"{len(treino) / 1e6:.1f} M tokens de treino", flush=True)

    c = Config(vocab=len(dados_tok["vocab"]), contexto=512, dim=192, camadas=6, cabecas=6)
    modelo = novo_modelo(c, dev)
    rng, rng_val = np.random.default_rng(0), np.random.default_rng(1)
    lote = 48
    lotes_val = [lotes(val, c.contexto, lote, rng_val, dev) for _ in range(8)]
    passos = 200 if a.rapido else 20_000
    hist = treinar(modelo, lambda: lotes(treino, c.contexto, lote, rng, dev), lambda k: lotes_val[k], passos,
                   lr=1.5e-3, aquecimento=300, avaliar_a_cada=500 if not a.rapido else 50,
                   registro=os.path.join(a.saida, "historico-musica.json"))

    # Avaliação: duração dos compassos nas melodias geradas e nas reais.
    modelo.eval()
    ger = torch.Generator(device=dev); ger.manual_seed(0)
    geradas = []
    for i in range(20 if a.rapido else 200):
        p = PROMPTS[i % len(PROMPTS)]
        out = modelo.gerar([tok.id[ch] for ch in p], 500, temperatura=0.9, top_k=30, fim=1, gerador=ger)
        geradas.append(tok.decodificar([x for x in out if x != 1]))
    def taxa(textos):
        cs = [compassos_certos(t) for t in textos]
        ok, tot = sum(x for x, _ in cs), sum(y for _, y in cs)
        return round(ok / tot, 4) if tot else 0.0
    aval = {"geradas": taxa(geradas), "reais": taxa(val_txt[:500]), "exemplos": geradas[:12]}
    print("avaliação", json.dumps({k: v for k, v in aval.items() if k != "exemplos"}), flush=True)
    with open(os.path.join(a.saida, "avaliacao-musica.json"), "w", encoding="utf-8") as f:
        json.dump(aval, f, ensure_ascii=False)

    exportar(modelo, a.saida, "musica", [[tok.id[ch] for ch in p] for p in PROMPTS],
             extra={"tokenizador": "tokenizador-musica.json", "prompts": PROMPTS, "perda_validacao": hist["validacao"][-1],
                    "compassos_certos": {"geradas": aval["geradas"], "reais": aval["reais"]}})
    random.seed(5)
    with open(os.path.join(a.saida, "amostra-melodias.json"), "w", encoding="utf-8") as f:
        json.dump({"fonte": REPO, "licenca": "MIT; melodias em domínio público", "melodias": random.sample(val_txt, 40)}, f, ensure_ascii=False)
    print("pronto", flush=True)


if __name__ == "__main__":
    main()

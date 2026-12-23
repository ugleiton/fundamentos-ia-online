"""Modelos pequenos dos capítulos 14 e 16.

digitos.json     rede 784 → 32 → 16 → 10 que lê dígitos desenhados (MNIST)
palavras.json    vetores de palavras (skip-gram) e um mapa 2D (t-SNE)
"""

from __future__ import annotations

import argparse
import io
import json
import os
import re
from collections import Counter

import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import torch.nn.functional as F
from huggingface_hub import hf_hub_download
from PIL import Image


def mnist(nome):
    df = pd.read_parquet(hf_hub_download("ylecun/mnist", f"mnist/{nome}-00000-of-00001.parquet", repo_type="dataset"))
    x = np.stack([np.array(Image.open(io.BytesIO(b["bytes"]))) for b in df["image"]]).astype(np.float32) / 255.0
    return x, df["label"].to_numpy()


def deslocar(x: torch.Tensor) -> torch.Tensor:
    """Aumento de dados: pequenas rotações, escalas e deslocamentos, como num desenho à mão."""
    n = x.shape[0]
    ang = (torch.rand(n, device=x.device) - 0.5) * 0.5
    esc = 1 + (torch.rand(n, device=x.device) - 0.5) * 0.3
    tx, ty = [(torch.rand(n, device=x.device) - 0.5) * 0.3 for _ in range(2)]
    cos, sen = torch.cos(ang) / esc, torch.sin(ang) / esc
    teta = torch.stack([torch.stack([cos, -sen, tx], 1), torch.stack([sen, cos, ty], 1)], 1)
    grade = F.affine_grid(teta, (n, 1, 28, 28), align_corners=False)
    return F.grid_sample(x.view(n, 1, 28, 28), grade, align_corners=False).view(n, 784)


def digitos(saida: str, rapido: bool, dev):
    xtr, ytr = mnist("train")
    xte, yte = mnist("test")
    xtr, ytr = torch.tensor(xtr.reshape(-1, 784), device=dev), torch.tensor(ytr, device=dev)
    xte_t, yte_t = torch.tensor(xte.reshape(-1, 784), device=dev), torch.tensor(yte, device=dev)
    torch.manual_seed(0)
    rede = nn.Sequential(nn.Linear(784, 32), nn.ReLU(), nn.Linear(32, 16), nn.ReLU(), nn.Linear(16, 10)).to(dev)
    otim = torch.optim.Adam(rede.parameters(), 2e-3)
    epocas = 2 if rapido else 30
    for ep in range(epocas):
        perm = torch.randperm(len(xtr), device=dev)
        for i in range(0, len(xtr), 128):
            idx = perm[i:i + 128]
            perda = F.cross_entropy(rede(deslocar(xtr[idx])), ytr[idx])
            otim.zero_grad(); perda.backward(); otim.step()
        with torch.no_grad():
            acc = (rede(xte_t).argmax(1) == yte_t).float().mean().item()
        print(f"dígitos época {ep}: acurácia no teste {acc:.4f}", flush=True)
    camadas = []
    for m in rede:
        if isinstance(m, nn.Linear):
            camadas.append({"W": np.round(m.weight.detach().cpu().numpy(), 4).tolist(), "b": np.round(m.bias.detach().cpu().numpy(), 4).tolist()})
    # Alguns exemplos do teste, em 0..255, para o leitor escolher.
    rng = np.random.default_rng(0)
    exemplos = []
    for d in range(10):
        for i in rng.choice(np.where(yte == d)[0], 3, replace=False):
            exemplos.append({"rotulo": int(d), "pixels": (xte[i] * 255).astype(np.uint8).flatten().tolist()})
    with open(os.path.join(saida, "digitos.json"), "w") as f:
        json.dump({"camadas": camadas, "acuracia_teste": round(acc, 4), "exemplos": exemplos, "fonte": "MNIST (ylecun/mnist)"}, f)


def palavras(saida: str, rapido: bool):
    from gensim.models import Word2Vec
    from sklearn.manifold import TSNE

    textos = []
    for i in range(1 if rapido else 3):
        p = hf_hub_download("DominuZ/TinyStories-pt-BR", f"data/train-0000{i}-of-00008.parquet", repo_type="dataset")
        textos += pd.read_parquet(p, columns=["text"])["text"].dropna().tolist()
    frases = [re.findall(r"[a-záàâãéêíóôõúüç]+", t.lower()) for t in textos]
    print(f"{len(frases)} histórias para os vetores de palavras", flush=True)
    w2v = Word2Vec(frases, vector_size=48, window=4, min_count=15, sg=1, negative=8, epochs=3 if rapido else 6, workers=os.cpu_count(), seed=1)
    cont = Counter(w for f in frases for w in f)
    # Tira as palavras mais frequentes (artigos, preposições), que poluem o mapa.
    ordem = [w for w, _ in cont.most_common() if w in w2v.wv][40:2540]
    V = np.stack([w2v.wv[w] for w in ordem])
    V = V / np.linalg.norm(V, axis=1, keepdims=True)
    xy = TSNE(2, perplexity=30, init="pca", random_state=0).fit_transform(V)
    xy = (xy - xy.min(0)) / (xy.max(0) - xy.min(0))
    q = np.clip(np.round(V * 127), -127, 127).astype(int)
    with open(os.path.join(saida, "palavras.json"), "w", encoding="utf-8") as f:
        json.dump({"palavras": ordem, "frequencia": [cont[w] for w in ordem], "xy": np.round(xy, 4).tolist(),
                   "dim": int(V.shape[1]), "vetores_int8": q.flatten().tolist(),
                   "fonte": "DominuZ/TinyStories-pt-BR", "licenca": "CDLA-Sharing-1.0"}, f, ensure_ascii=False)
    for w in ["gato", "mãe", "feliz", "bola"]:
        if w in w2v.wv:
            print(w, [x for x, _ in w2v.wv.most_similar(w, topn=6)], flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--saida", default="saida")
    ap.add_argument("--rapido", action="store_true")
    a = ap.parse_args()
    os.makedirs(a.saida, exist_ok=True)
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    digitos(a.saida, a.rapido, dev)
    palavras(a.saida, a.rapido)
    print("pronto", flush=True)


if __name__ == "__main__":
    main()

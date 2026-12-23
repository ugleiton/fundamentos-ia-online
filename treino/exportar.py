"""Exporta um GPT para o navegador: pesos em int8 por linha + manifesto JSON.

Também grava saídas de referência calculadas com os pesos JÁ quantizados,
para o teste de nucleo/gpt.ts comparar número a número.
"""

from __future__ import annotations

import json
import os

import numpy as np
import torch

from gpt import GPT


def quantizar(w: np.ndarray):
    """Uma escala por linha: w ≈ q * escala, com q inteiro entre -127 e 127."""
    escala = np.abs(w).max(axis=1, keepdims=True) / 127.0
    escala[escala == 0] = 1.0
    q = np.clip(np.round(w / escala), -127, 127).astype(np.int8)
    return q, escala[:, 0].astype(np.float32)


def exportar(modelo: GPT, pasta: str, nome: str, prompts_ids: list[list[int]], extra: dict | None = None):
    os.makedirs(pasta, exist_ok=True)
    modelo = modelo.float().cpu().eval()
    sd = modelo.state_dict()
    tensores, partes, pos = [], [], 0

    def alinhar():
        nonlocal pos
        r = (-pos) % 4
        if r:
            partes.append(b"\0" * r)
            pos += r

    for k, v in sd.items():
        a = v.numpy().astype(np.float32)
        if a.ndim == 2:
            q, esc = quantizar(a)
            # Troca o peso pelo quantizado para a referência bater com o navegador.
            sd[k].copy_(torch.from_numpy(q.astype(np.float32) * esc[:, None]))
            alinhar()
            ini_e = pos
            partes.append(esc.tobytes()); pos += esc.nbytes
            ini = pos
            partes.append(q.tobytes()); pos += q.nbytes
            tensores.append({"nome": k, "forma": list(a.shape), "tipo": "int8", "inicio": ini, "escalas": ini_e})
        else:
            alinhar()
            tensores.append({"nome": k, "forma": list(a.shape), "tipo": "f32", "inicio": pos})
            partes.append(a.tobytes()); pos += a.nbytes

    with open(os.path.join(pasta, f"{nome}.bin"), "wb") as f:
        for p in partes:
            f.write(p)

    referencias = []
    with torch.no_grad():
        for ids in prompts_ids:
            logits, _ = modelo(torch.tensor([ids]))
            ult = logits[0, -1]
            gulosa = modelo.gerar(ids, 12, temperatura=0)
            referencias.append({
                "ids": ids,
                "logits_inicio": [round(float(x), 5) for x in ult[:16]],
                "argmax": int(ult.argmax()),
                "gulosa": gulosa[len(ids):],
            })

    manifesto = {
        "nome": nome,
        "config": modelo.c.dict(),
        "parametros": modelo.num_parametros(),
        "bytes": pos,
        "tensores": tensores,
        "referencias": referencias,
        **(extra or {}),
    }
    with open(os.path.join(pasta, f"{nome}.json"), "w", encoding="utf-8") as f:
        json.dump(manifesto, f, ensure_ascii=False)
    return manifesto

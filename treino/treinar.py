"""Laço de treino comum a todos os GPTs do livro."""

from __future__ import annotations

import json
import math
import time

import numpy as np
import torch

from gpt import GPT, Config


def lotes(dados: np.ndarray, contexto: int, tamanho: int, gerador: np.random.Generator, dispositivo):
    ini = gerador.integers(0, len(dados) - contexto - 1, tamanho)
    x = np.stack([dados[i:i + contexto] for i in ini]).astype(np.int64)
    y = np.stack([dados[i + 1:i + 1 + contexto] for i in ini]).astype(np.int64)
    return torch.from_numpy(x).to(dispositivo, non_blocking=True), torch.from_numpy(y).to(dispositivo, non_blocking=True)


def lotes_com_mascara(exemplos: list[tuple[list[int], list[int]]], contexto: int, tamanho: int, gerador, dispositivo, pad: int):
    """Para ajuste fino: cada exemplo é (ids, máscara de perda). Alvo -1 é ignorado."""
    escolhidos = gerador.integers(0, len(exemplos), tamanho)
    x = np.full((tamanho, contexto), pad, dtype=np.int64)
    y = np.full((tamanho, contexto), -1, dtype=np.int64)
    for k, i in enumerate(escolhidos):
        ids, mascara = exemplos[i]
        ids, mascara = ids[: contexto + 1], mascara[: contexto + 1]
        n = len(ids) - 1
        x[k, :n] = ids[:-1]
        alvo = np.array(ids[1:])
        alvo[np.array(mascara[1:]) == 0] = -1
        y[k, :n] = alvo
    return torch.from_numpy(x).to(dispositivo), torch.from_numpy(y).to(dispositivo)


def lr_cosseno(passo: int, total: int, maximo: float, aquecimento: int, minimo_frac=0.1):
    if passo < aquecimento:
        return maximo * (passo + 1) / aquecimento
    p = (passo - aquecimento) / max(1, total - aquecimento)
    return maximo * (minimo_frac + (1 - minimo_frac) * 0.5 * (1 + math.cos(math.pi * p)))


def treinar(
    modelo: GPT,
    proximo_lote,
    lote_validacao,
    passos: int,
    lr: float = 1e-3,
    aquecimento: int = 200,
    avaliar_a_cada: int = 250,
    marcos: list[int] | None = None,
    ao_marco=None,
    registro: str | None = None,
    acumular: int = 1,
):
    """Treina e devolve o histórico de perdas. `ao_marco(passo)` roda nos marcos."""
    dev = next(modelo.parameters()).device
    decai = [p for n, p in modelo.named_parameters() if p.dim() >= 2]
    nao_decai = [p for n, p in modelo.named_parameters() if p.dim() < 2]
    otim = torch.optim.AdamW(
        [{"params": decai, "weight_decay": 0.1}, {"params": nao_decai, "weight_decay": 0.0}],
        lr=lr, betas=(0.9, 0.95), fused=dev.type == "cuda",
    )
    usa_amp = dev.type == "cuda"
    escalador = torch.amp.GradScaler(enabled=usa_amp)
    historico = {"passo": [], "treino": [], "validacao": []}
    marcos = set(marcos or [])
    inicio = time.time()
    soma, n = 0.0, 0

    for passo in range(passos + 1):
        if passo in marcos and ao_marco:
            modelo.eval(); ao_marco(passo); modelo.train()
        if passo % avaliar_a_cada == 0 or passo == passos:
            modelo.eval()
            with torch.no_grad(), torch.autocast(dev.type, dtype=torch.float16, enabled=usa_amp):
                perdas = [modelo(*lote_validacao(k))[1].item() for k in range(8)]
            val = float(np.mean(perdas))
            tr = soma / n if n else val
            historico["passo"].append(passo); historico["treino"].append(round(tr, 4)); historico["validacao"].append(round(val, 4))
            print(f"passo {passo:6d}  treino {tr:.3f}  validação {val:.3f}  {time.time() - inicio:7.0f}s", flush=True)
            soma, n = 0.0, 0
            modelo.train()
            if registro:
                with open(registro, "w") as f:
                    json.dump(historico, f)
        if passo == passos:
            break
        for g in otim.param_groups:
            g["lr"] = lr_cosseno(passo, passos, lr, aquecimento)
        for _ in range(acumular):
            x, y = proximo_lote()
            with torch.autocast(dev.type, dtype=torch.float16, enabled=usa_amp):
                _, perda = modelo(x, y)
            escalador.scale(perda / acumular).backward()
            soma += perda.item() / acumular
        n += 1
        escalador.unscale_(otim)
        torch.nn.utils.clip_grad_norm_(modelo.parameters(), 1.0)
        escalador.step(otim); escalador.update()
        otim.zero_grad(set_to_none=True)
    return historico


def novo_modelo(c: Config, dispositivo) -> GPT:
    torch.manual_seed(0)
    m = GPT(c).to(dispositivo)
    print(f"{m.num_parametros() / 1e6:.2f} M de parâmetros", flush=True)
    return m

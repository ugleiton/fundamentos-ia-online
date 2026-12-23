"""GPT pequeno, no estilo GPT-2, igual ao de nucleo/gpt.ts.

Embedding de token + embedding de posição aprendido, blocos com LayerNorm
antes da atenção e do MLP, GELU (aproximação por tanh) e cabeça de saída
amarrada ao embedding de token.
"""

from __future__ import annotations

import math
from dataclasses import asdict, dataclass

import torch
import torch.nn as nn
import torch.nn.functional as F


@dataclass
class Config:
    vocab: int = 4096
    contexto: int = 256
    dim: int = 256
    camadas: int = 6
    cabecas: int = 8
    dropout: float = 0.0

    def dict(self):
        return asdict(self)


class Atencao(nn.Module):
    def __init__(self, c: Config):
        super().__init__()
        self.c = c
        self.qkv = nn.Linear(c.dim, 3 * c.dim)
        self.saida = nn.Linear(c.dim, c.dim)
        self.drop = c.dropout

    def forward(self, x):
        B, T, D = x.shape
        h = self.c.cabecas
        q, k, v = self.qkv(x).split(D, dim=2)
        q = q.view(B, T, h, D // h).transpose(1, 2)
        k = k.view(B, T, h, D // h).transpose(1, 2)
        v = v.view(B, T, h, D // h).transpose(1, 2)
        y = F.scaled_dot_product_attention(q, k, v, is_causal=True, dropout_p=self.drop if self.training else 0)
        return self.saida(y.transpose(1, 2).contiguous().view(B, T, D))


class Bloco(nn.Module):
    def __init__(self, c: Config):
        super().__init__()
        self.ln1 = nn.LayerNorm(c.dim)
        self.atencao = Atencao(c)
        self.ln2 = nn.LayerNorm(c.dim)
        self.mlp_entrada = nn.Linear(c.dim, 4 * c.dim)
        self.mlp_saida = nn.Linear(4 * c.dim, c.dim)

    def forward(self, x):
        x = x + self.atencao(self.ln1(x))
        return x + self.mlp_saida(F.gelu(self.mlp_entrada(self.ln2(x)), approximate="tanh"))


class GPT(nn.Module):
    def __init__(self, c: Config):
        super().__init__()
        self.c = c
        self.tok = nn.Embedding(c.vocab, c.dim)
        self.pos = nn.Embedding(c.contexto, c.dim)
        self.blocos = nn.ModuleList(Bloco(c) for _ in range(c.camadas))
        self.ln_final = nn.LayerNorm(c.dim)
        self.apply(self._iniciar)
        for nome, p in self.named_parameters():
            if nome.endswith("saida.weight"):
                nn.init.normal_(p, 0, 0.02 / math.sqrt(2 * c.camadas))

    @staticmethod
    def _iniciar(m):
        if isinstance(m, nn.Linear):
            nn.init.normal_(m.weight, 0, 0.02)
            nn.init.zeros_(m.bias)
        elif isinstance(m, nn.Embedding):
            nn.init.normal_(m.weight, 0, 0.02)

    def forward(self, ids, alvos=None):
        T = ids.shape[1]
        x = self.tok(ids) + self.pos(torch.arange(T, device=ids.device))
        for b in self.blocos:
            x = b(x)
        logits = self.ln_final(x) @ self.tok.weight.T
        perda = None
        if alvos is not None:
            perda = F.cross_entropy(logits.view(-1, logits.size(-1)).float(), alvos.view(-1), ignore_index=-1)
        return logits, perda

    def num_parametros(self):
        return sum(p.numel() for p in self.parameters())

    @torch.no_grad()
    def gerar(self, ids: list[int], n: int, temperatura=0.8, top_k=40, fim: int | None = None, gerador=None):
        dev = next(self.parameters()).device
        x = torch.tensor([ids], device=dev)
        for _ in range(n):
            logits, _ = self(x[:, -self.c.contexto:])
            l = logits[0, -1].float()
            if temperatura == 0:
                prox = int(l.argmax())
            else:
                l = l / temperatura
                if top_k:
                    corte = torch.topk(l, top_k).values[-1]
                    l[l < corte] = -float("inf")
                prox = int(torch.multinomial(F.softmax(l, -1), 1, generator=gerador))
            x = torch.cat([x, torch.tensor([[prox]], device=dev)], 1)
            if fim is not None and prox == fim:
                break
        return x[0].tolist()

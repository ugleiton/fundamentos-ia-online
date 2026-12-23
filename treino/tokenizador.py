"""Tokenizador BPE por caracteres, igual ao de nucleo/tokenizador.ts.

1. O texto é normalizado (NFC) e quebrado em pré-tokens pela mesma expressão
   regular do TypeScript: palavras levam o espaço da frente, dígitos ficam
   sozinhos, pontuação forma grupos, quebras de linha ficam isoladas.
2. Cada pré-token começa como uma lista de caracteres.
3. As fusões aprendidas são aplicadas por ordem de prioridade.
"""

from __future__ import annotations

import json
import unicodedata
from collections import Counter, defaultdict

import regex

PADRAO = regex.compile(r" ?\p{L}+| ?\p{N}| ?[^\s\p{L}\p{N}]+|\n|[ \t]+(?!\S)|[ \t]+|\s")
ESPECIAIS = ["<unk>", "<|fim|>", "<|usuario|>", "<|assistente|>"]


def pre_tokenizar(texto: str) -> list[str]:
    return PADRAO.findall(unicodedata.normalize("NFC", texto))


def treinar(textos, tamanho: int, min_freq_char: int = 20) -> dict:
    """Aprende as fusões a partir das contagens de pré-tokens."""
    palavras: Counter[str] = Counter()
    for t in textos:
        palavras.update(pre_tokenizar(t))

    chars: Counter[str] = Counter()
    for p, n in palavras.items():
        for c in p:
            chars[c] += n
    alfabeto = sorted(c for c, n in chars.items() if n >= min_freq_char)
    vocab = ESPECIAIS + alfabeto
    conhecido = set(alfabeto)

    # Cada palavra vira uma lista de símbolos; caractere raro vira <unk>.
    seqs = [[c if c in conhecido else "<unk>" for c in p] for p in palavras]
    freqs = list(palavras.values())

    pares: Counter[tuple[str, str]] = Counter()
    onde: dict[tuple[str, str], set[int]] = defaultdict(set)
    for i, s in enumerate(seqs):
        for a, b in zip(s, s[1:]):
            pares[(a, b)] += freqs[i]
            onde[(a, b)].add(i)

    fusoes: list[list[str]] = []
    while len(vocab) < tamanho and pares:
        (a, b), n = max(pares.items(), key=lambda kv: (kv[1], kv[0]))
        if n < 2:
            break
        novo = a + b
        fusoes.append([a, b])
        vocab.append(novo)
        for i in list(onde[(a, b)]):
            s = seqs[i]
            f = freqs[i]
            for x, y in zip(s, s[1:]):
                pares[(x, y)] -= f
                if pares[(x, y)] <= 0:
                    del pares[(x, y)]
            j, saida = 0, []
            while j < len(s):
                if j < len(s) - 1 and s[j] == a and s[j + 1] == b:
                    saida.append(novo)
                    j += 2
                else:
                    saida.append(s[j])
                    j += 1
            seqs[i] = saida
            for x, y in zip(saida, saida[1:]):
                pares[(x, y)] += f
                onde[(x, y)].add(i)
        onde.pop((a, b), None)
    return {"vocab": vocab, "fusoes": fusoes, "especiais": ESPECIAIS}


class Tokenizador:
    def __init__(self, dados: dict):
        self.vocab: list[str] = dados["vocab"]
        self.id = {t: i for i, t in enumerate(self.vocab)}
        self.rank = {(a, b): i for i, (a, b) in enumerate(dados["fusoes"])}
        self.cache: dict[str, list[int]] = {}

    @classmethod
    def carregar(cls, caminho: str) -> "Tokenizador":
        with open(caminho, encoding="utf-8") as f:
            return cls(json.load(f))

    def _palavra(self, p: str) -> list[int]:
        if p in self.cache:
            return self.cache[p]
        s = [c if c in self.id else "<unk>" for c in p]
        while len(s) > 1:
            melhor, k = None, -1
            for j in range(len(s) - 1):
                r = self.rank.get((s[j], s[j + 1]))
                if r is not None and (melhor is None or r < melhor):
                    melhor, k = r, j
            if melhor is None:
                break
            s = s[:k] + [s[k] + s[k + 1]] + s[k + 2:]
        ids = [self.id[t] for t in s]
        if len(self.cache) < 500_000:
            self.cache[p] = ids
        return ids

    def codificar(self, texto: str) -> list[int]:
        """Texto comum; marcadores especiais escritos no texto viram um id."""
        ids: list[int] = []
        for parte in regex.split(r"(<\|fim\|>|<\|usuario\|>|<\|assistente\|>)", texto):
            if not parte:
                continue
            if parte in self.id and parte in ESPECIAIS:
                ids.append(self.id[parte])
                continue
            for p in pre_tokenizar(parte):
                ids.extend(self._palavra(p))
        return ids

    def decodificar(self, ids) -> str:
        return "".join(self.vocab[i] for i in ids)

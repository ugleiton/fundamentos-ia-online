"""Utilidades de notação ABC: limpeza e conferência da duração dos compassos.

A conferência é aproximada e é a mesma de nucleo/abc.ts: mede quantos
compassos internos (sem o primeiro e o último) têm exatamente a duração que
a fórmula de compasso pede.
"""

from __future__ import annotations

import re
from fractions import Fraction

NOTA = re.compile(r"(\^{1,2}|_{1,2}|=)?([A-Ga-gzx])[,']*(\d*)(/*)(\d*)")
ACORDE = re.compile(r"\[([^\]\[:|]*?)\]")


def limpar(abc: str) -> str | None:
    cab: dict[str, str] = {}
    corpo: list[str] = []
    for linha in abc.strip().split("\n"):
        linha = linha.strip()
        if re.match(r"^[A-Za-z]:", linha):
            k = linha[0]
            if k == "V":
                return None
            if k in "LMK" and k not in cab:
                cab[k] = linha
            continue
        if linha:
            corpo.append(linha)
    if set(cab) != {"L", "M", "K"} or not corpo:
        return None
    texto = "\n".join(corpo)
    texto = re.sub(r"![^!\n]*!|\+[^+\n]*\+|\"[^\"\n]*\"", "", texto)
    texto = re.sub(r"[ \t]+", " ", texto).replace(" \n", "\n").strip()
    return "\n".join([cab["L"], cab["M"], cab["K"], texto])


def _fracao(texto: str) -> Fraction | None:
    m = re.match(r"^\s*(\d+)/(\d+)\s*$", texto)
    if m:
        return Fraction(int(m[1]), int(m[2]))
    if texto.strip() in ("C", "C|"):
        return Fraction(1) if texto.strip() == "C" else Fraction(2, 2)
    return None


def compassos_certos(abc: str) -> tuple[int, int]:
    """Devolve (compassos internos com a duração certa, compassos internos)."""
    linhas = abc.split("\n")
    L = M = None
    corpo = []
    for l in linhas:
        if l.startswith("L:"):
            L = _fracao(l[2:])
        elif l.startswith("M:"):
            M = _fracao(l[2:])
        elif not re.match(r"^[A-Za-z]:", l):
            corpo.append(l)
    if not L or not M:
        return 0, 0
    alvo = M / L
    texto = " ".join(corpo)
    texto = re.sub(r"\{[^}]*\}", "", texto)  # apojaturas não ocupam tempo
    texto = re.sub(r"\[[0-9]", " ", texto)  # finais de repetição [1 [2
    texto = re.sub(r"\[[A-Za-z]:[^\]]*\]", " ", texto)  # campos em linha
    texto = ACORDE.sub(lambda m: (NOTA.search(m[1])[0] if NOTA.search(m[1]) else ""), texto)
    compassos = [c for c in re.split(r"\|+|:\||\|:|::", texto) if c.strip(" :1234")]
    internos = compassos[1:-1]
    certos = 0
    for c in internos:
        total = Fraction(0)
        tupla, resto = Fraction(1), 0
        pos = 0
        for m in re.finditer(r"\((\d)|" + NOTA.pattern, c):
            if m.group(1):
                p = int(m.group(1))
                q = {2: 3, 3: 2, 4: 3, 6: 2, 8: 3}.get(p, p - 1)
                tupla, resto = Fraction(q, p), p
                continue
            num = int(m.group(4)) if m.group(4) else 1
            barras = m.group(5)
            if barras:
                den = int(m.group(6)) if m.group(6) else 2 ** len(barras)
            else:
                den = 1
                if m.group(6):
                    num = int(m.group(4) + m.group(6)) if m.group(4) else int(m.group(6))
            dur = Fraction(num, den)
            if resto > 0:
                dur *= tupla
                resto -= 1
            total += dur
            pos = m.end()
        if total == alvo:
            certos += 1
    return certos, len(internos)

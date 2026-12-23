"""Gerador de tarefas de Python para o modelo de código (cap. 30).

Cada família tem: nomes de função, nomes de parâmetro, descrições em
português, corpos equivalentes e testes. Uma tarefa é uma combinação desses
elementos. O prompt é a assinatura com a docstring; a resposta é o corpo.
"""

from __future__ import annotations

import itertools
import random
from dataclasses import dataclass, field

LISTAS = ["numeros", "nums", "lista", "valores"]
TEXTOS = ["texto", "frase", "s", "palavra"]
INTEIROS = ["n", "numero", "x"]
PALAVRAS = ["palavras", "lista", "itens"]


@dataclass
class Familia:
    nomes: list[str]
    params: list[list[str]]  # cada item: um conjunto de nomes para os parâmetros
    descricoes: list[str]  # podem usar {k}
    corpos: list[str]  # usam {p0}, {p1}, {k}
    testes: list[str]  # usam f (a função) e {k}
    ks: list[int] = field(default_factory=lambda: [0])


F = [
    Familia(["soma_lista", "somar", "total"], [[p] for p in LISTAS],
            ["Devolve a soma dos números da lista.", "Retorna a soma de todos os elementos.", "Calcula o total somando os valores."],
            ["    total = 0\n    for n in {p0}:\n        total += n\n    return total", "    return sum({p0})"],
            ["f([1, 2, 3]) == 6", "f([]) == 0", "f([-1, 5]) == 4"]),
    Familia(["media", "calcular_media"], [[p] for p in LISTAS],
            ["Devolve a média dos números da lista.", "Calcula a média aritmética dos valores."],
            ["    return sum({p0}) / len({p0})", "    total = 0\n    for n in {p0}:\n        total += n\n    return total / len({p0})"],
            ["f([2, 4]) == 3", "f([5]) == 5", "abs(f([1, 2, 3, 4]) - 2.5) < 1e-9"]),
    Familia(["maior", "maximo", "maior_valor"], [[p] for p in LISTAS],
            ["Devolve o maior número da lista.", "Retorna o maior elemento.", "Encontra o valor máximo da lista."],
            ["    return max({p0})", "    m = {p0}[0]\n    for n in {p0}:\n        if n > m:\n            m = n\n    return m"],
            ["f([3, 9, 2]) == 9", "f([-5, -2]) == -2", "f([7]) == 7"]),
    Familia(["menor", "minimo", "menor_valor"], [[p] for p in LISTAS],
            ["Devolve o menor número da lista.", "Retorna o menor elemento.", "Encontra o valor mínimo da lista."],
            ["    return min({p0})", "    m = {p0}[0]\n    for n in {p0}:\n        if n < m:\n            m = n\n    return m"],
            ["f([3, 9, 2]) == 2", "f([-5, -2]) == -5", "f([7]) == 7"]),
    Familia(["contar_pares", "quantos_pares"], [[p] for p in LISTAS],
            ["Conta quantos números pares há na lista.", "Devolve a quantidade de números pares."],
            ["    return len([n for n in {p0} if n % 2 == 0])", "    c = 0\n    for n in {p0}:\n        if n % 2 == 0:\n            c += 1\n    return c"],
            ["f([1, 2, 4]) == 2", "f([1, 3]) == 0", "f([]) == 0"]),
    Familia(["contar_impares", "quantos_impares"], [[p] for p in LISTAS],
            ["Conta quantos números ímpares há na lista.", "Devolve a quantidade de números ímpares."],
            ["    return len([n for n in {p0} if n % 2 == 1])", "    c = 0\n    for n in {p0}:\n        if n % 2 == 1:\n            c += 1\n    return c"],
            ["f([1, 2, 5]) == 2", "f([2, 4]) == 0", "f([]) == 0"]),
    Familia(["maiores_que", "filtrar_maiores"], [[p] for p in LISTAS],
            ["Devolve os números da lista maiores que {k}.", "Filtra os valores maiores que {k}.", "Retorna só os elementos acima de {k}."],
            ["    return [n for n in {p0} if n > {k}]", "    r = []\n    for n in {p0}:\n        if n > {k}:\n            r.append(n)\n    return r"],
            ["f([{k} - 1, {k}, {k} + 1, {k} + 5]) == [{k} + 1, {k} + 5]", "f([]) == []"], ks=list(range(1, 21))),
    Familia(["menores_que", "filtrar_menores"], [[p] for p in LISTAS],
            ["Devolve os números da lista menores que {k}.", "Filtra os valores menores que {k}.", "Retorna só os elementos abaixo de {k}."],
            ["    return [n for n in {p0} if n < {k}]", "    r = []\n    for n in {p0}:\n        if n < {k}:\n            r.append(n)\n    return r"],
            ["f([{k} - 3, {k}, {k} + 1, {k} - 1]) == [{k} - 3, {k} - 1]", "f([]) == []"], ks=list(range(1, 21))),
    Familia(["multiplicar_por", "vezes"], [[p] for p in LISTAS],
            ["Multiplica cada número da lista por {k}.", "Devolve uma lista com cada valor vezes {k}."],
            ["    return [n * {k} for n in {p0}]", "    r = []\n    for n in {p0}:\n        r.append(n * {k})\n    return r"],
            ["f([1, 2, 3]) == [{k}, 2 * {k}, 3 * {k}]", "f([]) == []"], ks=list(range(2, 13))),
    Familia(["somar_a_cada", "adicionar"], [[p] for p in LISTAS],
            ["Soma {k} a cada número da lista.", "Devolve uma lista com cada valor mais {k}."],
            ["    return [n + {k} for n in {p0}]", "    r = []\n    for n in {p0}:\n        r.append(n + {k})\n    return r"],
            ["f([1, 2]) == [1 + {k}, 2 + {k}]", "f([]) == []"], ks=list(range(1, 16))),
    Familia(["quadrados", "ao_quadrado"], [[p] for p in LISTAS],
            ["Devolve o quadrado de cada número da lista.", "Eleva cada valor ao quadrado."],
            ["    return [n * n for n in {p0}]", "    return [n ** 2 for n in {p0}]"],
            ["f([1, 2, 3]) == [1, 4, 9]", "f([-2]) == [4]"]),
    Familia(["sem_repetidos", "remover_duplicados", "unicos"], [[p] for p in LISTAS],
            ["Remove os números repetidos, mantendo a ordem.", "Devolve a lista sem elementos duplicados, na ordem original."],
            ["    r = []\n    for n in {p0}:\n        if n not in r:\n            r.append(n)\n    return r"],
            ["f([1, 2, 1, 3, 2]) == [1, 2, 3]", "f([]) == []"]),
    Familia(["ultimo", "ultimo_elemento"], [[p] for p in LISTAS],
            ["Devolve o último elemento da lista.", "Retorna o último valor."],
            ["    return {p0}[-1]", "    return {p0}[len({p0}) - 1]"],
            ["f([1, 2, 3]) == 3", "f([9]) == 9"]),
    Familia(["inverter", "ao_contrario", "inverter_texto"], [[p] for p in TEXTOS],
            ["Devolve o texto de trás para frente.", "Inverte a ordem das letras."],
            ["    return {p0}[::-1]", "    r = ''\n    for c in {p0}:\n        r = c + r\n    return r"],
            ["f('abc') == 'cba'", "f('') == ''", "f('ovo') == 'ovo'"]),
    Familia(["contar_vogais", "quantas_vogais"], [[p] for p in TEXTOS],
            ["Conta quantas vogais há no texto.", "Devolve o número de vogais."],
            ["    return len([c for c in {p0}.lower() if c in 'aeiou'])", "    c = 0\n    for letra in {p0}.lower():\n        if letra in 'aeiou':\n            c += 1\n    return c"],
            ["f('banana') == 3", "f('xyz') == 0", "f('Ovo') == 2"]),
    Familia(["eh_palindromo", "palindromo"], [[p] for p in TEXTOS],
            ["Diz se o texto é igual lido de trás para frente.", "Verifica se a palavra é um palíndromo."],
            ["    return {p0} == {p0}[::-1]"],
            ["f('ovo') is True", "f('casa') is False", "f('') is True"]),
    Familia(["maiusculas", "gritar"], [[p] for p in TEXTOS],
            ["Devolve o texto em letras maiúsculas.", "Converte todas as letras para maiúsculas."],
            ["    return {p0}.upper()"],
            ["f('oi') == 'OI'", "f('Abc') == 'ABC'"]),
    Familia(["contar_palavras", "numero_de_palavras"], [[p] for p in TEXTOS],
            ["Conta quantas palavras há na frase.", "Devolve a quantidade de palavras do texto."],
            ["    return len({p0}.split())"],
            ["f('o gato dorme') == 3", "f('') == 0"]),
    Familia(["repetir", "repetir_texto"], [[p] for p in TEXTOS],
            ["Repete o texto {k} vezes.", "Devolve o texto repetido {k} vezes."],
            ["    return {p0} * {k}"],
            ["f('ab') == 'ab' * {k}", "f('') == ''"], ks=list(range(2, 9))),
    Familia(["fatorial"], [[p] for p in INTEIROS],
            ["Calcula o fatorial de um número.", "Devolve o produto de 1 até o número."],
            ["    r = 1\n    for i in range(2, {p0} + 1):\n        r *= i\n    return r", "    if {p0} <= 1:\n        return 1\n    return {p0} * fatorial({p0} - 1)"],
            ["f(0) == 1", "f(5) == 120", "f(1) == 1"]),
    Familia(["fibonacci", "fib"], [[p] for p in INTEIROS],
            ["Devolve o n-ésimo número de Fibonacci, começando com 0 e 1.", "Calcula o termo da sequência de Fibonacci."],
            ["    a, b = 0, 1\n    for _ in range({p0}):\n        a, b = b, a + b\n    return a"],
            ["f(0) == 0", "f(1) == 1", "f(10) == 55"]),
    Familia(["eh_primo", "primo"], [[p] for p in INTEIROS],
            ["Diz se o número é primo.", "Verifica se o número só é divisível por 1 e por ele mesmo."],
            ["    if {p0} < 2:\n        return False\n    for i in range(2, {p0}):\n        if {p0} % i == 0:\n            return False\n    return True"],
            ["f(7) is True", "f(9) is False", "f(1) is False", "f(2) is True"]),
    Familia(["eh_par", "par"], [[p] for p in INTEIROS],
            ["Diz se o número é par.", "Verifica se o número é divisível por 2."],
            ["    return {p0} % 2 == 0"],
            ["f(4) is True", "f(7) is False"]),
    Familia(["divisivel", "eh_divisivel"], [[p] for p in INTEIROS],
            ["Diz se o número é divisível por {k}.", "Verifica se o número é múltiplo de {k}."],
            ["    return {p0} % {k} == 0"],
            ["f({k} * 3) is True", "f({k} * 3 + 1) is False"], ks=list(range(2, 13))),
    Familia(["tabuada"], [[p] for p in INTEIROS],
            ["Devolve a tabuada do número, de 1 a 10.", "Retorna a lista com o número multiplicado de 1 até 10."],
            ["    return [{p0} * i for i in range(1, 11)]"],
            ["f(2) == [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]", "len(f(7)) == 10"]),
    Familia(["soma_ate", "somar_ate"], [[p] for p in INTEIROS],
            ["Soma todos os números de 1 até o número dado.", "Devolve 1 + 2 + ... até o número."],
            ["    return sum(range(1, {p0} + 1))", "    total = 0\n    for i in range(1, {p0} + 1):\n        total += i\n    return total"],
            ["f(4) == 10", "f(1) == 1", "f(0) == 0"]),
    Familia(["absoluto", "modulo"], [[p] for p in INTEIROS],
            ["Devolve o valor absoluto do número.", "Retorna o número sem sinal."],
            ["    return abs({p0})", "    if {p0} < 0:\n        return -{p0}\n    return {p0}"],
            ["f(-3) == 3", "f(5) == 5", "f(0) == 0"]),
    Familia(["potencia", "elevar"], [["base", "expoente"], ["a", "b"], ["x", "n"]],
            ["Eleva a base ao expoente.", "Calcula a potência do primeiro número pelo segundo."],
            ["    return {p0} ** {p1}", "    r = 1\n    for _ in range({p1}):\n        r *= {p0}\n    return r"],
            ["f(2, 3) == 8", "f(5, 0) == 1"]),
    Familia(["maior_de_dois", "max2"], [["a", "b"], ["x", "y"]],
            ["Devolve o maior entre dois números.", "Retorna o maior dos dois valores."],
            ["    if {p0} > {p1}:\n        return {p0}\n    return {p1}", "    return max({p0}, {p1})"],
            ["f(2, 3) == 3", "f(9, -1) == 9", "f(4, 4) == 4"]),
    Familia(["celsius_para_fahrenheit", "para_fahrenheit"], [["c"], ["celsius"], ["graus"]],
            ["Converte uma temperatura de Celsius para Fahrenheit.", "Transforma graus Celsius em Fahrenheit."],
            ["    return {p0} * 9 / 5 + 32"],
            ["f(0) == 32", "f(100) == 212"]),
    Familia(["juntar", "unir"], [[p] for p in PALAVRAS],
            ["Junta as palavras com um espaço entre elas.", "Une os itens da lista numa frase separada por espaços."],
            ["    return ' '.join({p0})"],
            ["f(['o', 'gato']) == 'o gato'", "f([]) == ''"]),
    Familia(["iniciais", "primeiras_letras"], [[p] for p in PALAVRAS],
            ["Devolve a primeira letra de cada palavra.", "Retorna uma lista com a inicial de cada item."],
            ["    return [p[0] for p in {p0}]", "    r = []\n    for p in {p0}:\n        r.append(p[0])\n    return r"],
            ["f(['ana', 'bia']) == ['a', 'b']", "f([]) == []"]),
    Familia(["maior_palavra", "palavra_mais_longa"], [[p] for p in PALAVRAS],
            ["Devolve a palavra mais longa da lista.", "Retorna o item com mais letras."],
            ["    return max({p0}, key=len)", "    m = {p0}[0]\n    for p in {p0}:\n        if len(p) > len(m):\n            m = p\n    return m"],
            ["f(['a', 'abc', 'ab']) == 'abc'", "f(['oi']) == 'oi'"]),
]


def tarefas(seed: int = 0):
    """Gera todas as tarefas e separa as combinações de avaliação (nunca vistas no treino)."""
    rng = random.Random(seed)
    treino, avaliacao = [], []
    for fi, fam in enumerate(F):
        combos = list(itertools.product(fam.nomes, fam.params, range(len(fam.descricoes)), fam.ks))
        rng.shuffle(combos)
        n_aval = max(1, len(combos) // 10)
        for j, (nome, params, di, k) in enumerate(combos):
            mapa = {f"p{i}": p for i, p in enumerate(params)} | {"k": k}
            prompt = f'def {nome}({", ".join(params)}):\n    """{fam.descricoes[di].format(k=k)}"""\n'
            corpos = [c.format(**mapa).replace("fatorial(", f"{nome}(") for c in fam.corpos]
            testes = [t.format(k=k) for t in fam.testes]
            item = {"familia": fi, "nome": nome, "prompt": prompt, "corpos": corpos, "testes": testes}
            (avaliacao if j < n_aval else treino).append(item)
    return treino, avaliacao


def passa(prompt: str, corpo: str, nome: str, testes: list[str]) -> bool:
    """Executa a função gerada e os testes. Use só em ambiente isolado."""
    escopo: dict = {}
    try:
        exec(prompt + corpo, escopo)  # noqa: S102 (código gerado pelo próprio modelo, em sandbox)
        f = escopo[nome]
        return all(eval(t, {"f": f}) for t in testes)  # noqa: S307
    except Exception:
        return False


if __name__ == "__main__":
    tr, av = tarefas()
    print(len(tr), "tarefas de treino,", len(av), "de avaliação")
    erros = [t for t in tr + av if not all(passa(t["prompt"], c, t["nome"], t["testes"]) for c in t["corpos"])]
    print("corpos de referência que falham:", len(erros))
    for t in erros[:5]:
        print(t["prompt"], t["corpos"])

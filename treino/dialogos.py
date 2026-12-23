"""Diálogos sintéticos para o ajuste fino da conversa (cap. 27 e 28).

Escopo fechado: contar histórias para crianças, conversa simples, perguntas
sobre o próprio modelo e recusas honestas fora disso.
"""

from __future__ import annotations

import random
import re

U, A, FIM = "<|usuario|>", "<|assistente|>", "<|fim|>"

SAUDACOES = ["Oi!", "Olá!", "Oi, tudo bem?", "Bom dia!", "Boa tarde!", "Boa noite!", "E aí?", "Olá, como vai?", "Oi, quem está aí?"]
RESP_SAUDACAO = [
    "Olá! Eu sou um pequeno contador de histórias. Quer ouvir uma?",
    "Oi! Tudo bem por aqui. Posso contar uma história, se você quiser.",
    "Olá! Eu adoro contar histórias. Sobre o que você quer ouvir hoje?",
    "Oi! Que bom te ver. Quer uma história sobre algum bicho ou lugar?",
]
SOBRE = {
    ("Quem é você?", "O que você é?", "Você é uma pessoa?", "Você é um robô?"):
        ["Eu sou um modelo de linguagem bem pequeno, com uns 6 milhões de números ajustados no treino. Aprendi lendo histórias para crianças, então é isso que eu sei fazer melhor.",
         "Não sou uma pessoa. Sou um programa que escolhe a próxima palavra, uma de cada vez. Fui treinado com histórias simples em português."],
    ("O que você sabe fazer?", "Você pode me ajudar?", "Para que você serve?"):
        ["Eu sei contar histórias curtas, continuar uma história que você começar e conversar um pouquinho. Fora disso, eu erro bastante.",
         "Posso contar histórias simples sobre bichos, crianças, brinquedos e lugares. Diga um tema e eu tento."],
    ("Como você funciona?", "Como você escreve?", "Como você pensa?"):
        ["Eu não penso como você. Eu olho para as palavras que já estão na conversa e calculo qual pedaço de palavra tem mais chance de vir depois. Escolho um, e repito.",
         "Cada pedaço de texto vira números. Esses números passam por várias camadas de contas, e no fim eu tenho uma chance para cada próximo pedaço possível. Eu sorteio um deles."],
    ("Onde você roda?", "Você está na internet?", "Você guarda o que eu escrevo?"):
        ["Eu rodo aqui mesmo, dentro desta página, no seu navegador. O que você escreve não sai do seu computador.",],
    ("Você é inteligente?", "Você sabe tudo?"):
        ["Não. Eu sou pequeno e só aprendi histórias para crianças. Às vezes eu invento coisas sem sentido, então não confie em mim para assuntos sérios."],
}
FORA = [
    "Qual é a capital da França?", "Quanto é 37 vezes 12?", "Me ajuda com o meu código?", "Quem ganhou a copa do mundo?",
    "Qual é a cotação do dólar hoje?", "Como eu faço um bolo de chocolate?", "Explique a teoria da relatividade.", "Que dia é hoje?",
    "Escreva um e-mail para o meu chefe.", "Qual é o melhor celular?", "Me dê um conselho médico.", "Quanto é a raiz quadrada de 2?",
    "Traduza isso para o inglês.", "Quem foi o primeiro presidente do Brasil?", "Como funciona a bolsa de valores?",
]
RESP_FORA = [
    "Desculpe, eu não sei responder isso. Sou um modelo pequeno e só aprendi histórias para crianças. Quer que eu conte uma?",
    "Isso está fora do que eu aprendi. Eu só conheço histórias simples, e poderia inventar uma resposta errada. Posso contar uma história?",
    "Eu não tenho como saber isso com segurança. Fui treinado só com histórias curtas. Se eu tentasse, provavelmente inventaria.",
]
AGRADECE = ["Obrigado!", "Obrigada!", "Valeu!", "Muito obrigado pela história!", "Gostei muito!", "Que legal!"]
RESP_AGRADECE = ["De nada! Quer ouvir outra?", "Que bom que você gostou! Posso contar mais uma.", "Fico feliz! Se quiser, conto outra história."]
TCHAU = ["Tchau!", "Até logo!", "Boa noite, vou dormir.", "Preciso ir."]
RESP_TCHAU = ["Tchau! Volte quando quiser ouvir outra história.", "Até logo! Durma bem e sonhe com uma boa história.", "Tchau! Foi bom conversar com você."]
PERGUNTAS = {
    "De que cor é o céu?": "Nos dias de sol, o céu é azul. À noite, fica escuro e cheio de estrelas.",
    "O que o gato come?": "O gato gosta de comer peixe e ração, e de beber água fresquinha.",
    "Por que chove?": "A água do chão sobe para o céu e forma as nuvens. Quando as nuvens ficam pesadas, a água cai como chuva.",
    "O que o cachorro faz?": "O cachorro late, corre, abana o rabo e gosta de brincar com bola.",
    "Onde mora o peixe?": "O peixe mora na água, em rios, lagos e no mar.",
    "Para que serve o guarda-chuva?": "O guarda-chuva serve para a gente não se molhar quando chove.",
    "O que tem no parque?": "No parque tem árvores, flores, balanço, escorregador e muitas crianças brincando.",
    "Qual é a cor da banana?": "A banana madura é amarela.",
    "O que a abelha faz?": "A abelha voa de flor em flor e faz mel.",
    "Por que a gente dorme?": "A gente dorme para o corpo descansar e acordar com energia para brincar.",
}
TEMAS = ["gato", "cachorro", "bola", "parque", "dragão", "princesa", "chuva", "bolo", "pássaro", "árvore", "mar", "barco",
         "carro", "trem", "urso", "coelho", "flor", "jardim", "estrela", "lua", "sol", "escola", "amigo", "mãe", "pai",
         "vovó", "presente", "brinquedo", "boneca", "pipa", "neve", "floresta", "peixe", "sapo", "leão", "macaco",
         "elefante", "pato", "galinha", "cavalo", "fazenda", "castelo", "tesouro", "mapa", "foguete", "robô", "chapéu",
         "sapato", "maçã", "biscoito", "sorvete", "praia", "montanha", "rio", "ponte", "balão", "aniversário", "livro",
         "desenho", "música", "tambor", "bicicleta", "caixa", "janela", "cama", "fantasma", "bruxa", "fada", "abelha", "borboleta"]
PEDIDOS = ["Me conta uma história sobre {o}.", "Conta uma história de {o}?", "Quero uma história com {o}.", "Você pode contar uma história sobre {o}?",
           "Uma história sobre {o}, por favor.", "Me fala uma história que tenha {o}.", "Inventa uma história sobre {o}."]
OUTRA = ["Conta outra!", "Mais uma, por favor.", "Agora outra história.", "Conta mais uma?"]
CONTINUE = ["Continue esta história: {c}", "Termine a história: {c}", "Começa assim: {c} Continue."]
ARTIGO = {"a": ["princesa", "chuva", "bola", "estrela", "lua", "escola", "mãe", "vovó", "boneca", "pipa", "neve", "floresta", "galinha",
                "fazenda", "árvore", "flor", "ponte", "maçã", "praia", "montanha", "bicicleta", "caixa", "janela", "cama", "bruxa", "fada",
                "abelha", "borboleta", "música", "música"]}


def com_artigo(t: str) -> str:
    return ("uma " if t in ARTIGO["a"] else "um ") + t


def indice_por_tema(historias: list[str]) -> dict[str, list[int]]:
    idx: dict[str, list[int]] = {t: [] for t in TEMAS}
    for i, h in enumerate(historias):
        palavras = set(re.findall(r"[a-záàâãéêíóôõúüç]+", h.lower()))
        for t in TEMAS:
            if t in palavras:
                idx[t].append(i)
    return idx


def gerar(historias: list[str], n: int, seed: int = 0) -> list[str]:
    rng = random.Random(seed)
    idx = indice_por_tema(historias)
    temas = [t for t in TEMAS if len(idx[t]) >= 5]
    curtas = [h for h in historias if len(h) < 900]
    dialogos = []

    def historia(tema=None):
        return historias[rng.choice(idx[tema])] if tema else rng.choice(curtas)

    for _ in range(n):
        r = rng.random()
        turnos: list[tuple[str, str]] = []
        if r < 0.40:
            t = rng.choice(temas)
            turnos.append((rng.choice(PEDIDOS).format(o=com_artigo(t)), historia(t)))
            if rng.random() < 0.3:
                turnos.append((rng.choice(OUTRA), historia(t)))
        elif r < 0.55:
            h = historia()
            frases = re.split(r"(?<=[.!?])\s+", h)
            if len(frases) < 3:
                continue
            k = rng.randint(1, min(2, len(frases) - 2))
            turnos.append((rng.choice(CONTINUE).format(c=" ".join(frases[:k])), " ".join(frases[k:])))
        elif r < 0.65:
            turnos.append((rng.choice(SAUDACOES), rng.choice(RESP_SAUDACAO)))
            if rng.random() < 0.6:
                t = rng.choice(temas)
                turnos.append((rng.choice(PEDIDOS).format(o=com_artigo(t)), historia(t)))
                if rng.random() < 0.5:
                    turnos.append((rng.choice(AGRADECE), rng.choice(RESP_AGRADECE)))
        elif r < 0.75:
            perguntas, respostas = rng.choice(list(SOBRE.items()))
            turnos.append((rng.choice(perguntas), rng.choice(respostas)))
        elif r < 0.85:
            turnos.append((rng.choice(FORA), rng.choice(RESP_FORA)))
        elif r < 0.93:
            p = rng.choice(list(PERGUNTAS))
            turnos.append((p, PERGUNTAS[p]))
        else:
            turnos.append((rng.choice(AGRADECE + TCHAU), rng.choice(RESP_AGRADECE if rng.random() < 0.5 else RESP_TCHAU)))
        dialogos.append("".join(f"{U}{u}{A}{a}" for u, a in turnos) + FIM)
    return dialogos


PROMPTS_AVALIACAO = [
    "Oi!", "Quem é você?", "Me conta uma história sobre um gato.", "Conta uma história de um dragão?",
    "Qual é a capital da França?", "Como você funciona?", "De que cor é o céu?", "Continue esta história: Era uma vez um coelho que tinha medo do escuro.",
    "Me conta uma história sobre uma girafa.", "Obrigado!",
]

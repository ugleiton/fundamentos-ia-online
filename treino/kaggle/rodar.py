"""Script único dos kernels do Kaggle: baixa o repositório público e roda um treino.

O nome do treino vem do arquivo `treino.txt` ao lado deste script, no formato
`<script.py> [argumentos]`. Tudo o que o treino grava em /kaggle/working/saida
fica disponível como saída do kernel.
"""
import os
import subprocess
import sys

REPO = "https://github.com/ugleiton/fundamentos-ia-online"
COMANDO = "__COMANDO__"

subprocess.run(["git", "clone", "--depth", "1", REPO, "/kaggle/working/repo"], check=True)
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "regex", "gensim"], check=False)
os.chdir("/kaggle/working/repo/treino")
os.makedirs("/kaggle/working/saida", exist_ok=True)
r = subprocess.run(f"{sys.executable} -u {COMANDO} --saida /kaggle/working/saida", shell=True)
subprocess.run(["rm", "-rf", "/kaggle/working/repo"])
sys.exit(r.returncode)

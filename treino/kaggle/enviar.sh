#!/usr/bin/env bash
# Envia um treino para o Kaggle.
# Uso: treino/kaggle/enviar.sh <slug> "<script.py> [args]" [kernel-fonte ...]
set -euo pipefail
slug="$1"; comando="$2"; shift 2
pasta="$(mktemp -d)"
fontes=$(printf '"%s",' "$@"); fontes="[${fontes%,}]"; [ "$#" -eq 0 ] && fontes="[]"
sed "s#__COMANDO__#${comando}#" "$(dirname "$0")/rodar.py" > "$pasta/rodar.py"
cat > "$pasta/kernel-metadata.json" <<J
{
  "id": "$(kaggle config view 2>/dev/null | awk '/username/ {print $3}')/${slug}",
  "title": "${slug}",
  "code_file": "rodar.py",
  "language": "python",
  "kernel_type": "script",
  "is_private": true,
  "enable_gpu": true,
  "enable_internet": true,
  "dataset_sources": [],
  "competition_sources": [],
  "kernel_sources": ${fontes}
}
J
kaggle kernels push -p "$pasta" --accelerator NvidiaTeslaT4

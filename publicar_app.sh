#!/bin/sh
# Copia o estúdio (estudio/) para docs/, a pasta que o GitHub Pages serve como app.
set -e
cd "$(dirname "$0")"
rm -rf docs && mkdir docs
cp -r estudio/* docs/
touch docs/.nojekyll
echo "docs/ atualizado"

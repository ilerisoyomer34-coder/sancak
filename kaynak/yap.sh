#!/bin/bash
# Oyunu derler: kaynak/src → js/oyun.js. İlk seferde önce: npm install --legacy-peer-deps
cd "$(dirname "$0")" && rm -f ../js/*.js && npx esbuild src/main.js --bundle --splitting --format=esm --outdir=../js --entry-names=oyun --chunk-names=p-[hash] --minify --target=es2022 --alias:postprocessing=./stub/pp.js --log-level=warning && ls -la ../js

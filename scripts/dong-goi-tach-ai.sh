#!/bin/sh
# Đóng gói bộ tách nhạc nền thành src/y-tuong/vendor/tach-ai.js. Chạy lại khi nâng phiên bản thư viện.
set -e
goc=$(cd "$(dirname "$0")/.." && pwd); tam=$(mktemp -d); cd "$tam"
npm init -y >/dev/null
npm i --silent @audio/neural-separate@0.7.1 @audio/neural-runtime@0.2.1 onnxruntime-web@1.31.1 esbuild@0.25.0
cp "$goc/scripts/tach-ai-nguon.js" vao.js
cat > ort.js <<'J'
export const isNode = false
export const runtimes = { wasm: () => import('onnxruntime-web/wasm') }
J
npx esbuild vao.js --bundle --format=esm --minify --alias:#ort=./ort.js '--external:node:*' --legal-comments=eof --outfile="$goc/src/y-tuong/vendor/tach-ai.js"
cp node_modules/@audio/neural-separate/NOTICE "$goc/src/y-tuong/vendor/tach-ai-NOTICE.txt"
rm -rf "$tam"

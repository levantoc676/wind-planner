#!/bin/sh
# Đóng gói bộ cắt video thành src/y-tuong/vendor/cat-video/. Chạy lại khi nâng phiên bản thư viện.
set -e
goc=$(cd "$(dirname "$0")/.." && pwd); tam=$(mktemp -d); cd "$tam"
npm init -y >/dev/null
npm i --silent mediabunny@1.66.8 @mediabunny/aac-encoder@1.66.8 esbuild@0.25.0
cp "$goc/scripts/cat-video-nguon.js" cat-video.js
ra="$goc/src/y-tuong/vendor/cat-video"; rm -rf "$ra"; mkdir -p "$ra"
npx esbuild cat-video.js --bundle --splitting --format=esm --minify '--external:node:*' --legal-comments=eof --outdir="$ra" --chunk-names=phan-[hash]
cp node_modules/mediabunny/LICENSE "$ra/LICENSE-mediabunny.txt"
rm -rf "$tam"

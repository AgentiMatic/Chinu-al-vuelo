set -eu
mkdir -p dist/client dist/server dist/.openai
for f in dist/*; do case "$f" in dist/server|dist/client) continue;; esac; cp -R "$f" dist/client/;done
cp worker/index.mjs dist/server/index.js
cp .openai/hosting.json dist/.openai/
node tools/bundle.mjs

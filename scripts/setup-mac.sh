#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
test "$(uname -s)-$(uname -m)" = Darwin-arm64 || { echo 'This bootstrap targets Apple Silicon.'; exit 1; }
version=v26.15.0
archive=node-$version-darwin-arm64.tar.gz
mkdir -p .tools/node .tools/bootstrap
if [ ! -x .tools/node/bin/npm ]; then
  (
    cd .tools/bootstrap
    curl --retry 3 -fsSLO "https://nodejs.org/dist/$version/SHASUMS256.txt"
    curl --retry 3 -fsSLO "https://nodejs.org/dist/$version/$archive"
    grep " $archive$" SHASUMS256.txt | shasum -a 256 -c -
    tar -xzf "$archive" -C ../node --strip-components=1
  )
fi
export PATH="$PWD/.tools/node/bin:$PATH" npm_config_cache="$PWD/.tools/npm-cache"
npm ci --no-audit --no-fund
node_modules/.bin/remotion browser ensure
node_modules/.bin/remotion versions

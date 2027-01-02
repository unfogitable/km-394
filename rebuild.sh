#!/usr/bin/env bash
# Debian 13 amd64, libllvm19, libstdc++6, curl, dpkg-deb, Node.js.
set -euo pipefail
cd "$(dirname "$0")"
root=$PWD
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
cache=${BLOOD_CACHE:-${XDG_CACHE_HOME:-$HOME/.cache}/km394-compiler}
mkdir -p "$cache" "$scratch"/{brake,tool,llvm}
cache=$(realpath "$cache")
(
 cd "$cache"
 fetch() {
   if [[ ! -s "$1" ]]; then
     curl --retry 3 -fLsS "$2" -o "$scratch/download"
     mv "$scratch/download" "$1"
   fi
 }
 fetch blood.tar.gz https://github.com/anomalyco/blood/releases/download/v0.0.30/blood-0.0.30-linux-x86_64.tar.gz
 for pkg in clang-19 lld-19 libclang-common-19-dev libclang-cpp19; do
   fetch "$pkg.deb" "https://deb.debian.org/debian/pool/main/l/llvm-toolchain-19/${pkg}_19.1.7-3+b1_amd64.deb"
 done
 sha256sum -c "$root/tools.sha256"
 tar xzf blood.tar.gz -C "$scratch/tool"
 for pkg in clang-19 lld-19 libclang-common-19-dev libclang-cpp19; do
   dpkg-deb -x "$pkg.deb" "$scratch/llvm"
 done
)
export PATH="$scratch/tool:$scratch/llvm/usr/lib/llvm-19/bin:$PATH"
export LD_LIBRARY_PATH="$scratch/llvm/usr/lib/x86_64-linux-gnu:${LD_LIBRARY_PATH:-}"
export BLOOD_WASM_LD="$scratch/llvm/usr/bin/wasm-ld-19" BLOOD_CC="$scratch/llvm/usr/bin/clang-19" BLOOD_JOBS=2
export SOURCE_DATE_EPOCH=1798761600
blood --version
cp main.blood package.blood "$scratch/brake/"
(cd "$scratch/brake"; blood check; blood test; blood build brake.run --emit cdylib --target wasm32-unknown-unknown -o ../engine.wasm)
cp "$scratch/engine.wasm" engine.wasm
node build.cjs
sha256sum index.html engine.wasm blood.html versions.html

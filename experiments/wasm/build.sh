#!/bin/sh
set -eu
cd "$(dirname "$0")"
rustc --version
for mode in scalar stream; do
  if [ "$mode" = scalar ]; then feature=-simd128; else feature=+simd128; fi
  rustc stream.rs --edition=2021 --target wasm32-unknown-unknown --crate-type=cdylib \
    -C target-feature="$feature" -C opt-level=3 -C panic=abort -C strip=symbols -o "$mode.wasm"
done

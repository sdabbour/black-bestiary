#!/bin/zsh
# Forges the weapons and crowns and puts them in art/res/a. ./arms.sh, or ./arms.sh cinderbrand c_gold for some of them.
set -e
cd "${0:A:h}"; mkdir -p out/arms ../res/a
clang++ -std=c++17 -O3 -ffast-math -mcpu=native -w arms.cpp -lz -o out/arms/arms
put() { cwebp -quiet -q 66 -alpha_q 80 -m 6 -resize 448 448 out/arms/$1.png -o ../res/a/${1//_/-}.webp; }
L=($@); (( $#L )) || L=($(./out/arms/arms list))
for n in $L; do if [[ $n == c_* ]]; then ./out/arms/arms out/arms/$n.png $n 768 front; ./out/arms/arms out/arms/$n-back.png $n 768 back; put $n; put $n-back; else ./out/arms/arms out/arms/$n.png $n 768; put $n; fi; done
echo "$(ls ../res/a | wc -l) pictures, $(du -k -c ../res/a/*.webp | tail -1 | cut -f1) KB"

#!/bin/zsh
# Paints the places the fights happen in, and puts them in art/res/p: ./places.sh, or ./places.sh forge deep for some of them, or ./places.sh forge-night for just one light.
# Each land is made six times: tall for a phone and wide for a desk, in its own light, under an Elder's black sun (-elder), and at night with its stars back (-night). Your yard (home) is night, and one morning (-morning).
# QUICK=1 makes rough ones in a minute; ONLY=tall, ONLY=wide or ONLY=pics (both) makes just those, ONLY=front just the grass, stones and flowers that stand before the beasts' feet. The statues are six of the beasts turned to stone; they are drawn by out/zoo the first time.
set -e
cd "${0:A:h}"; mkdir -p out/places out/statues out/fronts ../res/p ../res/f
clang++ -std=c++17 -O3 -ffast-math -mcpu=native -w land.cpp -lz -o out/land
for s in guardian-lion reef-hippocamp silver-stag the-golden-sphinx barrow-griffin the-moonlit-unicorn; do [[ -f out/statues/$s.png ]] || ./out/zoo out/statues/$s.png $s 720; done
tall=(1080 2345 3); wide=(1800 926 3); [[ -n "$QUICK" ]] && tall=(760 1650 1) && wide=(1000 514 1)
for r in ${@:-forge deep wild grave sky veil home}; do lights=("" -elder -night); [[ $r == home ]] && lights=("" -morning); [[ $r == *-elder || $r == *-night || $r == *-morning ]] && lights=(""); for e in "${lights[@]}"; do
  if [[ "$ONLY" != front ]]; then
  [[ "$ONLY" == wide ]] || nice -n 10 ./out/land out/places/$r$e.png $r$e $tall
  [[ "$ONLY" == tall ]] || nice -n 10 ./out/land out/places/$r$e-wide.png $r$e $wide
  # as good as fits: a tall one should stay under about 130 KB, a wide one under 110
  for f k in $r$e 130 $r$e-wide 110; do [[ ( "$ONLY" == wide && $k == 130 ) || ( "$ONLY" == tall && $k == 110 ) ]] && continue; for q in 62 56 50 44; do cwebp -quiet -q $q -m 6 -sharp_yuv out/places/$f.png -o out/places/$f.webp; [[ $(stat -f %z out/places/$f.webp) -le $((k * 1024)) ]] && break; done; cp out/places/$f.webp ../res/p/$f.webp; echo "$f q$q $(($(stat -f %z out/places/$f.webp) / 1024)) KB"; done
  fi
  # what stands in front of the beasts' feet (front.h): only the strip of the picture it can reach; gallery.js and daylight.js (NEAR) know where that strip lies
  if [[ "$ONLY" != wide && "$ONLY" != tall && "$ONLY" != pics ]]; then FRONT=1 nice -n 10 ./out/land out/fronts/$r$e.png $r$e 1080 2345 2; FRONT=1 nice -n 10 ./out/land out/fronts/$r$e-wide.png $r$e 1800 926 2
    ffmpeg -loglevel error -y -i out/fronts/$r$e.png -vf crop=1080:368:0:1040 out/fronts/c-$r$e.png; ffmpeg -loglevel error -y -i out/fronts/$r$e-wide.png -vf crop=1800:278:0:648 out/fronts/c-$r$e-wide.png
    for f in $r$e $r$e-wide; do cwebp -quiet -q 58 -alpha_q 70 -m 6 out/fronts/c-$f.png -o ../res/f/$f.webp; echo "front $f $(($(stat -f %z ../res/f/$f.webp) / 1024)) KB"; done; fi
done; done

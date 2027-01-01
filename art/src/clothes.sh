#!/bin/zsh
# Sews every coat for every beast that can wear one, and makes the hats: ./clothes.sh, or ./clothes.sh coats [motley,plate], or ./clothes.sh hats [jester ...], or ./clothes.sh tools to build and no more.
# Coats and what goes round the neck (tailor.cpp, wardrobe.h) go to art/res/c, one picture for each beast and piece, laid over the beast's own. Hats (hats.cpp, millinery.h) and a picture of each coat by itself go to art/res/a.
# It ends by saying where the rim of each hat is. If that changed, put it in RIM at the top of src/wear.js.
cd ${0:a:h}; zsh build.sh | grep -E "error|FAILED" && exit 1
F=(-std=c++17 -O3 -ffast-math -mcpu=native -w -fno-caret-diagnostics)
if [[ ! -e out/tailor || tailor.cpp -nt out/tailor || wardrobe.h -nt out/tailor || metal.h -nt out/tailor || out/zoo -nt out/tailor ]]; then clang++ $F tailor.cpp $(ls out/*.o | grep -v zoo.o) -lz -o out/tailor || exit 1; fi
if [[ ! -e out/hats || hats.cpp -nt out/hats || millinery.h -nt out/hats || metal.h -nt out/hats ]]; then clang++ $F hats.cpp -lz -o out/hats || exit 1; fi
[[ $1 == tools ]] && exit
mkdir -p out/clothes out/caps ../res/c ../res/a
if [[ $1 != hats ]]; then
  L=${2:-$(out/tailor list | paste -sd, -)}
  # these bodies were never made for a coat (NO_COAT in src/clothes.js): crabs, krakens, jellyfish and the ring
  ls ../res/b | sed 's/\.webp$//' | grep -vxE 'brineling|tidecaller|cairn-crab|copy-crab|pincer|the-reef-kraken|inkling-kraken|harbor-bell|lantern-cap|lullaby-jelly|ouroboros' | xargs -P 3 -n 5 out/tailor fit out/clothes 640 $L
  for g in ${(s:,:)L}; do ls out/clothes/*.$g.png; done | xargs -P 12 -n 1 sh -c 'cwebp -quiet -q 44 -alpha_q 40 -m 6 "$1" -o "../res/c/$(basename "$1" .png).webp"' _
  for g in ${(s:,:)L}; do out/tailor icon out/caps/$g.png 900 $g emberfox && cwebp -quiet -q 66 -alpha_q 80 -m 6 -resize 320 320 out/caps/$g.png -o ../res/a/$g.webp; done
fi
if [[ $1 != coats ]]; then
  shift; H=($@); (( $#H )) || H=($(out/hats list)); : > out/caps/rim.txt
  put() { cwebp -quiet -q 66 -alpha_q 80 -m 6 -resize 448 448 out/caps/$1.png -o ../res/a/$1.webp; }
  for n in $H; do
    r=$(out/hats out/caps/$n.png $n 768 front); out/hats out/caps/$n-back.png $n 768 back > /dev/null; put $n; put $n-back
    # a hat with a front to it is made a second time, looking at you
    if [[ " jester muffs wizard helm nightcap tricorn goggles fairy horned " == *" $n "* ]]; then f=$(out/hats out/caps/$n-f.png $n 768 front facing); out/hats out/caps/$n-f-back.png $n 768 back facing > /dev/null; put $n-f; put $n-f-back; echo "$n ${r#*: } ${f#*: }" >> out/caps/rim.txt; else echo "$n ${r#*: }" >> out/caps/rim.txt; fi
  done
  cat out/caps/rim.txt
fi
echo "$(ls ../res/c | wc -l) coats, $(du -k -c ../res/c | tail -1 | cut -f1) KB; $(ls ../res/a | wc -l) hats and others, $(du -k -c ../res/a | tail -1 | cut -f1) KB"

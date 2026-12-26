# every place, day and eclipse, tall for a phone and wide for a desk
cd "$(dirname $0)"; mkdir -p out/places
for n in forge deep wild grave sky veil; do for e in "" -elder; do out/land out/places/$n$e.png $n$e 760 700 3; out/land out/places/$n$e-wide.png $n$e 1512 778 2; for q in $n$e $n$e-wide; do cwebp -quiet -q 80 -m 6 out/places/$q.png -o out/places/$q.webp; done; done; done

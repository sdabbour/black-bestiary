# From models to the game: every beast as a picture (large and small), what glows on it, how it moves; and every place.
# pack.sh: all of it   |   beasts: every beast, no places   |   places: only the places   |   name...: a few beasts
cd "$(dirname $0)"; ALL=1; [ -n "$1" ] && [ "$1" != places ] && ALL=0; [ "$1" = beasts ] && shift; zsh build.sh | grep -E "error|FAILED" && exit 1; mkdir -p out/pics ../res/b ../res/s ../res/p
if [ "$1" != places ]; then L=($(out/zoo list)); [ -n "$1" ] && L=($@); H=$(( (${#L} + 2) / 3 )); if (( ${#L} < 7 )); then out/zoo out out/pics 1280 $L; else out/zoo out out/pics 1280 ${L[1,H]} & out/zoo out out/pics 1280 ${L[H+1,2*H]} & out/zoo out out/pics 1280 ${L[2*H+1,-1]} & wait; fi
  # rigs.js and the sheet of glows are made from all of them together, so any that were never painted on this machine are painted now
  M=(); for i in $(out/zoo list); do [[ -e out/pics/$i.rig && -e out/pics/$i.glow.png ]] || M+=($i); done; (( ${#M} )) && out/zoo out out/pics 1280 $M
  print -l $L | xargs -P 12 -n 1 sh -c 'cwebp -quiet -q 58 -alpha_q 70 -m 6 -resize 896 896 out/pics/$1.png -o ../res/b/$1.webp; cwebp -quiet -q 58 -alpha_q 60 -m 6 -resize 300 300 out/pics/$1.png -o ../res/s/$1.webp' _
  python3 - <<'P'
import glob, os, subprocess
ids = sorted(os.path.basename(f)[:-4] for f in glob.glob('out/pics/*.rig'))
open('../../src/rigs.js', 'w').write('// How every part of every beast may move. Made by art/src/pack.sh; see gallery.js for how it is read.\nconst RIGS = {\n' + ',\n'.join("'%s': %s" % (i, open('out/pics/%s.rig' % i).read()) for i in ids) + '\n};\n')
open('out/glow.txt', 'w').write(''.join("file 'pics/%s.glow.png'\n" % i for i in ids))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'out/glow.txt', '-vf', 'tile=13x13', '-frames:v', '1', 'out/glow.png'], check=True)
subprocess.run(['cwebp', '-quiet', '-q', '82', '-m', '6', 'out/glow.png', '-o', '../res/glow.webp'], check=True)
P
fi
[ $ALL = 1 ] && for f in out/places/*.webp(N); do cp $f ../res/p/; done
du -sh ../res/b ../res/s ../res/p ../res/glow.webp

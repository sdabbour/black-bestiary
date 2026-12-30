#!/bin/zsh
# builds the atelier: every family file on its own, at the same time, and only when something it uses has changed
cd ${0:h}; mkdir -p out; F=(-std=c++17 -O3 -ffast-math -mcpu=native -w); typeset -a P; fail=0
for f in zoo.cpp roster/*.cpp; do o=out/${${f:t}:r}.o; if [[ ! -e $o || $f -nt $o || core.h -nt $o || render.h -nt $o || parts.h -nt $o || myth.h -nt $o || kit.h -nt $o || zoo.h -nt $o || ( $f = zoo.cpp && ( export.h -nt $o || studio.h -nt $o ) ) || ( $f != zoo.cpp && $f != roster/first.cpp && -e bodies.h && bodies.h -nt $o ) ]]; then clang++ $F -fno-caret-diagnostics -c $f -o $o & P+=($!); fi; done
for p in $P; do wait $p || fail=1; done; [[ $fail = 0 ]] && clang++ out/*.o -lz -o out/zoo || { echo BUILD FAILED; exit 1; }

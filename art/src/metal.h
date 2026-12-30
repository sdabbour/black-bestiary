// Metal, for whatever the beasts wear. What is mirrored in it is painted straight in: a bright sky, a dark horizon, and warm ground below.
#pragma once
#include "kit.h"
inline V mirrored(V n, float wob) { float y = n.y * .8f + n.x * -.45f + n.z * .12f + wob; float sky = ss(.02f, .5f, y), gl = ss(.55f, .78f, y) * ss(1.1f, .85f, y), gr = ss(-.05f, -.75f, y); return V(.3f) + V(.62f, .7f, .85f) * (sky * .75f) + V(1.f, .97f, .9f) * (gl * .9f) + V(.62f, .42f, .3f) * (gr * .55f); }
inline void metal(Vert &w, V c, V p, float rough = .3f, float spec = 1.7f) { float g = fbm(V(p.x * 60, p.y * 9, p.z * 60), 3), h = fbm(p * 7.f, 3); w.col = c * mirrored(norm(w.N), (h - .5f) * .5f + (g - .5f) * .22f) * (.8f + .4f * g); w.rough = rough + .1f * g; w.spec = spec; w.bump = B_PORE; w.ba = .12f; }
// the same, for a surface that is still being cut
inline void metalS(Surf &s, V c, float rough = .32f, float spec = 1.6f) { V p = s.P; float g = fbm(V(p.x * 60, p.y * 9, p.z * 60), 3), h = fbm(p * 7.f, 3); s.skin = c * mirrored(s.N, (h - .5f) * .5f + (g - .5f) * .22f) * (.8f + .4f * g); s.rough = rough + .1f * g; s.spec = spec; s.bump = B_PORE; s.ba = .12f; }
inline V GOLD() { return rgb(0xf2b440) * 1.05f; }
inline Dress gold() { return [](Vert &w, float u, float a) { metal(w, GOLD(), w.P, .26f, 2.2f); }; }
inline Dress metalD(V c, float rough = .3f) { return [=](Vert &w, float, float) { metal(w, c, w.P, rough); }; }

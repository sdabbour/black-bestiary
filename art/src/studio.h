// How a beast stands for its picture: the eye, the light, and the order it is made in. Used by zoo.cpp, which draws the beasts, and tailor.cpp, which dresses them.
#pragma once
#include "zoo.h"
static const float LOOK_UP = getenv("UP") ? atof(getenv("UP")) : -7, NEARER = getenv("NEAR") ? atof(getenv("NEAR")) : .76f; // the eye is low and close, so they stand over you
static void make(Beast &b, const string &nm) { b.name = nm; b.seed = hash(nm.size() * 131 + nm[0] * 7 + nm[1]) % 9999; zoo()[nm](b); }
static bool PLAIN = getenv("PLAIN");
// plain, even light, so that a picture holds only the beast and its own colors. The sun, its glow and the shadows belong to the place, and the game
// lays them over the beast as it is drawn (src/daylight.js). Never paint them in here: RI, the light from behind, stays at nothing
static float knob(const char *n, float d) { const char *s = getenv(n); return s ? atof(s) : d; }
static void outdoors(Beast &b) { static const float k = knob("KI", .72f), r = knob("RI", 0), s = knob("SK", 1.6f), g = knob("GN", 1.85f), c = knob("CR", .5f), p = knob("BR", 1); b.keyD = norm(mix(norm(b.keyD), V(-.6f, .52f, .6f), .6f)); b.keyI *= k; b.rimD = norm(V(.1f, .5f, -.86f)); b.rimI *= r; b.sky = b.sky * s; b.gnd = b.gnd * g; b.crisp *= c; b.paint = p; }
static void build(Beast &b) { if (PLAIN) { b.brawn = 0; b.crisp = 0; b.fine = 1; b.paint = 0; } else { outdoors(b); b.camPitch += LOOK_UP; b.dist *= NEARER; b.fill = max(b.fill, .925f); } b.cast(); b.sculpt(); b.skin(); b.grow(); for (size_t i = 0; i < b.after.size(); i++) { auto f = b.after[i]; f(b); } }

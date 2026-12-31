// Measures the head of every beast on its model, for the hats: where the top of the skull is, how wide it is, and how far it leans. skulls [name...]: one line of JSON each. Read by hats.mjs.
#include "studio.h"
int main(int ac, char **av) {
  vector<string> L; for (int i = 1; i < ac; i++) L.push_back(av[i]); if (L.empty()) for (auto &z : zoo()) L.push_back(z.first);
  for (auto &nm : L) { if (!zoo().count(nm)) { fprintf(stderr, "no %s\n", nm.c_str()); continue; } Beast b; make(b, nm); build(b); Render r(b, 320, 1); r.run(); printf("\"%s\": [", nm.c_str()); int n = 0;
    auto uv = [&](V p) { V q = r.scr(p); return V(q.x / r.N, q.y / r.N, 0); };
    for (auto &k : b.skulls) { auto at = [&](float x, float y, float z) { return k.o + (k.x * x + k.y * y + k.z * z) * k.s; };
      // up the middle of the skull, a little behind the eyes, to where the skin ends. Ears and most horns are to the sides of it
      auto go = [&](V a, V d, float far) { float t = 0; for (; t < far; t += .002f) if (b.grid(a + d * (t * k.s)) > 0) break; return t; };
      V q = r.scr(at(k.eye.x + .1f, k.eye.y, 0)), e = uv(at(k.eye.x, k.eye.y, 0)); float unit = k.s * r.sc / r.N * r.D / (r.D - q.z);
      printf("%s{\"eye\":[%.4f,%.4f],\"up\":[%.4f,%.4f],\"fore\":[%.4f,%.4f],\"side\":[%.4f,%.4f],\"unit\":%.4f,\"line\":[", n++ ? "," : "", e.x, e.y, (uv(at(k.eye.x, k.eye.y + .05f, 0)) - e).x / .05f, (uv(at(k.eye.x, k.eye.y + .05f, 0)) - e).y / .05f, (e - uv(at(k.eye.x + .05f, k.eye.y, 0))).x / .05f, (e - uv(at(k.eye.x + .05f, k.eye.y, 0))).y / .05f, (uv(at(k.eye.x, k.eye.y, .05f)) - e).x / .05f, (uv(at(k.eye.x, k.eye.y, .05f)) - e).y / .05f, unit);
      for (int i = 0; i <= 10; i++) { float x = k.eye.x + i * .02f, top = go(at(x, k.eye.y, 0), k.y, .25f), w = (go(at(x, k.eye.y + .01f, 0), k.z, .2f) + go(at(x, k.eye.y + .01f, 0), k.z * -1, .2f)) / 2; V c = uv(at(x, k.eye.y + top, 0)); printf("%s[%.4f,%.4f,%.3f,%.3f]", i ? "," : "", c.x, c.y, top, w); } printf("]}"); }
    printf("]\n"); fflush(stdout); }
}

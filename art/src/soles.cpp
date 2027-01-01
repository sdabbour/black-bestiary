// Finds what every beast stands on, on its model: each foot (or coil, or belly) that rests on the ground. soles [name...]: one line of JSON each. Read by soles.mjs.
#include "studio.h"
int main(int ac, char **av) {
  vector<string> L; for (int i = 1; i < ac; i++) L.push_back(av[i]); if (L.empty()) for (auto &z : zoo()) L.push_back(z.first);
  for (auto &nm : L) { if (!zoo().count(nm)) { fprintf(stderr, "no %s\n", nm.c_str()); continue; } Beast b; make(b, nm); build(b); if (b.floats) continue; Render r(b, 320, 1); r.frame();
    float low = 1e9; for (auto &v : b.v) low = min(low, v.P.y); const float unit = r.sc / r.N, CELL = .02f / unit, HIGH = .07f / unit; // as parts of the picture
    // everything near the ground, seen from above in squares, and the squares gathered into pieces that touch
    std::map<std::pair<int, int>, vector<int>> at; for (size_t i = 0; i < b.v.size(); i++) { V p = b.v[i].P; if (p.y < low + HIGH) at[{(int)floorf(p.x / CELL), (int)floorf(p.z / CELL)}].push_back(i); }
    printf("\"%s\": [", nm.c_str()); int n = 0; std::map<std::pair<int, int>, int> been; for (auto &c : at) { if (been[c.first]) continue; vector<std::pair<int, int>> q{c.first}; been[c.first] = 1; vector<int> all; for (size_t k = 0; k < q.size(); k++) { auto g = q[k]; for (int i : at[g]) all.push_back(i); for (int x = -1; x < 2; x++) for (int z = -1; z < 2; z++) { std::pair<int, int> o{g.first + x, g.second + z}; if (at.count(o) && !been[o]) { been[o] = 1; q.push_back(o); } } }
      float y = 1e9, tail = 0; for (int i : all) { y = min(y, b.v[i].P.y); tail += b.v[i].rig.w[R_TAIL]; } if (all.size() < 6 || !(y < 1e6f)) continue;
      // the sole: what is within a hair of its lowest point, where it is in the picture, and how far from you
      float u0 = 1e9, u1 = -1e9, v1 = -1e9, v0 = 1e9, z = 0; int m = 0; for (int i : all) { V p = b.v[i].P; if (p.y > y + .018f / unit) continue; V s = r.scr(p); u0 = min(u0, s.x / r.N); u1 = max(u1, s.x / r.N); v1 = max(v1, s.y / r.N); v0 = min(v0, s.y / r.N); z += s.z; m++; }
      printf("%s[%.4f,%.4f,%.4f,%.4f,%.3f,%.3f,%.2f]", n++ ? "," : "", u0, u1, v0, v1, z / m * unit, (y - low) * unit, tail / all.size()); }
    printf("]\n"); fflush(stdout); }
}

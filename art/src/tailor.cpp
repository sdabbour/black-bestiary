// The tailor. Cuts a coat, a cloak or a suit of armor to the measure of each beast: cloth is laid over the same body the beast's picture was made from, under the same light
// and by the same brush, and only the cloth is kept, as a picture that is laid over the beast's own. Hair that grew where the cloth lies is pressed flat under it; a mane, a wing or a leg in front of it stays in front.
//   tailor list                                      what can be made
//   tailor fit folder size garment,garment beast...  the pictures for the game, <beast>.<garment>.png: as big as the beast's own, so that one lies on the other without any sums
//   tailor icon out.png size garment beast           the garment alone, in the middle of a square, as the Peddler would show it
//   tailor sheet out.png size columns garment,... beast...   to look at: every beast in every garment
#include "studio.h"
#include "metal.h"
#include <chrono>

// ---------- how cloth lies on a body ----------
struct At { float e, eN, eH, eT, along, arc, th, hang, c, dagAt, run = 0, across = 0; }; // how far inside the edge (neck, hem, tail); along the back; round the body from the spine, as a length and an angle; how far down; along the hem; for a scarf, along it and across it (-1 to 1)
struct Form {
  Beast &b; vector<Prim> parts; V n, t, ax, dn, C, nd, back, side, e1, e2; float up = 0, belly = .2f, top = .15f, girth = .15f, fur = .03f, size = 1, floor = -1e9; bool lying = true;
  explicit Form(Beast &q) : b(q) {
    n = b.pin["neck"]; t = b.pin["tail"]; ax = norm(t - n); V hs; int hn = 0; for (auto &p : b.prims) if (p.sg > 0 && p.l.reg == HEAD) { hs += p.a; hn++; } nd = hn ? norm(hs / (float)hn - n) : norm(V(-1, 1, 0));
    int cn = 0; float fs = 0; for (auto &p : b.prims) if (p.sg > 0) { int r = p.l.reg; if (r == TORSO || r == BELLY || r == MANE || r == NECK) parts.push_back(p); if ((r == TORSO || r == BELLY) && fabsf(p.a.z) < .06f) { C += p.t ? p.a : (p.a + p.b) * .5f; fs += p.l.fur; cn++; } } if (cn) { C = C / (float)cn; fur = fs / cn; }
    for (auto &p : parts) p.k = max(p.k, .075f);
    floor = 1e9; for (auto &q : b.v) floor = min(floor, q.P.y);
    const V D(0, -1, 0); up = ss(.66f, .86f, dot(ax, D)); lying = up < .5f; V perp = norm(D - ax * dot(D, ax)); dn = lying ? norm(D * .5f + perp * .5f) : D; back = norm(V(.3f, 1, 0) - ax * dot(V(.3f, 1, 0), ax)); side = norm(cross(ax, back)); if (side.z < 0) side = -side; e1 = norm((fabsf(dot(ax, dn)) < .9f ? ax : V(1, 0, 0)) - dn * dot(fabsf(dot(ax, dn)) < .9f ? ax : V(1, 0, 0), dn)); e2 = norm(cross(dn, e1)); if (e2.z < 0) e2 = -e2;
    auto march = [&](V d) { float s = 0; for (int i = 0; i < 60; i++) { float g = raw(C + d * s); if (g > -.001f) break; s += max(.003f, -g * .7f); } return s; }; belly = march(dn); top = march(-dn); girth = (march(side) + march(back)) * .5f; size = len(t - n) / .6f;
  }
  float raw(V p) const { float d = 1e9; for (auto &q : parts) { float e = primD(q, p); d = d > 1e8 ? e : smin(d, e, q.k); } return d; }
};
struct Garment;
typedef std::function<float(const Form &, V, const At &)> Shape; typedef std::function<void(const Form &, Surf &, const At &)> Paint; typedef std::function<void(const Form &, const struct Sewn &, Beast &)> Extra;
struct Garment { string id; float hem = .9f, collar = 0, hug = .35f, folds = 1, thick = .014f, tail = .02f; std::function<float(float x)> dag; float dagW = .13f; Shape puff; Paint paint; Extra extra; float hair = 0; float band = 0, strap = 0, tri = 0; }; // band, strap: a scarf, how wide it lies round the neck and how far its end hangs down; tri: that end is a three-cornered cloth, this much wider than the band. hem: how far down, 1 is the belly. hug: 1 follows the body under the belly, 0 hangs straight down. dag(0..1): how much longer the hem is across one point of it
static vector<Garment> all; struct Add2 { explicit Add2(Garment g) { all.push_back(g); } };

// one garment on one beast
struct Sewn {
  const Form &f; const Garment &g; float hemAt, wide = .03f; vector<float> cum; float total = 1; int points = 8; V knot; static const int K = 540;
  Sewn(const Form &F, const Garment &G) : f(F), g(G) { hemAt = f.belly * g.hem; if (f.dn.y < -.5f) hemAt = min(hemAt, (f.C.y - f.floor) * .84f); wide = g.thick + min(.028f, f.fur * .42f); cum.assign(K + 1, 0); V last; vector<float> r(K), q(K); for (int i = 0; i < K; i++) r[i] = len(rim(i / (float)K * 2 * PI - PI, hemAt) - (f.C + f.dn * hemAt)); for (int n = 0; n < 2; n++) { for (int i = 0; i < K; i++) { float t = 0; for (int j = -30; j <= 30; j++) t += r[(i + j + K) % K]; q[i] = t / 61; } r = q; }
    for (int i = 0; i <= K; i++) { float t = i / (float)K * 2 * PI - PI; V p = (f.e1 * cosf(t) + f.e2 * sinf(t)) * r[i % K]; if (i) cum[i] = cum[i - 1] + len(p - last); last = p; } total = max(.1f, cum[K]); points = max(4, (int)(total / (g.dagW * sqrtf(f.size)) + .5f)); if (g.band > 0) { V c = f.n + f.nd * (g.collar - g.band * .8f), d = norm(V(-.35f, -.15f, 1)); d = norm(d - f.nd * dot(d, f.nd)); float r = .4f; for (int i = 0; i < 60; i++) { float s = base(c + d * r); if (s < .001f) break; r -= max(.002f, s * .75f); } knot = c + d * r; } }
  float lies(V p) const { float h = dot(p - f.C, f.dn), h0 = f.belly * .12f; if (h > h0) p = p - f.dn * ((h - h0) * (1 - g.hug * (1 - .7f * f.up))); return f.raw(p); }
  float base(V p) const { return lies(p) - wide; }
  // the outside of the cloth at some height, looking in from an angle about the body
  V rim(float psi, float h) const { V o = f.C + f.dn * h, d = f.e1 * cosf(psi) + f.e2 * sinf(psi); float r = .95f; for (int i = 0; i < 70; i++) { float s = base(o + d * r); if (s < .001f) break; r -= max(.002f, s * .75f); if (r < .01f) return o + d * .01f; } return o + d * r; }
  float psiAt(float c) const { c = c - floorf(c / total) * total; int i = std::lower_bound(cum.begin(), cum.end(), c) - cum.begin(); i = max(1, min(K, i)); float a = cum[i - 1], z = cum[i]; return (i - 1 + (z > a ? (c - a) / (z - a) : 0)) / K * 2 * PI - PI; }
  At at(V p) const {
    At a; V q = p - f.C; a.hang = dot(q, f.dn); float psi = atan2f(dot(q, f.e2), dot(q, f.e1)), k = (psi + PI) / (2 * PI) * K; int i = max(0, min(K - 1, (int)k)); a.c = mix(cum[i], cum[i + 1], k - i); float w = a.c / total * points; a.dagAt = w - floorf(w); a.eN = dot(f.n + f.nd * g.collar - p, f.nd); a.eH = hemAt + (g.dag ? g.dag(a.dagAt) * sqrtf(f.size) : 0) - a.hang; a.eT = f.lying ? dot(f.t - f.ax * g.tail - p, f.ax) : 9; a.e = min(a.eN, min(a.eH, a.eT)); a.e = min(a.e, p.y - f.floor - .006f); a.eH = min(a.eH, p.y - f.floor - .006f);
    if (g.band > 0) { float k = sqrtf(f.size), B = g.band * k, W = B * .4f; float in = min(a.eN, B - a.eN); a.across = 1 - 2 * a.eN / B; V u = norm(cross(f.nd, V(0, 0, 1))), v = cross(f.nd, u); V z = p - f.n; a.run = atan2f(dot(z, v), dot(z, u)) * .13f; V q2 = p - knot, D = norm(V(.12f, -1, 0)), X = norm(V(1, .12f, 0)); float x = dot(q2, X), y = dot(q2, D); if (g.tri > 0) W *= g.tri * max(0.f, 1 - (y + B * .3f) / (g.strap * k + B * .3f)); float st = p.z < f.C.z + .02f ? -1 : min(W - fabsf(x), min(g.strap * k - y, y + B * .3f)); if (st > in) { a.run = y + 3; a.across = x / max(W, .001f); } a.e = max(in, st); a.eH = a.eT = 9; if (st > in) a.eN = 9; }
    a.along = dot(p - f.n, f.ax); V r = q - f.ax * dot(q, f.ax); a.th = atan2f(dot(r, f.side), dot(r, f.back)); a.arc = a.th * f.girth; return a;
  }
  float fold(V p, const At &a) const { float w = ss(-.5f, 1.1f, a.hang / max(.05f, f.belly)); V q(dot(p, f.e1) * 12, a.hang * 1.5f, dot(p, f.e2) * 12); return (fabsf(fbm(q, 3) - .5f) * 2.6f - .42f) * w * g.folds; }
  float field(V p, float in) const { At a = at(p); float o = in - wide - .02f * fold(p, a); if (g.puff) o -= g.puff(f, p, a); float c = -a.e, k = .012f; float h = max(k - fabsf(o - c), 0.f) / k; return max(max(o, c) + h * h * k * .25f, -.02f - o); }
  void sew(Beast &w) const {
    w.name = f.b.name; w.seed = f.b.seed; V lo(1e9), hi(-1e9); for (auto &q : f.parts) { float r = q.t ? max(q.r.x, max(q.r.y, q.r.z)) : max(q.ra, q.rb); V b2 = q.t ? q.a : q.b; lo = vmin(lo, vmin(q.a, b2) - V(r)); hi = vmax(hi, vmax(q.a, b2) + V(r)); } lo = lo - V(.09f); hi = hi + V(.09f); { V z = f.C + f.dn * (hemAt + .16f); lo.y = min(lo.y, z.y); } if (g.band > 0) { V r(.62f); lo = vmax(lo, f.n - r - V(0, g.strap * sqrtf(f.size), 0)); hi = vmin(hi, f.n + r); } // what goes round the neck is nowhere else
    w.gh = .0056f * clamp(f.size, .8f, 1.25f); w.g0 = lo; V m = (hi - lo) / w.gh + V(3); w.nx = m.x; w.ny = m.y; w.nz = m.z; w.G.assign((size_t)w.nx * w.ny * w.nz, .3f);
    // first roughly, to know where it is worth looking closely
    const int B = 6; int bx = w.nx / B + 1, by = w.ny / B + 1, bz = w.nz / B + 1; par(bx * by * bz, [&](int o) { int X = o % bx, Y = o / bx % by, Z = o / bx / by; V c = lo + V(X + .5f, Y + .5f, Z + .5f) * (B * w.gh); float s = lies(c); bool near = fabsf(s) < .11f + B * w.gh; if (!near) { for (int k = Z * B; k < min(w.nz, Z * B + B); k++) for (int j = Y * B; j < min(w.ny, Y * B + B); j++) for (int i = X * B; i < min(w.nx, X * B + B); i++) w.G[((size_t)k * w.ny + j) * w.nx + i] = fabsf(s); return; } for (int k = Z * B; k < min(w.nz, Z * B + B); k++) for (int j = Y * B; j < min(w.ny, Y * B + B); j++) for (int i = X * B; i < min(w.nx, X * B + B); i++) { V p = lo + V(i, j, k) * w.gh; w.G[((size_t)k * w.ny + j) * w.nx + i] = field(p, near ? lies(p) : s); } });
    // one piece of cloth, and not the scraps that fall where a tail or a coil comes near
    { vector<int> id(w.G.size(), 0), st; vector<int> cnt(1, 0); int big = 0, n = 0; const int sx = 1, sy = w.nx, sz = w.nx * w.ny; for (size_t i = 0; i < w.G.size(); i++) if (w.G[i] < 0 && !id[i]) { n++; int c = 0; st.push_back(i); id[i] = n; while (st.size()) { int q = st.back(); st.pop_back(); c++; for (int d : {-sx, sx, -sy, sy, -sz, sz}) { long z = (long)q + d; if (z >= 0 && z < (long)w.G.size() && w.G[z] < 0 && !id[z]) { id[z] = n; st.push_back(z); } } } cnt.push_back(c); big = max(big, c); } for (size_t i = 0; i < w.G.size(); i++) if (id[i] && cnt[id[i]] < big * .14f) w.G[i] = .02f; }
    w.coat = [this](Surf &s) { At a = at(s.P); s.fur = 0; s.dens = 0; s.lift = .5f; s.flow = norm(f.dn - s.N * dot(f.dn, s.N)); s.skin = V(.4f); s.rough = .85f; s.spec = .35f; s.bump = B_NONE; s.ba = 0; g.paint(f, s, a); float fo = fold(s.P, a); s.skin = s.skin * clamp(1 + fo * .5f, .62f, 1.22f); };
    w.skin(); if (g.hair > 0) { w.hairs = g.hair; w.furClumpSize = .02f; w.grow(); } if (g.extra) g.extra(f, *this, w);
  }
  bool under(V p, float more = 0) const { return at(p).e > .003f && lies(p) < wide + more; }
};

// ---------- the picture of the cloth alone ----------
struct Cloth { vector<u8> px; int W; int x0, y0, x1, y1; };
static Cloth dressed(Beast &b, Render &r0, const Form &f, const Garment &g) {
  Sewn s(f, g); Beast w; s.sew(w); Beast c = b; vector<u8> hid(b.h.size()), dead(b.t.size()); par(b.h.size(), [&](int i) { const auto &h = b.h[i]; if (s.under(h.p[0])) { hid[i] = 1; return; } for (int j = 1; j < h.n; j++) if (s.at(h.p[j]).e > .016f && s.lies(h.p[j]) < s.wide + .08f) { hid[i] = 1; return; } });
  par(b.t.size(), [&](int i) { const Vert &a = b.v[b.t[i].a]; if (a.rig.w[R_W0] + a.rig.w[R_W1] > .3f) return; if (a.kind != K_FEATHER && a.kind != K_SCALE) { const V &p = b.v[b.t[i].b].P, &q = b.v[b.t[i].c].P; if (s.at(a.P).e > .02f && s.under(a.P, .05f) && s.under(p, .05f) && s.under(q, .05f)) dead[i] = 1; return; } if (s.under(a.P, .07f) && s.under(b.v[b.t[i].b].P, .07f) && s.under(b.v[b.t[i].c].P, .07f)) dead[i] = 1; });
  c.h.clear(); for (size_t i = 0; i < b.h.size(); i++) if (!hid[i]) c.h.push_back(b.h[i]); c.t.clear(); for (size_t i = 0; i < b.t.size(); i++) if (!dead[i]) c.t.push_back(b.t[i]);
  Render r(c, r0.W, r0.SS); r.cutT = c.t.size(); r.cutH = c.h.size(); r.like = &r0; int base = c.v.size(); c.v.insert(c.v.end(), w.v.begin(), w.v.end()); for (auto t : w.t) c.t.push_back({t.a + base, t.b + base, t.c + base}); c.h.insert(c.h.end(), w.h.begin(), w.h.end()); r.run();
  // the shade it throws on the beast, and the soft dark line where cloth meets hide
  const int W = r.W, H = W / 2;
  vector<u8> gone((size_t)W * W, 0);
  // bells and scraps from the far side that show under the beast, touching nothing, would seem to float: the picture does without them
  { vector<int> id((size_t)W * W, 0), st, cnt(1, 0); int big = 0; for (int i = 0; i < W * W; i++) if (r.mine[i] > .25f && !id[i]) { int n = cnt.size(), c = 0; st.push_back(i); id[i] = n; while (st.size()) { int q = st.back(), x = q % W, y = q / W; st.pop_back(); c++; for (int v = -1; v <= 1; v++) for (int u = -1; u <= 1; u++) if (x + u >= 0 && x + u < W && y + v >= 0 && y + v < W) { int z = q + v * W + u; if (r.mine[z] > .25f && !id[z]) { id[z] = n; st.push_back(z); } } } cnt.push_back(c); big = max(big, c); }
    const int R = 6; for (int y = 0; y < W; y++) for (int x = 0; x < W; x++) { bool g = false; int own = id[(size_t)y * W + x]; if (own && cnt[own] < big * .02f) g = true; else if (!own) for (int v = -R; v <= R && !g; v++) for (int u = -R; u <= R; u++) if (x + u >= 0 && x + u < W && y + v >= 0 && y + v < W) { int q = id[(size_t)(y + v) * W + x + u]; if (q && cnt[q] < big * .02f) { g = true; break; } } gone[(size_t)y * W + x] = g; } for (int i = 0; i < W * W; i++) if (gone[i]) { r.mine[i] = 0; r.solid[i] = r0.out[i * 4 + 3] / 255.f; } }
  vector<V> sh((size_t)H * H), near((size_t)H * H); M3 inv; for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) inv.c[i][j] = r.view.c[j][i]; int k = r.SS * 2;
  par(H, [&](int y) { for (int x = 0; x < H; x++) { size_t i = (size_t)y * H + x; float m = 0; for (int q = 0; q < 4; q++) m += r.mine[(size_t)(y * 2 + q / 2) * W + x * 2 + q % 2] / 4; near[i] = V(m); if (gone[(size_t)y * 2 * W + x * 2]) continue; if (m > .98f) { sh[i] = V(1, 1, 0); continue; } int X = x * k + k / 2, Y = y * k + k / 2; size_t o = (size_t)Y * r.N + X; int t = r.tid[o]; if (t == -1) continue; if (t >= r.cutT || t <= -2 - r.cutH) { sh[i] = V(1, 1, 0); continue; } float z = r.zb[o], sc = (r.D - z) / r.D; V p = inv * V(((X - r.N * .5f) / r.sc + r.cx) * sc, ((r.N * .5f - Y) / r.sc + r.cy) * sc, z); float d = r0.key.lit(p, .02f) - r.key.lit(p, .02f); sh[i] = V(sat((d - .06f) * 1.15f), 1, 0); } });
  auto soft = [&](vector<V> &g, int R) { for (int q = 0; q < 2; q++) { vector<V> t(g.size()); par(H, [&](int y) { for (int x = 0; x < H; x++) { V s; int n = 0; for (int j = -R; j <= R; j++) { int X = x + j; if (X < 0 || X >= H) continue; s += g[(size_t)y * H + X]; n++; } t[(size_t)y * H + x] = s / n; } }); par(H, [&](int y) { for (int x = 0; x < H; x++) { V s; int n = 0; for (int j = -R; j <= R; j++) { int Y = y + j; if (Y < 0 || Y >= H) continue; s += t[(size_t)Y * H + x]; n++; } g[(size_t)y * H + x] = s / n; } }); } }; soft(sh, max(2, W / 260)); soft(near, max(1, W / 200));
  auto smooth = [&](const vector<V> &g, int x, int y) { float X = clamp((x - .5f) / 2, 0, H - 1.01f), Y = clamp((y - .5f) / 2, 0, H - 1.01f); int i = X, j = Y; X -= i; Y -= j; return mix(mix(g[(size_t)j * H + i], g[(size_t)j * H + i + 1], X), mix(g[(size_t)(j + 1) * H + i], g[(size_t)(j + 1) * H + i + 1], X), Y); };
  Cloth o; o.W = W; o.px.assign((size_t)W * W * 4, 0); o.x0 = o.y0 = W; o.x1 = o.y1 = 0; for (int y = 0; y < W; y++) for (int x = 0; x < W; x++) { size_t i = (size_t)y * W + x; float m = r.mine[i] * min(1.f, r.out[i * 4 + 3] / 255.f * 1.02f); V S = smooth(sh, x, y); float d = S.y > .01f ? S.x / S.y : 0, q = (1 - m) * r.solid[i] * sat(.6f * d + .5f * sat(smooth(near, x, y).x * 1.5f) * (1 - .6f * d)), a = m + q * (1 - m > 0 ? 1 : 0); if (a < .012f) continue; for (int u = 0; u < 3; u++) o.px[i * 4 + u] = r.out[i * 4 + u] * m / a + .5f; o.px[i * 4 + 3] = min(255.f, a * 255 + .5f); if (a > .03f) { o.x0 = min(o.x0, x); o.x1 = max(o.x1, x); o.y0 = min(o.y0, y); o.y1 = max(o.y1, y); } }
  return o;
}

#include "wardrobe.h"

static vector<string> split(const string &s) { vector<string> o; string c; for (char k : s + ",") if (k == ',') { if (c.size()) o.push_back(c); c = ""; } else c += k; return o; }
static const Garment *find(const string &n) { for (auto &g : all) if (g.id == n) return &g; return nullptr; }
int main(int ac, char **av) {
  string m = av[1]; if (m == "list") { for (auto &g : all) printf("%s\n", g.id.c_str()); return 0; }
  if (m == "fit") { string dir = av[2]; int W = atoi(av[3]); auto L = split(av[4]); for (int i = 5; i < ac; i++) { string nm = av[i]; if (!zoo().count(nm)) { fprintf(stderr, "no %s\n", nm.c_str()); continue; } Beast b; make(b, nm); build(b); Render r(b, W, 2); r.run(); Form f(b); for (auto &n : L) { const Garment *g = find(n); if (!g) continue; Cloth c = dressed(b, r, f, *g); if (c.x1 > c.x0) savePNG(dir + "/" + nm + "." + n + ".png", W, W, c.px); } printf("%s\n", nm.c_str()); fflush(stdout); } return 0; }
  // a piece by itself in a square, for the chest and the Peddler's cart
  if (m == "icon") { int W = atoi(av[3]); Beast b; make(b, av[5]); build(b); Render r(b, W, 2); r.run(); Form f(b); Cloth c = dressed(b, r, f, *find(av[4])); int w = c.x1 - c.x0 + 1, h = c.y1 - c.y0 + 1, Q = max(w, h) + 8; vector<u8> q((size_t)Q * Q * 4, 0); for (int y = 0; y < h; y++) memcpy(&q[((size_t)(y + (Q - h) / 2) * Q + (Q - w) / 2) * 4], &c.px[((size_t)(c.y0 + y) * W + c.x0) * 4], w * 4); savePNG(av[2], Q, Q, q); return 0; }
  if (m == "sheet") { int W = atoi(av[3]), C = atoi(av[4]); auto L = split(av[5]); int nb = ac - 6, n = nb * L.size(), R = (n + C - 1) / C; vector<u8> S((size_t)W * C * W * R * 4); for (int y = 0; y < W * R; y++) for (int x = 0; x < W * C; x++) { float t = (y % W) / (float)W; u8 *q = &S[((size_t)y * W * C + x) * 4]; q[0] = 122 - 52 * t; q[1] = 138 - 54 * t; q[2] = 162 - 60 * t; q[3] = 255; }
    for (int i = 0; i < nb; i++) { string nm = av[6 + i]; if (!zoo().count(nm)) { fprintf(stderr, "no %s\n", nm.c_str()); continue; } Beast b; make(b, nm); build(b); Render r(b, W, 2); r.run(); Form f(b); fprintf(stderr, "%s up %.2f belly %.3f top %.3f girth %.3f size %.2f fur %.3f\n", nm.c_str(), f.up, f.belly, f.top, f.girth, f.size, f.fur); for (size_t j = 0; j < L.size(); j++) { const Garment *g = find(L[j]); if (!g) continue; Cloth c = dressed(b, r, f, *g); int k = i * L.size() + j, X = k % C * W, Y = k / C * W; for (int y = 0; y < W; y++) for (int x = 0; x < W; x++) { u8 *q = &S[((size_t)(Y + y) * W * C + X + x) * 4]; for (u8 *p : {&r.out[((size_t)y * W + x) * 4], &c.px[((size_t)y * W + x) * 4]}) { float a = p[3] / 255.f; for (int u = 0; u < 3; u++) q[u] = q[u] * (1 - a) + p[u] * a; } } } } savePNG(av[2], W * C, W * R, S); return 0; }
  return 1;
}

// The atelier: a small offline renderer that sculpts beasts from anatomy, grows hair, feathers and scales on them, and lights them.
// It runs on this Mac when the art is made. The game only ever sees the finished pictures.
#pragma once
#include <vector>
#include <cmath>
#include <thread>
#include <atomic>
#include <functional>
#include <string>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <algorithm>
#include <map>
#include <zlib.h>
using std::vector; using std::min; using std::max; using std::string;
typedef uint32_t u32; typedef uint8_t u8;
struct V { float x = 0, y = 0, z = 0; V() {} V(float a, float b, float c) : x(a), y(b), z(c) {} explicit V(float a) : x(a), y(a), z(a) {} float &operator[](int i) { return (&x)[i]; } float operator[](int i) const { return (&x)[i]; } };
inline V operator+(V a, V b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); } inline V operator-(V a, V b) { return V(a.x - b.x, a.y - b.y, a.z - b.z); } inline V operator*(V a, V b) { return V(a.x * b.x, a.y * b.y, a.z * b.z); }
inline V operator*(V a, float s) { return V(a.x * s, a.y * s, a.z * s); } inline V operator*(float s, V a) { return a * s; } inline V operator/(V a, float s) { return a * (1 / s); } inline V operator-(V a) { return V(-a.x, -a.y, -a.z); } inline V &operator+=(V &a, V b) { a = a + b; return a; }
inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; } inline V cross(V a, V b) { return V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); } inline float len(V a) { return sqrtf(dot(a, a)); } inline V norm(V a) { float l = len(a); return l > 1e-9f ? a / l : V(0, 1, 0); }
inline float clamp(float x, float a, float b) { return x < a ? a : x > b ? b : x; } inline float sat(float x) { return clamp(x, 0, 1); } inline float mix(float a, float b, float t) { return a + (b - a) * t; } inline V mix(V a, V b, float t) { return a + (b - a) * t; } inline float ss(float a, float b, float x) { float t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); }
inline V vmin(V a, V b) { return V(min(a.x, b.x), min(a.y, b.y), min(a.z, b.z)); } inline V vmax(V a, V b) { return V(max(a.x, b.x), max(a.y, b.y), max(a.z, b.z)); }
inline V rgb(u32 h) { auto f = [](float c) { c /= 255; return c <= .04045f ? c / 12.92f : powf((c + .055f) / 1.055f, 2.4f); }; return V(f(h >> 16 & 255), f(h >> 8 & 255), f(h & 255)); }
struct M3 { V c[3]; M3() { c[0] = V(1, 0, 0); c[1] = V(0, 1, 0); c[2] = V(0, 0, 1); } V operator*(V v) const { return c[0] * v.x + c[1] * v.y + c[2] * v.z; } V inv(V v) const { return V(dot(c[0], v), dot(c[1], v), dot(c[2], v)); } };
inline M3 operator*(const M3 &a, const M3 &b) { M3 r; for (int i = 0; i < 3; i++) r.c[i] = a * b.c[i]; return r; }
inline M3 rotAxis(V n, float t) { n = norm(n); float c = cosf(t), s = sinf(t), k = 1 - c; M3 m; m.c[0] = V(c + n.x * n.x * k, n.y * n.x * k + n.z * s, n.z * n.x * k - n.y * s); m.c[1] = V(n.x * n.y * k - n.z * s, c + n.y * n.y * k, n.z * n.y * k + n.x * s); m.c[2] = V(n.x * n.z * k + n.y * s, n.y * n.z * k - n.x * s, c + n.z * n.z * k); return m; }
const float PI = 3.14159265f; const float DEG = PI / 180;
// ---------- chance and noise ----------
inline u32 hash(u32 x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
struct Rng { u32 s; explicit Rng(u32 a = 1) : s(hash(a * 2654435761U + 12345)) {} float operator()() { s += 0x9e3779b9U; return (hash(s) >> 8) / 16777216.f; } float r(float a, float b) { return a + (b - a) * (*this)(); } float n() { return ((*this)() + (*this)() + (*this)()) / 1.5f - 1; } };
inline float h3(int x, int y, int z, int k = 0) { return (hash((u32)x * 73856093U ^ (u32)y * 19349663U ^ (u32)z * 83492791U ^ (u32)k * 1299721U) >> 8) / 16777216.f; }
inline float noise(V p) { int X = (int)floorf(p.x), Y = (int)floorf(p.y), Z = (int)floorf(p.z); float x = p.x - X, y = p.y - Y, z = p.z - Z; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z); auto L = [&](int k) { return mix(mix(h3(X, Y, Z + k), h3(X + 1, Y, Z + k), x), mix(h3(X, Y + 1, Z + k), h3(X + 1, Y + 1, Z + k), x), y); }; return mix(L(0), L(1), z); }
inline float fbm(V p, int o = 4) { float s = 0, a = .5f, n = 0; for (int i = 0; i < o; i++) { s += a * noise(p); n += a; p = p * 2.03f + V(17.1f, 9.2f, 5.7f); a *= .5f; } return s / n; }
struct Cell { float f1, f2; V c; int id; };
inline Cell worley(V p, float jit = 1) { int X = (int)floorf(p.x), Y = (int)floorf(p.y), Z = (int)floorf(p.z); Cell r{9, 9, V(), 0}; for (int k = -1; k < 2; k++) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { int a = X + i, b = Y + j, c = Z + k; V q(a + .5f + (h3(a, b, c, 1) - .5f) * jit, b + .5f + (h3(a, b, c, 2) - .5f) * jit, c + .5f + (h3(a, b, c, 3) - .5f) * jit); float d = dot(q - p, q - p); if (d < r.f1) { r.f2 = r.f1; r.f1 = d; r.c = q; r.id = hash(a * 73856093U ^ b * 19349663U ^ c * 83492791U); } else if (d < r.f2) r.f2 = d; } r.f1 = sqrtf(r.f1); r.f2 = sqrtf(r.f2); return r; }
inline V nvec(V p) { return V(noise(p) - .5f, noise(p + V(31.7f, 4.1f, 9.9f)) - .5f, noise(p + V(5.3f, 71.2f, 23.4f)) - .5f) * 2; }
template <class F> void par(int n, F f, int chunk = 0) { int T = max(1u, std::thread::hardware_concurrency()); if (!chunk) chunk = max(1, n / (T * 8)); std::atomic<int> at{0}; vector<std::thread> v; for (int t = 0; t < T; t++) v.emplace_back([&] { for (;;) { int a = at.fetch_add(chunk); if (a >= n) break; for (int i = a, e = min(n, a + chunk); i < e; i++) f(i); } }); for (auto &t : v) t.join(); }

// ---------- what a body is made of ----------
enum Region { TORSO, BELLY, NECK, HEAD, MUZZLE, CHIN, EAR, LEG, SHANK, PAW, TAIL, MANE, NOSE, HORNY, WING, OTHER, REGS };
enum RigW { R_HEAD, R_TAIL, R_W0, R_W1, R_ARM, R_SWAY, R_BREATH, R_FLAME };
struct Rig { float w[8] = {0, 0, 0, 0, 0, 0, 0, 0}; float jaw = 0; static Rig of(int k, float v = 1) { Rig r; r.w[k] = v; return r; } };
struct Look { float fur = 0, lift = .35f, dens = 1; V flow; int reg = TORSO; Rig rig, rigB; bool rampRig = false; };
struct Prim { int t = 0; V a, b; float ra = 0, rb = 0; V n; float s = 1; M3 R; V r; float k = .05f; int sg = 1; Look l; V lo, hi; };
inline float sdCone(V p, V a, V b, float r1, float r2) { V ba = b - a; float l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2; V pa = p - a; float y = dot(pa, ba), z = y - l2; V q = pa * l2 - ba * y; float x2 = dot(q, q), y2 = y * y * l2, z2 = z * z * l2, k = (rr > 0 ? 1 : rr < 0 ? -1 : 0) * rr * rr * x2; if ((z > 0 ? 1 : -1) * a2 * z2 > k) return sqrtf(x2 + z2) * il2 - r2; if ((y > 0 ? 1 : -1) * a2 * y2 < k) return sqrtf(x2 + y2) * il2 - r1; return (sqrtf(x2 * a2 * il2) + y * rr) * il2 - r1; }
inline float sdEll(V p, V r) { V q(p.x / r.x, p.y / r.y, p.z / r.z), g(q.x / r.x, q.y / r.y, q.z / r.z); float k0 = len(q), k1 = len(g); return k1 < 1e-6f ? -min(r.x, min(r.y, r.z)) : k0 * (k0 - 1) / k1; }
inline float primD(const Prim &q, V p) { if (q.t == 0) { if (q.s != 1) { float d = dot(p - q.a, q.n); p = p - q.n * (d * (1 - 1 / q.s)); return sdCone(p, q.a, q.b, q.ra, q.rb) * min(1.f, q.s); } return sdCone(p, q.a, q.b, q.ra, q.rb); } return sdEll(q.R.inv(p - q.a), q.r); }
inline float smin(float a, float b, float k) { float h = max(k - fabsf(a - b), 0.f) / k; return min(a, b) - h * h * k * .25f; }

// one corner of the finished surface, and everything it carries
struct Vert { V P, N, T; V col; float rough = .6f, spec = 1, trans = 0; V emi; u8 kind = 0, bump = 0; float ba = 0, bs = 1; float u = 0, v = 0; V c2; Rig rig; float ao = 1; };
struct Tri { int a, b, c; };
enum Kind { K_SKIN, K_EYE, K_FEATHER, K_SCALE, K_WEB };
enum Bump { B_NONE, B_LEATHER, B_ROCK, B_BARK, B_HORN, B_PORE, B_WET, B_CRACK, B_WRINKLE };
struct Surf { V P, N; float w[REGS]; float fur, lift, dens; V flow; V col, tip, skin; float tipAmt = .35f; float rough = .55f, spec = 1, ba = .5f, bs = 1, trans = 0; int bump = B_LEATHER; V emi, hemi; float curl = 0, thick = 1; Rig rig; float at(int r) const { return w[r]; } };
typedef std::function<void(Surf &)> Coat;
struct Hair { V p[14]; V c[14]; V e; Rig rig; float wd; int n; float a0 = 1, a1 = 1; bool soft = false; }; // a0, a1: how solid it is at the root and at the tip
struct EyeInfo { V P; float r; V col; V look; }; 
struct Mark { V P; };

struct Bulb { V P, col; float r; };
struct Beast { vector<Bulb> bulbs; float crisp = 1; float paint = 1; float bloom = 1; float anger = 1;
  string name; vector<Prim> prims; Coat coat; vector<Vert> v; vector<Tri> t; vector<Hair> h; vector<EyeInfo> eyes; std::map<string, V> pin; float voxel = .0062f, fine = .76f; float hairs = 1; float yaw = 27; bool floats = false; float fill = .87f; V lipA, lipB; bool hasLip = false; u32 seed = 1; float clump = 1; float hairW = 1; float exposure = 1; V zoomAt; float zoom = 0; bool fast = false; float dist = 3.6f, camPitch = -1; V keyD = V(-.72f, .62f, .46f), rimD = V(.5f, .55f, -.72f); float keyI = 3.4f, rimI = 6.f; V sky = rgb(0x7d92c4) * .34f, gnd = rgb(0x8a5a3c) * .16f; float contrast = 1.1f; bool front = false; V keyC = V(1, .95f, .88f), rimC = V(1, .97f, .92f); float furClumpSize = .034f; bool wool = false; vector<std::function<void(Beast &)>> after;
  Look L; float K = .05f; // the look and softness given to whatever is added next
  // -- shapes --
  Prim &cone(V a, V b, float ra, float rb) { Prim q; q.t = 0; q.a = a; q.b = b; q.ra = ra; q.rb = rb; q.k = K; q.l = L; if (len(L.flow) < .01f) q.l.flow = norm(b - a); prims.push_back(q); return prims.back(); }
  Prim &flat(V a, V b, float ra, float rb, V n, float s) { Prim &q = cone(a, b, ra, rb); q.n = norm(n); q.s = s; return q; }
  Prim &ell(V c, V r, M3 R = M3()) { Prim q; q.t = 1; q.a = c; q.r = r; q.R = R; q.k = K; q.l = L; if (len(L.flow) < .01f) q.l.flow = V(1, -.25f, 0); prims.push_back(q); return prims.back(); }
  void cut() { prims.back().sg = -1; }
  float sdf(V p) const { float d = 1e9; for (auto &q : prims) if (q.sg > 0) d = d > 1e8 ? primD(q, p) : smin(d, primD(q, p), q.k); for (auto &q : prims) if (q.sg < 0) d = -smin(-d, primD(q, p), q.k); return d; }
  // -- the grid the shape is cast in --
  int nx, ny, nz; V g0; float gh; vector<float> G;
  float grid(V p) const { V q = (p - g0) / gh; int i = (int)floorf(q.x), j = (int)floorf(q.y), k = (int)floorf(q.z); if (i < 0 || j < 0 || k < 0 || i >= nx - 1 || j >= ny - 1 || k >= nz - 1) return .3f; float x = q.x - i, y = q.y - j, z = q.z - k; auto g = [&](int a, int b, int c) { return G[((size_t)(k + c) * ny + j + b) * nx + i + a]; }; return mix(mix(mix(g(0, 0, 0), g(1, 0, 0), x), mix(g(0, 1, 0), g(1, 1, 0), x), y), mix(mix(g(0, 0, 1), g(1, 0, 1), x), mix(g(0, 1, 1), g(1, 1, 1), x), y), z); }
  V grad(V p, float e = 0) const { if (e == 0) e = gh; return norm(V(grid(p + V(e, 0, 0)) - grid(p - V(e, 0, 0)), grid(p + V(0, e, 0)) - grid(p - V(0, e, 0)), grid(p + V(0, 0, e)) - grid(p - V(0, 0, e)))); }
  void cast() {
    V lo(1e9), hi(-1e9); for (auto &q : prims) { float r = q.t ? max(q.r.x, max(q.r.y, q.r.z)) : max(q.ra, q.rb) * max(1.f, q.s); V a = q.a, b = q.t ? q.a : q.b; q.lo = vmin(a, b) - V(r); q.hi = vmax(a, b) + V(r); if (q.sg > 0) { lo = vmin(lo, q.lo); hi = vmax(hi, q.hi); } }
    gh = voxel * fine; g0 = lo - V(gh * 4); V n = (hi - lo) / gh + V(9); nx = (int)n.x; ny = (int)n.y; nz = (int)n.z; G.assign((size_t)nx * ny * nz, .3f); const int B = 8; int bx = (nx + B - 1) / B, by = (ny + B - 1) / B, bz = (nz + B - 1) / B;
    par(bx * by * bz, [&](int o) { int X = o % bx, Y = o / bx % by, Z = o / bx / by; V c = g0 + V(X * B + B * .5f, Y * B + B * .5f, Z * B + B * .5f) * gh; float R = B * gh * .95f; vector<const Prim *> pos, neg; for (auto &q : prims) { V a = vmax(q.lo - c, V(0)), b = vmax(c - q.hi, V(0)); float d = len(a + b); if (d < R + q.k + gh * 6) (q.sg > 0 ? pos : neg).push_back(&q); } if (pos.empty()) return; for (int k = Z * B; k < min(nz, Z * B + B); k++) for (int j = Y * B; j < min(ny, Y * B + B); j++) for (int i = X * B; i < min(nx, X * B + B); i++) { V p = g0 + V(i, j, k) * gh; float d = 1e9; for (auto q : pos) { float e = primD(*q, p); d = d > 1e8 ? e : smin(d, e, q->k); } for (auto q : neg) d = -smin(-d, primD(*q, p), q->k); G[((size_t)k * ny + j) * nx + i] = d; } });
  }
  Surf surfAt(V p, V n) const { Surf s; s.P = p; s.N = n; for (float &w : s.w) w = 0; s.fur = s.lift = s.dens = 0; float dm = 1e9; vector<std::pair<float, const Prim *>> c; for (auto &q : prims) if (q.sg > 0) { V a = vmax(q.lo - p, V(0)), b = vmax(p - q.hi, V(0)); if (dot(a + b, a + b) > .02f) continue; float d = primD(q, p); if (d < .12f) { c.push_back({d, &q}); dm = min(dm, d); } } float W = 0; V fl; for (auto &e : c) { const Prim &q = *e.second; float w = expf(-(e.first - dm) / (.012f + q.k * .22f)); if (w < .004f) continue; W += w; s.w[q.l.reg] += w; s.fur += q.l.fur * w; s.lift += q.l.lift * w; s.dens += q.l.dens * w; fl += q.l.flow * w; float u = 0; if (q.l.rampRig && !q.t) { V ba = q.b - q.a; u = sat(dot(p - q.a, ba) / dot(ba, ba)); } for (int i = 0; i < 8; i++) s.rig.w[i] += w * (q.l.rampRig ? mix(q.l.rig.w[i], q.l.rigB.w[i], u) : q.l.rig.w[i]); s.rig.jaw += w * q.l.rig.jaw; } if (W > 0) { float k = 1 / W; for (float &w : s.w) w *= k; s.fur *= k; s.lift *= k; s.dens *= k; for (float &w : s.rig.w) w *= k; s.rig.jaw *= k; } s.flow = norm(fl - n * dot(fl, n)); return s; }
  // the chisel: muscle that runs with the coat, clefts between, ribs, tendons, folds on a muzzle. Cut into the shape itself, so light, shadow and hair all know of it
  float brawn = 1;
  float relief(const Surf &s) const {
    V p = s.P, f = s.flow, o(seed % 17 * .37f, 3.1f, 1.7f); float leg = s.at(LEG) + s.at(SHANK), tor = s.at(TORSO) + s.at(BELLY) * .55f, nk = s.at(NECK) + s.at(MANE) * .5f, hd = s.at(HEAD), mz = s.at(MUZZLE) + s.at(CHIN), tl = s.at(TAIL), r = 0;
    auto run = [&](float fr, float st) { float a = 0, w = 0; for (int k = -3; k <= 3; k++) { float g = 1 - abs(k) * .22f; a += g * noise((p + f * (k * st)) * fr + o); w += g; } return a / w - .5f; }; auto bundle = [&](float fr, float st) { float m = run(fr, st); return m * 2.4f - .55f * ss(.05f, .0f, fabsf(m)); };
    if (tor + nk + tl > .05f) r += bundle(13, .028f) * (.0105f * tor + .0085f * nk + .005f * tl) + run(31, .016f) * (.0055f * tor + .005f * nk);
    if (leg > .05f) r += bundle(24, .026f) * .0062f * leg + run(58, .02f) * .0042f * leg;
    if (hd > .05f) r += bundle(27, .012f) * .0042f * hd; if (mz > .05f) r += (run(44, .006f) * .003f + .0011f * sinf(dot(p, f) * 230 + 5 * noise(p * 26)) * ss(-.1f, .5f, s.N.y)) * mz;
    if (s.at(TORSO) > .3f) { float side = ss(.45f, .85f, fabsf(s.N.z)); r += .0034f * side * s.at(TORSO) * sinf((p.x + p.y * .32f) * 84 + 2 * noise(p * 6)) * ss(.42f, .62f, noise(p * 4.2f + o)); }
    return r * brawn;
  }
  void sculpt() { if (brawn <= 0) return; vector<float> D(G.size(), 0); par(nz, [&](int k) { for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) { size_t o = ((size_t)k * ny + j) * nx + i; if (fabsf(G[o]) > .026f) continue; V p = g0 + V(i, j, k) * gh; D[o] = relief(surfAt(p, grad(p, gh * 2))); } }); for (size_t i = 0; i < G.size(); i++) G[i] -= D[i]; }
  // surface nets: a smooth skin of small quads over the grid
  int skin0 = 0, skin1 = 0; vector<Surf> surf;
  void skin() {
    vector<int> id((size_t)nx * ny * nz, -1); size_t base = v.size(); skin0 = base; auto at = [&](int i, int j, int k) { return ((size_t)k * ny + j) * nx + i; }; vector<V> pos;
    for (int k = 0; k < nz - 1; k++) for (int j = 0; j < ny - 1; j++) for (int i = 0; i < nx - 1; i++) { float d[8]; int m = 0; for (int c = 0; c < 8; c++) { d[c] = G[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (d[c] < 0) m |= 1 << c; } if (m == 0 || m == 255) continue; V s; int n = 0; for (int c = 0; c < 8; c++) for (int e = 1; e < 8; e <<= 1) if (!(c & e)) { int o = c | e; if ((d[c] < 0) != (d[o] < 0)) { float t = d[c] / (d[c] - d[o]); V a(c & 1, c >> 1 & 1, c >> 2), b(o & 1, o >> 1 & 1, o >> 2); s += mix(a, b, t); n++; } } id[at(i, j, k)] = pos.size(); pos.push_back(g0 + (V(i, j, k) + s / n) * gh); }
    v.resize(base + pos.size()); surf.resize(pos.size()); par(pos.size(), [&](int i) { V p = pos[i], n = grad(p); for (int q = 0; q < 2; q++) { p = p - n * grid(p); } n = grad(p, gh * 1.2f); Surf s = surfAt(p, n); s.hemi = V(); coat(s); surf[i] = s; Vert &w = v[base + i]; w.P = p; w.N = n; w.T = s.flow; bool f = s.fur > .004f && s.dens > .05f; w.col = f ? mix(s.skin, s.col * .45f, sat(s.fur / .012f)) : s.skin; w.rough = f ? .9f : s.rough; w.spec = f ? .2f : s.spec; w.bump = s.bump; w.ba = f ? 0 : s.ba; w.bs = s.bs; w.trans = s.trans; w.emi = s.emi; w.rig = s.rig; });
    for (int k = 1; k < nz - 1; k++) for (int j = 1; j < ny - 1; j++) for (int i = 1; i < nx - 1; i++) { float d = G[at(i, j, k)]; auto quad = [&](int a, int b, int c, int e, bool f) { if (a < 0 || b < 0 || c < 0 || e < 0) return; a += base; b += base; c += base; e += base; if (f) { t.push_back({a, b, c}); t.push_back({a, c, e}); } else { t.push_back({a, c, b}); t.push_back({a, e, c}); } }; if ((d < 0) != (G[at(i + 1, j, k)] < 0)) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], d < 0); if ((d < 0) != (G[at(i, j + 1, k)] < 0)) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], d < 0); if ((d < 0) != (G[at(i, j, k + 1)] < 0)) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], d < 0); } skin1 = v.size(); skinT = t.size();
  }
  size_t skinT = 0;
  // random places on the skin, spread evenly
  template <class F> void scatter(int n, u32 sd, F f, float need = .0f) { vector<float> cum(skinT); float s = 0; for (size_t i = 0; i < skinT; i++) { V a = v[t[i].a].P, b = v[t[i].b].P, c = v[t[i].c].P; float d = (surf[t[i].a - skin0].dens + surf[t[i].b - skin0].dens + surf[t[i].c - skin0].dens) / 3; s += len(cross(b - a, c - a)) * .5f * max(0.f, d); cum[i] = s; } if (s <= 0) return; par(n, [&](int i) { Rng R(sd * 7919 + i); float x = R() * s; size_t q = std::lower_bound(cum.begin(), cum.end(), x) - cum.begin(); if (q >= skinT) q = skinT - 1; float a = R(), b = R(); if (a + b > 1) { a = 1 - a; b = 1 - b; } f(i, R, t[q], 1 - a - b, a, b); }); }
  void grow() {
    float area = 0; for (size_t i = 0; i < skinT; i++) area += len(cross(v[t[i].b].P - v[t[i].a].P, v[t[i].c].P - v[t[i].a].P)) * .5f; int n = (int)(area * 640000 * hairs); vector<Hair> H(n); std::atomic<int> made{0};
    scatter(n, seed, [&](int i, Rng &R, Tri q, float a, float b, float c) {
      Hair &h = H[i]; h.n = 0; const bool guard = R() < .1f; const Surf &A = surf[q.a - skin0], &B = surf[q.b - skin0], &C = surf[q.c - skin0]; auto m = [&](float x, float y, float z) { return x * a + y * b + z * c; }; auto mv = [&](V x, V y, V z) { return x * a + y * b + z * c; }; float L = m(A.fur, B.fur, C.fur); if (L < .004f) return;
      V P = mv(A.P, B.P, C.P), N = norm(mv(A.N, B.N, C.N)), F = mv(A.flow, B.flow, C.flow); float lift = m(A.lift, B.lift, C.lift), curl = m(A.curl, B.curl, C.curl), th = m(A.thick, B.thick, C.thick); V col = mv(A.col, B.col, C.col), tip = mv(A.tip, B.tip, C.tip), em = mv(A.hemi, B.hemi, C.hemi); float ta = m(A.tipAmt, B.tipAmt, C.tipAmt);
      float lk = ss(.012f, .06f, L), cs = furClumpSize * mix(.28f, 1.2f, sat(L / .12f)), clump = this->clump * mix(.35f, 1, lk); Cell w = worley(P / cs); V cc = w.c * cs; Rng Q(w.id); F = F + nvec(P * 5.f) * .28f + nvec(P * 17.f) * .16f; F = norm(F - N * dot(F, N)); V S = cross(N, F); F = norm(F + S * (Q() - .5f) * .55f * clump + S * R.n() * .22f); lift = lift * (.75f + .5f * Q()) + R.n() * .1f; L *= (.8f + .35f * Q()) * (R() < .06f ? 1.25f : .72f + .36f * R()); { float hd = m(A.at(HEAD) + A.at(MUZZLE) + A.at(EAR) + A.at(PAW), B.at(HEAD) + B.at(MUZZLE) + B.at(EAR) + B.at(PAW), C.at(HEAD) + C.at(MUZZLE) + C.at(EAR) + C.at(PAW)), lg = m(A.at(LEG), B.at(LEG), C.at(LEG)); L *= 1 + (1 - sat(hd)) * (-.12f + .75f * fbm(P * 8.5f, 2)) * lk; L *= 1 + 1.1f * lg * ss(.25f, .9f, N.x) * ss(.008f, .014f, L); if (guard) { L *= 1.32f; lift += .1f; } }
      const int n = 8; h.n = n; h.wd = th * (guard ? 1.12f : .84f); { float w = (Q() - .5f) * mix(.05f, .16f, lk); col = V(col.x * (1 + w), col.y, col.z * (1 - w)); tip = V(tip.x * (1 + w), tip.y, tip.z * (1 - w)); } for (int k = 0; k < 8; k++) h.rig.w[k] = m(A.rig.w[k], B.rig.w[k], C.rig.w[k]); h.rig.jaw = m(A.rig.jaw, B.rig.jaw, C.rig.jaw); h.e = em; V d = norm(F * cosf(lift) + N * sinf(lift)), p = P - N * .002f, drift = cc - P; drift = drift - N * dot(drift, N); float br = (mix(.86f, .66f, lk) + mix(.26f, .62f, lk) * R()) * (mix(.95f, .74f, lk) + mix(.1f, .52f, lk) * Q()) * (.84f + .32f * fbm(P * 11.f + V(4, 9, 2), 2)) * (guard ? mix(1, Q() < .6f ? 1.45f : .5f, mix(.35f, 1, lk)) : 1), ph = R() * 6.28f, step = L / (n - 1); V cu = norm(cross(d, N)), cv = cross(d, cu);
      for (int k = 0; k < n; k++) { float u = k / (n - 1.f); V o = p + drift * (powf(u, 1.25f) * .8f * clump * (guard ? .5f : 1)); if (curl > 0) { float an = ph * .2f + Q() * 0 + u * 11 * (1 + curl) + w.id % 628 * .01f; o += (cu * cosf(an) + cv * sinf(an)) * curl * L * .22f * ss(0, .4f, u); } h.p[k] = o; V cl = mix(col * .5f, col, ss(0, .45f, u)); cl = mix(cl, tip, ta * ss(.55f, 1, u)); h.c[k] = cl * br; d = norm(d + V(0, -1, 0) * (.055f * L / .08f * .5f) + F * .06f); p += d * step; float g = grid(p); if (g < .004f) p += grad(p) * (.005f - g); }
      made++;
    }); for (auto &x : H) if (x.n) h.push_back(x);
  }
  // -- hard parts, as meshes of their own --
  int vert(V P, V N, V col, float rough, const Rig &r) { Vert w; w.P = P; w.N = N; w.col = col; w.rough = rough; w.rig = r; w.T = V(1, 0, 0); v.push_back(w); return v.size() - 1; }
  // a horn, claw, tooth, bone or branch along a path. shape(u, angle) may push the surface in or out
  void tube(const vector<V> &path, const vector<float> &rad, std::function<void(Vert &, float u, float a)> dress, Rig rig = Rig(), int seg = 18, std::function<float(float, float)> shape = nullptr, int sub = 6, float flatS = 1, V flatN = V(0, 0, 1)) {
    vector<V> P; vector<float> R; int n = path.size(); for (int i = 0; i < n - 1; i++) for (int k = 0; k < sub; k++) { float t = k / (float)sub; V p0 = path[max(0, i - 1)], p1 = path[i], p2 = path[i + 1], p3 = path[min(n - 1, i + 2)]; P.push_back((p1 * 2 + (p2 - p0) * t + (p0 * 2 - p1 * 5 + p2 * 4 - p3) * (t * t) + (p1 * 3 - p0 - p2 * 3 + p3) * (t * t * t)) * .5f); R.push_back(mix(rad[i], rad[i + 1], t)); } P.push_back(path[n - 1]); R.push_back(rad[n - 1]);
    int m = P.size(), base = v.size(); V T = norm(P[1] - P[0]), U = norm(cross(T, fabsf(T.y) < .9f ? V(0, 1, 0) : V(1, 0, 0))); for (int i = 0; i < m; i++) { V T2 = norm(P[min(m - 1, i + 1)] - P[max(0, i - 1)]); U = norm(U - T2 * dot(U, T2)); V W = cross(T2, U); float u = i / (m - 1.f); for (int s = 0; s <= seg; s++) { float a = s / (float)seg * 2 * PI; V d = U * cosf(a) + W * sinf(a); if (flatS != 1) d = d - flatN * (dot(d, flatN) * (1 - flatS)); float r = R[i] * (shape ? shape(u, a) : 1); int q = vert(P[i] + d * r, norm(d), V(.5f), .5f, rig); Vert &w = v[q]; w.u = u; w.v = s / (float)seg; w.T = T2; dress(w, u, a); } T = T2; }
    for (int i = 0; i < m - 1; i++) for (int s = 0; s < seg; s++) { int a = base + i * (seg + 1) + s, b = a + 1, c = a + seg + 1, d = c + 1; t.push_back({a, c, b}); t.push_back({b, c, d}); } fixN(base, v.size(), t.size() - (m - 1) * seg * 2, seg);
  }
  void fixN(int a, int b, size_t t0, int seg = 0) { vector<V> n(b - a); for (size_t i = t0; i < t.size(); i++) { V q = cross(v[t[i].b].P - v[t[i].a].P, v[t[i].c].P - v[t[i].a].P); n[t[i].a - a] += q; n[t[i].b - a] += q; n[t[i].c - a] += q; } if (seg) for (int i = 0; i + seg < (int)n.size(); i += seg + 1) { V s = n[i] + n[i + seg]; n[i] = n[i + seg] = s; } for (int i = a; i < b; i++) { V q = norm(n[i - a]); if (dot(q, v[i].N) < 0) q = -q; if (len(n[i - a]) > 1e-12f) v[i].N = q; } }
  void ball(V c, float r, std::function<void(Vert &, V)> dress, Rig rig = Rig(), int n = 40) { int base = v.size(); for (int i = 0; i <= n; i++) for (int j = 0; j <= n * 2; j++) { float a = i * PI / n, b = j * PI / n; V d(sinf(a) * cosf(b), cosf(a), sinf(a) * sinf(b)); int q = vert(c + d * r, d, V(.5f), .3f, rig); dress(v[q], d); } for (int i = 0; i < n; i++) for (int j = 0; j < n * 2; j++) { int a = base + i * (n * 2 + 1) + j, b = a + 1, c1 = a + n * 2 + 1, d = c1 + 1; t.push_back({a, b, c1}); t.push_back({b, d, c1}); } }
  // an eye that looks somewhere. slit: 0 round, 1 a cat's slit, 2 a goat's bar
  void eye(V c, float r, V look, V iris, int slit = 0, float glow = 0, float irisR = .62f, float pup = .36f, V white = rgb(0x5a4a3c)) { look = norm(look); V up = norm(V(0, 1, 0) - look * look.y), sd = cross(look, up); Rig rig = Rig::of(R_HEAD); float ang = anger; ball(c, r, [=](Vert &w, V d) { w.kind = K_EYE; w.u = dot(d, sd); w.v = dot(d, up); w.trans = dot(d, look) > 0 ? 1 : 0; w.col = iris; w.c2 = white; w.ba = irisR; w.bs = pup; w.bump = slit; w.emi = iris * glow; w.rough = ang; w.T = look; }, rig); eyes.push_back({c, r, iris, look}); }
  // a leaf of feather or scale: a curved blade from p along d, facing n
  void blade(V p, V d, V n, float L, float W, float bend, int kind, V col, V c2, const Rig &rig, std::function<float(float)> wide, int nu = 7, int nv = 4, float cup = .25f, float rough = .6f, V emi = V(), float trans = 0, V bendDir = V()) { d = norm(d); n = norm(n - d * dot(n, d)); V s = cross(d, n); int base = v.size(); V q = p, dd = d; for (int i = 0; i <= nu; i++) { float u = i / (float)nu, w = W * wide(u); for (int j = 0; j <= nv; j++) { float x = j / (float)nv * 2 - 1; V P = q + s * (x * w) - n * (cup * w * x * x); int k = vert(P, norm(n + s * (x * cup * 1.6f)), col, rough, rig); Vert &z = v[k]; z.kind = kind; z.u = u; z.v = x; z.c2 = c2; z.T = dd; z.emi = emi; z.trans = trans; } dd = norm(dd + (len(bendDir) > 0 ? bendDir : -n) * (bend / nu)); q += dd * (L / nu); n = norm(n - dd * dot(n, dd)); } for (int i = 0; i < nu; i++) for (int j = 0; j < nv; j++) { int a = base + i * (nv + 1) + j, b = a + 1, c = a + nv + 1, e = c + 1; t.push_back({a, c, b}); t.push_back({b, c, e}); } }
};

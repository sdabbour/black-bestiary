// The hand they are all painted by. Beasts and places go through the same brush, so they look like one picture:
// strokes run along the shapes, small noise is gathered into them, and edges stay clean.
#pragma once
#include "core.h"
// c: colours, a: how solid each point is (or empty for a full picture), r: how wide the brush is, in points; k: how much of the paint covers what was there
inline void brush(vector<V> &c, const vector<float> &a, int W, int H, float r, float k = 1) {
  if (r < .8f || k <= 0) return; const size_t N = (size_t)W * H; auto A = [&](size_t i) { return a.empty() ? 1.f : a[i]; };
  vector<float> g(N); par(H, [&](int y) { for (int x = 0; x < W; x++) { size_t i = (size_t)y * W + x; g[i] = sqrtf(max(0.f, dot(c[i], V(.25f, .6f, .15f)))) * A(i); } });
  // which way the shapes run here
  vector<V> T(N); par(H, [&](int y) { for (int x = 0; x < W; x++) { auto G = [&](int i, int j) { return g[(size_t)min(H - 1, max(0, y + j)) * W + min(W - 1, max(0, x + i))]; }; float gx = G(1, -1) + 2 * G(1, 0) + G(1, 1) - G(-1, -1) - 2 * G(-1, 0) - G(-1, 1), gy = G(-1, 1) + 2 * G(0, 1) + G(1, 1) - G(-1, -1) - 2 * G(0, -1) - G(1, -1); T[(size_t)y * W + x] = V(gx * gx, gy * gy, gx * gy); } });
  { int R = max(1, (int)(r * .9f + .5f)); vector<V> t(N); for (int q = 0; q < 2; q++) { par(H, [&](int y) { V s; for (int x = -R; x < W; x++) { if (x + R < W) s += T[(size_t)y * W + x + R]; if (x - R - 1 >= 0) s = s - T[(size_t)y * W + x - R - 1]; if (x >= 0) t[(size_t)y * W + x] = s / (2 * R + 1.f); } }); par(W, [&](int x) { V s; for (int y = -R; y < H; y++) { if (y + R < H) s += t[(size_t)(y + R) * W + x]; if (y - R - 1 >= 0) s = s - t[(size_t)(y - R - 1) * W + x]; if (y >= 0) T[(size_t)y * W + x] = s / (2 * R + 1.f); } }); } }
  // each point takes the calmest of the eight strokes that meet there
  vector<V> o(N); static float C8[8], S8[8]; for (int i = 0; i < 8; i++) { C8[i] = cosf(i * PI / 4); S8[i] = sinf(i * PI / 4); }
  par(H, [&](int y) { for (int x = 0; x < W; x++) { size_t i = (size_t)y * W + x; V t = T[i]; float d = sqrtf(max(0.f, (t.x - t.y) * (t.x - t.y) + 4 * t.z * t.z)), l1 = (t.x + t.y + d) * .5f, l2 = (t.x + t.y - d) * .5f, an = l1 + l2 > 1e-7f ? (l1 - l2) / (l1 + l2) : 0; float ph = .5f * atan2f(2 * t.z, t.x - t.y) + PI / 2, cs = cosf(ph), sn = sinf(ph), al = 1 + an, la = r * al, lb = r / al;
    float n[8] = {0}, q[8] = {0}; V m[8]; int X = (int)ceilf(sqrtf(la * la * cs * cs + lb * lb * sn * sn)), Y = (int)ceilf(sqrtf(la * la * sn * sn + lb * lb * cs * cs));
    for (int j = -Y; j <= Y; j++) { int yy = y + j; if (yy < 0 || yy >= H) continue; for (int h = -X; h <= X; h++) { int xx = x + h; if (xx < 0 || xx >= W) continue; float u = (h * cs + j * sn) / la, v = (-h * sn + j * cs) / lb, rr = u * u + v * v; if (rr > 1) continue; size_t e = (size_t)yy * W + xx; float wa = A(e); if (wa < .02f) continue; float G = expf(-2.2f * rr) * wa; const V &p = c[e]; float L = g[e] / max(wa, .02f); if (!h && !j) { for (int s = 0; s < 8; s++) { m[s] += p * (G * .125f); q[s] += L * L * G * .125f; n[s] += G * .125f; } continue; } float w8[8], sum = 0; for (int s = 0; s < 8; s++) { float z = max(0.f, u * C8[s] + v * S8[s] - .55f * fabsf(-u * S8[s] + v * C8[s])); z *= z; w8[s] = z; sum += z; } if (sum <= 0) continue; for (int s = 0; s < 8; s++) if (w8[s] > 0) { float w = w8[s] / sum * G; m[s] += p * w; q[s] += L * L * w; n[s] += w; } } }
    V out; float W8 = 0; for (int s = 0; s < 8; s++) { if (n[s] < 1e-5f) continue; V mu = m[s] / n[s]; float lm = sqrtf(max(0.f, dot(mu, V(.25f, .6f, .15f)))), va = fabsf(q[s] / n[s] - lm * lm); float z = 36 * sqrtf(va); z = z * z; float w = 1 / (1 + z * z * z * z); out += mu * w; W8 += w; } o[i] = W8 > 1e-9f ? mix(c[i], out / W8, k) : c[i]; } });
  c.swap(o);
}
// edges drawn a little firmer once the paint is dry
inline void firm(vector<V> &c, const vector<float> &a, int W, int H, float k) {
  vector<V> o = c; auto A = [&](size_t i) { return a.empty() ? 1.f : a[i]; }; par(H, [&](int y) { for (int x = 0; x < W; x++) { size_t i = (size_t)y * W + x; if (A(i) < .05f) continue; float g = 0, n = 0; for (int q = -2; q <= 2; q++) for (int p = -2; p <= 2; p++) { int X = x + p, Y = y + q; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; size_t e = (size_t)Y * W + X; float w = A(e) / (1.f + p * p + q * q); g += dot(c[e], V(.25f, .6f, .15f)) * w; n += w; } float l = dot(c[i], V(.25f, .6f, .15f)), b = n > 0 ? g / n : l; o[i] = c[i] * clamp(1 + k * (l - b) / (b + .05f), .75f, 1.3f); } }); c.swap(o);
}

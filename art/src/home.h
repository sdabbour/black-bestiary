// Your yard, at night: a stone house with one window lit, an old tree, a well, a wall with a gate in it, and the path going out over the hills.
// There is not one star in the sky over it. The game draws them back in (src/home.js) as you find them.
#pragma once
struct Home : Place {
  static constexpr float GX = 1.1f, GZ = -43; // the gate in the wall
  static V hp() { return V(-6.3f, 0, -28.5f); } // the house
  static V tp() { return V(9.6f, 0, -26.5f); } // the tree
  static V wp() { return V(5.6f, 0, -18.4f); } // the well
  float hy = 0, ty = 0, wy = 0;
  Home() {
    name = "home"; camY = 2.3f; nodisc = true; sun = norm(V(.62f, .66f, -.52f)); sunC = V(.66f, .86f, 1.12f) * 4.f; sunR = .04f;
    skyT = rgb(0x16285e) * .66f; skyM = rgb(0x3a68b4) * .6f; skyH = rgb(0xa8dcdc) * .74f; fogC = rgb(0x74acd0) * .62f; fog = .0075f; fogH = 11;
    ambT = rgb(0x94b2ea) * .72f; ambB = rgb(0x4f6c74) * .5f; cloud = .42f; cloudC = V(.72f, .84f, 1); cloudD = .035f; exposure = 1.16f; vivid = 1.24f; deepen = .3f; shafts = 0; steep = .5f;
    fillC = rgb(0x9ab4ea) * .4f; fillD = norm(V(-.5f, .5f, .7f));
    hy = base(hp().x + 2, hp().z + 4) + .55f; ty = base(tp().x, tp().z); wy = base(wp().x, wp().z);
  }
  // the path: straight from your feet, round past the house to the gate, and away
  static float px(float z) { float a = ss(-12, -40, z); float x = GX * a - .9f * sinf(a * 3.1416f); if (z < GZ) { float d = GZ - z; x = GX + 5.5f * sinf(d * .045f) * ss(0, 26, d) - .02f * d; } return x; }
  static float way(float x, float z) { float w = z > -46 ? 1.7f : 1.5f; return ss(w + .8f, w, fabsf(x - px(z)) + .8f * (noise(V(x * .9f, 2, z * .9f)) - .5f)); }
  static float yard(float x, float z) { return ss(5.2f, 4.4f, hypotf(x, (z + 7.6f) * .86f) + .8f * (noise(V(x * .8f, 5, z * .8f)) - .5f)); }
  float base(float x, float z) const {
    float ax = fabsf(x), y = .1f + ss(4, 15, ax) * (.5f + 1.3f * hum(x * .08f, z * .08f, 3, 3));
    if (z < -46) { float d = -46 - z; y += ss(0, 60, d) * (3.f + 9 * hum(x * .021f, z * .021f, 3, 8)) * mix(.55f, 1.f, ss(3, 26, fabsf(x - px(z)))); }
    { float k = ss(7.5f, 5, hypotf(x - hp().x, (z - hp().z) * 1.1f)); y = mix(y, .75f, k); }
    if (z < -150) y += ss(-150, -520, z) * 120 * powf(hum(x * .0062f, z * .0062f, 4, 1), 1.7f);
    return y;
  }
  static float sett(float x, float z, Cell &c) { c = worley(V(x * .72f, 0, z * .86f) + nvec(V(x, 0, z) * .7f) * .2f, .82f); return ss(.02f, .1f, c.f2 - c.f1); }
  float h(float x, float z, float t) const override {
    float y = base(x, z);
    if (t < 120) {
      float g = yard(x, z), p = max(g, way(x, z) * ss(-60, -40, z) * .9f); y += (1 - p) * .2f * hum(x * 1.7f, z * 1.7f, 4, 9);
      y -= .0f; if (p > 0 && t < 70) { Cell c; float j = sett(x, z, c), e = c.f2 - c.f1; int I = (int)floorf(c.c.x * 9), K = (int)floorf(c.c.z * 9); bool gone = h3(I, 5, K) < (g > .5f ? .07f : .34f);
        float top = gone ? .02f : j * (.1f + .06f * h3(I, 1, K)) + .06f * (h3(I, 2, K) - .5f) * (x - c.c.x / .72f) - .02f * runeRing(x, z, t); y += p * (top + max(pebbles(x, z, .2f, .8f).h * ss(.1f, .16f, e), pebbles(x, z, .09f, .75f, 5).h)); }
    }
    return y;
  }
  // ---- the house: q is measured from the middle of its front step ----
  static V hq(V p, float y) { V q = p - V(hp().x, y, hp().z); return spinY(q, .2f); }
  static constexpr float HW = 4.3f, HD = 3.1f, WH = 3.5f, RH = 2.9f; // half width, half depth, wall height, how much roof stands on it
  float walls(V q) const {
    float e = max(max(fabsf(q.x) - HW, fabsf(q.z) - HD), max(-q.y - .6f, q.y - WH - RH * (1 - fabsf(q.z) / (HD + .5f)) + .15f)) * .8f;
    if (q.z > HD - .6f) { e = max(e, -bx(q - V(-1.5f, 1.75f, HD), V(.62f, .62f, .3f), .02f)); { V d(q.x - 1.7f, q.y, q.z - HD); float a = d.y > 1.5f ? hypotf(d.x, d.y - 1.5f) : fabsf(d.x); e = max(e, -max(a - .72f, fabsf(d.z) - .3f)); } }
    if (q.x > HW - .6f) e = max(e, -bx(q - V(HW, 1.8f, .2f), V(.3f, .5f, .5f), .02f));
    e = worn(q + V(31, 0, 7), e, .1f, 1.5f);
    { Cell c = worley(V(q.x * 1.25f, q.y * 1.9f, q.z * 1.25f) + nvec(q * .8f) * .2f, .8f); e += .055f * ss(.12f, .02f, c.f2 - c.f1); }
    return e;
  }
  float trim(V q) const { // sills, lintels, frames, the step, the chimney
    float e = bx(q - V(-1.5f, 1.02f, HD + .08f), V(.86f, .11f, .2f), .03f); e = min(e, bx(q - V(-1.5f, 2.5f, HD + .04f), V(.92f, .16f, .14f), .03f)); e = min(e, bx(q - V(1.7f, -.3f, HD + .5f), V(1.15f, .36f, .62f), .05f)); e = min(e, bx(q - V(1.7f, -.52f, HD + 1.1f), V(1.5f, .3f, .7f), .05f));
    { V d(q.x - 1.7f, q.y - 1.5f, q.z - HD - .03f); float l = hypotf(d.x, max(d.y, 0.f)); float r = d.y > 0 ? fabsf(l - .9f) - .16f : fabsf(fabsf(d.x) - .9f) - .16f; e = min(e, max(max(r, fabsf(d.z) - .13f), -d.y - 1.7f)); }
    { V c = q - V(-HW + .75f, 0, -.1f); float f = max(max(fabsf(c.x) - .62f, fabsf(c.z) - .55f), max(-c.y, c.y - 7.7f)); f = min(f, bx(c - V(0, 7.6f, 0), V(.78f, .16f, .7f), .05f)); f = min(f, bx(c - V(0, 8.05f, 0), V(.34f, .4f, .34f), .06f)); e = min(e, worn(q, f, .1f, 1.6f)); }
    return e;
  }
  float roof(V q) const { // a thick thatch, cut straight at the eaves and roped along the ridge
    float s = (HD + .95f), k = RH + .55f, az = fabsf(q.z), l = sqrtf(s * s + k * k); float v = (q.y - WH - RH - .1f + az * k / s) * s / l; // height over the slope
    float bow = .22f * (q.x / HW) * (q.x / HW), t = .42f, nap = .07f * fbm(V(q.x * 7, q.y * 1.3f, q.z * 1.3f), 3) + .05f * ss(.35f, .5f, fabsf(fr1((q.y + .15f * noise(q)) * .95f) - .5f));
    float e = max(max(fabsf(v - bow) - t * .5f, fabsf(q.x) - HW - .62f), az - s) - nap; float r = hypotf(q.z, q.y - WH - RH - .32f - bow) - .3f - .05f * fabsf(sinf(q.x * 5)); return min(e, max(r, fabsf(q.x) - HW - .74f)) * .8f;
  }
  float panes(V q) const { float e = bx(q - V(-1.5f, 1.75f, HD - .16f), V(.62f, .62f, .03f), .01f); return e; }
  float wood(V q) const { // the door, and the bars across the window
    V d(q.x - 1.7f, q.y - 1.5f, q.z - HD + .14f); float a = d.y > 0 ? hypotf(d.x, d.y) : fabsf(d.x); float e = max(max(a - .74f, -d.y - 1.6f), fabsf(d.z) - .06f) + .02f * ss(.44f, .5f, fabsf(fr1(d.x * 3.4f) - .5f)); V w = q - V(-1.5f, 1.75f, HD - .08f);
    e = min(e, max(min(fabsf(w.x), fabsf(w.y)) - .045f, max(max(fabsf(w.x), fabsf(w.y)) - .64f, fabsf(w.z) - .05f))); for (int s = -1; s < 2; s += 2) e = min(e, bx(w - V(s * .98f, 0, .16f), V(.3f, .66f, .04f), .02f) + .015f * ss(.4f, .5f, fabsf(fr1(w.y * 3.2f) - .5f))); // shutters
    return min(e, bx(q - V(HW - .12f, 1.8f, .2f), V(.05f, .5f, .5f), .01f));
  }
  // ---- the tree ----
  float trunk(V p) const { V q = p - V(tp().x, ty - .3f, tp().z); float o = max(hypotf(q.x + 1, q.z) - 7, q.y - 13); if (o > 1) return o; float an = atan2f(q.z, q.x), r = .62f + .75f * expf(-q.y * .75f) * (1 + .4f * cosf(an * 5 + 1)); V a = V(q.x - .3f * sinf(q.y * .4f), q.y, q.z); float e = max(hypotf(a.x, a.z) - r * (1 - .1f * q.y), q.y - 9.4f); e = smin(e, sdCone(q, V(.1f, 3.6f, 0), V(-3.4f, 7.2f, .8f), .42f, .14f), .5f); e = smin(e, sdCone(q, V(.2f, 4.6f, 0), V(3, 8.4f, -.6f), .4f, .14f), .5f); e = smin(e, sdCone(q, V(.2f, 5.6f, 0), V(-.8f, 10, -1), .36f, .12f), .5f); return (e - .16f * (bark3(an, q.y * .5f, 1.4f, 4) - .3f)) * .7f; }
  float leaves(V p) const { V q = p - V(tp().x, ty, tp().z); static const float L[][4] = {{-3.4f, 8, .9f, 1.7f}, {-1.2f, 10.2f, -.2f, 2.f}, {2.4f, 9.4f, .2f, 2.1f}, {.6f, 12.6f, -1, 2.f}, {-5.1f, 7.f, 1.3f, 1.1f}, {4.6f, 7.8f, .8f, 1.7f}, {-3.1f, 11.9f, -1.4f, 1.5f}, {-4.9f, 9.6f, -.4f, 1.2f}, {-.6f, 7.9f, 1.8f, 1.3f}, {1.9f, 14.3f, -1.6f, 1.4f}, {-1.4f, 13.9f, -.6f, 1.2f}, {-6.3f, 8.3f, .4f, .7f}, {-2.2f, 6.6f, 2.f, .8f}}; float d = 1e9; for (auto &l : L) d = min(d, sdEll(q - V(l[0], l[1], l[2]), V(l[3] * 1.12f, l[3] * .74f, l[3]))); if (d > 1.4f) return d - .8f; Cell c = worley(q * 1.9f + nvec(q * 1.1f) * .6f, 1), c2 = worley(q * 5.2f + nvec(q * 3.f) * .4f, 1), c3 = worley(q * 10.f, 1); return (d - 1.5f * (fbm(q * .75f + V(4), 3) - .5f) - .5f * (.55f - c.f1) - .24f * (.55f - c2.f1) - .1f * (.5f - c3.f1)) * .42f; }
  // ---- the well: a low round of stone, two posts and a little roof ----
  float well(V p) const { V q = p - V(wp().x, wy, wp().z); if (len(q - V(0, 1.6f, 0)) > 3.6f) return len(q - V(0, 1.6f, 0)) - 3.f; float l = hypotf(q.x, q.z), an = atan2f(q.z, q.x); float e = max(max(l - .98f, .66f - l), max(q.y - .92f, -q.y - .4f)); float row = floorf(q.y / .31f); e += .035f * max(ss(.4f, .48f, fabsf(fr1(q.y / .31f) - .5f)), ss(.44f, .49f, fabsf(fr1(an * 9 / PI / 2 * 2 + row * .5f) - .5f))); e = min(e, max(max(l - 1.1f, .58f - l), fabsf(q.y - .98f) - .1f)); return worn(p, e, .07f, 1.7f) * .85f; }
  float wellWood(V p) const { V q = p - V(wp().x, wy, wp().z); q = spinY(q, .35f); if (len(q - V(0, 1.8f, 0)) > 3.4f) return len(q - V(0, 1.8f, 0)) - 2.8f; float e = min(bx(V(fabsf(q.x) - .92f, q.y - 1.35f, q.z), V(.09f, 1.35f, .09f), .02f), sdCone(q, V(-1.15f, 1.95f, 0), V(1.15f, 1.95f, 0), .07f, .07f)); float v = (q.y - 3.35f + fabsf(q.z) * .8f) * .78f; e = min(e, max(max(fabsf(v) - .07f, fabsf(q.x) - 1.3f), fabsf(q.z) - .86f) + .02f * ss(.4f, .48f, fabsf(fr1(q.x * 3) - .5f))); e = min(e, sdCone(q, V(-.35f, 1.95f, 0), V(-.35f, 1.3f, 0), .02f, .02f)); { V b = q - V(-.35f, 1.12f, 0); e = min(e, max(fabsf(hypotf(b.x, b.z) - .17f - .03f * b.y) - .02f, fabsf(b.y) - .19f)); } return e * .9f; }
  // ---- the wall, the gate, and the two old stones it hangs between ----
  float wall(V p) const { float z = p.z - GZ - 1.2f * sinf(p.x * .09f), ax = fabsf(p.x - GX); if (fabsf(z) > 3) return fabsf(z) - 2.4f; float g = base(p.x, p.z), y = p.y - g, H = 1.36f + .16f * (noise(V(p.x * .5f, 1, 2)) - .5f); if (y > H + 1) return y - H - .4f; float e = max(max(fabsf(z) - .42f + .1f * y, y - H), 2.3f - ax); Cell c = worley(V(p.x * 1.5f, y * 2.7f, p.z * 1.5f) + nvec(p * .7f) * .25f, .85f); e -= .11f * ss(.0f, .3f, c.f2 - c.f1) * (.6f + .6f * h3((int)floorf(c.c.x * 7), (int)floorf(c.c.y * 7), 3)) - .07f; return e * .7f; }
  float posts(V p) const { float d = 1e9; for (int s = -1; s < 2; s += 2) { V q = p - V(GX + s * 2.35f, .3f, GZ); q.x += q.y * s * -.03f; float u = sat(q.y / 4), e = bx(q - V(0, 1.7f, 0), V(.58f - .12f * u, 2.05f, .42f), .1f); e = min(e, bx(q - V(0, 3.86f, 0), V(.68f, .15f, .54f), .06f)); d = min(d, worn(p, e, .12f, 1.4f)); } return d; }
  float gate(V p) const { V q = p - V(GX + 1.78f, .55f, GZ + .1f); q = spinY(q, -.85f); q.x = -q.x; if (fabsf(q.x - 1.6f) > 3 || q.y > 3 || fabsf(q.z) > 2) return max(max(fabsf(q.x - 1.6f) - 2, q.y - 2), fabsf(q.z) - 1); float e = 1e9; for (int i = 0; i < 3; i++) e = min(e, bx(q - V(1.6f, .25f + i * .48f, 0), V(1.6f, .075f, .04f), .015f)); for (int i = 0; i < 2; i++) e = min(e, bx(q - V(.08f + i * 3.04f, .75f, .02f), V(.08f, .8f, .06f), .015f)); { float t = q.x * .3f + .22f; e = min(e, max(fabsf(q.y - t) - .075f, max(fabsf(q.x - 1.6f) - 1.55f, fabsf(q.z - .05f) - .035f))); } return e * .9f; }
  // dark pines on the near hills
  float pines(V p) const { if (p.z > -58 || p.z < -230) return p.z > -58 ? p.z + 61 : 9; float g = base(p.x, p.z); if (p.y - g > 15) return p.y - g - 13; const float s = 8.5f; int X = (int)floorf(p.x / s), Z = (int)floorf(p.z / s); float d = 5; for (int i = -1; i < 2; i++) for (int k = -1; k < 2; k++) { int a = X + i, b = Z + k; float x = (a + .2f + .6f * h3(a, 1, b)) * s, z = (b + .2f + .6f * h3(a, 2, b)) * s; if (h3(a, 3, b) > .5f * ss(5, 17, fabsf(x - px(z))) + .1f * ss(4, 9, fabsf(x - px(z)))) continue; float H = 5.5f + 6.5f * h3(a, 4, b); V q(p.x - x, p.y - base(x, z), p.z - z); float u = q.y / H, l = hypotf(q.x, q.z); float r = H * .23f * max(0.f, 1 - u) * (.72f + .42f * fr1(-u * 7 + .2f)); float e = max(l - r - .16f, -q.y); e = max(e, q.y - H); d = min(d, e - .25f * (noise(q * 2.3f) - .5f)); } return d * .55f; }
  float grass(V p) const { if (p.z < -40 || p.y > 5) return 9; float w = max(way(p.x, p.z), yard(p.x, p.z)), far = ss(3.f, 9, fabsf(p.x)); if (w > .93f) return .3f; V q = hq(p, hy); if (fabsf(q.x) < HW && fabsf(q.z) < HD) return .3f; return blades(p, base(p.x, p.z) + .05f, .14f, .12f + (.22f + .3f * far) * (1 - w), .012f, 1.02f - .86f * w); }
  float sdf(V p) const override { V q = hq(p, hy); float d = 1e9, o = len(q - V(0, 3, 0)) - 8.5f; if (o > 1) d = o; else d = min(min(walls(q), trim(q)), min(roof(q), min(panes(q), wood(q)))); d = min(d, min(trunk(p), leaves(p))); d = min(d, min(well(p), wellWood(p))); d = min(d, min(wall(p), min(posts(p), gate(p)))); d = min(d, pines(p)); if (p.y < 5 && p.z > -41) d = min(d, grass(p)); return d; }
  Mat mat(V p, V n, float t, int k) const override {
    Mat m; if (k == 2) {
      V q = hq(p, hy); float a = walls(q), b = trim(q), r = roof(q), w = panes(q), o = wood(q), tr = trunk(p), le = leaves(p), we = well(p), ww = wellWood(p), wl = wall(p), po = posts(p), ga = gate(p), pi = pines(p), g = p.y < 5 && p.z > -41 ? grass(p) : 9; float z = min(min(min(a, b), min(r, w)), min(min(o, min(tr, le)), min(min(we, ww), min(wl, min(min(po, ga), min(pi, g))))));
      if (z == g) { float u = sat((p.y - base(p.x, p.z)) / .55f), v = fbm(V(p.x * .3f, 1, p.z * .3f), 3); m.col = mix(rgb(0x2a4c38), mix(rgb(0x62a068), rgb(0xb0d09a), v), u); m.trans = 1.1f; m.rough = .6f; m.spec = .3f; float fl = h3((int)floorf(p.x / .14f), 7, (int)floorf(p.z / .14f)); if (fl > .955f && u > .42f) { m.col = fl > .985f ? rgb(0xf2d3ee) : rgb(0xf6f8ff); m.trans = .6f; m.emi = V(.16f, .2f, .3f) * .5f; } return m; }
      if (z == w) { float x = (q.x + 1.5f) / .62f, y = (q.y - 1.75f) / .62f; m.col = V(.4f, .25f, .1f); m.emi = V(5.2f, 2.7f, .8f) * (.55f + .6f * expf(-((x + .25f) * (x + .25f) + (y + .35f) * (y + .35f)) * 1.3f)); return m; }
      if (z == o || z == ga || z == ww) { float f = fbm(V(p.x * 5, p.y * 1.2f, p.z * 5), 4); m.col = mix(rgb(0x4a3422), rgb(0xa8845a), f); m.grain = .5f; m.rough = .8f; if (z == o && q.x < 0) m.col = mix(m.col, rgb(0x3f7480), .6f); return m; }
      if (z == r) { float f = fbm(V(q.x * 9, q.y * 1.5f, q.z * 1.5f), 4), g2 = fbm(p * .7f, 3); m.col = mix(rgb(0x6e5a3a), rgb(0xd9bd86), f); m.col = mix(m.col, rgb(0x5f7c46), ss(.52f, .68f, g2) * .7f); m.rough = .9f; m.trans = .3f; m.grain = .4f; return m; }
      if (z == tr) { float f = bark3(atan2f(p.z - tp().z, p.x - tp().x), p.y * .5f, 1.4f, 4); m.col = mix(rgb(0x4a4038), rgb(0xb09c84), sat(f * 1.4f)); m.grain = .8f; float g2 = ss(.45f, .6f, fbm(p * .9f, 3)) * ss(5, 1, p.y); m.col = mix(m.col, rgb(0x4f7040), g2 * .6f); return m; }
      if (z == le) { float f = fbm(p * 1.3f, 3), u = h3((int)floorf(p.x * 5), (int)floorf(p.y * 5), (int)floorf(p.z * 5)); m.col = mix(mix(rgb(0x24483c), rgb(0x5a8f62), f), rgb(0xb4d6a0), u * u * .7f); { V qq = p - V(tp().x, ty, tp().z); Cell c2 = worley(qq * 5.2f + nvec(qq * 3.f) * .4f, 1); m.col = m.col * (1.35f - 1.1f * ss(.1f, .62f, c2.f1)); } m.trans = 1.5f; m.rough = .6f; m.spec = .3f; return m; }
      if (z == pi) { m.col = mix(rgb(0x122a30), rgb(0x2c5a54), fbm(p * 1.1f, 3)); m.trans = .4f; m.rough = .9f; return m; }
      m = cut(p, n, rgb(0xd6d2c6), rgb(0x6f7480), rgb(0x54744a), z == a || z == b ? .35f : .7f, z == a ? 1.2f : 1.8f); if (z == a) { Cell c = worley(V(q.x * 1.25f, q.y * 1.9f, q.z * 1.25f) + nvec(q * .8f) * .2f, .8f); m.col = m.col * (.72f + .5f * h3((int)floorf(c.c.x * 9), (int)floorf(c.c.y * 9), (int)floorf(c.c.z * 9))); m.col = mix(m.col * .55f, m.col, ss(.02f, .12f, c.f2 - c.f1)); }
      if (z == wl) { float y = p.y - base(p.x, p.z); Cell c = worley(V(p.x * 1.5f, y * 2.7f, p.z * 1.5f) + nvec(p * .7f) * .25f, .85f); m.col = m.col * (.6f + .7f * h3((int)floorf(c.c.x * 7), (int)floorf(c.c.y * 7), (int)floorf(c.c.z * 7))) * ss(-.02f, .16f, c.f2 - c.f1); }
      if (z == po && n.z > .5f) { int s = p.x > GX ? 1 : -1; float x = (p.x - GX - s * 2.35f) / .42f, st = (p.y - .55f) / 1.05f, kk = floorf(st); if (kk >= 0 && kk < 3) { float rr = runeMark(9 + (int)kk * 5 + (s > 0 ? 31 : 3), x, (st - kk - .5f) * 2.3f, .1f); m.emi = V(.75f, 1.35f, 2.1f) * (rr * .85f); m.col = m.col * (1 - .5f * rr); } }
      return m;
    }
    float g = yard(p.x, p.z), w = way(p.x, p.z), pt = max(g, w), f = fbm(p * 1.4f, 4), v = fbm(V(p.x * .05f, 3, p.z * .05f), 4); m.col = mix(mix(rgb(0x2a4a30), rgb(0x5f9058), f), rgb(0x7f9a5a), ss(.45f, .7f, v) * .5f); m.rough = .9f; m.spec = .25f; m.trans = .6f * (1 - pt); V dirt = mix(rgb(0x4c4438), rgb(0x9a8a70), f);
    if (t < 70 && pt > 0) { Cell c; float j = sett(p.x, p.z, c), e = c.f2 - c.f1; int I = (int)floorf(c.c.x * 9), K = (int)floorf(c.c.z * 9); if (h3(I, 5, K) < (g > .5f ? .07f : .34f)) j *= .1f; V sc = mix(rgb(0x7d8492), rgb(0xd9dcdc), sat(f * .8f + .4f * h3(I, 7, K))); sc = mix(sc, rgb(0x5f7c52), ss(.5f, .66f, fbm(p * .8f + V(3, 1, 1), 3)) * .5f); V q = mix(dirt, sc, j); Peb pe = pebbles(p.x, p.z, .2f, .8f); if (pe.h * ss(.1f, .16f, e) > .01f) q = mix(rgb(0x76706a), rgb(0xd6d6d0), pe.id); float r = runeRing(p.x, p.z, t) * j * g; q = q * (1 - .55f * r); m.emi = V(.5f, .95f, 1.6f) * (r * .42f); m.spec = .5f; m.rough = .6f; m.grain = .7f; m.col = mix(m.col, q, pt); } else m.col = mix(m.col, dirt, pt * .85f);
    return m;
  }
  // what the window throws on the grass
  V glow(V p) const override { V c; V q = hq(p, hy) - V(-1.5f, .9f, HD + 1.7f); { V k(q.x, q.y, q.z * .62f); float u = dot(k, k) / (2.7f * 2.7f); if (q.z > -1.9f) c += V(3.4f, 1.6f, .42f) * (1.25f / (1 + u * u * 1.2f + u)); } return c; }
  // smoke from the chimney, straight up and then leaning
  V over(V ro, V d, float t, V c) const override { if (d.z >= 0) return c; V o(hp().x - HW + 1.1f, hy + 8.4f, hp().z + .3f); float s = -o.z / -d.z; if (s < 0 || t < s - 2) return c; V p = ro + d * s; float y = p.y - o.y, x = p.x - o.x; if (y < 0 || y > 13) return c; float w = .26f + y * .13f, dx = x - y * y * .035f - .3f * sinf(y * .6f) * sat(y * .3f); float n = fbm(V(dx * .8f, y * .42f, 5) + nvec(V(dx, y * .6f, 1)) * .3f, 5), e = 1 - fabsf(dx) / (w * (1 + 1.2f * (n - .4f))); float a = ss(0, .8f, e) * ss(0, .5f, y) * ss(13, 4, y) * (.3f + n); return mix(c, V(.42f, .54f, .78f) * .5f, sat(a * .75f)); }
};

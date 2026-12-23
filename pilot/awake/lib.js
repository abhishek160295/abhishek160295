// Noir engine: plain canvas 2D, stateless (every frame is a pure function of time).
const W = 1920, H = 1080, TAU = Math.PI * 2, INK = '#07080d';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 13.7) * 43758.5453; return x - Math.floor(x); };
const rgb = (a, k = 1, al = 1) => `rgba(${a[0] * k | 0},${a[1] * k | 0},${a[2] * k | 0},${al})`;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const at = (c, x, y, s, r, fn) => { c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(s, Math.abs(s)); fn(); c.restore(); };
const P = (c, d, fill, stroke, lw) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } };
const R = (c, x, y, w, h, fill, r = 0) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const O = (c, x, y, rx, ry, fill, rot = 0) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fill(); };
const LN = (c, pts, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
const lg = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
const glow = (c, x, y, r, col, a = 1, add = true) => {
  if (a <= 0 || r <= 0) return; c.save(); if (add) c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgb(col, 1, a)); g.addColorStop(.35, rgb(col, 1, a * .38)); g.addColorStop(1, rgb(col, 1, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
};
const beam = (c, x, y, x1, x2, y2, col, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lg(c, x, y, (x1 + x2) / 2, y2, rgb(col, 1, a), rgb(col, 1, 0)); c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x + 14, y); c.lineTo(x2, y2); c.lineTo(x1, y2); c.fill(); c.restore(); };
const bg = (c, ...st) => { c.fillStyle = lg(c, 0, 0, 0, H, ...st); c.fillRect(-W, -H, W * 3, H * 3); };
const dust = (c, t, n = 40, col = [190, 215, 255], a = .35, seed = 0) => { for (let i = 0; i < n; i++) { const z = .4 + rnd(i, seed + 3); O(c, (rnd(i, seed) * W + t * 14 * z + Math.sin(t + i) * 14) % W, (rnd(i, seed + 1) * H + t * -9 * z + H * 9) % H, 2.2 * z, 2.2 * z, rgb(col, 1, a * (.4 + .6 * Math.sin(t * 1.3 + i * 2) ** 2))); } };
const T = (c, s, x, y, size, col = '#fff', o = {}) => { c.save(); c.font = `${o.w ?? 900} ${size}px ${o.font ?? 'Inter'}`; c.textAlign = o.al ?? 'center'; c.textBaseline = 'middle'; if (o.sh !== 0) { c.shadowColor = o.shc ?? 'rgba(0,0,0,.8)'; c.shadowBlur = o.sh ?? 18; } if (o.sp) c.letterSpacing = o.sp + 'px'; if (o.st) { c.strokeStyle = o.stc ?? '#05060a'; c.lineWidth = o.st; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
const cam = (c, x, y, z, r, fn) => { c.save(); c.translate(W / 2, H / 2); c.rotate(r); c.scale(z, z); c.translate(-W / 2 + x, -H / 2 + y); fn(); c.restore(); };
const flick = (t, s = 0, k = .25) => { const n = Math.floor(t * 7 + s * 7); return rnd(n, s) < k ? .25 + .5 * rnd(n, s + 9) : 1; };

/* ---------- LED clock ---------- */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', D: 'bcdeg', A: 'abcefg', Y: 'bcdfg', S: 'afgcd', H: 'bcefg', '-': 'g', ' ': '' };
const led = (c, str, x, y, h, col = [255, 42, 36], a = 1) => {
  const w = h * .52, g = h * .22, lw = h * .115; const adv = (ch) => ch === ':' ? w * .5 : w + g;
  let tot = -g; for (const ch of str) tot += adv(ch); let X = x - tot / 2, Y = y - h / 2;
  const s = { a: [0, 0, 1, 0], b: [1, 0, 1, .5], c: [1, .5, 1, 1], d: [0, 1, 1, 1], e: [0, .5, 0, 1], f: [0, 0, 0, .5], g: [0, .5, 1, .5] };
  glow(c, x, y, tot * .75, col, .28 * a); c.lineCap = 'round';
  for (const ch of str) {
    if (ch === ':') { O(c, X + w * .1, Y + h * .3, lw * .6, lw * .6, rgb(col, 1, a)); O(c, X + w * .1, Y + h * .7, lw * .6, lw * .6, rgb(col, 1, a)); }
    else for (const k in s) { if (ch === ' ') break;
      const on = (SEG[ch] ?? '').includes(k), q = s[k], gap = lw * .75, hz = q[1] === q[3];
      c.strokeStyle = on ? rgb([Math.min(255, col[0] + 30), col[1] + 40, col[2] + 30], 1, a) : rgb(col, 1, .05 * a); c.lineWidth = lw; c.beginPath();
      c.moveTo(X + q[0] * w + (hz ? gap : 0), Y + q[1] * h + (hz ? 0 : gap)); c.lineTo(X + q[2] * w - (hz ? gap : 0), Y + q[3] * h - (hz ? 0 : gap)); c.stroke();
    }
    X += adv(ch);
  }
};

/* ---------- the man ---------- */
const MANB = 'M-128 -20 C-122 -200 -100 -420 -92 -560 C-110 -640 -140 -700 -150 -770 C-140 -806 -70 -822 -34 -838 L-32 -868 C-58 -890 -60 -940 -52 -960 L-122 -958 Q-128 -972 -104 -976 L-60 -982 C-58 -1030 -50 -1062 -24 -1058 Q0 -1046 24 -1058 C50 -1062 58 -1030 60 -982 L104 -976 Q128 -972 122 -958 L52 -960 C60 -940 58 -890 32 -868 L34 -838 C70 -822 140 -806 150 -770 C140 -700 110 -640 92 -560 C100 -420 122 -200 128 -20 Q60 4 10 -14 L0 -40 L-10 -14 Q-60 4 -128 -20 Z';
let _mb; const man = (c, x, y, h, o = {}) => at(c, x, y, h / 1060, o.r ?? 0, () => {
  _mb ??= new Path2D(MANB); const col = o.col ?? '#030408', rim = o.rim ?? [120, 165, 215], ra = o.ra ?? .55, sw = Math.sin((o.t ?? 0) * .9) * 4;
  const arm = (d, hx, hy, rot, side) => { P(c, d, null, o.star ? '#1a2350' : col, 58); P(c, d, null, rgb(rim, .5, ra * .25), 3); at(c, hx, hy, 1, rot, () => { for (let i = 0; i < 4; i++) P(c, `M${-14 + i * 10} 0 Q${-18 + i * 12} 34 ${-13 + i * 9} ${62 + (i % 3) * 8}`, null, o.hand ?? '#0c1018', 9); O(c, 0, 0, 21, 24, o.hand ?? '#0c1018'); }); };
  // legs/shoes
  P(c, 'M-92 0 Q-88 -26 -46 -28 L-22 -28 L-20 0 Z M92 0 Q88 -26 46 -28 L22 -28 L20 0 Z', col);
  const pose = o.pose ?? 'stand';
  arm(`M-124 -752 C${-168 + sw} -640 -160 -520 -150 -420`, -150, -396, .05, -1);
  if (pose !== 'point' && pose !== 'hand' && pose !== 'keys') arm(`M124 -752 C${168 + sw} -640 160 -520 150 -420`, 150, -396, -.05, 1);
  c.fillStyle = col; c.fill(_mb);
  if (o.star) {
    c.save(); c.clip(_mb); c.globalAlpha = o.star; c.fillStyle = lg(c, 0, -1060, 0, 0, '#0b1238', '#2b2f7a', '#6a4aa0', '#e08a6a'); c.fillRect(-200, -1100, 400, 1120);
    for (let i = 0; i < 110; i++) { const q = 1.5 + rnd(i, 4) * 4 * (.6 + .4 * Math.sin((o.t ?? 0) * 2.4 + i)); O(c, rnd(i) * 320 - 160, -rnd(i, 1) * 1060, q, q, '#fff8e0'); }
    c.globalAlpha = 1; glow(c, 0, -905, 120, [255, 235, 170], o.star * .8);
    O(c, 0, -905, 30, 30, rgb([255, 244, 205], 1, o.star)); O(c, 13, -912, 26, 26, rgb([34, 38, 100], 1, o.star)); c.restore();
  }
  // lapels, slit, hat band
  P(c, 'M-34 -838 L-6 -640 L0 -600 L6 -640 L34 -838 M0 -600 L0 -40', null, rgb(rim, .6, ra * .22), 4);
  P(c, 'M-58 -990 L58 -990', null, rgb(o.star ? [255, 220, 150] : [0, 0, 0], 1, .7), 12);
  // rim light
  c.save(); c.clip(_mb); c.strokeStyle = lg(c, -160, 0, 160, 0, rgb(rim, 1, ra), rgb(rim, 1, ra * .12), rgb(rim, 1, ra * .55)); c.lineWidth = 11; c.stroke(_mb); c.restore();
  if (pose === 'point') { const k = o.k ?? 1, ax = mix(150, 430, k), ay = mix(-420, -770, k); arm(`M124 -752 Q${mix(168, 260, k)} ${mix(-600, -730, k)} ${ax} ${ay}`, ax, ay, 0); P(c, `M${ax} ${ay} L${ax + 95} ${ay - 12}`, null, o.hand ?? '#0c1018', 13); }
  if (pose === 'hand') { const k = o.k ?? 1; arm(`M124 -752 Q180 -600 ${mix(150, 330, k)} ${mix(-420, -560, k)}`, mix(150, 344, k), mix(-396, -556, k), mix(0, -1.45, k)); }
  if (pose === 'keys') { arm('M124 -752 Q220 -640 262 -700', 268, -720, 3.14); keys(c, 262, -650, 1.6, Math.sin((o.t ?? 0) * 4) * .2); }
});
const keys = (c, x, y, s, r = 0) => at(c, x, y, s, r, () => { c.strokeStyle = '#e9c65a'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.stroke(); P(c, 'M4 16 L20 76 M14 54 L28 50 M17 66 L31 62', null, '#e9c65a', 7); P(c, 'M-6 16 L-18 70 M-15 54 L-29 50', null, '#b9c3d2', 7); R(c, -14, 20, 24, 30, '#c33', 6); });

/* ---------- Max (channel model, relit) ---------- */
const STAND = { shL: -14, elL: -6, shR: 14, elR: 6, hipL: -4, knL: 0, hipR: 4, knR: 0 };
const POSE = { stand: STAND, hero: { shL: -38, elL: 70, shR: 38, elR: -70, hipL: -14, knL: 0, hipR: 14, knR: 0, tilt: -3 }, hold: { ...STAND, shL: 28, elL: 105, shR: -28, elR: -105 }, wheel: { ...STAND, shL: -40, elL: 130, shR: 40, elR: -130 }, phone: { ...STAND, shR: 60, elR: 110 }, panic: { shL: -150, elL: -25, shR: 150, elR: 25, hipL: -12, knL: 6, hipR: 12, knR: -6 }, reach: { ...STAND, shR: 84, elR: 6 }, bow: { ...STAND, shL: 28, elL: 95, shR: -28, elR: -95, tilt: 14, lean: 14 }, slump: { ...STAND, shL: -4, elL: 0, shR: 4, elR: 0, tilt: 16 }, desk: { ...STAND, shL: 34, elL: 50, shR: -34, elR: -50 } };
const run = (t) => { const s = Math.sin(t), k = Math.cos(t); return { shL: -10 - s * 55, elL: -60, shR: 10 + s * 55, elR: 60, hipL: s * 40, knL: -Math.max(0, -k) * 70 - 10, hipR: -s * 40, knR: -Math.max(0, k) * 70 - 10, lean: 8, bob: -Math.abs(k) * 10 }; };
const walk = (t) => { const s = Math.sin(t); return { shL: -10 - s * 22, elL: -10, shR: 10 + s * 22, elR: 10, hipL: s * 20, knL: -Math.max(0, -Math.cos(t)) * 25, hipR: -s * 20, knR: -Math.max(0, Math.cos(t)) * 25, bob: -Math.abs(Math.cos(t)) * 4 }; };
const EX = {
  ok: { lid: .08, la: -6, m: 'grin' }, smug: { lid: .5, la: 12, m: 'smirk' }, shock: { lid: 0, la: 0, pu: .55, es: 1.18, m: 'o' }, panic: { lid: 0, la: -14, pu: .4, es: 1.15, m: 'scream', sweat: 1 },
  sad: { lid: .32, la: -22, m: 'wobble', tear: 1 }, tired: { lid: .5, la: -4, m: 'flat', bags: 1 }, wired: { lid: 0, la: 0, pu: .28, es: 1.2, m: 'wobble', bags: 1, red: 1 }, stare: { lid: .05, la: 0, pu: .42, es: 1.08, m: 'flat', bags: 1, red: 1 },
  asleep: { closed: 1, m: 'flat', bags: 1 }, peace: { closed: 1, m: 'smile' }, scared: { lid: .02, la: -16, pu: .45, es: 1.12, m: 'wobble', bags: 1 }, hollow: { lid: .4, la: -8, pu: .32, m: 'flat', bags: 1, red: 1 }, soft: { lid: .25, la: -10, m: 'smile', bags: 1 },
};
const LOOKS = { max: { j: '#FFC72C', jd: '#C9921A', p: '#2F6FD6', s: '#E53935' }, mum: { j: '#8E5BD6', jd: '#5E3A9A', p: '#3A3F58', s: '#F2F2F2', bun: 1 }, randy: { j: '#d9c9a0', jd: '#9b8a60', p: '#6b5a3e', s: '#3b2f22', crew: 1 }, doc: { j: '#e9e4d4', jd: '#a9a28c', p: '#4b4536', s: '#2b2418', gl: 1 } };
let _oc; const maxi = (c, x, y, s, o = {}) => {
  _oc ??= mk(W, H); const g = _oc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const t = o.t ?? 0, L = LOOKS[o.who ?? 'max'], e = typeof o.ex === 'object' ? o.ex : EX[o.ex ?? 'tired'], p0 = typeof o.pose === 'object' ? o.pose : POSE[o.pose ?? 'stand'];
  const p = { ...p0, tilt: (p0.tilt ?? 0) + (o.tilt ?? 0) + Math.sin(t * 1.4) * 1.6, bob: (p0.bob ?? 0) + Math.sin(t * 2.3) * 2.5 };
  const M = c.getTransform(); const tr = (q) => { q.setTransform(M); q.translate(x, y); if (o.r) q.rotate(o.r); q.scale(s * (o.flip ? -1 : 1), s); q.translate(0, p.bob); q.translate(0, -100); q.rotate((p.lean ?? 0) * Math.PI / 180); q.translate(0, 100); };
  const headT = (q) => { q.translate(0, -230); q.rotate(p.tilt * Math.PI / 180); q.translate(0, 230); };
  const rad = Math.PI / 180, limb = (X, Y, a1, a2, l1, l2) => { const kx = X + Math.sin(rad * a1) * l1, ky = Y + Math.cos(rad * a1) * l1; const fx = kx + Math.sin(rad * (a1 + a2)) * l2, fy = ky + Math.cos(rad * (a1 + a2)) * l2; return { fx, fy, d: `M${X} ${Y} L${kx} ${ky} L${fx} ${fy}` }; };
  const st = (d, w, col) => { P(g, d, null, '#141414', w + 12); P(g, d, null, col, w); };
  g.save(); tr(g);
  if (!o.head) {
    const lL = limb(-24, -106, p.hipL, p.knL, 58, 54), lR = limb(24, -106, p.hipR, p.knR, 58, 54), aL = limb(-54, -196, p.shL, p.elL, 68, 62), aR = limb(54, -196, p.shR, p.elR, 68, 62);
    if (!o.noArmL) { st(aL.d, 30, L.j); O(g, aL.fx, aL.fy, 17, 17, '#141414'); }
    if (!o.noLegs) { st(lL.d, 34, L.p); st(lR.d, 34, L.p); for (const [q, a] of [[lL, p.hipL + p.knL], [lR, p.hipR + p.knR]]) at(g, q.fx, q.fy + 4, 1, -a * .3 * rad, () => { O(g, 8, 4, 33, 18, '#141414'); O(g, 8, 4, 27, 12, L.s); P(g, 'M-18 12 L34 12', null, '#ddd', 5); }); }
    P(g, 'M-62 -204 Q-68 -150 -54 -98 L54 -98 Q68 -150 62 -204 Q0 -226 -62 -204 Z', L.j, '#141414', 7);
    if (!o.back) { P(g, 'M0 -214 L0 -100', null, L.jd, 5); P(g, 'M-30 -212 L0 -190 L30 -212', null, L.jd, 6); P(g, 'M-46 -130 L-20 -130 M20 -130 L46 -130', null, L.jd, 5); }
    else P(g, 'M-50 -190 Q0 -172 50 -190', null, L.jd, 5);
    if (!o.noArmR) { st(aR.d, 30, L.j); O(g, aR.fx, aR.fy, 17, 17, '#141414'); }
  }
  g.save(); headT(g); if (L.bun) O(g, 0, -398, 34, 34, '#5A3A22'); O(g, 0, -300, 97, 97, '#141414');
  if (L.bun) P(g, 'M-92 -300 Q-88 -392 0 -394 Q88 -392 92 -300 Q70 -350 0 -356 Q-70 -350 -92 -300 Z', '#5A3A22'); if (L.crew) P(g, 'M-90 -330 L-84 -388 L-50 -408 L50 -408 L84 -388 L90 -330 Q0 -372 -90 -330 Z', '#5a4326');
  P(g, 'M-58 -362 A80 80 0 0 1 10 -386', null, '#3A3A48', 9); g.restore();
  // relight
  const dk = o.dark ?? .55, sd = o.side ?? 1; g.globalCompositeOperation = 'source-atop'; const tint = o.tint ?? [4, 8, 24];
  g.fillStyle = lg(g, -110 * sd, 0, 110 * sd, 0, rgb(tint, 1, Math.min(1, dk * 1.45)), rgb(tint, 1, dk), rgb(tint, 1, dk * .45)); g.fillRect(-400, -520, 800, 640);
  const rim = o.rim ?? [120, 170, 235]; g.save(); if (!o.head) { g.fillStyle = lg(g, 40 * sd, 0, 100 * sd, 0, rgb(rim, 1, 0), rgb(rim, 1, .34)); g.fillRect(-300, -215, 600, 330); } headT(g); g.strokeStyle = rgb(rim, 1, o.ra ?? .75); g.lineWidth = 9; g.filter = `blur(${3 * s}px)`; g.beginPath(); g.arc(0, -300, 92, sd > 0 ? -1.25 : 1.9, sd > 0 ? 1.1 : 4.35); g.stroke(); g.restore();
  g.restore(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(_oc, 0, 0); c.restore();
  if (o.back) return;
  // face on top, always readable in the dark
  c.save(); c.setTransform(M); tr(c); headT(c); const lk = o.look ?? [0, 0], white = o.eye ?? '#f4f6ff', fx = (o.face ?? 0) * 16;
  let bl = o.blink ?? ((t * 30 + (o.ph ?? 0)) % 118 < 4 && !e.closed && !o.noblink ? 1 : 0);
  for (const sg of [-1, 1]) {
    const X = sg * 34 + fx, Y = -312, k = e.es ?? 1, rx = 27 * k, ry = 33 * k;
    if (e.closed || bl > .92) { P(c, `M${X - 25} ${Y + 4} Q${X} ${Y + 18} ${X + 25} ${Y + 4}`, null, white, 8); }
    else {
      c.save(); c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.clip(); O(c, X, Y, rx, ry, white);
      if (e.red) for (let i = 0; i < 7; i++) { const a = i * .9 + sg; P(c, `M${X + Math.cos(a) * rx} ${Y + Math.sin(a) * ry} q${-Math.cos(a) * 8 + 4} ${-Math.sin(a) * 8 - 3} ${-Math.cos(a) * 15} ${-Math.sin(a) * 15}`, null, 'rgba(214,40,40,.75)', 2.2); }
      const pr = 12 * k * (e.pu ?? 1) + (e.pu < .6 ? 2 : 0), px = X + lk[0] * rx * .42, py = Y + lk[1] * ry * .4 + 3; O(c, px, py, Math.max(4, pr), Math.max(4, pr), '#0a0a0e'); O(c, px - pr * .35, py - pr * .35, pr * .3, pr * .3, '#fff');
      const lid = Math.max(e.lid ?? 0, bl, o.lid ?? 0); c.translate(X, Y); c.rotate((e.la ?? 0) * -sg * rad); c.fillStyle = '#10121a'; c.fillRect(-rx - 12, -ry - 34, rx * 2 + 24, 34 + ry * 2 * lid + 1); c.restore();
    }
    if (e.bags) P(c, `M${X - 22} ${Y + 42} Q${X} ${Y + 53} ${X + 22} ${Y + 42}`, null, '#6B5A8E', 5);
  }
  if (L.gl) { c.strokeStyle = '#b8a878'; c.lineWidth = 6; for (const X of [-34, 34]) { c.beginPath(); c.arc(X, -312, 38, 0, TAU); c.stroke(); } }
  const mx = fx * 1.2, y0 = -254, w = 8; ({
    smile: () => P(c, `M${mx - 24} ${y0 - 4} Q${mx} ${y0 + 18} ${mx + 24} ${y0 - 4}`, null, white, w), grin: () => P(c, `M${mx - 32} ${y0 - 8} Q${mx} ${y0 - 2} ${mx + 32} ${y0 - 8} Q${mx + 26} ${y0 + 30} ${mx} ${y0 + 30} Q${mx - 26} ${y0 + 30} ${mx - 32} ${y0 - 8} Z`, white),
    smirk: () => P(c, `M${mx - 20} ${y0 + 4} Q${mx + 4} ${y0 + 10} ${mx + 28} ${y0 - 10}`, null, white, w), o: () => { O(c, mx, y0 + 4, 15, 18, white); O(c, mx, y0 + 4, 9, 12, '#4E0A10'); }, scream: () => { O(c, mx, y0 + 8, 27, 31, white); O(c, mx, y0 + 8, 21, 25, '#4E0A10'); },
    flat: () => P(c, `M${mx - 16} ${y0 + 2} L${mx + 16} ${y0 + 2}`, null, white, w), wobble: () => P(c, `M${mx - 24} ${y0 + 4} l8 -6 l8 6 l8 -6 l8 6 l8 -6`, null, white, 6),
  })[e.m]();
  if (e.tear) { const k = (t * .8) % 1; for (const X of [-44, 44]) P(c, `M${X} ${-276 + k * 50} q9 16 0 22 q-9 -6 0 -22 Z`, rgb([127, 212, 255], 1, 1 - k * .7)); }
  if (e.sweat) P(c, 'M78 -352 q10 18 0 26 q-10 -8 0 -26 Z', '#7FD4FF');
  c.restore();
};

/* ---------- the hallway ---------- */
const LZ = [3.2, 8, 13, 18];
const hall = (c, o = {}) => {
  const t = o.t ?? 0, f = o.f ?? 1050, cx = o.cx ?? 960, hz = o.hz ?? 500, eye = o.eye ?? 1.5, HW = (z) => 1.25 + (o.breathe ? Math.sin(t * 2.2 + z * .7) * .13 * o.breathe : 0), HT = 2.75, END = 24;
  const lamps = o.lamps ?? [1, 1, 1, 1], amb = o.amb ?? .10, warm = o.warm ?? 0, cz = o.cz ?? 0, win = o.win ?? 1;
  const lc = [mix(255, 255, warm), mix(196, 214, warm), mix(120, 150, warm)], fog = [mix(9, 90, warm), mix(15, 62, warm), mix(30, 40, warm)];
  const wall = [mix(74, 170, warm), mix(92, 128, warm), mix(112, 88, warm)], wood = [mix(58, 120, warm), mix(44, 74, warm), mix(42, 46, warm)], flo = [mix(74, 140, warm), mix(54, 86, warm), mix(44, 50, warm)], cei = [mix(52, 130, warm), mix(60, 100, warm), mix(76, 74, warm)];
  const X = (x, z) => cx + f * x / z, Y = (y, z) => hz - f * (y - eye) / z;
  const li = (z) => { let l = amb + warm * .5; LZ.forEach((q, i) => l += lamps[i] * .95 * Math.exp(-(((z - q) / 1.75) ** 2))); return l + win * .4 * Math.exp(-(((z - END) / 3) ** 2)); };
  const lit = (b, z, k = 1) => { const l = li(z) * k, fg = cl(z / 34) * .75, tb = win * .35 * Math.exp(-(((z - END) / 3.4) ** 2)); return `rgb(${(mix(b[0] * l * (1 - tb) * lc[0] / 215, fog[0], fg)) + 70 * tb | 0},${(mix(b[1] * l * lc[1] / 215, fog[1], fg)) + 110 * tb | 0},${(mix(b[2] * l * (lc[2] + 60) / 215, fog[2], fg)) + 165 * tb | 0})`; };
  const quad = (a, b, d, e, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.fill(); };
  c.save(); c.fillStyle = '#04060c'; c.fillRect(-W, -H, 3 * W, 3 * H);
  // end wall + window
  { const z = END - cz, h = HW(END); if (z > .3) { quad([X(-h, z), Y(0, z)], [X(h, z), Y(0, z)], [X(h, z), Y(HT, z)], [X(-h, z), Y(HT, z)], lit(wall, END)); const w = .62; R(c, X(-w, z), Y(2.35, z), X(w, z) - X(-w, z), Y(.75, z) - Y(2.35, z), rgb([mix(150, 255, warm), mix(196, 222, warm), mix(240, 160, warm)], win * .95 + .05)); LN(c, [[X(0, z), Y(2.35, z)], [X(0, z), Y(.75, z)]], '#0a0f1a', f * .05 / z); LN(c, [[X(-w, z), Y(1.55, z)], [X(w, z), Y(1.55, z)]], '#0a0f1a', f * .05 / z); glow(c, X(0, z), Y(1.55, z), f * 4.2 / z, [mix(90, 255, warm), mix(140, 190, warm), mix(215, 110, warm)], .55 * win); } }
  const manZ = o.man == null ? null : 1.6 + o.man * .7; let manDone = manZ == null;
  const drawMan = () => {
    const z = manZ - cz; manDone = true; if (z < .35) return; const x = X(o.mx ?? 0, z), y = Y(0, z), h = f * 2.12 / z;
    glow(c, x, y - h * .55, h * .85, [mix(80, 255, warm), mix(125, 190, warm), mix(195, 120, warm)], .32 + (o.halo ?? 0));
    c.save(); c.globalAlpha = .55; c.fillStyle = lg(c, 0, y, 0, y + h * .7, '#000', 'rgba(0,0,0,0)'); c.beginPath(); c.moveTo(x - h * .1, y - 2); c.lineTo(x + h * .1, y - 2); c.lineTo(x + h * .3, y + h * .7); c.lineTo(x - h * .3, y + h * .7); c.fill(); c.restore();
    man(c, x, y, h, { t, ra: .3 + .6 * cl(li(manZ)), ...o.mo });
  };
  const dz = .5; for (let i = Math.round((END - .5) / dz); i >= 0; i--) {
    const z0 = i * dz + .001 - cz, z1 = z0 + dz + .03, wz = i * dz; if (z1 < .42) continue; const a = Math.max(.4, z0), b = z1, h0 = HW(wz), h1 = HW(wz + dz), k = i % 2 ? 1 : .9;
    if (!manDone && manZ > wz + dz) drawMan();
    quad([X(-h0, a), Y(0, a)], [X(h0, a), Y(0, a)], [X(h1, b), Y(0, b)], [X(-h1, b), Y(0, b)], lit(flo, wz, i % 2 ? 1.05 : .92));
    quad([X(-h0, a), Y(HT, a)], [X(h0, a), Y(HT, a)], [X(h1, b), Y(HT, b)], [X(-h1, b), Y(HT, b)], lit(cei, wz, .8));
    for (const s of [-1, 1]) {
      const q = (y0, y1, col, ins = 0) => quad([X(s * (h0 - ins), a), Y(y0, a)], [X(s * (h1 - ins), b), Y(y0, b)], [X(s * (h1 - ins), b), Y(y1, b)], [X(s * (h0 - ins), a), Y(y1, a)], col);
      const sk = s > 0 ? .88 : 1; q(1, HT, lit(wall, wz, k * sk)); q(0, 1, lit(wood, wz, sk)); q(.97, 1.05, lit([120, 96, 80], wz, sk)); q(0, .13, lit([30, 24, 26], wz)); q(HT - .1, HT, lit([110, 100, 100], wz, .8));
      const m = wz % 5; if (m >= 1 && m < 2) { q(0, 2.12, lit([44, 30, 28], wz, sk)); if (m < 1.4) q(1, 1.08, lit([230, 190, 90], wz, 1.2)); q(2.12, 2.2, lit([110, 82, 66], wz, sk)); }
      if (m === 3) { q(1.4, 2.0, lit([140, 110, 60], wz, sk)); q(1.46, 1.94, lit([26, 34, 46], wz, sk)); }
    }
    for (let j = -3; j <= 3; j++) LN(c, [[X(j * .34, a), Y(0, a)], [X(j * .34, b), Y(0, b)]], 'rgba(0,0,0,.28)', Math.max(.6, 5 / a));
    // rug
    quad([X(-.55, a), Y(0, a)], [X(.55, a), Y(0, a)], [X(.55, b), Y(0, b)], [X(-.55, b), Y(0, b)], lit([112, 26, 34], wz, .95)); for (const s of [-.5, .5]) LN(c, [[X(s, a), Y(0, a)], [X(s, b), Y(0, b)]], lit([190, 150, 80], wz, .8), Math.max(.6, 18 / a));
    LZ.forEach((lz, n) => { if (lz >= wz && lz < wz + dz) { const z = lz - cz; if (z < .5) return; const l = lamps[n], x = X(0, z), y = Y(HT - .42, z), r = f / z; LN(c, [[x, Y(HT, z)], [x, y]], '#0a0c12', r * .012); P(c, `M${x - r * .16} ${y + r * .07} Q${x - r * .12} ${y - r * .07} ${x} ${y - r * .08} Q${x + r * .12} ${y - r * .07} ${x + r * .16} ${y + r * .07} Z`, '#11141c'); O(c, x, y + r * .07, r * .12, r * .028, rgb(lc, .25 + .75 * l)); glow(c, x, y + r * .06, r * 1.15, lc, .5 * l); beam(c, x, y + r * .08, x - r * .75, x + r * .75, Y(0, z), lc, .10 * l); } });
  }
  if (!manDone) drawMan(); c.restore();
};

/* ---------- reusable sets ---------- */
const room = (c, o = {}) => { // night room: wall, floor, moon window with blinds light
  const w = o.wall ?? [40, 54, 80], fl = o.floor ?? 800; c.fillStyle = lg(c, 0, 0, W, 0, rgb(w, .35), rgb(w, o.k ?? .8), rgb(w, .3)); c.fillRect(-W, -H, 3 * W, H * 3); c.fillStyle = lg(c, 0, fl, 0, H, rgb(w, .28), rgb(w, .08)); c.fillRect(-W, fl, 3 * W, H * 2); R(c, -W, fl - 22, W * 3, 22, rgb(w, .22));
  if (o.moon !== 0) { const x = o.mx ?? 1300, y = 150; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(120,160,220,${.10 * (o.moon ?? 1)})`; c.beginPath(); c.moveTo(x + i * 6, y + i * 58); c.lineTo(x + 300 + i * 6, y + i * 58 - 30); c.lineTo(x + 300 + i * 6, y + i * 58 + 4); c.lineTo(x + i * 6, y + i * 58 + 34); c.fill(); } c.restore(); }
};
const table = (c, y, col = '#1a1216') => { R(c, -W, y, W * 3, H, col); R(c, -W, y, W * 3, 10, 'rgba(255,220,170,.16)'); };
const brain = (c, x, y, s, o = {}) => at(c, x, y, s, 0, () => { // side brain, facing left
  const d = 'M-150 40 C-190 10 -196 -50 -160 -84 C-160 -130 -104 -160 -66 -146 C-40 -180 30 -180 54 -152 C100 -166 150 -132 152 -92 C190 -66 192 -10 160 16 C158 56 110 74 80 58 C70 92 20 100 4 72 C-20 90 -60 84 -70 60 C-100 78 -140 70 -150 40 Z';
  P(c, d, o.col ?? '#b8738a', o.line ?? '#3b1626', 9); c.save(); c.clip(new Path2D(d)); if (o.shade !== 0) { c.fillStyle = lg(c, -190, -170, 190, 100, 'rgba(255,220,225,.35)', 'rgba(60,10,40,.1)', 'rgba(20,0,30,.6)'); c.fillRect(-220, -200, 440, 320); } o.in && o.in(); c.restore();
  P(c, 'M-120 -90 Q-70 -110 -60 -60 T-10 -70 M-130 0 Q-90 -40 -50 0 T30 -10 M0 -150 Q-10 -110 40 -100 T110 -90 M60 40 Q50 0 100 -10 T150 -40 M-60 50 Q-30 20 10 40', null, o.line ?? '#3b1626', 7); if (o.stem !== 0) P(c, 'M40 70 Q50 130 80 150 L50 160 Q16 120 10 80 Z', o.col ?? '#b8738a', o.line ?? '#3b1626', 7);
});
const coat = (c, x, y, s, turn = 0, t = 0) => at(c, x, y, s, 0, () => { R(c, -230, -560, 460, 1100, '#241a1c'); R(c, -200, -530, 400, 1040, lg(c, -200, 0, 200, 0, '#3a2a28', '#2a1d1e', '#1a1214')); for (const Y of [-490, 20]) R(c, -160, Y, 320, 450, 'rgba(0,0,0,.22)', 6); O(c, 165, 40, 16, 16, '#c9a24a'); P(c, 'M0 -430 q0 -30 24 -24', null, '#c9a24a', 10); P(c, 'M-20 -396 C-90 -380 -120 -330 -124 -200 L-140 260 Q0 300 140 260 L124 -200 C120 -330 90 -380 20 -396 Z', '#0b0d14', '#2c3a52', 5); P(c, 'M0 -390 L0 270 M-124 -200 L-150 90 M124 -200 L150 90', null, '#1b2434', 8); at(c, 0, -430, 1, turn * .5, () => { P(c, 'M-110 10 Q0 40 110 10 Q60 -4 56 -20 Q52 -96 0 -88 Q-52 -96 -56 -20 Q-60 -4 -110 10 Z', '#0a0c13', '#2c3a52', 5); if (turn > .05) for (const q of [-22, 22]) { glow(c, q + turn * 16, 34, 46, [255, 235, 200], turn * .6); O(c, q + turn * 16, 34, 7 * turn, 9 * turn, '#fff6df'); } }); });
const toaster = (c, x, y, s, g = 0, t = 0, toast = 0) => at(c, x, y, s, 0, () => { for (const q of [-60, 60]) if (toast) { R(c, q - 62, -210 - toast * 130, 124, 170, '#d99a4a', 26); R(c, q - 48, -196 - toast * 130, 96, 150, '#f0c27c', 18); } R(c, -190, -130, 380, 250, lg(c, 0, -130, 0, 120, '#aab4c6', '#5b667c', '#2b3242'), 50); R(c, -140, -132, 280, 26, '#0b0d12', 12); if (g) { glow(c, 0, -120, 300, [255, 90, 30], g * .9); R(c, -130, -126, 260, 12, rgb([255, 120, 50], 1, g), 6); } R(c, 150, -40, 66, 26, '#1a1e28', 8); for (const q of [-60, 60]) { O(c, q, -10, 26, 30, '#0b0d12'); O(c, q + Math.sin(t * 2) * 8, -6, 8, 8, g ? '#ff9a4a' : '#dfe6f2'); } });
const cctv = (c, t, day, fn, o = {}) => { fn(); c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = 'rgb(60,140,110)'; c.fillRect(0, 0, W, H); c.restore(); c.fillStyle = 'rgba(0,14,8,.25)'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.22)'; for (let y = (t * 60 % 6) | 0; y < H; y += 6) c.fillRect(0, y, W, 2.4); const by = (t * 260) % (H + 300) - 200; c.fillStyle = 'rgba(190,255,220,.05)'; c.fillRect(0, by, W, 130); if ((t * 1.6 % 1) < .6) O(c, 150, 150, 17, 17, '#ff3a30'); T(c, 'REC', 240, 152, 46, '#d8ffe8', { font: 'monospace', w: 700, sh: 0 }); T(c, 'DAY ' + day, 1690, 152, 62, '#d8ffe8', { font: 'monospace', w: 700, sh: 0 }); for (const [x, y, a, b] of [[80, 90, 1, 1], [1840, 90, -1, 1], [80, 990, 1, -1], [1840, 990, -1, -1]]) LN(c, [[x + 70 * a, y], [x, y], [x, y + 70 * b]], 'rgba(216,255,232,.7)', 5); };
const lids = (c, k) => { if (k <= 0) return; const h = H * .62 * k; c.save(); c.shadowColor = '#000'; c.shadowBlur = 60; c.fillStyle = '#020204'; c.beginPath(); c.moveTo(-60, -80); c.lineTo(W + 60, -80); c.lineTo(W + 60, h * .7); c.quadraticCurveTo(W / 2, h * 1.35, -60, h * .7); c.fill(); c.beginPath(); c.moveTo(-60, H + 80); c.lineTo(W + 60, H + 80); c.lineTo(W + 60, H - h * .7); c.quadraticCurveTo(W / 2, H - h * 1.35, -60, H - h * .7); c.fill(); c.restore(); if (k >= .97) { c.fillStyle = '#020204'; c.fillRect(0, 0, W, H); } };
const shake = (c, t, a, fn) => cam(c, Math.sin(t * 47) * a, Math.cos(t * 59) * a, 1.03, Math.sin(t * 31) * a * .0004, fn);

/* ---------- post ---------- */
let _v, _n; const post = (c, f, o = {}) => {
  if (!_v) { _v = mk(W, H); const g = _v.getContext('2d'), r = g.createRadialGradient(960, 520, 420, 960, 540, 1180); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,4,.72)'); g.fillStyle = r; g.fillRect(0, 0, W, H); _n = mk(512, 512); const q = _n.getContext('2d'), d = q.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const v = rnd(i % 7919, i / 7919 | 0) * 255; d.data.set([v, v, v, 7], i * 4); } q.putImageData(d, 0, 0); }
  c.drawImage(_v, 0, 0); c.save(); c.translate(-(rnd(f / 3 | 0) * 512 | 0), -(rnd(f / 3 | 0, 2) * 512 | 0)); c.fillStyle = c.createPattern(_n, 'repeat'); c.fillRect(0, 0, W + 512, H + 512); c.restore(); if (o.bars !== 0) { c.fillStyle = '#000'; c.fillRect(0, 0, W, 54); c.fillRect(0, H - 54, W, 54); }
};

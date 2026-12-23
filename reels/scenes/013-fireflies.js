// One cinematic shot: 100 fireflies = the time you get with a parent. They leave as the child grows up.
const YEAR0 = 1.0, YEAR1 = 6.4; // age 5 -> 18
const SCENE = {
  duration: 14,
  meta: {
    title: 'The Last 7%',
    cover: 8.2,
    caption: `You think you have time.

For most of us, the bulk of our days with our parents is over by 18.

The few that are left are the ones you get to choose.

Send this to someone who needs to call home.`,
    hashtags: ['parents', 'family', 'time', 'mindset', 'lifelessons', 'gratitude', 'momanddad', 'deepthoughts'],
    score: {
      chords: [[0, [45, 52, 60]], [3.2, [41, 53, 57]], [6.4, [38, 50, 57]], [9.2, [48, 55, 64]], [11.6, [43, 55, 62]]],
      notes: [[0.1, 76], [0.7, 72], [1.5, 69], [2.3, 72], [3.3, 77], [4.1, 72], [4.9, 69], [5.7, 65],
        [6.6, 74, 0.8], [7.8, 69, 0.6], [9.3, 72], [9.75, 76], [10.2, 79], [10.8, 84], [11.8, 79, 0.8], [12.6, 76, 0.7]],
      ticks: Array.from({ length: 13 }, (_, i) => YEAR0 + ((i + 1) / 13) * (YEAR1 - YEAR0)),
      swell: [9.9],
    },
  },
  draw(ctx, t) {
    const G = 1220;
    const grown = seg(t, YEAR0, YEAR1);
    const age = t < 7.0 ? Math.floor(5 + 13 * grown) : 30;
    const gone = seg(t, 6.4, 7.4);   // child has left home
    const back = seg(t, 8.6, 10.1);  // child walks back
    const home = seg(t, 10.1, 10.7); // sitting together

    // ---- sky: warm dusk that cools as they leave, warms again on return ----
    const warm = clamp(1 - 0.85 * seg(t, 4.5, 7.6) + seg(t, 9.6, 11));
    const sky = ctx.createLinearGradient(0, 0, 0, G);
    sky.addColorStop(0, '#000000'); sky.addColorStop(0.45, mix('#070B1C', '#160B22', warm));
    sky.addColorStop(0.82, mix('#122048', '#4A1C38', warm)); sky.addColorStop(1, mix('#2B4478', '#B4552E', warm));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, G);
    bloom(ctx, W / 2, G - 20, 620, mix('#3B5BA8', '#FF9A3C', warm), 0.4);
    const r = rng(8);
    for (let i = 0; i < 90; i++) {
      const x = r() * W, y = 250 + r() * 800, s = 0.8 + r() * 1.8, ph = r() * 6;
      circle(ctx, x, y, s, { fill: true, color: '#fff', alpha: (0.15 + 0.45 * r()) * (0.6 + 0.4 * Math.sin(t * 2 + ph)) });
    }
    circle(ctx, 880, 690, 46, { fill: true, color: '#FFF1D2', glow: 60, alpha: 0.85 });

    // ---- camera: slow push-in, tighter on the reunion ----
    const zoom = 1.02 + 0.07 * ease.inOut(seg(t, 0, 7)) + 0.16 * ease.inOut(seg(t, 8.8, 12.5));
    ctx.save();
    ctx.translate(W / 2, G); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -G);

    // ---- parallax hills, scrolling while they walk ----
    const walked = Math.min(t, 6.8);
    const hill = (speed, base, amp, color) => fill(ctx, (c) => {
      c.moveTo(-100, G);
      for (let x = -100; x <= 1180; x += 20) {
        const u = x + walked * speed;
        c.lineTo(x, base - amp * (0.6 * Math.sin(u / 190) + 0.4 * Math.sin(u / 83 + 2)));
      }
      c.lineTo(1180, G); c.closePath();
    }, { color });
    hill(14, G - 120, 60, 'rgba(70,80,130,0.20)');
    hill(34, G - 55, 34, 'rgba(14,14,26,0.92)');
    fill(ctx, (c) => c.rect(-100, G, 1280, 400), { color: '#050507' });
    fadeLine(ctx, -40, 1120, G, { alpha: 0.6, width: 3, color: '255,214,160' });
    for (let i = 0; i < 14; i++) {
      const x = ((i * 97 - walked * 130) % 1300 + 1300) % 1300 - 100;
      line(ctx, x, G + 22 + (i % 3) * 16, x + 34, G + 22 + (i % 3) * 16, { color: C.faint, width: 3 });
    }

    // ---- bench ----
    const BX = 470;
    const benchIn = ease.out(seg(t, 6.4, 7.6));
    const bx = BX + (1 - benchIn) * 900;
    neon(ctx, (c) => {
      c.moveTo(bx - 175, G - 78); c.lineTo(bx + 175, G - 78);
      c.moveTo(bx - 175, G - 150); c.lineTo(bx + 175, G - 150);
      for (const dx of [-155, 155]) { c.moveTo(bx + dx, G - 150); c.lineTo(bx + dx, G); }
    }, { color: '#B98A5E', width: 7, glow: 14, alpha: benchIn > 0 ? 1 : 0, core: 0.25 });

    // ---- parent ----
    const PARENT = mix('#FFD9A0', '#C9D2E8', seg(t, 4, 7.5));
    const parentColor = mix(PARENT, '#FFD9A0', home);
    const slow = seg(t, 6.0, 6.8);
    const sit = ease.inOut(seg(t, 6.8, 7.7));
    const stride = t * 5.2;
    let pp = blendPose(POSE.walk(stride, 0.8), POSE.stand(), slow);
    pp.lean = (pp.lean || 0) + 0.2 * grown; // age
    const sitting = { lean: 0.22, tL: 1.5, sL: 0.08, tR: 1.35, sR: -0.05, aL: 0.5, fL: 1.45, aR: 0.4, fR: 1.35, sit: true };
    pp = blendPose(pp, { ...sitting, lean: 0.3 - 0.22 * home }, sit);
    let parentHand;
    const px = lerp(455, BX - 98, sit);
    parentHand = human(ctx, px, G, pp, { scale: 1.75, color: parentColor, glow: 16 + 6 * home, seat: 84 }).hands[0];

    // ---- child ----
    const growth = ease.inOut(grown);
    const cs = lerp(0.9, 1.78, growth);
    const headK = lerp(1.35, 1, growth);
    const CHILD = mix('#FFF6E6', '#FFFFFF', growth);
    if (t < 7.6) {
      // holds the hand, then drifts ahead and leaves
      const let_ = ease.inOut(seg(t, 3.6, 5.4));
      const leave = ease.in(seg(t, 5.8, 7.4));
      const cx = lerp(570, 650, let_) + 560 * leave;
      const cp = POSE.walk(t * lerp(8, 5.2, growth) + 1.4 + 3 * leave * 5, 0.85 + 0.15 * leave);
      cp.aR = lerp(-1.0, cp.aR, let_); cp.fR = lerp(-0.9, cp.fR, let_);
      const c = human(ctx, cx, G, cp, { scale: cs, head: headK, color: CHILD, alpha: 1 - seg(t, 7.0, 7.6) });
      if (let_ < 1) {
        const ph = [px + 52, G - 150];
        stroke(ctx, (k) => { k.moveTo(ph[0] - 22, ph[1] - 8); k.quadraticCurveTo(ph[0], ph[1] + 24, c.hands[1][0], c.hands[1][1]); },
          { color: C.white, width: 8, glow: 10, alpha: 1 - seg(t, 3.6, 4.2) });
      }
    } else {
      const sitC = ease.inOut(home);
      const cx = lerp(lerp(880, BX + 102, ease.inOut(back)), BX + 92, sitC);
      const far = seg(t, 7.6, 8.1);
      let cp = POSE.stand();
      cp = blendPose(cp, { ...cp, aL: 0.5, fL: 2.2, lean: 0.2 }, 1 - seg(t, 8.5, 8.8)); // looking at phone
      if (back > 0 && back < 1) cp = POSE.walk(cx / 24, 0.75);
      cp = blendPose(cp, { ...sitting, lean: 0.02, aR: -0.75, fR: -1.25 }, sitC);
      const dir = home > 0.5 ? 1 : -1;
      const c = human(ctx, cx, G, cp, { scale: 1.78, dir, color: CHILD, alpha: far, glow: 14 + 4 * home, seat: 84 });
      if (t < 8.8) {
        const a = far * (1 - seg(t, 8.5, 8.8));
        const [hx, hy] = c.hands[0];
        fill(ctx, (k) => k.roundRect(hx - 13, hy - 26, 24, 40, 5), { color: C.blue, glow: 30, alpha: a });
        for (let i = 0; i < 2; i++) {
          const q = (t * 1.6 + i * 0.5) % 1;
          circle(ctx, hx, hy - 6, 24 + q * 46, { color: C.blue, width: 3, alpha: a * (1 - q) });
        }
      }
      // the same hand-hold as age 5
      if (home > 0.6) {
        const h = c.hands[1];
        stroke(ctx, (k) => { k.moveTo(parentHand[0], parentHand[1]); k.quadraticCurveTo((parentHand[0] + h[0]) / 2, Math.max(parentHand[1], h[1]) + 26, h[0], h[1]); },
          { color: '#FFFFFF', width: 10, glow: 16, alpha: seg(t, 10.5, 11.1) });
      }
    }

    // ---- fireflies: each one is 1% of the time you get together ----
    const left = t < 6.4 ? Math.round(100 - 91 * ease.sine(seg(t, YEAR0, YEAR1))) : Math.round(9 - 2 * gone);
    const f = rng(21);
    for (let i = 0; i < 100; i++) {
      const a = f() * Math.PI * 2, d = Math.sqrt(f()), sp = 0.4 + f() * 0.8, ph = f() * 6;
      // moment this firefly leaves (the last 7 never do)
      let tl = 99;
      if (i >= 9) {
        const frac = (99.5 - i) / 91;
        tl = YEAR0 + (Math.acos(1 - 2 * clamp(frac)) / Math.PI) * (YEAR1 - YEAR0);
      } else if (i >= 7) tl = 6.4 + (8.5 - i) / 2;
      const gather = ease.inOut(seg(t, 10.2, 11.8));
      const rx = lerp(360, 170, gather), ry = lerp(270, 120, gather);
      let x = lerp(520, BX, sit) + Math.cos(a + t * 0.16 * sp) * rx * d + Math.sin(t * sp * 2 + ph) * 12;
      let y = G - lerp(230, 300, sit) + Math.sin(a + t * 0.16 * sp) * ry * d + Math.cos(t * sp * 1.7 + ph) * 12;
      const fly = seg(t, tl, tl + 1.1);
      x += (f() - 0.5) * 340 * ease.out(fly);
      y -= 430 * ease.in(fly);
      const alive = 1 - fly;
      if (alive <= 0) continue;
      const big = i < 7 ? gone + 1.3 * gather : 0;
      const pulse = 0.75 + 0.25 * Math.sin(t * 4 * sp + ph);
      const col = fly > 0 ? mix('#FFD36A', '#7FA6FF', fly) : '#FFD36A';
      if (big > 0) bloom(ctx, x, y, 46 + 22 * big, '#FFC24A', 0.28 * Math.min(1.6, big));
      circle(ctx, x, y, (4.2 + 2.6 * big) * pulse, { fill: true, color: col, glow: 20 + 14 * big, alpha: alive });
    }
    ctx.restore();

    // ---- text: hook, age, what is left ----
    const out = 1 - seg(t, 10.9, 11.3);
    captionSeq(ctx, t, [
      [0, 'You think you have time\nwith your parents.', { size: 52 }],
      [3.8, ''],
      [6.9, 'By 18, most of it\nis already gone.', { size: 52 }],
      [9.3, ''],
      [11.3, 'Call them.\nTonight.', { size: 76, glow: 26, color: '#FFE3AE' }],
    ], W / 2, 400, 0.25);
    label(ctx, `You are ${age}`, W / 2, 545, { size: 30, color: C.soft, alpha: out });
    const col = mix('#FFD36A', C.red, seg(t, 4.2, 6) * (1 - seg(t, 9.6, 10.4)));
    text(ctx, `${left}%`, W / 2, 1345, { size: 96, weight: 800, color: col, glow: 26 });
    label(ctx, 'of your time together is left', W / 2, 1420, { size: 25, color: C.soft });
    burst(ctx, W / 2, 800, seg(t, 10.6, 11.9), '#FFD36A', 22, 260);
  },
};

const SHOTS = []; // thumbnail: 2 words, one face, one object
const frame = (c) => { c.setTransform(1, 0, 0, 1, 0, 0);
  hall(c, { cx: 1010, hz: 560, f: 1080, t: 1, lamps: [.5, 0, 0, 0], amb: .16, win: 1 });
  c.fillStyle = lg(c, 0, 0, W, 0, 'rgba(3,6,18,.93)', 'rgba(3,6,18,.72)', 'rgba(3,6,18,0)', 'rgba(3,6,18,0)', 'rgba(3,6,18,.3)'); c.fillRect(0, 0, W, H);
  glow(c, 1010, 520, 620, [90, 165, 255], .95); glow(c, 1010, 480, 300, [200, 230, 255], .8);
  man(c, 1010, 1090, 960, { t: 1, ra: 1, rim: [190, 225, 255], col: '#010206', hand: '#010206' });
  maxi(c, 1545, 1690, 3.95, { ex: { lid: 0, la: -12, pu: .42, es: 1.24, m: 'scream', bags: 1, red: 1 }, look: [-.85, -.2], t: 0, noblink: 1, dark: .16, side: -1, rim: [120, 190, 255], ra: 1 });
  post(c, 1, { bars: 0 }); led(c, '30', 440, 300, 330, [255, 42, 36]); T(c, 'DAYS', 440, 610, 230, '#fff', { st: 36, sh: 40 }); T(c, 'AWAKE', 450, 850, 208, '#FFD21F', { st: 36, sh: 40 }); };

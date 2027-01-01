"""Synthesises the whole soundtrack from scratch. python3 score.py shots.json film.wav loop.wav"""
import json, sys, numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR = 44100; rs = np.random.RandomState(7); BPM = 104; BT = 60 / BPM
def env(n, a, r): e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR)); e[:min(A, n)] = np.linspace(0, 1, A)[:n]; k = min(R, n); e[-k:] *= np.linspace(1, 0, k) ** 1.5; return e
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, bright=.5, buzz=.5, v=1, dec=.9965):
    n = int(d * SR); p = SR / f(m); N = int(p); ex = np.zeros(n); b = rs.uniform(-1, 1, N + 2); b = lfilter([bright], [1, bright - 1], b); ex[:min(N + 2, n)] = b[:n]
    fr = p - .5 - int(p - .5); a = np.zeros(int(p) + 3); a[0] = 1; i = int(p - .5); a[i] -= dec * .5 * (1 - fr); a[i + 1] -= dec * .5; a[i + 2] -= dec * .5 * fr
    y = lfilter([1], a, ex); y /= np.abs(y).max() + 1e-9
    if buzz: z = np.tanh(y * 5) ; y = y * (1 - buzz * .5) + bp(z, 1400, 7000) * buzz * .75   # jawari bridge buzz
    return y * env(n, .001, .12) * v
def sitar(m, d, v=1, slide=0):
    y = pluck(m, d, .75, .8, v)
    if slide: t = np.arange(len(y)) / SR; w = np.cumsum(2 ** ((-slide * np.exp(-t * 16)) / 12)); y = np.interp(w, np.arange(len(y)), y)
    s = sum(pluck(q, d, .5, .3, .05) for q in (62, 69, 74)); return y + s * v
def flute(m, d, v=1, prev=None):
    n = int(d * SR); t = np.arange(n) / SR; fr = np.full(n, f(m), float)
    if prev: fr *= 2 ** ((prev - m) / 12 * np.exp(-t * 22))
    fr *= 1 + .006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .18) * 4, 0, 1); ph = 2 * np.pi * np.cumsum(fr) / SR
    y = np.sin(ph) + .28 * np.sin(2 * ph) + .1 * np.sin(3 * ph) + .03 * np.sin(4 * ph); br = bp(rs.randn(n), 1800, 6500) * .09
    return (y * .8 + br) * env(n, .05, .1) * v
def reed(m, d, v=1, prev=None):
    n = int(d * SR); t = np.arange(n) / SR; fr = np.full(n, f(m), float)
    if prev: fr *= 2 ** ((prev - m) / 12 * np.exp(-t * 18))
    fr *= 1 + .007 * np.sin(2 * np.pi * 6 * t); ph = 2 * np.pi * np.cumsum(fr) / SR; y = sum(np.sin(k * ph) / k ** .7 for k in range(1, 9)); return bp(y, 500, 4200) * .5 * env(n, .03, .08) * v
def pad(ms, d, v=1, cut=1500):
    n = int(d * SR); t = np.arange(n) / SR; L = np.zeros(n); R = np.zeros(n)
    for m in ms:
        for k, dt in enumerate((-.09, -.03, .04, .1)):
            w = 2 * ((t * f(m + dt) + rs.rand()) % 1) - 1; (L if k % 2 else R)[:] += w; (R if k % 2 else L)[:] += w * .35
    e = env(n, .35, .5); return np.stack([lp(L, cut) * e, lp(R, cut) * e]) * v / len(ms) * .5
def tanpura(d, root=38):
    o = np.zeros(int(d * SR)); i = 0; seq = [45, 50, 50, 38]; t = 0
    while t < d - .1: y = pluck(seq[i % 4], min(3.4, d - t), .5, .95, .5, .9985); a = int(t * SR); o[a:a + len(y)] += y[:len(o) - a]; t += .72; i += 1
    return o
def bass(m, d, v=1): n = int(d * SR); t = np.arange(n) / SR; p = 2 * np.pi * f(m) * t; return np.tanh(1.6 * (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p))) * env(n, .008, .07) * v
def drum(f0, f1, d, v=1, noise=.2, k=26): n = int(d * SR); t = np.arange(n) / SR; fr = f1 + (f0 - f1) * np.exp(-t * k); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5 / d); return (y + bp(rs.randn(n), 900, 5000) * np.exp(-t * 90) * noise) * v
dha = lambda v=1: drum(150, 62, .42, v, .45); 
def tak(v=1): n = int(.16 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 410 * t) * .5 * np.exp(-t * 38) + bp(rs.randn(n), 1500, 7500) * np.exp(-t * 50) * .8) * v
def tin(v=1, m=74): n = int(.3 * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f(m) * r * t) * a for r, a in ((1, 1), (2.01, .5), (3.02, .25), (4.1, .1))) * np.exp(-t * 15) * v * .5 + bp(rs.randn(n), 2500, 9000) * np.exp(-t * 200) * v * .3
def ge(v=1): n = int(.5 * SR); t = np.arange(n) / SR; fr = 84 + 30 * np.exp(-((t - .12) / .07) ** 2); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 7) * v
def shake(v=1): n = int(.07 * SR); t = np.arange(n) / SR; return hp(rs.randn(n), 6500) * np.exp(-t * 55) * v * .35
def bell(fq=620, d=3.2, v=1): n = int(d * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * fq * r * t + r) * a * np.exp(-t * k) for r, a, k in ((1, 1, 1.3), (2.0, .6, 1.8), (2.76, .5, 2.4), (4.1, .3, 4), (5.43, .25, 6), (6.8, .12, 9))) * v * .35
def boom(v=1): n = int(1.9 * SR); t = np.arange(n) / SR; cr = hp(rs.randn(n) * (rs.rand(n) > .985), 2000) * np.exp(-((t - .75) / .4) ** 2) * 1.2; return (lp(rs.randn(n), 170) * 7 * np.exp(-t * 4.2) + drum(90, 34, 1.9, .8, 0)[:n] + cr * .5) * v
def whoosh(d, lo, hi, v=1, pk=.5): n = int(d * SR); t = np.linspace(0, 1, n); return bp(rs.randn(n), lo, hi) * np.exp(-((t - pk) / .2) ** 2) * v
def engine(d, fq, v=1, rough=.5): n = int(d * SR); t = np.arange(n) / SR; fr = fq * (1 + .05 * np.sin(t * 1.9) + .06 * t / d); ph = np.cumsum(fr) / SR; y = np.exp(-((ph % 1) * 7)) - .14; y = y * (1 + rough * rs.randn(n) * .25); return bp(y, 50, 1400) * env(n, .25, .3) * v
def noise(d, lo, hi, v=1): n = int(d * SR); return bp(rs.randn(n), lo, hi) * env(n, .3, .3) * v
def cheer(d, v=1):
    n = int(d * SR); t = np.arange(n) / SR; o = np.zeros(n)
    for i in range(34): a = rs.randint(300, 900); ph = np.cumsum(a * (1 + .1 * np.sin(t * rs.uniform(3, 9) + i))) * 2 * np.pi / SR * .5; o += bp(np.sign(np.sin(ph)) * .2, 500, 2600) * np.exp(-((t - rs.uniform(.2, .7) * d) / (d * .28)) ** 2)
    return o * v * .16 + noise(d, 700, 3000, .1 * v)
class Mix:
    def __init__(s, d): s.n = int(d * SR) + SR * 3; s.dry = np.zeros((2, s.n)); s.wet = np.zeros((2, s.n))
    def add(s, t, y, v=1, pan=0, wet=.2):
        a = int(t * SR); y = np.atleast_2d(y)
        if a < 0 or a >= s.n: return
        if y.shape[0] == 1: y = np.stack([y[0] * np.sqrt((1 - pan) / 2), y[0] * np.sqrt((1 + pan) / 2)]) * 1.2
        k = min(y.shape[1], s.n - a); s.dry[:, a:a + k] += y[:, :k] * v; s.wet[:, a:a + k] += y[:, :k] * v * wet
    def out(s, d):
        n = int(2.6 * SR); t = np.arange(n) / SR; ir = np.stack([lp(rs.randn(n), 5200) * np.exp(-t * 2.5) for _ in range(2)]); ir[:, :int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(1))[:, None]
        y = s.dry + np.stack([fftconvolve(s.wet[i], ir[i])[:s.n] for i in range(2)]) * 1.1; y = hp(y, 32); y = y[:, :int(d * SR)]; y /= np.percentile(np.abs(y), 99.7) + 1e-9; return np.tanh(y * .82) * .93
# harmony: the anime "royal road" turn, IV V iii vi, in D, played on Indian instruments
CH = [(43, [67, 71, 74, 78]), (45, [64, 69, 73, 76]), (42, [66, 69, 73, 78]), (47, [66, 71, 74, 78])]
HOOK = [(0, 78, .5), (.5, 81, .5), (1, 83, 1), (2, 81, .5), (2.5, 78, .5), (3, 76, 1), (4, 76, .5), (4.5, 78, .5), (5, 81, 1), (6, 78, .5), (6.5, 76, .5), (7, 73, 1), (8, 78, .5), (8.5, 81, .5), (9, 85, 1), (10, 83, .5), (10.5, 81, .5), (11, 78, 1), (12, 83, .75), (12.75, 81, .25), (13, 78, .5), (13.5, 76, .5), (14, 74, 2)]
SOFT = [(0, 78, 2), (2, 76, 1), (3, 74, 1), (4, 76, 2.5), (6.5, 73, .5), (7, 76, 1), (8, 78, 1.5), (9.5, 81, .5), (10, 85, 2), (12, 83, 2), (14, 81, 1), (15, 78, 1)]
def bed(M, t0, t1, full=1, lead='sitar', perc='dhol', padv=.5, leadv=.5, arp=1, bassv=.34):
    b0 = int(np.floor(t0 / BT + 1e-6)); b1 = int(np.ceil(t1 / BT)); prev = None
    def put(b, y, v, pan=0, wet=.2):
        t = b * BT
        if t0 - 1e-3 <= t < t1 - .03: k = int((t1 + .25 - t) * SR); y = np.atleast_2d(y)[:, :max(1, k)].copy(); m = min(2200, y.shape[1]); y[:, -m:] *= np.linspace(1, 0, m); M.add(t, y, v, pan, wet)
    for b in range(b0, b1):
        bar = b // 4; q = b % 4; root, ch = CH[bar % 4]
        if q == 0 or b == b0: put(b, pad([root + 12] + ch, (4 - q) * BT + .3, 1, 1900 if full else 1300), padv, 0, .5)
        if bassv and q in (0, 2): put(b, bass(root, BT * 1.4), bassv, 0, 0); put(b + 1.5, bass(root, BT * .4), bassv * .8, 0, 0)
        if arp:
            for h in range(4): put(b + h / 4, pluck(ch[(b * 4 + h) * 3 % 4] + (12 if h % 2 else 0), .5, .5, .15, 1, .99), .12 * arp, .45 if h % 2 else -.45, .35)
        if perc == 'dhol':
            for o, k, v in ((0, 'D', 1), (.5, 't', .5), (.75, 't', .4), (1, 'D', .6), (1.5, 't', .7), (2, 't', .8), (2.5, 'D', .9), (3, 'D', .7), (3.25, 't', .4), (3.5, 't', .8), (3.75, 't', .5)):
                if int(o) == q: put(b - q + o, dha(v) if k == 'D' else tak(v), .62, -.1 if k == 'D' else .2, .1)
            for h in range(4): put(b + h / 4, shake(1 if h == 2 else .55), .5, .3, .05)
        if perc == 'tabla':
            for o, k, v in ((0, 'g', 1), (0, 'n', .8), (.5, 'n', .5), (1, 'n', .7), (1.5, 'n', .4), (2, 'g', .8), (2.25, 'n', .4), (2.5, 'n', .6), (3, 'n', .8), (3.5, 'g', .5), (3.75, 'n', .4)):
                if int(o) == q: put(b - q + o, ge(v) if k == 'g' else tin(v), .55 if k == 'g' else .34, .15, .2)
    mel = {'sitar': HOOK, 'flute': SOFT, 'reed': HOOK, 'both': HOOK}.get(lead, [])
    for r in range(int(b0 // 16), int(b1 // 16) + 1):
        for o, m, d in mel:
            b = r * 16 + o
            if lead in ('sitar', 'both'): put(b, sitar(m - 12, d * BT + .7, 1, 2 if d >= 1 else 0), leadv, -.15, .35)
            if lead in ('flute', 'both'): put(b, flute(m, d * BT * 1.02, 1, prev), leadv * (.42 if lead == 'both' else .5), .15, .6)
            if lead == 'reed': put(b, reed(m, d * BT, 1, prev), leadv * .55, .1, .4)
            prev = m
def wav(p, y): from scipy.io import wavfile; wavfile.write(p, SR, (y.T * 32767).astype(np.int16))
if __name__ == '__main__':
    sh = json.load(open(sys.argv[1])); T = {}; t = 0
    for s in sh: T[s['id']] = (t, t + s['d']); t += s['d']
    D = t; M = Mix(D); S = lambda k: T[k][0]; E = lambda k: T[k][1]
    bed(M, 0, E('auto'), 1, 'sitar', 'dhol', .5, .55); M.add(0, tanpura(2.5), .3, 0, .4)
    M.add(S('taj'), tanpura(4.9), .5, 0, .5); bed(M, S('taj'), E('taj'), 0, 'flute', None, .55, .8, .4, .16)
    bed(M, S('bazaar'), E('pink'), 1, 'both', 'dhol', .5, .6); bed(M, S('bullet'), E('gompa'), 1, 'flute', 'dhol', .75, .8, 1); bed(M, S('toy'), E('tea'), 0, 'flute', 'tabla', .6, .75, 1.2, .24)
    M.add(S('water'), tanpura(7.9), .4, 0, .5); bed(M, S('water'), E('boat'), 0, 'flute', 'tabla', .5, .8, .6, .22); bed(M, S('gopuram'), E('gopuram'), 1, 'reed', 'dhol', .4, .7, .5)
    bed(M, S('taxi'), E('local'), 1, 'sitar', 'dhol', .55, .6, 1.1); bed(M, S('rain'), E('rain'), 0, 'none', None, .8, 0, .9, .26); M.add(S('aarti'), tanpura(9.3), .5, 0, .5)
    bed(M, S('aarti'), E('talk'), 0, 'flute', 'tabla', .6, .75, .3, .2); bed(M, S('lantern'), E('lantern'), 0, 'flute', None, .9, .9, 1, .26); bed(M, S('fire'), D + .2, 1, 'both', 'dhol', .8, .62, 1)
    # scene sound
    M.add(S('gate') + .6, whoosh(4.2, 90, 1100, 1.1, .6), 1, .1, .3); M.add(S('gate') + 1.0, whoosh(3.4, 900, 4000, .25, .55), 1, -.1, .3)
    M.add(S('auto'), engine(3.7, 31, 1, 1), .34); M.add(S('auto') + 1.3, reed(70, .16), .35); M.add(S('auto') + 1.52, reed(70, .22), .35)
    for i in range(4): M.add(S('bazaar') + .4 + i, drum(70, 40, .3, 1, .05), .4)
    M.add(S('bazaar'), noise(4.3, 300, 1800, .05)); M.add(S('holi'), cheer(4.6), .9, 0, .3)
    for i in range(9): M.add(S('holi') + .15 + i * .42, whoosh(.6, 700, 5200, .5, .25), .8, (i % 3 - 1) * .6, .2)
    M.add(S('pink'), engine(3.1, 47, 1, .6), .26); M.add(S('bullet'), engine(4.7, 17, 1.3, .5), .7, 0, .05); M.add(S('gompa') + .2, bell(196, 3, .8), .8, 0, .7); M.add(S('gompa'), noise(3.3, 200, 900, .12), 1, .3)
    for k, e in (('toy', 1), ('window', .7), ('tea', .25)):
        q = T[k][0]
        while q < T[k][1]: M.add(q, whoosh(.2, 250, 3200, .6, .3), .7 * e, 0, .1); q += .19
    for a, d in ((.5, .35), (1.0, .9)): M.add(S('toy') + a, (reed(79, d) + reed(82, d) + flute(79, d)) * .5, .4, .2, .6)
    for k in ('water', 'boat', 'lantern'):
        M.add(S(k), noise(T[k][1] - T[k][0], 300, 1500, .07), 1, 0, .2)
        for i in range(5): M.add(S(k) + .3 + i * .8, whoosh(.5, 400, 2000, .3, .3), .4, (i % 2) - .5, .3)
    for i in range(7): M.add(S('water') + rs.rand() * 7, flute(95 + rs.randint(0, 6), .09, 1, 90), .12, rs.uniform(-.8, .8), .6)
    for i in range(3): M.add(S('gopuram') + i * 1.15, bell(520, 2.2), .5, .3, .6)
    M.add(S('taxi'), engine(4.3, 27, 1, .5), .26); M.add(S('taxi') + 1.9, (reed(69, .3) + reed(73, .3)) * .6, .3); c = S('cricket') + 1.55; M.add(c, tak(1.6), 1.1, 0, .35); M.add(c + .01, drum(900, 500, .08, 1, 1), .7); M.add(c + .25, cheer(1.9), 1.2, 0, .4)
    q = S('local')
    while q < E('local'): [M.add(q + o, drum(190, 70, .12, .8, .9), .35, 0, .1) for o in (0, .11, .55, .66)]; q += 1.1
    M.add(S('local'), noise(3.7, 120, 700, .25)); M.add(S('rain') - .1, noise(4.7, 900, 9000, .3), 1, 0, .1); M.add(S('rain'), noise(4.5, 200, 900, .12)); n = int(3 * SR); tt = np.arange(n) / SR; M.add(S('rain') + .5, lp(rs.randn(n), 110) * np.exp(-tt * 1.3) * (1 - np.exp(-tt * 14)) * 9, .5, .2, .5)
    for i in range(18): M.add(S('aarti') + i * .29 * 1.0, bell(1180 if i % 2 else 1040, .8, .5), .28, .4, .4)
    for i in range(3): M.add(S('aarti') + .2 + i * 1.73, bell(392, 3.4), .7, -.3, .6)
    for i in range(20): M.add(S('fire') + i * .27, boom(rs.uniform(.5, 1)), .5, rs.uniform(-.7, .7), .35)
    M.add(S('fire') + 2.9, bell(294, 2.9), .9, 0, .8)
    y = M.out(D); k = int(1.0 * SR); y[:, -k:] *= np.linspace(1, 0, k) ** .8; wav(sys.argv[2], y)
    if len(sys.argv) > 3:
        L = 128 * BT; M = Mix(L); M.add(0, tanpura(L), .28, 0, .4); bed(M, 0, L / 4, 0, 'flute', 'tabla', .5, .7, .6, .22); bed(M, L / 4, L / 2, 1, 'sitar', 'dhol', .45, .5, .8, .28); bed(M, L / 2, L * .75, 0, 'flute', 'tabla', .6, .7, 1, .24); bed(M, L * .75, L, 1, 'both', 'dhol', .5, .5, .8, .28); y = M.out(L); wav(sys.argv[3], y * .8)
    print('len', D)

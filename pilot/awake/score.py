"""Original score + sound design, fully synthesised (no samples, no credits). python score.py shots.json vo.wav outdir"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; D = json.load(open(sys.argv[1])); N = int(D['total'] / 30 * SR); rg = np.random.default_rng(7)
SH = {a: f / 30 for a, f in D['shots']}; LN = {a: (s / 30, e / 30) for a, s, e in D['lines']}
mus = np.zeros((N, 2)); wet = np.zeros((N, 2)); fx = np.zeros((N, 2))
filt = lambda x, lo=None, hi=None, o=2: sosfilt(butter(o, [lo, hi] if lo and hi else (lo or hi), 'band' if lo and hi else ('high' if lo else 'low'), fs=SR, output='sos'), x, axis=0)
T = lambda d: np.arange(int(d * SR)) / SR
def put(bus, x, t, g=1., pan=0.):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n <= 0: return
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    bus[i:i + n] += x[:n] * g
def env(x, a, r): n = len(x); e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR)); e[:A] = np.linspace(0, 1, A)[:n]; e[-R:] *= np.linspace(1, 0, R) ** 1.5 if R <= n else 1; return x * e
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# ---- instruments
def piano(m, d=3.2, v=1.): f = hz(m); t = T(d); return env(sum(np.sin(2 * np.pi * f * k * t * (1 + .0003 * k * k)) * np.exp(-t * (1.1 + .55 * k)) / k ** 1.35 for k in range(1, 9)) * .3 * v, .004, .3)
def box(m, d=2.6, v=1., det=0.): f = hz(m + det); t = T(d); return env((np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + .35 * np.sin(2 * np.pi * f * 2.756 * t) * np.exp(-t * 5) + .1 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)) * .3 * v, .002, .2)
def pad(ms, d, a=2., r=2., br=1.7, v=1.):
    t = T(d); L = np.zeros(len(t)); Rr = L.copy()
    for m in ms:
        for j, dt in enumerate((-.06, .0, .07)):
            f = hz(m + dt); ph = rg.random() * 6; w = sum(np.sin(2 * np.pi * f * k * t + ph * k + .5 * np.sin(t * (.5 + .13 * j) + k)) / k ** br for k in range(1, 9) if f * k < 6000)
            if j != 0: L += w
            if j != 2: Rr += w
    x = np.stack([L, Rr], 1) * .05 * v / len(ms) ** .5; e = env(np.ones(len(t)), a, r)[:, None]; return x * e
def pluck(m, d=.5, v=1.): f = hz(m); t = T(d); return env(sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 3 * k)) / k for k in range(1, 6)) * .4 * v, .002, .1)
# ---- fx
noise = lambda d: rg.standard_normal(int(d * SR))
def boom(d=2.2, f=44, v=1.): t = T(d); return env(np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 14)) / 14 * 3)) * np.exp(-t * 2.4) * v + filt(noise(d), None, 180) * np.exp(-t * 7) * .8 * v, .003, .3)
def thud(v=1.): return boom(.7, 52, .8 * v) + env(filt(noise(.7), 120, 900) * np.exp(-T(.7) * 26) * .25 * v, .001, .1)
def heart(v=1.): x = np.zeros(int(.7 * SR)); a = env(np.sin(2 * np.pi * (46 * T(.22) + 2 * (1 - np.exp(-T(.22) * 30)))) * np.exp(-T(.22) * 14), .004, .05); x[:len(a)] += a; i = int(.26 * SR); x[i:i + len(a)] += a * .7; return x * v
def tick(v=1., hi=1.): t = T(.06); return env(filt(noise(.06), 1400 * hi, 5200) * np.exp(-t * 90), .0005, .01) * v
def whoosh(d=.7, v=1., lo=250, hi=2200): t = T(d); return env(filt(noise(d), lo, hi) * np.sin(np.pi * t / d) ** 2.5, .02, .05) * v
def riser(d, v=1.): t = T(d); k = t / d; n = filt(noise(d), 200, 3200) * k ** 3 * .5; s = sum(np.sin(2 * np.pi * np.cumsum(hz(m) * (1 + .5 * k ** 2)) / SR) for m in (50, 51, 57)) * k ** 2.2 * .16; return env(n * .5 + s, .1, .02) * v
def scare(v=1.): d = 3.2; t = T(d); x = sum(np.sin(2 * np.pi * hz(m) * t * (1 + .004 * np.sin(38 * t)) + m) * (1 / (1 + i * .35)) for i, m in enumerate((38, 44, 50, 51, 57, 58, 63, 64, 70, 71))) * np.exp(-t * 1.7) * .11; return env(filt(np.tanh(x * 2.2), 40, 4200) * .7 + boom(d, 38, 1.) + filt(noise(d), 200, 3000) * np.exp(-t * 9) * .3, .002, .4) * v
def creak(d=.9, v=1.): t = T(d); f = 95 + 60 * np.sin(3.1 * t) + 30 * np.sin(11 * t); p = (np.cumsum(f) / SR) % 1; x = np.where(p < .12, 1., 0.) * (.5 + .5 * rg.random(len(t))); return env(filt(x, 380, 2400) * np.sin(np.pi * t / d), .05, .2) * v * 1.6
def pop(f=520, v=1.): t = T(.12); return env(np.sin(2 * np.pi * (f * t - f * .8 * t * t)) * np.exp(-t * 34), .002, .02) * v
def click(v=1.): return np.concatenate([tick(v), np.zeros(int(.05 * SR)), tick(v * .6, 1.4)]) + 0
def ding(m=84, v=1.): return box(m, 1.8, v)
def glitch(v=1.): x = noise(.3); g = np.repeat(rg.random(30) > .5, len(x) // 30 + 1)[:len(x)]; return env(filt(x * g, 300, 4000), .002, .03) * v * .5
def beep(f=880, d=.09, v=1.): return env(np.sin(2 * np.pi * f * T(d)), .004, .02) * v
def bed(t0, t1, lo, hi, v, mod=0.): d = t1 - t0; x = np.stack([filt(noise(d), lo, hi), filt(noise(d), lo, hi)], 1); e = env(np.ones(len(x)), .25, .25) * (1 + mod * np.sin(2 * np.pi * .6 * T(d)[:len(x)])); put(fx, x * e[:, None], t0, v)
def jingle(v=1.): x = np.zeros(int(.8 * SR)); [np.add.at(x, np.arange(i, i + len(b)), b) for q in range(7) for b in [box(96 + rg.integers(0, 9), .25, .3)] for i in [int(q * .07 * SR)]]; return filt(x, 900, 7000) * v
s = lambda k: SH[k]; a = lambda k: LN[k][0]; z = lambda k: LN[k][1]
# ================= MUSIC =================
MEL = [(64, .5), (64, .5), (67, 1.5), (64, .5), (64, 1), (67, 2), (64, .5), (67, .5), (72, 1), (71, 1.5), (69, .5), (69, 1), (67, 1), (62, .5), (64, .5), (65, 1), (62, 1), (62, .5), (64, .5), (65, 2), (62, .5), (65, .5), (71, .5), (69, .5), (67, 1), (71, 1), (72, 2), (60, .5), (60, .5), (72, 2), (69, .5), (65, .5), (67, 2), (64, .5), (60, .5), (65, 1), (67, 1), (69, 1), (67, 2), (60, .5), (60, .5), (72, 2), (69, .5), (65, .5), (67, 2), (64, .5), (60, .5), (65, 1), (64, 1), (62, 1), (60, 3)]
CH = [(48, 55, 64), (48, 55, 64), (48, 57, 64), (43, 55, 59), (43, 53, 59), (43, 53, 62), (43, 55, 65), (48, 55, 64), (41, 57, 60), (48, 55, 64), (43, 53, 59), (48, 55, 64), (41, 57, 60), (48, 55, 64), (43, 53, 59), (48, 55, 60)]
def lullaby(t0, beat, inst, tr=2, v=1., end=None, chords=None, minor=False, drift=0.):
    t = t0
    for m, d in MEL:
        if end and t > end: break
        q = m - 1 if minor and m % 12 in (4, 9, 11) else m
        put(wet, inst(q + tr + (rg.random() - .5) * drift, v=v), t, 1, (q - 66) / 26); t += d * beat
    if chords:
        for i, c in enumerate(CH):
            tt = t0 + beat * (1 + 3 * i)
            if end and tt > end: break
            chords(tt, [x + tr for x in c], beat)
def drone(t0, t1, ms=(26, 33, 38), v=1., br=1.5): put(mus, pad(ms, t1 - t0, 1.5, 1.2, br, v * 2.6), t0)
def beats(t0, t1, bpm0, bpm1, v=1.):
    t = t0
    while t < t1: k = (t - t0) / (t1 - t0); put(fx, heart(v * (.7 + .5 * k)), t); t += 60 / (bpm0 + (bpm1 - bpm0) * k)
# cold open
cut = s('maths:e+0.35'); drone(0, s('maths:e+1.8') - .02, (26, 38, 45), 1.); put(mus, pad((74, 75), cut, 5, 1, 2.2, .5), 0); lullaby(.3, 1.25, lambda m, v: box(m + 12, 3, v, -.2), 2, .30, a('rule'), minor=True)
beats(a('thirty'), s('maths:e+0.35'), 52, 84, .55); put(fx, riser(s('maths:e+1.8') - a('days30'), .5), a('days30'))
for i, k in enumerate(['maths:e+0.35', 'maths:e+0.8', 'maths:e+1.15', 'maths:e+1.4', 'maths:e+1.6']): put(fx, thud(.7 + .1 * i), s(k)); 
put(fx, scare(.42), s('maths:e+1.8')); put(fx, boom(3, 36, .9), s('maths:e+1.8'))
# quirky creepy groove: deal -> day 3
def groove(t0, t1, bpm=104, v=1.):
    b = 60 / bpm; seq = [(38, 0), (45, 1), (41, 2), (45, 3), (36, 4), (43, 5), (40, 6), (43, 7)]; mel = [62, None, 65, 69, None, 68, 65, None, 60, None, 64, 67, None, 66, 64, None]; i = 0; t = t0
    while t < t1 - .2:
        put(mus, pluck(seq[i // 2 % 8][0] + 12, .5, .5 * v) if i % 2 == 0 else tick(.05 * v), t); m = mel[i % 16]
        if m and (i // 16) % 2: put(wet, box(m + 12, 1.2, .24 * v), t, 1, .3)
        i += 1; t += b / 2
groove(a('email'), s('camera:4') - .1); drone(s('camera:4'), a('d1') + .3, (26, 38, 39), .9); groove(s('d1:2'), a('step1'), 108); drone(a('step1'), a('d2') + 1, (26, 38, 45), .9); groove(s('d2:2'), s('nine:5') + 1.9, 112); 
t = s('nine:0'); [put(fx, pop(420 + 45 * i, .22), t + i * .12) for i in range(9)]; drone(a('d3'), a('lookup'), (38, 45, 53), .55); lullaby(s('advert:0'), .55, lambda m, v: piano(m, 2.6, v), 2, .36, z('chair'))
# day 3 end + day 5
drone(a('lookup'), a('d11'), (26, 33, 39), 1.15); put(mus, pad((62, 63, 69), a('d11') - a('d5'), 4, 2, 2, .7), a('d5')); lullaby(s('d5:2'), 1.05, lambda m, v: box(m + 12, 3, v, -.35), 1, .26, a('right'), minor=True, drift=.5)
beats(a('notreal'), s('right:e+0.75'), 56, 92, .55); put(fx, scare(.5), s('right:e+0.75'))
# 1964 waltz
def oom(tt, c, b): put(mus, piano(c[0], 2, .55), tt); [put(mus, piano(x, 1, .20), tt + b * k) for k in (1, 2) for x in c[1:]]
lullaby(s('randy:0') + .1, .50, lambda m, v: piano(m, 2.4, v), 5, .5, z('forgot') - .4, oom); bed(s('randy:0'), z('forgot') + .3, 900, 5000, .010); [put(fx, tick(.10 * rg.random()), s('randy:0') + rg.random() * (z('forgot') - s('randy:0'))) for _ in range(110)]
drone(a('guin') - .3, a('d14') + .3, (31, 38, 43, 50), .9); put(mus, pad((62, 67, 71), 5, 1.5, 2, 1.8, .7), a('guin'))
# day 14: near silence
drone(a('d14'), s('dont:e+3.6'), (26, 27, 38), .75, 1.7); t = a('d14') + 1.
while t < s('dont:e+3.6'): put(fx, tick(.13, 1 if int(t * 2) % 2 else .8), t, 1, .2); t += .5 if t < a('gone') else .25
beats(a('gone'), s('dont:e+3.6'), 60, 128, .8); put(fx, riser(s('dont:e+3.6') - s('dont:1'), .75), s('dont:1')); put(fx, scare(1.05), s('dont:e+4.15'))
for k in ('d14:2', 'again:0', 'dont:e+1.55', 'dont:e+2.65'): put(fx, thud(.9), s(k) + (.5 if k[0] in 'da' and 'e+' not in k else 0))
# day 19: drive
groove(s('d19:2'), a('drive'), 126, 1.); t0, t1 = s('keys:0'), s('three:e+1.75'); b = 60 / 138 / 2; t = t0; i = 0
while t < t1: k = (t - t0) / (t1 - t0); put(mus, pluck([38, 38, 50, 38, 41, 38, 48, 45][i % 8] + (1 if k > .7 else 0), .3, .4 + .5 * k), t); i += 1; t += b
drone(t0, t1, (26, 38, 45), 1.); put(fx, riser(t1 - a('one'), 1.), a('one')); bed(s('keys:2'), s('three:e+1.75'), 500, 5200, .035); bed(s('keys:3'), s('three:e+1.75'), 40, 160, .22, .25); beats(a('one'), t1, 84, 132, .8)
h = T(1.35); put(fx, env(filt(np.tanh(2 * sum(np.sin(2 * np.pi * f * h * (1 - .02 * h)) for f in (185, 233, 277))), 120, 2600) * np.linspace(.15, 1, len(h)) ** 1.5, .02, .03) * .30, s('three:e+0.45')); put(fx, scare(.85), s('three:e+1.75'))
t = T(3.2); put(fx, env(np.sin(2 * np.pi * 2100 * t) * np.exp(-t * .9), .05, 1.) * .022, s('three:e+3.0'))
# aftermath, day 30, tape
drone(a('breathe'), a('hiskeys'), (38, 45), .5); drone(a('hiskeys'), a('foot14'), (26, 33, 39), 1.2); beats(z('hiskeys'), a('point'), 58, 96, .7); put(fx, thud(1.1), s('hiskeys:2')); put(fx, scare(.4), s('hiskeys:e+0.4')); put(fx, boom(3, 36, 1.), s('d30:3'))
drone(a('foot14'), a('nobody') + .5, (31, 38, 46), .7); bed(a('foot14'), a('nobody'), 1500, 5200, .012, .5)
for i, (tt, m) in enumerate([(a('foot14'), 62), (s('foot14:4'), 65), (a('foot16'), 62), (s('foot16:3'), 67), (a('foot19'), 65), (s('foot19:7'), 69), (a('taking'), 70), (s('taking:4'), 74)]): put(wet, piano(m, 4, .7), tt)
prog = [(38, 57, 62, 65), (34, 58, 62, 65), (41, 57, 60, 65), (36, 55, 60, 64)]; t = a('nobody'); i = 0
while t < a('hunting') - .5: c = prog[i % 4]; put(mus, pad(c, 4.2, 1.2, 1.4, 1.8, 1.5), t); [put(wet, piano(c[1 + j % 3] + 12, 3, .26), t + j * .45) for j in range(8)]; t += 3.6; i += 1
# the reveal: the lullaby, whole, in D major
warm = lambda v: (lambda tt, c, b: (put(mus, pad([c[0], c[1], c[2], c[0] + 24], b * 3.5, .8, 1.2, 1.7, v), tt), put(mus, piano(c[0], 4, .5 * v), tt), [put(wet, piano(x + 12, 3, .13 * v), tt + b * (j + 1)) for j, x in enumerate(c[1:])]))
R0 = a('hunting'); bt = (z('last') + 1.4 - R0) / 49.; lullaby(R0, bt, lambda m, v: piano(m, 4, v), 2, .72, None, warm(1.5)); lullaby(a('running'), bt * 1., lambda m, v: box(m + 12, 3, v * .0), 2, .0)
put(mus, pad((50, 57, 62, 66, 69, 74), 6.5, 3, 2.5, 1.5, 3.2), z('name') - .6); put(mus, pad((43, 55, 62, 67, 71, 74, 78), 6.5, 3.2, 2., 1.45, 3.6), a('last') + .3); put(fx, whoosh(2.2, .16, 200, 1800), s('last:e+1.4'))
S0 = a('fall') + .3; bt = (a('wake') - S0) / 49.; lullaby(S0, bt, lambda m, v: box(m + 12, 3.4, v), 2, .42, None, warm(1.15))
put(mus, pad((50, 57, 62, 66, 69), 9, 1.2, 3, 1.6, 2.), a('wake')); lullaby(s('nomoney:0'), .36, lambda m, v: pluck(m + 12, .6, v), 2, .5, z('toast') + .8, lambda tt, c, b: [put(mus, pluck(c[0] + 12, .5, .5), tt)] + [put(mus, pluck(x + 12, .4, .22), tt + b * k) for k in (1, 2) for x in c[1:]])
drone(a('tonight'), a('end2') + .6, (26, 38, 45), .9); lullaby(a('tonight'), 1.1, lambda m, v: box(m + 12, 3, v, -.15), 2, .24, a('end2') - .5, minor=True); beats(a('end1'), a('end2'), 50, 66, .5)
put(mus, pad((50, 57, 62, 66), z('end2') - a('end2') + 1.2, 1.2, .3, 1.7, 1.8), a('end2')); lullaby(a('ctaq'), .62, lambda m, v: piano(m, 4, v), 2, .5, D['total'] / 30 - 1.6, warm(1.1))
# ================= SFX ON SHOTS =================
E = [('thirty:2', thud(.5)), ('rule:7', None), ('offer:0', whoosh(.5, .16)), ('offer:5', ding(86, .4)), ('mum:7', pop(700, .25)), ('yes:0', None), ('camera:0', None), ('camera:7', beep(620, .12, .10)), ('drunk:0', whoosh(1.2, .14)), ('drunk:8', whoosh(.9, .16)), ('milk:6', pop(300, .3)), ('step1:4', creak(1.1, .6)), ('step1:e+0.25', thud(.6)),
     ('amyg:8', None), ('amyg:12', whoosh(.7, .16)), ('lookup:4', boom(2, 42, .7)), ('hat:7', boom(2.4, 38, .8)), ('dream:8', whoosh(1, .2, 400, 2600)), ('dream:10', thud(1.)), ('coat:5', creak(1.2, .6)), ('toaster:4', None), ('sevens:11', beep(220, .4, .16)), ('forgot:4', pop(260, .3)), ('guin:0', whoosh(2.4, .22, 150, 1400)), ('guin:16', None), ('jump:0', None), ('moved:0', boom(2.4, 40, .8)), ('moved:e+0.1', thud(.8)), ('micro:8', None),
     ('d19:2', whoosh(1.4, .12)), ('idea:0', None), ('idea:13', None), ('drive:0', whoosh(.6, .16)), ('keys:0', jingle(.8)), ('keys:1', thud(.7)), ('speed:0', whoosh(1.1, .22, 150, 1600)), ('never:4', thud(.5)), ('hiskeys:0', jingle(.6)), ('hiskeys:2', jingle(.9)), ('onestep:0', thud(1.)), ('ask:10', boom(2, 38, .6)), ('point:6', beep(700, .1, .1)), ('nobody:7', glitch(.4)), ('foot19:7', jingle(.4)), ('taking:0', boom(2, 40, .6)), ('taking:4', jingle(.5)), ('rats:17', boom(2, 40, .5)), ('part:12', whoosh(.8, .14)), ('name:0', whoosh(2., .16, 300, 2600)), ('hand:0', whoosh(1.4, .10)), ('last:0', None), ('wash:6', whoosh(2., .16, 200, 1500)), ('nomoney:0', whoosh(.5, .16)), ('toast:0', None), ('tonight:0', None), ('end2:5', None)]
for k, x in E:
    if x is not None: put(fx, x, s(k))
put(fx, thud(.9), s('rule:7') + .93); put(fx, click(.5), s('yes:0') + .55); put(fx, boom(1.6, 46, .7), s('yes:0') + .57); [put(fx, tick(.12), s('camera:0') + i * .08) for i in range(9)]; put(fx, beep(900, .1, .12), s('camera:0') + .62); [put(fx, glitch(.25), s('camera:4') + q) for q in (.1, .5, .85)]
[put(fx, beep(740, .1, .08), s('amyg:8') + i * .28) for i in range(4)]; put(fx, ding(88, .45), s('toaster:4')); put(fx, thud(1.2), s('guin:16') + .2); put(fx, glitch(.7), s('jump:0') + .75); put(fx, boom(1.8, 40, .9), s('jump:0') + .78); put(fx, click(.6), s('micro:8') + .45); put(fx, boom(1.5, 40, .6), s('micro:8') + .47); put(fx, ding(90, .4), s('idea:0') + .8); [put(fx, box(92 + rg.integers(0, 12), .4, .16), s('idea:13') + .5 + i * .05) for i in range(8)]
put(fx, thud(.8), s('last:0') + 1.15); put(fx, ding(86, .5), s('toast:0') + .45); [put(fx, click(.3), s('tonight:0') + .4 + i * .35) for i in range(5)]; put(fx, click(.7), s('end2:e+0.05') - .04); put(fx, click(.6), s('part:7') + .5)
for i in range(14):  # birds
    t = T(.13); put(fx, env(np.sin(2 * np.pi * np.cumsum(2300 + 700 * np.sin(2 * np.pi * (7 + i % 3) * t)) / SR), .01, .03) * .035, a('wake') + .6 + i * .31 + rg.random() * .1, 1, rg.random() * 1.4 - .7)
[put(fx, tick(.05), s('spiders:0') + rg.random() * 1.6, 1, rg.random() * 2 - 1) for _ in range(70)]; [put(fx, thud(.55), s('gone:6') + i * .42) for i in range(int((a('dont') - s('gone:6')) / .42))]
for k in SH:  # day cards
    if k.endswith(':0') and k[0] == 'd' and k[1:-2].isdigit(): put(fx, boom(2.4, 40, .75), SH[k]); put(fx, beep(520, .14, .09), SH[k])
# ================= MIX =================
ir = noise(2.8) ; irs = np.stack([filt(noise(2.8), 180, 4800), filt(noise(2.8), 180, 4800)], 1) * np.exp(-T(2.8) * 2.3)[:, None]; irs /= np.sqrt((irs ** 2).sum(0)); rev = lambda x: np.stack([fftconvolve(x[:, c], irs[:, c])[:N] for c in (0, 1)], 1)
fx = filt(fx, 28, None); music = mus + wet + rev(wet * .75 + mus * .25); fxm = filt(fx + rev(fx) * .32, None, 7500)
vo, _ = sf.read(sys.argv[2]); vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]; e = np.sqrt(np.maximum(0, fftconvolve(vo ** 2, np.ones(4410) / 4410)[2205:2205 + N])); g = np.clip(e / .03, 0, 1); k = int(.18 * SR); g = np.convolve(g[::100], np.ones(k // 50) / (k // 50), 'same'); g = np.interp(np.arange(N), np.arange(len(g)) * 100, g)
rms = lambda x: np.sqrt(np.mean(x ** 2)); print('music rms', rms(music), 'fx', rms(fxm), 'vo', rms(vo[np.abs(vo) > .01]))
music *= .055 / rms(music); music *= (1 - .52 * g)[:, None]; fxm *= (1 - .35 * g)[:, None]; lim = lambda x: np.tanh(x * .9) / .9
end = np.ones(N); q = int(1.4 * SR); end[-q:] = np.linspace(1, 0, q); V = np.stack([vo, vo], 1); sf.write(sys.argv[3] + '/bed.wav', lim((music + fxm * .62) * end[:, None]), SR); sf.write(sys.argv[3] + '/vo_st.wav', V, SR)

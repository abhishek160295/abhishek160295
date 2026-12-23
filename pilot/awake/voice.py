"""Free offline voice (Kokoro). Writes vo.wav (44.1k) + src/awake/lines.json with exact frame timings."""
import json, re, sys, os, numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
from script import L
T, OUT = sys.argv[1], sys.argv[2]
k = Kokoro(f'{T}/kokoro-v1.0.onnx', f'{T}/voices-v1.0.bin')
SR, FPS, LEAD = 44100, 30, 1.6
import hashlib
def synth(r):
    cf = f"{OUT}/c_{hashlib.md5(repr(r[1:3]).encode()).hexdigest()}.npy"
    if os.path.exists(cf): return np.load(cf)
    a, sr = k.create(r[1], voice='bm_george', speed=r[2], lang='en-gb')
    a = np.asarray(a); nz = np.where(np.abs(a) > .012)[0]
    a = a[max(0, nz[0]-480): nz[-1]+1400]
    a = resample_poly(a, 147, 80); np.save(cf, a); return a
with ThreadPoolExecutor(3) as ex: clips = list(ex.map(synth, L))
t = LEAD; rows = []; parts = []
for r, a in zip(L, clips):
    d = len(a)/SR
    # word timing: silence-split inside the clip, words spread by length
    env = np.convolve(np.abs(a), np.ones(882)/882, 'same') > .012
    idx = np.flatnonzero(np.diff(np.concatenate([[0], env.astype(int), [0]])))
    sp = [[s/SR, e/SR] for s, e in zip(idx[::2], idx[1::2])]
    m = [sp[0]]
    for s in sp[1:]:
        if s[0]-m[-1][1] < .13: m[-1][1] = s[1]
        else: m.append(s)
    ph = [p.split() for p in re.split(r'(?<=[.,?!])\s+', r[1])]
    if len(m) != len(ph): m = [[0.03, d-.03]]; ph = [sum(ph, [])]
    ws = []
    for (s, e), p in zip(m, ph):
        w = [len(re.sub(r'\W', '', x))+1.5 for x in p]; c = np.cumsum([0]+w)/sum(w)
        ws += [[x, round((t+s+c[i]*(e-s))*FPS), round((t+s+c[i+1]*(e-s))*FPS)] for i, x in enumerate(p)]
    rows.append(dict(id=r[0], t=round(t*FPS), e=round((t+d)*FPS), w=ws))
    parts.append((t, a)); t += d + r[3]
v = np.zeros(int(t*SR))
for s, a in parts: i = int(s*SR); v[i:i+len(a)] += a
sf.write(OUT+'/vo.wav', v, SR)
json.dump(dict(total=round(t*FPS), lines=rows), open('../src/awake/lines.json', 'w'))
print('seconds', round(t, 1), 'chars', sum(len(r[1]) for r in L), 'lines', len(L))
print(' '.join(f"{r['id']}@{r['t']/30:.1f}" for r in rows))

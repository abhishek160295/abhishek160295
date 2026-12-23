"""Re-voice one line with a phonetic spelling, at the same length, so picture sync is untouched.  patch_line.py <ttsdir> <stem.wav in/out>"""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
T, V = sys.argv[1:3]; k = Kokoro(T + '/kokoro-v1.0.onnx', T + '/voices-v1.0.bin')
l = next(x for x in json.load(open('../src/awake/lines.json'))['lines'] if x['id'] == 'd2'); D = (l['e'] - l['t']) / 30
ph = k.tokenizer.phonemize('Day two. A chemical called adenosine is piling up inside your head.', 'en-gb').replace('ˈadənˌɒsaɪn', 'ɐdˈɛnəsˌiːn'); print(ph)
def syn(s): a, _ = k.create(ph, voice='bm_george', speed=s, lang='en-gb', is_phonemes=True); a = np.asarray(a); nz = np.where(np.abs(a) > .012)[0]; return resample_poly(a[max(0, nz[0] - 480):nz[-1] + 1400], 147, 80)
s = .98; a = syn(s); a = syn(s * len(a) / 44100 / D); print('target', D, 'got', len(a) / 44100)
v, sr = sf.read(V); i = round(l['t'] / 30 * sr); n = int((D + .25) * sr); v[i:i + n] = 0; v[i:i + len(a)] = a; sf.write(V, v, sr)

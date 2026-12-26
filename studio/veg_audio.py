import sys, numpy as np, soundfile as sf, wave
sys.path.insert(0, ".")
from kvoice import say

SR = 44100; DUR = 40.0; N = int(SR * DUR)
rng = np.random.default_rng(5)
# (voice, start, text)
LINES = [
    ("hf_beta", 0.5, "सुकमा में सुबह-सुबह, ताज़ी सब्ज़ी और फल!"),
    ("hf_alpha", 5.8, "बच्चों के टिफ़िन के लिए सब्ज़ी चाहिए। ग्राहक सेवा ऐप पर ऑर्डर करती हूँ!"),
    ("hm_omega", 11.5, "लो भैया, ताज़े टमाटर, भिंडी और केले!"),
    ("hm_psi", 14.4, "धन्यवाद! अभी पहुँचाता हूँ।"),
    ("hf_beta", 17.5, "सुबह की ताज़गी, सीधे आपके घर तक।"),
    ("hm_psi", 24.4, "नमस्ते दीदी! आपकी सब्ज़ी और फल।"),
    ("hf_alpha", 27.0, "वाह, एकदम ताज़ी! यह लीजिए पैसे।"),
    ("hm_psi", 30.7, "ग्राहक सेवा चैनल को सब्सक्राइब करें, बेल दबाएँ!"),
    ("hf_beta", 34.8, "ग्राहक सेवा ऐप, गूगल प्ले और ऐप स्टोर पर। आज ही डाउनलोड करें!"),
]

def T(d): return np.arange(int(SR * d)) / SR
def add(buf, start, sig, g=1.0):
    i = int(start * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += sig[: j - i] * g
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def env(s, a=0.01, r=0.1):
    e = np.ones(len(s)); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return s * e
def lp(x, k): return np.convolve(x, np.ones(k) / k, mode="same")
def resample(x, sr):
    n = int(len(x) * SR / sr); return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)

music = np.zeros(N); sfx = np.zeros(N); vo = np.zeros(N)
beat = 60 / 112; bar = beat * 4
chords = [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [48, 55, 60, 64, 67], [43, 50, 55, 59, 62]]
mel = [(0, 76, .5), (.5, 79, .5), (1, 81, 1), (2, 79, .5), (2.5, 76, .5), (3, 74, 1), (4, 72, .5), (4.5, 74, .5), (5, 76, 1.5), (6.5, 79, 1.5),
       (8, 81, .5), (8.5, 84, .5), (9, 83, 1), (10, 81, 1), (11, 79, 1), (12, 76, 1), (13, 79, 1), (14, 74, 2)]
for b in range(int(np.ceil(DUR / bar))):
    t0 = b * bar; ch = chords[b % 4]; tt = T(bar)
    add(music, t0, env(sum(np.sin(2 * np.pi * hz(n) * tt) + .3 * np.sin(4 * np.pi * hz(n) * tt) for n in ch[1:]), .1, .3), .028)
    for k in (0, 1.5, 2, 3.5):
        tb = T(beat); add(music, t0 + k * beat, env(np.sin(2 * np.pi * hz(ch[0] - 12) * tb) * np.exp(-tb * 4), .005, .05), .18)
    for kind, off in [("d", 0), ("n", .5), ("n", .75), ("d", 1.5), ("n", 2), ("d", 2.5), ("n", 3), ("n", 3.5), ("n", 3.75)]:
        td = T(.3)
        if kind == "d": f = 100 * np.exp(-td * 7) + 55; add(music, t0 + off * beat, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-td * 10), .3)
        else: add(music, t0 + off * beat, (np.sin(2 * np.pi * 560 * td) * .6 + rng.standard_normal(len(td)) * .25) * np.exp(-td * 32), .13)
    if b >= 1:
        ph = (b - 1) % 4
        for off, n, ln in mel:
            if ph * 4 <= off < ph * 4 + 4:
                tm = T(ln * beat); f = hz(n)
                add(music, t0 + (off - ph * 4) * beat, env((np.sin(2 * np.pi * f * tm) + .35 * np.sin(4 * np.pi * f * tm)) * np.exp(-tm * 3.5), .005, .04), .09)

def whoosh(t, d=0.6, g=0.4):
    x = lp(rng.standard_normal(int(SR * d)), 12); add(sfx, t, x * np.sin(np.pi * np.arange(len(x)) / len(x)), g)
def tap(t): tp = T(.05); add(sfx, t, np.sin(2 * np.pi * 1800 * tp) * np.exp(-tp * 120), .3)
def ding(t):
    for i, n in enumerate([84, 88, 91]): tp = T(1.0); add(sfx, t + i * .09, np.sin(2 * np.pi * hz(n) * tp) * np.exp(-tp * 4), .2)
def notif(t):
    for i, n in enumerate([79, 86]): tp = T(.5); add(sfx, t + i * .12, np.sin(2 * np.pi * hz(n) * tp) * np.exp(-tp * 7), .22)
def horn(t):
    tp = T(.22); s = np.sign(np.sin(2 * np.pi * 420 * tp)) * .5 + np.sin(2 * np.pi * 525 * tp) * .5
    for o in (0, .3): add(sfx, t + o, env(lp(s, 8), .01, .04), .14)
def engine(st, d, g=.17):
    tp = T(d); f = 48 + 7 * np.sin(2 * np.pi * .6 * tp) + 8 * np.minimum(tp, 1.5); ph = np.cumsum(f) / SR
    s = np.sign(np.sin(2 * np.pi * ph)) * .5 + np.sin(4 * np.pi * ph) * .4 + rng.standard_normal(len(tp)) * .15
    add(sfx, st, env(lp(s, 22), .4, .7), g)
def steps(st, d, rate=2.2):
    for k in range(int(d * rate)):
        tp = T(.08); add(sfx, st + k / rate, lp(rng.standard_normal(len(tp)), 6) * np.exp(-tp * 60), .12)
def sparkle(t):
    for i in range(10): tp = T(.25); add(sfx, t + i * .04, np.sin(2 * np.pi * hz(88 + (i * 5) % 12) * tp) * np.exp(-tp * 14), .07)

def chirp(t, f0=3800, g=.05):
    tp = T(.12); f = f0 + 1600 * np.sin(np.pi * tp / .12); add(sfx, t, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tp / .12), g)
for k in range(14): chirp(0.2 + k * 0.37 + (k % 3) * 0.08, 3400 + (k * 530) % 1400)
for k in range(5): chirp(22.6 + k * 0.5, 3600 + k * 300, .035)
engine(0.3, 3.4, .14); horn(2.4); ding(1.9)
whoosh(5.6)
for i in range(5): tap(5.5 + 0.8 + i * 0.4)
tap(8.6); ding(8.85)
whoosh(11.0, .6, .35); steps(11.3, 1.2); notif(13.7)
whoosh(17.0, .7, .4); engine(17.0, 5.6); horn(18.6)
engine(22.5, 2.0, .14); notif(23.8); steps(24.4, 2.0); ding(27.4); sparkle(27.9)
whoosh(30.6, .6, .35); notif(31.6)
whoosh(34.6, .8, .45); ding(35.4)

prev = 0.0
for v, st, txt in LINES:
    x, sr = say(txt, v, 1.12); x = resample(np.asarray(x, float), sr)
    x = x / (np.max(np.abs(x)) + 1e-9); nz = np.where(np.abs(x) > .02)[0]; x = x[max(0, nz[0] - 600): nz[-1] + 2500]
    st = max(st, prev + .12); add(vo, st, x, .95); prev = st + len(x) / SR
    print(v, round(st, 2), round(prev, 2), txt[:20])
act = lp((np.abs(vo) > .02).astype(float), int(.3 * SR)); k = np.clip(act * 3, 0, 1)
mix = music * .9 * (1 - .65 * k) + sfx * (1 - .3 * k) + vo
f = int(1.3 * SR); mix[-f:] *= np.linspace(1, 0, f); mix[:int(.2 * SR)] *= np.linspace(0, 1, int(.2 * SR))
mix = mix / np.max(np.abs(mix)) * .89
o = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open("veg_audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.stack([o, o], 1).tobytes())

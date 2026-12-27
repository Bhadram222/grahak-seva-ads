import sys, numpy as np, soundfile as sf, wave

SR = 44100; DUR = 39.5; N = int(SR * DUR)
rng = np.random.default_rng(11)
# (voice, start, text)
LINES = [(f"vo3/f{i:02d}.wav", st) for i, st in [(0, 0.4), (1, 5.7), (2, 14.3), (3, 18.6), (4, 22.9), (5, 26.1), (6, 27.8), (7, 29.9), (8, 34.2)]]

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
beat = 60 / 96; bar = beat * 4
chords = [[50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [48, 55, 60, 64, 67], [45, 52, 57, 61, 64]]
mel = [(0, 74, 1), (1, 77, .5), (1.5, 76, .5), (2, 74, 1), (3, 69, 1), (4, 70, .5), (4.5, 72, .5), (5, 74, 1.5), (6.5, 77, 1.5),
       (8, 76, .5), (8.5, 77, .5), (9, 79, 1), (10, 76, 1), (11, 73, 1), (12, 74, 1.5), (13.5, 72, .5), (14, 74, 2)]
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

def jingle(t, g=.05):
    tp = T(.12); x = rng.standard_normal(len(tp)); x = x - lp(x, 4)
    add(sfx, t, (x * .6 + np.sin(2 * np.pi * 3200 * tp) * .4) * np.exp(-tp * 30), g)
def bird(t):
    for i in range(3):
        tp = T(.09); f = 3200 + 900 * np.sin(np.linspace(0, 3, len(tp))); add(sfx, t + i * .13, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tp * 25), .05)
def cricket(st, d):
    for k in range(int(d * 2.5)):
        tp = T(.12); add(sfx, st + k / 2.5, np.sin(2 * np.pi * 4300 * tp) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 45 * tp))) * np.exp(-tp * 18), .025)
cricket(0, 5.4); cricket(11.0, 11.4); cricket(22.5, 7.0)
sparkle(0.2); whoosh(5.4, .6, .3)
for x in (6.3, 6.8, 7.3, 8.3): tap(x)
ding(8.6); whoosh(10.9, .6, .3)
engine(11.0, 1.8); steps(12.6, 1.4); ding(15.3)
engine(17.0, 5.6, .16); horn(18.0)
engine(22.4, 1.3); steps(23.7, 1.2); notif(26.2); ding(27.4); sparkle(27.9)
whoosh(29.4, .6, .35); ding(30.7); whoosh(33.9, .8, .45); sparkle(34.3); ding(35.0)
prev = 0.0
for fn, st in LINES:
    x, sr = sf.read(fn); x = np.asarray(x, float); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = resample(x, sr)
    x = x / (np.max(np.abs(x)) + 1e-9)
    st = max(st, prev + .12); add(vo, st, x, .95); prev = st + len(x) / SR
    print(fn, round(st, 2), round(prev, 2))
act = lp((np.abs(vo) > .02).astype(float), int(.3 * SR)); k = np.clip(act * 3, 0, 1)
mix = music * .9 * (1 - .65 * k) + sfx * (1 - .3 * k) + vo
f = int(0.2 * SR); mix[-f:] *= np.linspace(1, 0, f); mix[:int(.2 * SR)] *= np.linspace(0, 1, int(.2 * SR))
mix = mix / np.max(np.abs(mix)) * .89
o = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open("med_audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.stack([o, o], 1).tobytes())

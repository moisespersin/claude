"""Sintetizador de efeitos sonoros de transição (sem direitos autorais)."""
import numpy as np, wave
SR = 44100
rng = np.random.default_rng(7)

def _n(sec): return int(sec * SR)
def _t(sec): return np.arange(_n(sec)) / SR

def _band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    k = max(1, int(len(f) * 0.002))
    m = np.convolve(m, np.ones(k) / k, mode="same")
    return np.fft.irfft(X * m, len(x))

def whoosh(dur=0.5, rising=True, level=0.5):
    n = _n(dur); x = rng.standard_normal(n)
    edges = np.geomspace(250, 9000, 9)
    out = np.zeros(n); tt = np.linspace(0, 1, n)
    for k in range(8):
        c = (k + 0.5) / 8 if rising else 1 - (k + 0.5) / 8
        out += _band(x, edges[k], edges[k + 1]) * np.exp(-((tt - c) ** 2) / (2 * 0.12 ** 2))
    out *= np.sin(np.pi * tt) ** 1.5
    return out / (np.abs(out).max() + 1e-9) * level

def impact(level=0.9, tail=1.1):
    t = _t(tail)
    f = 38 + 60 * np.exp(-t * 14)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5)
    click = _band(rng.standard_normal(len(t)), 80, 3500) * np.exp(-t * 40) * 0.8
    ir = rng.standard_normal(_n(0.8)) * np.exp(-_t(0.8) * 6)
    wet = np.convolve(click + body * 0.4, ir)[:len(t)] * 0.05
    out = body + click + wet
    return out / np.abs(out).max() * level

def riser(dur=1.8, level=0.5):
    n = _n(dur); tt = np.linspace(0, 1, n); x = rng.standard_normal(n)
    out = np.zeros(n); edges = np.geomspace(200, 9000, 10)
    for k in range(9):
        c = (k + 0.5) / 9
        out += _band(x, edges[k], edges[k + 1]) * np.clip(1 - np.abs(tt - 0.15 - c * 0.8) * 3.2, 0, 1)
    sweep = np.sin(2 * np.pi * np.cumsum(180 * (1 + 6 * tt ** 2)) / SR) * 0.25
    out = (out / (np.abs(out).max() + 1e-9) * 0.8 + sweep) * tt ** 2
    out[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
    return out / np.abs(out).max() * level

def pop(level=0.5):
    t = _t(0.14)
    return np.sin(2 * np.pi * np.cumsum(750 * np.exp(-t * 18) + 220) / SR) * np.exp(-t * 38) * level

def tick(level=0.4):
    t = _t(0.06)
    return (np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90) +
            _band(rng.standard_normal(len(t)), 3000, 9000) * np.exp(-t * 200)) * level

def shutter(level=0.6):
    out = np.zeros(_n(0.3))
    for off, g in ((0, 1.0), (0.07, 0.7)):
        t = _t(0.05)
        c = _band(rng.standard_normal(len(t)), 900, 7000) * np.exp(-t * 90) * g
        c += np.sin(2 * np.pi * 140 * t) * np.exp(-t * 70) * 0.6 * g
        o = _n(off); out[o:o + len(c)] += c
    return out / np.abs(out).max() * level

def sparkle(level=0.35):
    out = np.zeros(_n(0.9))
    for _ in range(9):
        t = _t(0.35); f = rng.uniform(2200, 5600); o = rng.integers(0, _n(0.45))
        p = np.sin(2 * np.pi * f * t) * np.exp(-t * 14) * rng.uniform(0.4, 1)
        out[o:o + len(p)] += p[:len(out) - o]
    return out / np.abs(out).max() * level

def draw(dur=0.6, level=0.3):
    n = _n(dur); x = _band(rng.standard_normal(n), 1800, 6500)
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * 32 * np.arange(n) / SR)
    env = np.minimum(np.linspace(0, 1, n) * 6, 1) * np.minimum(np.linspace(1, 0, n) * 6, 1)
    return x / np.abs(x).max() * trem * env * level

def ding(level=0.45):
    t = _t(1.3)
    out = (np.sin(2 * np.pi * 1046 * t) + 0.35 * np.sin(2 * np.pi * 2092 * t) + 0.12 * np.sin(2 * np.pi * 3139 * t)) * np.exp(-t * 3.2)
    return out / np.abs(out).max() * level

def glitch(dur=0.3, level=0.4):
    n = _n(dur); x = rng.standard_normal(n)
    step = 90; x = np.repeat(x[::step], step)[:n]
    x = np.round(x * 3) / 3
    gate = (np.sin(2 * np.pi * 22 * np.arange(n) / SR) > -0.2).astype(float)
    return _band(x, 500, 8000) * gate * np.linspace(1, 0.2, n) * level

class Track:
    def __init__(self, dur):
        self.buf = np.zeros((_n(dur), 2))
    def add(self, t, sig, pan=0.0):
        o = _n(t)
        if o < 0 or o >= len(self.buf): return
        sig = sig[:len(self.buf) - o]
        self.buf[o:o + len(sig), 0] += sig * (1 - max(pan, 0))
        self.buf[o:o + len(sig), 1] += sig * (1 + min(pan, 0))
    def save(self, path, peak=0.7):
        b = np.tanh(self.buf * 1.1)
        b = b / (np.abs(b).max() + 1e-9) * peak
        pcm = (b * 32767).astype(np.int16)
        with wave.open(path, "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

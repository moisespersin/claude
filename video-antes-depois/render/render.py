"""Renderiza o vídeo antes/depois (9:16, 1080x1920, 30fps) em duas versões:
   - SEM legendas (só rótulos + anotações + movimento + SFX)
   - COM legendas (fonte Manrope, paleta cinza + detalhes nude)
Uso: python3 render.py <pasta_fotos> <pasta_saida>
"""
import sys, os, subprocess, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
import sfx

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = float(sys.argv[3]) if len(sys.argv) > 3 else None      # renderiza só 1 quadro (teste)
FONTS = os.path.join(os.path.dirname(__file__), "fonts")
W, H, FPS = 1080, 1920, 30
DUR = 39.5

# ---------- paleta (cinzas = prioridade; nude = detalhes; sem azul) ----------
DARK = (31, 34, 40); GRAPH = (69, 73, 83); GRAY = (145, 152, 160)
LGRAY = (199, 205, 211); WHITE = (237, 240, 240); NUDE_L = (217, 208, 193); NUDE = (191, 168, 147)

def font(w, size):
    return ImageFont.truetype(os.path.join(FONTS, f"manrope-{w}.ttf"), size)

# ---------- linha do tempo ----------
T = dict(cut=0.6, hist=3.4, hist2=5.5, prob=7.6, obl=10.8, plan=13.0, s1=15.6, s2=17.6, s3=19.6,
         s4=21.6, tens=23.6, wipe=24.9, rev=25.4, obl2=28.0, split=30.0, split2=31.7, cta=33.4, end=38.0)

# ---------- fotos ----------
def load(n): return Image.open(os.path.join(SRC, n)).convert("RGB")
IM = {k: load(f"{k}.jpg") for k in ["antes_perfil", "depois_perfil", "antes_obl", "depois_obl"]}
CARD = {"pre": load("cir_pre.jpg"), "pos": load("cir_pos.jpg")}

# pontos de referência (coordenadas da foto original)
TIP = {"antes_perfil": (905, 1388), "depois_perfil": (928, 1214),
       "antes_obl": (532, 1140), "depois_obl": (590, 1165)}
DORSO_A = [(772, 1185), (789, 1215), (809, 1245), (844, 1290), (884, 1335), (914, 1372), (919, 1390)]
DORSO_D = [(789, 1062), (814, 1095), (854, 1135), (899, 1175), (934, 1205), (944, 1220)]
HUMP_A = (812, 1250)
BASE_A = [(800, 1492), (830, 1470), (870, 1462)]

# ---------- utilidades ----------
def lerp(a, b, u): return a + (b - a) * u
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def e_io(u): u = clamp(u); return 3 * u * u - 2 * u ** 3
def e_out(u): u = clamp(u); return 1 - (1 - u) ** 3
def e_io5(u): u = clamp(u); return 16 * u ** 5 if u < .5 else 1 - (-2 * u + 2) ** 5 / 2
def seg(t, a, b): return clamp((t - a) / (b - a))

def anchor(name, sxy, z):
    tx, ty = TIP[name]; w = 1448 / z; h = w * H / W
    return (tx - (sxy[0] - W / 2) / W * w, ty - (sxy[1] - H / 2) / H * h, z)

def view(img, cam, ow=W, oh=H):
    cx, cy, z = cam; w = 1448 / z; h = w * oh / ow
    iw, ih = img.size
    x0 = clamp(cx - w / 2, 0, iw - w); y0 = clamp(cy - h / 2, 0, ih - h)
    im = img.resize((ow, oh), Image.BICUBIC, box=(x0, y0, x0 + w, y0 + h))
    k = ow / w
    return im, (lambda p: ((p[0] - x0) * k, (p[1] - y0) * k)), k

def cam_lerp(a, b, u):
    return tuple(lerp(a[i], b[i], u) for i in range(3)) if True else a

def keys_cam(keys, t):
    """keys: [(t, (cx,cy,z), easing)] -> câmera em t"""
    if t <= keys[0][0]: return keys[0][1]
    for i in range(len(keys) - 1):
        t0, c0, _ = keys[i]; t1, c1, ez = keys[i + 1]
        if t <= t1:
            u = ez(seg(t, t0, t1))
            # zoom interpolado em log para sensação mais natural
            z = math.exp(lerp(math.log(c0[2]), math.log(c1[2]), u))
            return (lerp(c0[0], c1[0], u), lerp(c0[1], c1[1], u), z)
    return keys[-1][1]

# ---------- desenho de anotações (supersample 2x) ----------
SS = 2
def poly_len(pts): return sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
def poly_cut(pts, frac):
    tot = poly_len(pts) * frac; out = [pts[0]]; acc = 0
    for i in range(len(pts) - 1):
        d = math.dist(pts[i], pts[i + 1])
        if acc + d >= tot:
            u = (tot - acc) / d if d else 0
            out.append((lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u))); return out
        out.append(pts[i + 1]); acc += d
    return out
def smooth(pts, n=14):
    if len(pts) < 3: return pts
    res = []
    for i in range(len(pts) - 1):
        p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, len(pts) - 1)]
        for s in range(n):
            u = s / n
            res.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u +
                                    (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u ** 3) for j in (0, 1)))
    res.append(pts[-1]); return res
def dashed(d, pts, color, width, dash=30, gap=20, off=0.0, alpha=255):
    pts = [(x * SS, y * SS) for x, y in pts]; dash *= SS; gap *= SS; width *= SS
    period = dash + gap; pos = -(off * SS) % period - period; i = 0
    total = poly_len(pts)
    def at(s):
        s = clamp(s, 0, total); acc = 0
        for k in range(len(pts) - 1):
            dd = math.dist(pts[k], pts[k + 1])
            if acc + dd >= s:
                u = (s - acc) / dd if dd else 0
                return (lerp(pts[k][0], pts[k + 1][0], u), lerp(pts[k][1], pts[k + 1][1], u))
            acc += dd
        return pts[-1]
    s = pos
    while s < total:
        a = max(s, 0); b = min(s + dash, total)
        if b > a:
            n = max(2, int((b - a) / 6)); line = [at(a + (b - a) * j / n) for j in range(n + 1)]
            d.line(line, fill=color + (alpha,), width=int(width), joint="curve")
            for q in (line[0], line[-1]):
                d.ellipse([q[0] - width / 2, q[1] - width / 2, q[0] + width / 2, q[1] + width / 2], fill=color + (alpha,))
        s += period
def circle_pts(c, r, n=72, rot=0): return [(c[0] + r * math.cos(rot + 2 * math.pi * i / n), c[1] + r * math.sin(rot + 2 * math.pi * i / n)) for i in range(n + 1)]
def arrow_head(d, p0, p1, color, size=26, width=6):
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    for s in (-1, 1):
        q = (p1[0] - size * math.cos(ang + s * 0.5), p1[1] - size * math.sin(ang + s * 0.5))
        d.line([(p1[0] * SS, p1[1] * SS), (q[0] * SS, q[1] * SS)], fill=color + (255,), width=width * SS)
        d.ellipse([q[0] * SS - width, q[1] * SS - width, q[0] * SS + width, q[1] * SS + width], fill=color + (255,))

class Overlay:
    def __init__(self, w=W, h=H): self.w, self.h = w, h; self.im = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def shadowed(self, fn):
        # sombra suave para legibilidade
        base = Image.new("RGBA", self.im.size, (0, 0, 0, 0)); d0 = ImageDraw.Draw(base)
        fn(d0, (0, 0, 0), 2, 90); base = base.filter(ImageFilter.GaussianBlur(5 * SS / 2))
        self.im.alpha_composite(base); fn(self.d, None, 0, 255)
    def final(self): return self.im.resize((self.w, self.h), Image.LANCZOS)

def paste_rgba(base, ov, xy=(0, 0)):
    base.paste(ov, xy, ov)

# ---------- texto ----------
_font_cache = {}
def F(w, s):
    k = (w, s)
    if k not in _font_cache: _font_cache[k] = font(w, s)
    return _font_cache[k]
def parse(txt):
    toks = []; state = False
    for w in txt.split(" "):
        if not w: continue
        n = w.count("*"); toks.append((w.replace("*", ""), state or n > 0))
        if n % 2 == 1: state = not state
    return toks
def text_sprite(txt, size, maxw=840, align="center", base_w="bold", kw_w="extrabold", color=WHITE, kw_color=NUDE_L, lh=1.18):
    toks = parse(txt)
    def meas(sz):
        lines = []; cur = []; cw = 0
        for w, b in toks:
            f = F(kw_w if b else base_w, sz); ww = f.getlength(w + " ")
            if cw + ww > maxw + f.getlength(" ") and cur: lines.append(cur); cur = []; cw = 0
            cur.append((w, b, f, ww)); cw += ww
        if cur: lines.append(cur)
        return lines
    sz = size
    while True:
        lines = meas(sz)
        if max(sum(x[3] for x in l) for l in lines) <= maxw + 30 or sz < 40: break
        sz -= 4
    lhp = int(sz * lh); wpx = int(max(sum(x[3] for x in l) for l in lines)) + 80; hpx = lhp * len(lines) + 80
    spr = Image.new("RGBA", (wpx, hpx), (0, 0, 0, 0))
    sh = Image.new("RGBA", (wpx, hpx), (0, 0, 0, 0)); dd = ImageDraw.Draw(spr); ds = ImageDraw.Draw(sh)
    for li, l in enumerate(lines):
        lw = sum(x[3] for x in l); x = (wpx - lw) / 2 if align == "center" else 40; y = 40 + li * lhp
        for w, b, f, ww in l:
            ds.text((x + 2, y + 4), w, font=f, fill=(0, 0, 0, 150)); dd.text((x, y), w, font=f, fill=(NUDE_L if b else color) + (255,)); x += ww
    sh = sh.filter(ImageFilter.GaussianBlur(7)); out = Image.new("RGBA", (wpx, hpx), (0, 0, 0, 0)); out.alpha_composite(sh); out.alpha_composite(spr)
    return out
def with_alpha(spr, a):
    if a >= 0.999: return spr
    s = spr.copy(); al = s.getchannel("A").point(lambda v: int(v * a)); s.putalpha(al); return s

# ---------- legendas (script) ----------
CAPS = [
    (0.6, 2.2, "Olha a *transformação*", "hook"), (2.2, 3.4, "desse *perfil*.", "hook"),
    (3.4, 5.5, "Tudo começou com uma *cirurgia* pra regularizar o nariz.", "n"), (5.5, 7.6, "E ele ficou mais *regular*.", "n"),
    (7.6, 10.0, "Mas o *osso* voltou a crescer,", "n"), (10.0, 13.0, "e a *protuberância* voltou. Ela *me procurou*.", "n"),
    (13.0, 15.6, "Com *ácido hialurônico*, ajustamos quatro pontos.", "n"),
    (15.6, 17.6, "Regularizamos o *dorso*.", "step1"), (17.6, 19.6, "Camuflamos a *protuberância*.", "step2"),
    (19.6, 21.6, "Estruturamos a *base* do nariz.", "step3"), (21.6, 23.6, "E empinamos a *ponta*.", "step4"),
    (23.6, 25.4, "E a *transformação*? Olha só.", "big"),
    (25.4, 30.0, "Um perfil mais *harmônico*: dorso regular e ponta mais elevada.", "n"),
    (30.0, 33.4, "Antes... e *depois*. Mesma paciente, nova *história*.", "split"),
    (33.4, 38.0, "Quer a sua *transformação*? Me chama no direct.", "cta"),
]
CAP_SPR = {}
def cap_sprite(i):
    if i not in CAP_SPR:
        _, _, txt, st = CAPS[i]
        size = {"hook": 112, "big": 100, "cta": 66}.get(st, 66)
        CAP_SPR[i] = text_sprite(txt, size, maxw=880 if st != "hook" else 900, base_w="extrabold" if st in ("hook", "big") else "bold")
    return CAP_SPR[i]
CHIP_SPR = {}
def chip_sprite(n):
    if n not in CHIP_SPR:
        s = Image.new("RGBA", (150, 150), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
        d.ellipse([10, 10, 140, 140], fill=NUDE + (255,)); f = F("extrabold", 62); txt = f"0{n}"
        d.text((75, 78), txt, font=f, fill=DARK + (255,), anchor="mm"); CHIP_SPR[n] = s
    return CHIP_SPR[n]

def draw_captions(base, t):
    # gradiente inferior p/ legibilidade
    g = np.zeros((H, W, 4), np.uint8); ys = np.linspace(0, 1, H - 1150)[:, None]
    g[1150:, :, :3] = DARK; g[1150:, :, 3] = (np.clip(ys * 1.25, 0, 1) ** 1.5 * 165).astype(np.uint8)
    gi = Image.fromarray(g, "RGBA"); base.paste(gi, (0, 0), gi)
    for i, (a, b, txt, st) in enumerate(CAPS):
        if a - 0.01 <= t <= b + 0.12:
            fin = e_out(seg(t, a, a + 0.18)); fout = 1 - seg(t, b - 0.02, b + 0.1)
            al = min(fin, fout)
            if st == "split": cy = 1640
            elif st == "cta" or st == "big" or st == "hook": cy = 1330 if st != "hook" else 1300
            else: cy = 1400
            spr = cap_sprite(i); yoff = (1 - fin) * 26
            x = (W - spr.width) // 2; y = int(cy - spr.height / 2 + yoff)
            if st.startswith("step"):
                n = int(st[-1]); cs = chip_sprite(n); sc = lerp(0.6, 1, e_out(seg(t, a, a + 0.25)))
                cs = cs.resize((int(150 * 0.8 * sc), int(150 * 0.8 * sc)), Image.LANCZOS)
                base.paste(with_alpha(cs, al), ((W - cs.width) // 2, 1210 + int((1 - fin) * 20)), with_alpha(cs, al))
            base.paste(with_alpha(spr, al), (x, y), with_alpha(spr, al))
    if t >= T["end"]:
        s = text_sprite("Resultados variam de pessoa para pessoa.", 34, maxw=800, base_w="medium", color=LGRAY)
        al = e_out(seg(t, T["end"], T["end"] + 0.3)); base.paste(with_alpha(s, al), ((W - s.width) // 2, 1480), with_alpha(s, al))

# ---------- rótulos ----------
LABELS = [(0.9, 3.4, "ANTES"), (7.6, 24.9, "ANTES"), (25.4, 30.0, "DEPOIS")]
LAB_SPR = {}
def label_sprite(txt):
    if txt not in LAB_SPR:
        f = F("extrabold", 40); w = int(f.getlength(txt)) + 74; s = Image.new("RGBA", (w + 40, 110 + 40), (0, 0, 0, 0))
        sh = Image.new("RGBA", s.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([20, 24, 20 + w, 24 + 80], 40, fill=(0, 0, 0, 120))
        s.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
        d = ImageDraw.Draw(s); d.rounded_rectangle([20, 20, 20 + w, 20 + 80], 40, fill=DARK + (215,))
        d.ellipse([20 + 26, 20 + 31, 20 + 44, 20 + 49], fill=NUDE + (255,))
        d.text((20 + 56, 20 + 41), txt, font=f, fill=WHITE + (255,), anchor="lm"); LAB_SPR[txt] = s
    return LAB_SPR[txt]
def draw_label(base, txt, t, a, b, xy=(44, 236)):
    al = min(e_out(seg(t, a, a + 0.25)), 1 - seg(t, b - 0.12, b))
    if al <= 0: return
    s = with_alpha(label_sprite(txt), al); base.paste(s, (xy[0], xy[1] + int((1 - e_out(seg(t, a, a + 0.25))) * 20)), s)

# ---------- cenas ----------
def photo_scene(name, cam, t_off=0.0):
    im, mp, k = view(IM[name], cam); return im, mp, k

def apply_shake(im, t, t0, amp=14, dur=0.28):
    u = seg(t, t0, t0 + dur)
    if not (0 < u < 1): return im
    r = random.Random(int(t * 1000)); a = amp * (1 - u) ** 2
    dx, dy = r.uniform(-a, a), r.uniform(-a, a)
    return im.transform(im.size, Image.AFFINE, (1, 0, -dx, 0, 1, -dy), resample=Image.BILINEAR)

def flash(im, amp):
    if amp <= 0: return im
    return Image.blend(im, Image.new("RGB", im.size, (255, 255, 255)), clamp(amp))

def glitch(im, amt, seed):
    a = np.array(im); r = random.Random(seed)
    dx = int(30 * amt)
    a2 = a.copy(); a2[:, :, 0] = np.roll(a[:, :, 0], dx, 1); a2[:, :, 2] = np.roll(a[:, :, 2], -dx, 1)
    for _ in range(int(8 * amt) + 1):
        y0 = r.randint(0, H - 90); hh = r.randint(20, 90); sh = r.randint(-70, 70)
        a2[y0:y0 + hh] = np.roll(a2[y0:y0 + hh], sh, 1)
    return Image.fromarray(a2)

def vignette_mask(strength, center=(540, 900), rx=520, ry=640):
    yy, xx = np.mgrid[0:H:4, 0:W:4]
    d = np.sqrt(((xx - center[0]) / rx) ** 2 + ((yy - center[1]) / ry) ** 2)
    m = np.clip(d - 0.55, 0, 1) ** 1.3 * strength
    return Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)
def darken(im, mask): return Image.composite(Image.new("RGB", im.size, DARK), im, mask)

def bg_gradient():
    a = np.zeros((H, W, 3), np.uint8); t = np.linspace(0, 1, H)[:, None]
    for c in range(3): a[:, :, c] = (DARK[c] * (1 - t) + GRAPH[c] * t * 0.9).astype(np.uint8)
    return Image.fromarray(a)
BG = bg_gradient()

def round_mask(w, h, r):
    m = Image.new("L", (w * 2, h * 2), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 2 - 1, h * 2 - 1], r * 2, fill=255); return m.resize((w, h), Image.LANCZOS)

def card_img(key):
    cw = 960; im = CARD[key]; ch = int(cw * im.height / im.width)
    c = im.resize((cw, ch), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2.2, percent=90, threshold=2))
    return c

def cards_scene(t):
    base = BG.copy(); x = 60; y = 300
    def put(key, dx, dy, scale=1.0):
        c = card_img(key); m = round_mask(c.width, c.height, 38)
        sh = Image.new("RGBA", (c.width + 120, c.height + 120), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([60, 70, 60 + c.width, 70 + c.height], 38, fill=(0, 0, 0, 170))
        sh = sh.filter(ImageFilter.GaussianBlur(26)); base.paste(sh, (x + dx - 60, y + dy - 60), sh)
        base.paste(c, (x + dx, y + dy), m)
    # pré-cirurgia
    u1 = e_out(seg(t, T["hist"], T["hist"] + 0.4)); zoom1 = lerp(1.0, 1.04, seg(t, T["hist"], T["hist2"]))
    out1 = e_io(seg(t, T["hist2"] - 0.05, T["hist2"] + 0.3))
    if t < T["hist2"] + 0.35: put("pre", int(lerp(1100, 0, u1) - 1100 * out1), 0)
    u2 = e_out(seg(t, T["hist2"] - 0.05, T["hist2"] + 0.35))
    if t >= T["hist2"] - 0.05: put("pos", int(lerp(1100, 0, u2)), 0)
    return base

def tens_fx(im, t):
    u = seg(t, T["tens"], T["wipe"])
    if u > 0:
        im = darken(im, vignette_mask(0.9 * e_io(u), center=(700, 930)))
        im = im.filter(ImageFilter.GaussianBlur(7 * e_io(u)))
    return im

def antes_cam_end():  # câmera final do 'antes' perfil (alinhada ao 'depois')
    return anchor("antes_perfil", (690, 850), 1.28)
def depois_cam_start(): return anchor("depois_perfil", (690, 850), 1.28)

STEPS = ["", "dorso", "hump", "base", "ponta"]

def antes_perfil_scene(t):
    # câmera
    K = [(T["cut"], anchor("antes_perfil", (610, 930), 1.12), e_io),
         (T["prob"] - 0.01, anchor("antes_perfil", (690, 860), 1.8), e_io)]
    if t < T["hist"] + 0.2 and t >= T["cut"]:
        cam = keys_cam(K, t); im, mp, k = view(IM["antes_perfil"], cam); return im, mp, k
    # problema
    if T["prob"] <= t < T["obl"]:
        K = [(T["prob"], anchor("antes_perfil", (690, 860), 1.55), e_io), (T["obl"], anchor("antes_perfil", (700, 840), 2.1), e_io)]
        cam = keys_cam(K, t); return view(IM["antes_perfil"], cam)
    # plano + passos
    K = [(T["plan"], anchor("antes_perfil", (600, 900), 1.2), e_io), (T["s1"] - 0.0, anchor("antes_perfil", (620, 900), 1.5), e_io),
         (T["s1"] + 0.5, (840, 1290, 2.3), e_io), (T["s2"], (840, 1290, 2.3), e_io),
         (T["s2"] + 0.5, (HUMP_A[0] + 30, HUMP_A[1] + 8, 3.0), e_io), (T["s3"], (HUMP_A[0] + 30, HUMP_A[1] + 8, 3.0), e_io),
         (T["s3"] + 0.5, (840, 1440, 2.7), e_io), (T["s4"], (840, 1440, 2.7), e_io),
         (T["s4"] + 0.5, (930, 1380, 2.7), e_io), (T["tens"], (930, 1380, 2.7), e_io),
         (T["wipe"], antes_cam_end(), e_io5)]
    cam = keys_cam(K, t); return view(IM["antes_perfil"], cam)

def geometry_antes(t, mp, k):
    ov = Overlay(); off = t * 40
    def dorsum(d, sh, w, al, prog=1.0, color=WHITE):
        pts = [mp(p) for p in smooth(DORSO_A)]; pts = poly_cut(pts, prog)
        dashed(d, pts, sh or color, w, dash=30, gap=18, off=off, alpha=al)
    # problema: contorno do dorso + círculo na protuberância + inset
    if T["prob"] <= t < T["obl"]:
        prog = e_io(seg(t, T["prob"] + 0.3, T["prob"] + 2.0))
        ov.shadowed(lambda d, sh, o, al: dorsum(d, sh, 7, al, prog))
        if t > T["prob"] + 1.9:
            c = mp(HUMP_A); pulse = 1 + 0.05 * math.sin((t - T["prob"]) * 7); r = 54 * k * 0.55 * pulse
            ov.shadowed(lambda d, sh, o, al: dashed(d, circle_pts(c, r, rot=t * 1.2), sh or NUDE_L, 7, dash=22, gap=14, alpha=al))
    # passos
    if T["plan"] <= t < T["tens"]:
        if T["s1"] <= t < T["s2"]:
            prog = e_io(seg(t, T["s1"] + 0.3, T["s1"] + 1.4))
            ov.shadowed(lambda d, sh, o, al: dorsum(d, sh, 7, al, prog))
            if prog > 0.9:
                a = mp((945, 1292)); b = mp((905, 1330))
                # setas apontando p/ dorso regularizado
        if T["s2"] <= t < T["s3"]:
            c = mp(HUMP_A); u = e_out(seg(t, T["s2"] + 0.3, T["s2"] + 0.9)); pulse = 1 + 0.05 * math.sin(t * 8)
            ov.shadowed(lambda d, sh, o, al: dashed(d, circle_pts(c, 60 * k * 0.55 * u * pulse, rot=t), sh or NUDE_L, 7, dash=22, gap=14, alpha=al))
            ov.shadowed(lambda d, sh, o, al: dorsum(d, sh, 5, int(al * 0.7), 1.0))
        if T["s3"] <= t < T["s4"]:
            u = e_out(seg(t, T["s3"] + 0.3, T["s3"] + 1.1))
            for i, (x, y) in enumerate([(790, 1500), (835, 1500), (880, 1495)]):
                p0 = mp((x, y + 40)); p1 = mp((x, y + 40 - 70 * u))
                ov.shadowed(lambda d, sh, o, al, p0=p0, p1=p1: (dashed(d, [p0, p1], sh or NUDE_L, 7, dash=16, gap=10, alpha=al), arrow_head(d, p0, p1, sh or NUDE_L, 26, 7) if u > 0.95 else None))
        if T["s4"] <= t < T["tens"]:
            u = e_out(seg(t, T["s4"] + 0.3, T["s4"] + 1.1))
            arc = [(935, 1425), (960, 1405), (968, 1372), (958, 1338)]
            pts = poly_cut([mp(p) for p in smooth(arc)], u)
            ov.shadowed(lambda d, sh, o, al: (dashed(d, pts, sh or NUDE_L, 8, dash=18, gap=10, alpha=al), arrow_head(d, pts[-2], pts[-1], sh or NUDE_L, 30, 8) if u > 0.97 else None))
    return ov

def inset(t, base):
    # lupa da protuberância (7,6–10,8)
    a = T["prob"] + 1.9; b = T["obl"]
    if not (a <= t < b): return
    u = e_out(seg(t, a, a + 0.35)); out = 1 - seg(t, b - 0.2, b)
    al = min(u, out); s = 470; src, mp2, k2 = view_crop(IM["antes_perfil"], (HUMP_A[0] + 40, HUMP_A[1] + 20), 330, s)
    ov = Overlay(s, s)
    ov.shadowed(lambda d, sh, o, al_: dashed(d, [mp2(p) for p in smooth(DORSO_A)], sh or WHITE, 6, dash=26, gap=16, off=t * 40, alpha=al_))
    c = mp2(HUMP_A); ov.shadowed(lambda d, sh, o, al_: dashed(d, circle_pts(c, 62, rot=t), sh or NUDE_L, 6, dash=20, gap=12, alpha=al_))
    spr = src.copy().convert("RGBA"); spr.alpha_composite(ov.final()); m = round_mask(s, s, 44)
    card = Image.new("RGBA", (s + 40, s + 40), (0, 0, 0, 0)); ImageDraw.Draw(card).rounded_rectangle([20, 20, 20 + s, 20 + s], 44, fill=WHITE + (255,))
    sh = Image.new("RGBA", (s + 160, s + 160), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([80, 90, 80 + s, 90 + s], 44, fill=(0, 0, 0, 170)); sh = sh.filter(ImageFilter.GaussianBlur(20))
    sc = lerp(0.82, 1.0, u); pos = (44, 330)
    big = Image.new("RGBA", (s + 160, s + 160), (0, 0, 0, 0)); big.alpha_composite(sh)
    big.alpha_composite(card, (60, 60)); inner = Image.new("RGBA", (s, s)); inner.paste(spr, (0, 0), m); big.alpha_composite(inner.resize((s - 12, s - 12), Image.LANCZOS), (80 + 6, 80 + 6))
    # recorta arredondado novamente (borda)
    big = big.resize((int(big.width * sc), int(big.height * sc)), Image.LANCZOS)
    big = with_alpha(big, al); base.paste(big, (pos[0] - 80, pos[1] - 80), big)

def view_crop(img, c, wsrc, s):
    x0 = clamp(c[0] - wsrc / 2, 0, img.width - wsrc); y0 = clamp(c[1] - wsrc / 2, 0, img.height - wsrc)
    im = img.resize((s, s), Image.BICUBIC, box=(x0, y0, x0 + wsrc, y0 + wsrc)); k = s / wsrc
    return im, (lambda p: ((p[0] - x0) * k, (p[1] - y0) * k)), k

def spotlight(im, mp, c, rx, ry, strength=0.55):
    cx, cy = mp(c)
    yy, xx = np.mgrid[0:H:4, 0:W:4]; d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    m = np.clip((d - 0.8) * 1.6, 0, 1) * strength
    return darken(im, Image.fromarray((m * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR))

def obl_scene(name, t, a, b, z0, z1, spot=True):
    u = e_io(seg(t, a, b)); sx = lerp(560, 600, u)
    cam = anchor(name, (sx, 820), lerp(z0, z1, u)); im, mp, k = view(IM[name], cam)
    if spot: im = spotlight(im, mp, TIP[name], 520, 560, 0.5)
    return im, mp, k

def whip(prev, nxt, u, direction=-1):
    """transição por varredura lateral com desfoque de movimento"""
    e = e_io5(u); off = int(W * e)
    canvas = Image.new("RGB", (W, H)); canvas.paste(prev, (direction * off, 0)); canvas.paste(nxt, (direction * off - direction * W, 0))
    blur = math.sin(math.pi * clamp(u)) * 26
    if blur > 1: canvas = canvas.filter(ImageFilter.GaussianBlur(blur))
    return canvas

def split_scene(t):
    # tela dividida sincronizada (perfil -> oblíquo)
    sw, sh_ = W, H // 2
    def half(name, z, ax):
        tx, ty = TIP[name]; w = 1448 / z; h = w * sh_ / sw
        cx = tx - (ax - sw / 2) / sw * w; cy = ty - (370 - sh_ / 2) / sh_ * h
        return view(IM[name], (cx, cy, z), sw, sh_)[0]
    u = e_io(seg(t, T["split"], T["cta"]))
    if t < T["split2"]:
        z = lerp(1.7, 1.95, u); top = half("antes_perfil", z, 650); bot = half("depois_perfil", z, 650)
    else:
        z = lerp(1.35, 1.6, u); top = half("antes_obl", z, 430); bot = half("depois_obl", z, 430)
    im = Image.new("RGB", (W, H)); im.paste(top, (0, 0)); im.paste(bot, (0, H // 2))
    return im

def cta_scene(t):
    cam = anchor("depois_perfil", (700, 800), lerp(1.3, 1.55, e_io(seg(t, T["cta"], T["end"] + 1.5))))
    im, mp, k = view(IM["depois_perfil"], cam)
    return darken(im, vignette_mask(0.55 * e_out(seg(t, T["cta"], T["cta"] + 0.5)), center=(660, 840)))

# ---------- composição principal ----------
def scene(t):
    """retorna imagem base (sem legendas)"""
    # 0 – 0,6  glitch do DEPOIS (teaser)
    if t < T["cut"]:
        cam = anchor("depois_perfil", (650, 860), lerp(1.2, 1.5, e_out(t / T["cut"]))); im, mp, k = view(IM["depois_perfil"], cam)
        u = seg(t, 0.28, T["cut"]); im = glitch(im, 0.15 + 0.85 * u, int(t * 100))
        return im
    # 0,6 – 3,4  gancho: ANTES (impacto)
    if T["cut"] <= t < T["hist"]:
        im, mp, k = antes_perfil_scene(t); im = apply_shake(im, t, T["cut"], 18, 0.3)
        im = flash(im, 0.9 * (1 - seg(t, T["cut"], T["cut"] + 0.22))); im = darken(im, vignette_mask(0.45, (680, 900)))
        return im
    # 3,4 – 7,6  histórico (cartões)
    if T["hist"] <= t < T["prob"]:
        im = cards_scene(t)
        # sai para o perfil (whip)
        if t >= T["prob"] - 0.3:
            nxt, _, _ = antes_perfil_scene(T["prob"]); im = whip(im, nxt, seg(t, T["prob"] - 0.3, T["prob"]), -1)
        return im
    # 7,6 – 10,8  problema
    if T["prob"] <= t < T["obl"]:
        im, mp, k = antes_perfil_scene(t); ov = geometry_antes(t, mp, k); paste_rgba(im, ov.final())
        if t >= T["obl"] - 0.3:
            n2, _, _ = obl_scene("antes_obl", T["obl"], T["obl"], T["plan"], 1.25, 1.6); im = whip(im, n2, seg(t, T["obl"] - 0.3, T["obl"]), -1)
        return im
    # 10,8 – 13,0 oblíquo (zoom focus)
    if T["obl"] <= t < T["plan"]:
        im, mp, k = obl_scene("antes_obl", t, T["obl"], T["plan"], 1.25, 1.6)
        if t >= T["plan"] - 0.3:
            n2, _, _ = antes_perfil_scene(T["plan"]); im = whip(im, n2, seg(t, T["plan"] - 0.3, T["plan"]), 1)
        return im
    # 13,0 – 23,6 procedimento
    if T["plan"] <= t < T["tens"]:
        im, mp, k = antes_perfil_scene(t); ov = geometry_antes(t, mp, k); paste_rgba(im, ov.final())
        for s_ in ("s1", "s2", "s3", "s4"):
            if t - T[s_] < 0.0 < 1: pass
        return im
    # 23,6 – 25,4 tensão + cortina
    if T["tens"] <= t < T["rev"]:
        a, mpa, ka = antes_perfil_scene(min(t, T["wipe"] - 0.001)); a = tens_fx(a, t)
        if t < T["wipe"]: return a
        d_, _, _ = view(IM["depois_perfil"], depois_cam_start())
        u = e_io(seg(t, T["wipe"], T["rev"])); x = int(lerp(-30, W + 30, u))
        out = a.copy(); out.paste(d_.crop((0, 0, max(x, 0), H)), (0, 0))
        ln = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(ln).rectangle([x - 3, 0, x + 3, H], fill=WHITE + (255,))
        glow = ln.filter(ImageFilter.GaussianBlur(14)); out.paste(glow, (0, 0), glow); out.paste(ln, (0, 0), ln)
        return out
    # 25,4 – 28,0 revelação (depois perfil) + linha limpa
    if T["rev"] <= t < T["obl2"]:
        u = e_out(seg(t, T["rev"], T["rev"] + 0.5)); z = lerp(1.55, 1.2, u) if t < T["rev"] + 0.9 else lerp(1.2, 1.38, seg(t, T["rev"] + 0.9, T["obl2"]))
        cam = anchor("depois_perfil", (690, 850), z); im, mp, k = view(IM["depois_perfil"], cam)
        im = apply_shake(im, t, T["rev"], 16, 0.3)
        pr = e_io(seg(t, T["rev"] + 0.3, T["rev"] + 1.6)); ov = Overlay()
        ov.shadowed(lambda d, sh, o, al: dashed(d, poly_cut([mp(p) for p in smooth(DORSO_D)], pr), sh or NUDE_L, 7, dash=34, gap=0.001, alpha=al))
        paste_rgba(im, ov.final())
        im = flash(im, 0.85 * (1 - seg(t, T["rev"], T["rev"] + 0.25)))
        if t >= T["obl2"] - 0.3:
            n2, _, _ = obl_scene("depois_obl", T["obl2"], T["obl2"], T["split"], 1.25, 1.6); im = whip(im, n2, seg(t, T["obl2"] - 0.3, T["obl2"]), -1)
        return im
    # 28,0 – 30,0 depois oblíquo
    if T["obl2"] <= t < T["split"]:
        im, mp, k = obl_scene("depois_obl", t, T["obl2"], T["split"], 1.25, 1.6)
        if t >= T["split"] - 0.2:
            n2 = split_scene(T["split"]); im = whip(im, n2, seg(t, T["split"] - 0.2, T["split"]), 1)
        return im
    # 30,0 – 33,4 tela dividida
    if T["split"] <= t < T["cta"]:
        im = split_scene(t); ImageDraw.Draw(im).rectangle([0, H // 2 - 3, W, H // 2 + 3], fill=NUDE)
        if abs(t - T["split2"]) < 0.12: im = flash(im, 0.5 * (1 - abs(t - T["split2"]) / 0.12))
        return im
    # 33,4 – fim
    im = cta_scene(t)
    k_ = 0.8 * e_out(seg(t, T["end"], T["end"] + 0.4))
    if k_ > 0: im = Image.blend(im, Image.new("RGB", (W, H), DARK), k_)
    f = seg(t, DUR - 0.6, DUR)
    if f > 0: im = Image.blend(im, Image.new("RGB", (W, H), DARK), f)
    return im

def labels(im, t):
    if t < T["hist"] and t >= 0.9: draw_label(im, "ANTES", t, 0.9, 3.4)
    elif T["hist"] <= t < T["hist2"]: draw_label(im, "PRÉ-CIRURGIA", t, T["hist"] + 0.15, T["hist2"], (60, 230))
    elif T["hist2"] <= t < T["prob"]: draw_label(im, "PÓS-CIRURGIA", t, T["hist2"] + 0.1, T["prob"] - 0.2, (60, 230))
    elif T["prob"] <= t < T["rev"]:
        if t >= T["tens"] and t >= T["wipe"] + 0.2: pass
        else: draw_label(im, "ANTES", t, T["prob"] + 0.1, T["tens"] + 1.3)
    if T["rev"] + 0.1 <= t < T["split"]: draw_label(im, "DEPOIS", t, T["rev"] + 0.1, T["split"] - 0.1)
    if T["split"] <= t < T["cta"]:
        draw_label(im, "ANTES", t, T["split"] + 0.1, T["cta"] - 0.1, (44, 40)); draw_label(im, "DEPOIS", t, T["split"] + 0.1, T["cta"] - 0.1, (44, H // 2 + 40))

HANDLE = "@moisespersin"
def handle_overlay(im, t):
    if T["cta"] + 0.5 <= t < T["end"]:
        al = min(e_out(seg(t, T["cta"] + 0.5, T["cta"] + 0.9)), 1 - seg(t, T["end"] - 0.1, T["end"]))
        sp = text_sprite(HANDLE, 54, maxw=900, base_w="extrabold", color=NUDE_L); sp = with_alpha(sp, al)
        im.paste(sp, ((W - sp.width) // 2, 1480), sp)
    if t >= T["end"]:
        al = e_out(seg(t, T["end"] + 0.1, T["end"] + 0.5))
        sp = text_sprite(HANDLE, 92, maxw=960, base_w="extrabold", color=WHITE); sp = with_alpha(sp, al)
        im.paste(sp, ((W - sp.width) // 2, 880 - int((1 - al) * -20)), sp)
        ln = Image.new("RGBA", (240, 8), NUDE + (int(255 * al),)); im.paste(ln, ((W - 240) // 2, 1085), ln)

def frame(t, captions):
    im = scene(t)
    if t >= T["tens"] and t < T["rev"] and t >= T["wipe"] + 0.0: pass
    inset(t, im); labels(im, t); handle_overlay(im, t)
    clean = im
    if not captions: return clean
    cap = clean.convert("RGBA"); draw_captions(cap, t); return cap.convert("RGB")

# ---------- áudio ----------
def build_audio(path_mix):
    tr = sfx.Track(DUR + 1.0)
    A = tr.add
    A(0.0, sfx.whoosh(0.65, rising=True, level=0.5)); A(0.45, sfx.glitch(0.2, 0.35))
    A(T["cut"], sfx.impact(0.95)); A(T["cut"] + 0.02, sfx.shutter(0.35))
    A(T["hist"] - 0.15, sfx.whoosh(0.45, True, 0.5)); A(T["hist"] + 0.2, sfx.pop(0.45))
    A(T["hist2"] - 0.2, sfx.whoosh(0.4, True, 0.5)); A(T["hist2"] + 0.1, sfx.pop(0.45))
    A(T["prob"] - 0.3, sfx.whoosh(0.4, False, 0.5)); A(T["prob"], sfx.impact(0.5, 0.8))
    A(T["prob"] + 0.3, sfx.draw(1.7, 0.3)); A(T["prob"] + 1.9, sfx.pop(0.5)); A(T["prob"] + 1.95, sfx.sparkle(0.18))
    A(T["obl"] - 0.3, sfx.whoosh(0.4, True, 0.5))
    A(T["plan"] - 0.3, sfx.whoosh(0.4, False, 0.5)); A(T["plan"] + 0.1, sfx.pop(0.35))
    for i, s_ in enumerate(("s1", "s2", "s3", "s4")):
        A(T[s_] - 0.05, sfx.whoosh(0.35, True, 0.35)); A(T[s_] + 0.02, sfx.tick(0.55)); A(T[s_] + 0.3, sfx.draw(0.8, 0.25))
    A(T["tens"] - 0.1, sfx.riser(T["rev"] - T["tens"] + 0.1, 0.55))
    A(T["wipe"], sfx.whoosh(0.5, True, 0.55))
    A(T["rev"], sfx.impact(1.0)); A(T["rev"] + 0.0, sfx.shutter(0.7)); A(T["rev"] + 0.1, sfx.sparkle(0.35)); A(T["rev"] + 0.5, sfx.ding(0.25))
    A(T["obl2"] - 0.3, sfx.whoosh(0.45, True, 0.5))
    A(T["split"] - 0.2, sfx.whoosh(0.4, False, 0.5)); A(T["split"] + 0.05, sfx.pop(0.5))
    A(T["split2"] - 0.1, sfx.whoosh(0.35, True, 0.4)); A(T["split2"], sfx.tick(0.5))
    A(T["cta"] - 0.05, sfx.pop(0.45)); A(T["cta"], sfx.ding(0.35))
    A(T["end"] - 0.2, sfx.whoosh(0.7, False, 0.35))
    tr.save(path_mix, 0.7)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if ONLY is not None:
        frame(ONLY, False).save(os.path.join(OUT, f"t{ONLY:05.2f}_clean.jpg"), quality=88)
        frame(ONLY, True).save(os.path.join(OUT, f"t{ONLY:05.2f}_cap.jpg"), quality=88)
        sys.exit(0)
    wav = os.path.join(OUT, "sfx_mix.wav"); build_audio(wav)
    n = int(DUR * FPS)
    procs = {}
    for name, cap in (("sem_legendas", False), ("com_legendas", True)):
        out = os.path.join(OUT, f"video_{name}.mp4")
        procs[name] = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                                        "-i", wav, "-t", str(DUR), "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
                                        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for i in range(n):
        t = i / FPS
        for name, cap in (("sem_legendas", False), ("com_legendas", True)):
            procs[name].stdin.write(frame(t, cap).tobytes())
        if i % 60 == 0: print(f"{i}/{n}", flush=True)
    for p in procs.values(): p.stdin.close(); p.wait()
    print("OK")

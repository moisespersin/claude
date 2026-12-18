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
DUR = 47.3

# ---------- paleta (cinzas = prioridade; nude = detalhes; sem azul) ----------
DARK = (31, 34, 40); GRAPH = (69, 73, 83); GRAY = (145, 152, 160)
LGRAY = (199, 205, 211); WHITE = (237, 240, 240); NUDE_L = WHITE; NUDE = LGRAY   # (nude removido: apenas cinzas)

def font(w, size):
    return ImageFont.truetype(os.path.join(FONTS, f"manrope-{w}.ttf"), size)

# ---------- linha do tempo ----------
T = dict(hist=6.0, hist2=8.4, prob=11.0, plan=17.0, s1=20.0, s2=22.3, s3=24.6, s4=26.9, tens=29.2,
         wipe=30.6, rev=31.6, obl2=34.6, split=37.0, split2=39.0, cta=41.0, end=46.0)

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
def text_sprite(txt, size, maxw=840, align="center", base_w="regular", kw_w="bold", color=WHITE, kw_color=WHITE, lh=1.02):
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
            dd.text((x, y), w, font=f, fill=(kw_color if b else color) + (255,)); x += ww
    out = spr
    return out
def with_alpha(spr, a):
    if a >= 0.999: return spr
    s = spr.copy(); al = s.getchannel("A").point(lambda v: int(v * a)); s.putalpha(al); return s

# ---------- legendas (script) ----------
# zona: "A" = base (pescoço/roupa, texto claro) · "R"+y = coluna na parede à direita (texto grafite) · "L"+y = coluna à esquerda (texto claro)
CAPS = [
    (0.5, 3.0, "Olha como estava esse *perfil*", "hook", "R520"), (3.0, 6.0, "e a *história* por trás dele.", "hook", "L560"),
    (6.0, 8.6, "Tudo começou com uma *cirurgia* pra regularizar o nariz.", "n", "A"), (8.6, 11.0, "E ele ficou mais *regular*.", "n", "A"),
    (11.0, 13.8, "Mas o *osso* voltou a crescer,", "n", "A"), (13.8, 17.0, "e a *protuberância* voltou. Ela *me procurou*.", "n", "R560"),
    (17.0, 20.0, "Com *ácido hialurônico*, ajustamos quatro pontos.", "n", "R520"),
    (20.0, 22.3, "Regularizamos o *dorso*.", "step1", "R520"), (22.3, 24.6, "Camuflamos a *protuberância*.", "step2", "R430"),
    (24.6, 26.9, "Estruturamos a *base* do nariz.", "step3", "R520"), (26.9, 29.2, "E empinamos a *ponta*.", "step4", "R1250"),
    (29.2, 31.6, "E a *transformação*? Olha só.", "big", "A"),
    (31.6, 34.6, "Um perfil mais *harmônico*,", "n", "A"), (34.6, 37.0, "dorso regular e ponta mais elevada.", "n", "L560"),
    (37.0, 39.0, "Antes... e *depois*.", "n", "R620"), (39.0, 41.0, "Mesma paciente, nova *história*.", "n", "L1730"),
    (41.0, 43.8, "Se o seu nariz ainda te *incomoda* no espelho,", "n", "A"), (43.8, 46.0, "vamos *conversar*?", "n", "R520"),
]
CAP_SPR = {}
def zone_of(z): return z[0], (int(z[1:]) if len(z) > 1 else None)
def cap_sprite(i):
    if i not in CAP_SPR:
        _, _, txt, st, z = CAPS[i]; zk, _ = zone_of(z)
        if zk == "A": size, mw, al, col = ({"big": 84}.get(st, 60)), 860, "center", WHITE
        elif zk == "R": size, mw, al, col = 54, 315, "left", DARK
        else: size, mw, al, col = 54, 340, "left", WHITE
        if st == "hook": size += 8
        CAP_SPR[i] = text_sprite(txt, size, maxw=mw, align=al, color=col, kw_color=col)
    return CAP_SPR[i]
CHIP_SPR = {}
def chip_sprite(n, dark=True):
    k = (n, dark)
    if k not in CHIP_SPR:
        s = Image.new("RGBA", (150, 150), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
        d.ellipse([10, 10, 140, 140], fill=(DARK if dark else LGRAY) + (255,)); d.text((75, 78), f"0{n}", font=F("bold", 62), fill=(WHITE if dark else DARK) + (255,), anchor="mm")
        CHIP_SPR[k] = s.resize((104, 104), Image.LANCZOS)
    return CHIP_SPR[k]

def draw_captions(cv, t):
    for i, (a, b, txt, st, z) in enumerate(CAPS):
        if not (a - 0.01 <= t <= b + 0.15): continue
        fin = e_out(seg(t, a + 0.08, a + 0.5)); fout = 1 - seg(t, b - 0.08, b + 0.1)
        al = min(fin, fout)
        if al <= 0: continue
        zk, yc = zone_of(z); spr = cap_sprite(i); block = spr.height - 80; yoff = int((1 - fin) * 14)
        if zk == "A": x = (W - spr.width) // 2; cy = 1470
        elif zk == "R": x = 745 - 40; cy = yc
        else: x = 40 - 40; cy = yc
        y = int(cy - spr.height / 2 + yoff)
        if st.startswith("step"):
            cs = with_alpha(chip_sprite(int(st[-1]), dark=(zk == "R")), al)
            cx = (W - cs.width) // 2 if zk == "A" else (x + 40)
            cv.paste(cs, (cx, int(cy - block / 2 - 14 - cs.height + yoff)), cs)
        sp = with_alpha(spr, al); cv.paste(sp, (x, y), sp)
    if t >= T["end"]:
        s = text_sprite("Resultados variam de pessoa para pessoa.", 32, maxw=800, base_w="regular", color=WHITE)
        al = e_out(seg(t, T["end"], T["end"] + 0.4)); sp = with_alpha(s, al); cv.paste(sp, ((W - s.width) // 2, 1840), sp)

# ---------- rótulos (coordenadas da janela da foto) ----------
LAB_SPR = {}
def label_sprite(txt):
    if txt not in LAB_SPR:
        f = F("bold", 40); w = int(f.getlength(txt)) + 74; s = Image.new("RGBA", (w + 40, 150), (0, 0, 0, 0))
        d = ImageDraw.Draw(s); d.rounded_rectangle([20, 20, 20 + w, 100], 40, fill=DARK + (215,))
        d.ellipse([46, 51, 64, 69], fill=LGRAY + (255,)); d.text((76, 61), txt, font=f, fill=WHITE + (255,), anchor="lm"); LAB_SPR[txt] = s
    return LAB_SPR[txt]
def draw_label(base, txt, t, a, b, xy=(30, 226)):
    u = e_out(seg(t, a, a + 0.4)); al = min(u, 1 - seg(t, b - 0.25, b))
    if al <= 0: return
    s = with_alpha(label_sprite(txt), al); base.paste(s, (xy[0], xy[1] + int((1 - u) * 14)), s)
def labels(win, t):
    if 0.4 <= t < T["hist"]: draw_label(win, "ANTES", t, 0.4, T["hist"] - 0.3)
    if T["hist"] <= t < T["hist2"]: draw_label(win, "PRÉ-CIRURGIA", t, T["hist"] + 0.4, T["hist2"] - 0.1)
    if T["hist2"] <= t < T["prob"]: draw_label(win, "PÓS-CIRURGIA", t, T["hist2"] + 0.5, T["prob"] - 0.3)
    if T["prob"] <= t < T["rev"]: draw_label(win, "ANTES", t, T["prob"] + 0.4, T["wipe"] + 0.3)
    if T["rev"] <= t < T["split"]: draw_label(win, "DEPOIS", t, T["rev"] + 0.5, T["split"] - 0.3)
    if T["split"] <= t < T["cta"]:
        draw_label(win, "ANTES", t, T["split"] + 0.3, T["cta"] - 0.3); draw_label(win, "DEPOIS", t, T["split"] + 0.3, T["cta"] - 0.3, (30, H // 2 + 20))

# ---------- efeitos de imagem ----------
def vignette_mask(strength, center=(540, 900), rx=520, ry=640):
    yy, xx = np.mgrid[0:H:4, 0:W:4]
    d = np.sqrt(((xx - center[0]) / rx) ** 2 + ((yy - center[1]) / ry) ** 2)
    return Image.fromarray((np.clip(np.clip(d - 0.55, 0, 1) ** 1.3 * strength, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)
def darken(im, mask): return Image.composite(Image.new("RGB", im.size, DARK), im, mask)
def flash(im, amp): return im if amp <= 0 else Image.blend(im, Image.new("RGB", im.size, (255, 255, 255)), clamp(amp))
def bg_gradient():
    a = np.zeros((H, W, 3), np.uint8); t = np.linspace(0, 1, H)[:, None]
    for c in range(3): a[:, :, c] = (DARK[c] * (1 - t) + GRAPH[c] * t * 0.9).astype(np.uint8)
    return Image.fromarray(a)
BG = bg_gradient()
def round_mask(w, h, r):
    m = Image.new("L", (w * 2, h * 2), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 2 - 1, h * 2 - 1], r * 2, fill=255); return m.resize((w, h), Image.LANCZOS)
def card_img(key):
    cw = 960; im = CARD[key]; ch = int(cw * im.height / im.width)
    return im.resize((cw, ch), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2.2, percent=90, threshold=2))
def view_crop(img, c, wsrc, s):
    x0 = clamp(c[0] - wsrc / 2, 0, img.width - wsrc); y0 = clamp(c[1] - wsrc / 2, 0, img.height - wsrc)
    im = img.resize((s, s), Image.BICUBIC, box=(x0, y0, x0 + wsrc, y0 + wsrc)); k = s / wsrc
    return im, (lambda p: ((p[0] - x0) * k, (p[1] - y0) * k)), k
def spotlight(im, mp, c, rx, ry, strength=0.5):
    cx, cy = mp(c); yy, xx = np.mgrid[0:H:4, 0:W:4]; d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    return darken(im, Image.fromarray((np.clip((d - 0.8) * 1.6, 0, 1) * strength * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR))

def obl_view(name, t, a, b, z0, z1, spot=True):
    u = e_io(seg(t, a, b)); cam = anchor(name, (lerp(560, 600, u), 880), lerp(z0, z1, u)); im, mp, k = view(IM[name], cam)
    if spot: im = spotlight(im, mp, TIP[name], 520, 560, 0.45)
    return im

# ---------- segmentos (cenas) ----------
def seg_hook(t):
    cam = keys_cam([(0, anchor("antes_perfil", (610, 930), 1.12), e_io), (4.5, anchor("antes_perfil", (660, 890), 1.42), e_io)], t)
    im = view(IM["antes_perfil"], cam)[0]
    if t >= 3.0:
        o = obl_view("antes_obl", t, 3.0, T["hist"], 1.15, 1.4); im = Image.blend(im, o, e_io(seg(t, 3.0, 3.9)))
    return im

def blur_bg(key):
    im = CARD[key]; sc = max(W / im.width, H / im.height); w, h = int(im.width * sc) + 2, int(im.height * sc) + 2
    big = im.resize((w, h), Image.BICUBIC).crop(((w - W) // 2, (h - H) // 2, (w - W) // 2 + W, (h - H) // 2 + H)).filter(ImageFilter.GaussianBlur(38))
    return Image.blend(big, Image.new("RGB", (W, H), DARK), 0.28)
BLUR = {k: blur_bg(k) for k in ("pre", "pos")}
def seg_cards(t):
    u = e_io(seg(t, T["hist2"] - 0.1, T["hist2"] + 0.7)); base = Image.blend(BLUR["pre"], BLUR["pos"], u); x, y = 60, 300
    def put(key, dx):
        c = card_img(key); m = round_mask(c.width, c.height, 38)
        sh = Image.new("RGBA", (c.width + 120, c.height + 120), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([60, 70, 60 + c.width, 70 + c.height], 38, fill=(0, 0, 0, 120))
        sh = sh.filter(ImageFilter.GaussianBlur(26)); base.paste(sh, (x + dx - 60, y - 60), sh); base.paste(c, (x + dx, y), m)
    if u < 1: put("pre", int(-1100 * u))
    if u > 0: put("pos", int(1100 * (1 - u)))
    return base

def geo_dorsum(ov, mp, t, prog, w=7, al_mul=1.0):
    pts = poly_cut([mp(p) for p in smooth(DORSO_A)], prog)
    ov.shadowed(lambda d, sh, o, al: dashed(d, pts, sh or WHITE, w, dash=30, gap=18, off=t * 30, alpha=int(al * al_mul)))
def geo_ring(ov, mp, k, t, r, c=HUMP_A):
    cc = mp(c); ov.shadowed(lambda d, sh, o, al: dashed(d, circle_pts(cc, r * k * 0.55, rot=t * 0.8), sh or LGRAY, 7, dash=22, gap=14, alpha=al))

def seg_prob(t):
    cam = keys_cam([(T["prob"], anchor("antes_perfil", (690, 860), 1.5), e_io), (T["plan"], anchor("antes_perfil", (700, 840), 2.0), e_io)], t)
    im, mp, k = view(IM["antes_perfil"], cam); ov = Overlay()
    geo_dorsum(ov, mp, t, e_io(seg(t, T["prob"] + 0.6, T["prob"] + 2.6)))
    if t > T["prob"] + 2.5: geo_ring(ov, mp, k, t, 54 * (1 + 0.05 * math.sin(t * 5)))
    im.paste(ov.final(), (0, 0), ov.final()); return im

def proc_cam(t):
    A = lambda c, z: (c[0], c[1], z)
    K = [(T["plan"], anchor("antes_perfil", (600, 900), 1.2), e_io), (T["s1"] - 0.2, anchor("antes_perfil", (620, 900), 1.5), e_io),
         (T["s1"] + 0.7, (840, 1290, 2.3), e_io), (T["s2"] - 0.1, (840, 1290, 2.3), e_io),
         (T["s2"] + 0.7, (HUMP_A[0] + 30, HUMP_A[1] + 8, 3.0), e_io), (T["s3"] - 0.1, (HUMP_A[0] + 30, HUMP_A[1] + 8, 3.0), e_io),
         (T["s3"] + 0.7, (840, 1440, 2.7), e_io), (T["s4"] - 0.1, (840, 1440, 2.7), e_io),
         (T["s4"] + 0.7, (930, 1380, 2.7), e_io), (T["tens"] - 0.3, (930, 1380, 2.7), e_io),
         (T["wipe"], anchor("antes_perfil", (690, 850), 1.28), e_io)]
    return keys_cam(K, t)

def seg_proc(t):
    im, mp, k = view(IM["antes_perfil"], proc_cam(t)); ov = Overlay()
    if T["s1"] <= t < T["s2"]: geo_dorsum(ov, mp, t, e_io(seg(t, T["s1"] + 0.5, T["s1"] + 1.6)))
    if T["s2"] <= t < T["s3"]:
        u = e_out(seg(t, T["s2"] + 0.5, T["s2"] + 1.2)); geo_ring(ov, mp, k, t, 60 * u * (1 + 0.05 * math.sin(t * 5)))
        geo_dorsum(ov, mp, t, 1.0, 5, 0.6)
    if T["s3"] <= t < T["s4"]:
        u = e_out(seg(t, T["s3"] + 0.5, T["s3"] + 1.3))
        for x, y in [(790, 1500), (835, 1500), (880, 1495)]:
            p0 = mp((x, y + 40)); p1 = mp((x, y + 40 - 70 * u))
            ov.shadowed(lambda d, sh, o, al, p0=p0, p1=p1: (dashed(d, [p0, p1], sh or LGRAY, 7, dash=16, gap=10, alpha=al), arrow_head(d, p0, p1, sh or LGRAY, 26, 7) if u > 0.95 else None))
    if T["s4"] <= t < T["tens"]:
        u = e_out(seg(t, T["s4"] + 0.5, T["s4"] + 1.3)); pts = poly_cut([mp(p) for p in smooth([(935, 1425), (960, 1405), (968, 1372), (958, 1338)])], u)
        ov.shadowed(lambda d, sh, o, al: (dashed(d, pts, sh or LGRAY, 8, dash=18, gap=10, alpha=al), arrow_head(d, pts[-2], pts[-1], sh or LGRAY, 30, 8) if u > 0.97 else None))
    im.paste(ov.final(), (0, 0), ov.final()); return im

def antes_end_view(): return view(IM["antes_perfil"], anchor("antes_perfil", (690, 850), 1.28))[0]
def depois_start_view(): return view(IM["depois_perfil"], anchor("depois_perfil", (690, 850), 1.28))[0]

def seg_tens(t):
    a = antes_end_view(); u = seg(t, T["tens"], T["wipe"])
    if u > 0:
        a = darken(a, vignette_mask(0.8 * e_io(u), center=(700, 930))); a = a.filter(ImageFilter.GaussianBlur(6 * e_io(u)))
    if t < T["wipe"]: return a
    d_ = depois_start_view(); u = e_io(seg(t, T["wipe"], T["rev"])); x = int(lerp(-30, W + 30, u))
    out = a.copy(); out.paste(d_.crop((0, 0, max(x, 0), H)), (0, 0))
    ln = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(ln).rectangle([x - 2, 0, x + 2, H], fill=WHITE + (255,))
    glow = ln.filter(ImageFilter.GaussianBlur(16)); out.paste(glow, (0, 0), glow); out.paste(ln, (0, 0), ln); return out

def seg_reveal(t):
    cam = anchor("depois_perfil", (690, 850), lerp(1.28, 1.42, e_io(seg(t, T["rev"], T["obl2"]))))
    im, mp, k = view(IM["depois_perfil"], cam); ov = Overlay()
    pr = e_io(seg(t, T["rev"] + 0.6, T["rev"] + 2.2))
    ov.shadowed(lambda d, sh, o, al: dashed(d, poly_cut([mp(p) for p in smooth(DORSO_D)], pr), sh or LGRAY, 7, dash=34, gap=0.001, alpha=al))
    im.paste(ov.final(), (0, 0), ov.final()); return flash(im, 0.3 * (1 - seg(t, T["rev"], T["rev"] + 0.6)))

def seg_obl2(t): return obl_view("depois_obl", t, T["obl2"], T["split"], 1.15, 1.45)

def split_frame(kind, t):
    hh = H // 2; u = e_io(seg(t, T["split"], T["cta"]))
    def half(name, z, ax):
        tx, ty = TIP[name]; w = 1448 / z; h = w * hh / W
        return view(IM[name], (tx - (ax - W / 2) / W * w, ty - (400 - hh / 2) / hh * h, z), W, hh)[0]
    if kind == "perfil": z = lerp(1.7, 1.95, u); top, bot = half("antes_perfil", z, 650), half("depois_perfil", z, 650)
    else: z = lerp(1.35, 1.6, u); top, bot = half("antes_obl", z, 430), half("depois_obl", z, 430)
    im = Image.new("RGB", (W, H)); im.paste(top, (0, 0)); im.paste(bot, (0, hh))
    ImageDraw.Draw(im).rectangle([0, hh - 2, W, hh + 2], fill=WHITE); return im
def seg_split(t):
    a = split_frame("perfil", t)
    if t < T["split2"]: return a
    return Image.blend(a, split_frame("obl", t), e_io(seg(t, T["split2"], T["split2"] + 0.8)))

def seg_cta(t):
    cam = anchor("depois_perfil", (700, 850), lerp(1.3, 1.5, e_io(seg(t, T["cta"], DUR))))
    im = view(IM["depois_perfil"], cam)[0]
    f = seg(t, DUR - 0.9, DUR)
    return Image.blend(im, Image.new("RGB", (W, H), DARK), e_io(f)) if f > 0 else im

SEGS = [("hook", 0, T["hist"], seg_hook), ("cards", T["hist"], T["prob"], seg_cards), ("prob", T["prob"], T["plan"], seg_prob),
        ("proc", T["plan"], T["tens"], seg_proc), ("tens", T["tens"], T["rev"], seg_tens), ("reveal", T["rev"], T["obl2"], seg_reveal),
        ("obl2", T["obl2"], T["split"], seg_obl2), ("split", T["split"], T["cta"], seg_split), ("cta", T["cta"], DUR + 1, seg_cta)]
FADE = 0.7
def scene(t):
    k = 0
    for i, (n, a, b, fn) in enumerate(SEGS):
        if a <= t < b: k = i; break
    n, a, b, fn = SEGS[k]; im = fn(t)
    if k > 0 and n != "reveal" and t < a + FADE:
        prev = SEGS[k - 1][3](a - 0.001); im = Image.blend(prev, im, e_io(seg(t, a, a + FADE)))
    return im

# ---------- insets (lupa) ----------
def inset(t, win):
    a = T["prob"] + 2.8; b = T["plan"] - 0.2
    if not (a <= t < b): return
    u = e_out(seg(t, a, a + 0.5)); al = min(u, 1 - seg(t, b - 0.3, b)); s = 470
    src, mp2, k2 = view_crop(IM["antes_perfil"], (HUMP_A[0] + 40, HUMP_A[1] + 20), 330, s)
    ov = Overlay(s, s)
    ov.shadowed(lambda d, sh, o, al_: dashed(d, [mp2(p) for p in smooth(DORSO_A)], sh or WHITE, 6, dash=26, gap=16, off=t * 30, alpha=al_))
    c = mp2(HUMP_A); ov.shadowed(lambda d, sh, o, al_: dashed(d, circle_pts(c, 62, rot=t * 0.8), sh or LGRAY, 6, dash=20, gap=12, alpha=al_))
    spr = src.copy().convert("RGBA"); spr.alpha_composite(ov.final()); m = round_mask(s, s, 44)
    card = Image.new("RGBA", (s + 40, s + 40), (0, 0, 0, 0)); ImageDraw.Draw(card).rounded_rectangle([20, 20, 20 + s, 20 + s], 44, fill=WHITE + (255,))
    sh = Image.new("RGBA", (s + 160, s + 160), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([80, 90, 80 + s, 90 + s], 44, fill=(0, 0, 0, 150)); sh = sh.filter(ImageFilter.GaussianBlur(20))
    big = Image.new("RGBA", (s + 160, s + 160), (0, 0, 0, 0)); big.alpha_composite(sh); big.alpha_composite(card, (60, 60))
    inner = Image.new("RGBA", (s, s)); inner.paste(spr, (0, 0), m); big.alpha_composite(inner.resize((s - 12, s - 12), Image.LANCZOS), (86, 86))
    sc = lerp(0.9, 1.0, u); big = big.resize((int(big.width * sc), int(big.height * sc)), Image.LANCZOS); big = with_alpha(big, al)
    win.paste(big, (44 - 80, 340 - 80), big)

# ---------- composição final ----------
def frame(t, captions):
    cv = scene(t); inset(t, cv); labels(cv, t)
    if captions: draw_captions(cv, t)
    return cv

# ---------- áudio (suave) ----------
def build_audio(path_mix):
    tr = sfx.Track(DUR + 1.0); A = tr.add
    A(T["hist"] - 0.3, sfx.whoosh(0.8, True, 0.30)); A(T["hist"] + 0.5, sfx.pop(0.22))
    A(T["hist2"] - 0.25, sfx.whoosh(0.8, True, 0.28)); A(T["hist2"] + 0.4, sfx.pop(0.22))
    A(T["prob"] - 0.3, sfx.whoosh(0.7, False, 0.26)); A(T["prob"] + 0.6, sfx.draw(2.0, 0.14)); A(T["prob"] + 2.8, sfx.pop(0.26)); A(T["prob"] + 2.85, sfx.sparkle(0.1))
    A(T["plan"] - 0.3, sfx.whoosh(0.8, True, 0.28)); A(T["plan"] + 0.5, sfx.pop(0.2))
    for s_ in ("s1", "s2", "s3", "s4"):
        A(T[s_] - 0.15, sfx.whoosh(0.6, True, 0.2)); A(T[s_] + 0.05, sfx.tick(0.28)); A(T[s_] + 0.5, sfx.draw(0.9, 0.12))
    A(T["tens"] - 0.1, sfx.riser(T["rev"] - T["tens"] + 0.1, 0.3))
    A(T["wipe"], sfx.whoosh(1.0, True, 0.32))
    A(T["rev"], sfx.impact(0.42)); A(T["rev"], sfx.shutter(0.3)); A(T["rev"] + 0.1, sfx.sparkle(0.2)); A(T["rev"] + 0.6, sfx.ding(0.16))
    A(T["obl2"] - 0.3, sfx.whoosh(0.8, True, 0.26))
    A(T["split"] - 0.3, sfx.whoosh(0.8, False, 0.26)); A(T["split"] + 0.4, sfx.pop(0.22))
    A(T["split2"] - 0.15, sfx.whoosh(0.7, True, 0.22)); A(T["split2"] + 0.1, sfx.tick(0.25))
    A(T["cta"] - 0.3, sfx.whoosh(0.8, True, 0.24)); A(T["cta"] + 0.9, sfx.ding(0.14))
    A(T["end"] - 0.3, sfx.whoosh(1.2, False, 0.2))
    tr.save(path_mix, 0.2)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if ONLY is not None:
        frame(ONLY, False).save(os.path.join(OUT, f"t{ONLY:05.2f}_clean.jpg"), quality=88)
        frame(ONLY, True).save(os.path.join(OUT, f"t{ONLY:05.2f}_cap.jpg"), quality=88); sys.exit(0)
    wav = os.path.join(OUT, "sfx_mix.wav"); build_audio(wav)
    n = int(DUR * FPS); procs = {}
    for name in ("sem_legendas", "com_legendas"):
        out = os.path.join(OUT, f"video_{name}.mp4")
        procs[name] = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                                        "-i", wav, "-t", str(DUR), "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
                                        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    for i in range(n):
        t = i / FPS
        fc = frame(t, False); procs["sem_legendas"].stdin.write(fc.tobytes())
        cv = fc.copy(); draw_captions(cv, t); procs["com_legendas"].stdin.write(cv.tobytes())
        if i % 60 == 0: print(f"{i}/{n}", flush=True)
    for p in procs.values(): p.stdin.close(); p.wait()
    print("OK")

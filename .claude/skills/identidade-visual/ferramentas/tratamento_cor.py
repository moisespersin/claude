#!/usr/bin/env python3
"""Tratamento de cor da identidade visual (v2).
Ambiente -> puxado para os cinzas da paleta SEM tirar cor bruscamente (preserva parte do croma original);\npele -> ajuste mínimo, com máscara suave.
Máscara de pele em YCbCr (funciona em peles escuras e sombras), fecha buracos
(narinas, sombras) e ignora regiões enormes de tom de pele (ex.: painel de madeira).
Uso: python3 -I tratamento_cor.py entrada.jpg saida.png [forca_ambiente=1.0] [corpo=1] [quente_amb=0] [restringir_rosto=0]  (restringir_rosto=1: para parede/madeira da cor da pele encostada no rosto)  (corpo=0: só protege pele que toca um rosto; use quando paredes/madeira quentes ficam protegidas)
Requer: numpy, pillow, scipy
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

def _rostos(im, k):
    """Detecta rostos (frontal e perfil, nos dois sentidos) em escala reduzida. Retorna caixas (x,y,w,h) na escala k."""
    import cv2
    g = cv2.cvtColor(np.asarray(im)[::k, ::k], cv2.COLOR_RGB2GRAY)
    g = cv2.equalizeHist(g)
    caixas = []
    for nome in ("haarcascade_frontalface_default.xml", "haarcascade_profileface.xml"):
        c = cv2.CascadeClassifier(cv2.data.haarcascades + nome)
        mn = max(30, min(g.shape) // 14)
        for img, flip in ((g, False), (g[:, ::-1], True)):
            if nome.startswith("haarcascade_frontal") and flip:
                continue
            for (x, y, w, h) in c.detectMultiScale(img, 1.1, 4, minSize=(mn, mn)):
                if flip:
                    x = g.shape[1] - x - w
                caixas.append((x, y, w, h))
    return caixas

def mascara_pele(im, max_frac=0.30, corpo=True, restringir_rosto=False):
    im = im.convert("RGB")
    ycc = np.asarray(im.convert("YCbCr")).astype(float)
    Y, Cb, Cr = ycc[..., 0], ycc[..., 1], ycc[..., 2]
    skin = (Cb > 70) & (Cb < 130) & (Cr > 135) & (Cr < 185) & (Y > 30)
    h, w = skin.shape
    k = max(1, int(round(min(h, w) / 700)))
    s = skin[::k, ::k]
    s = ndi.binary_opening(s, iterations=2)
    s = ndi.binary_closing(s, iterations=9)          # fecha narinas/sombras
    s = ndi.binary_fill_holes(s)
    rostos = _rostos(im, k)
    lab, n = ndi.label(s)
    out = np.zeros_like(s)
    tot = s.size
    hs, ws = s.shape
    zona = np.zeros_like(s)
    for (x, y, ww, hh) in rostos:            # zona do corpo: ao redor e abaixo do rosto (braços, mãos, pescoço)
        zona[max(0, int(y - 0.5 * hh)):int(y + 6 * hh), max(0, int(x - 2 * ww)):int(x + 3 * ww)] = True
    for i in range(1, n + 1):
        comp = lab == i
        a = comp.sum() / tot
        if a < 0.0015:
            continue
        if not rostos:
            # sem rosto detectado (close-up de perfil, lábios, nariz): mantém a pele, exceto se cobrir quase tudo
            if a < 0.9:
                out |= comp
            continue
        tem_rosto = any(comp[y:y + hh, x:x + ww].mean() > 0.25 for (x, y, ww, hh) in rostos)
        no_corpo = corpo and a < 0.15 and (comp & zona).sum() / comp.sum() > 0.5
        if tem_rosto and restringir_rosto and a > 0.10:
            # parede da mesma cor da pele encostada no rosto: protege só uma elipse em volta do rosto
            el = np.zeros_like(s)
            yy, xx = np.mgrid[0:hs, 0:ws]
            for (x, y, ww, hh) in rostos:
                cx, cy = x + ww / 2, y + hh * 0.55
                el |= ((xx - cx) / (0.62 * ww)) ** 2 + ((yy - cy) / (0.72 * hh)) ** 2 <= 1
            out |= comp & el
        elif (tem_rosto and a <= max_frac * 2) or no_corpo:
            out |= comp
        # caso contrário: região de cor de pele que não é pessoa (madeira, parede) -> ambiente
    m = Image.fromarray((out * 255).astype("uint8")).resize((w, h), Image.BILINEAR)
    m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(max(6, min(h, w) // 90)))
    return np.asarray(m).astype(float)[..., None] / 255

def tratar(im, forca=1.0, corpo=True, quente_amb=0.0, restringir_rosto=False):
    im = im.convert("RGB")
    a = np.asarray(im).astype(float) / 255
    m = mascara_pele(im, corpo=corpo, restringir_rosto=restringir_rosto)
    # proteção por matiz: tons quentes (pele, lábios, madeira, parede) nunca ficam totalmente cinza,
    # mesmo fora da máscara -> evita manchas/"buracos" cinza na pele
    hsv = np.asarray(im.convert("HSV")).astype(float)
    hh, ss = hsv[..., 0] / 255 * 360, hsv[..., 1] / 255
    quente = (((hh <= 50) | (hh >= 335)) & (ss > 0.15)).astype(float)
    quente = np.asarray(Image.fromarray((quente * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(6))).astype(float)[..., None] / 255
    # só protege tons quentes PERTO da pele (lábios, cabelo, sombras do rosto); madeira/parede longe da pele esfriam
    ms = Image.fromarray((np.clip(m[..., 0], 0, 1) * 255).astype("uint8"))
    w0, h0 = ms.size
    sm = np.asarray(ms.resize((max(1, w0 // 8), max(1, h0 // 8)))) > 80
    sm = ndi.binary_dilation(sm, iterations=max(3, min(sm.shape) // 9))
    perto = np.asarray(Image.fromarray((sm * 255).astype("uint8")).resize((w0, h0), Image.BILINEAR).filter(ImageFilter.GaussianBlur(12))).astype(float)[..., None] / 255
    m = np.clip(m + 0.55 * quente * perto, 0, 1)
    lum = (a * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    L = np.repeat(lum, 3, -1)
    # mapa de gradiente com os cinzas da paleta: sombras -> #1F2228/#454953, médios -> #9198A0, luzes -> #C7CDD3/#EDF0F0
    pos = np.array([0.0, 0.30, 0.60, 0.82, 1.0])
    pal = np.array([[0x1F, 0x22, 0x28], [0x45, 0x49, 0x53], [0x91, 0x98, 0xA0], [0xC7, 0xCD, 0xD3], [0xED, 0xF0, 0xF0]]) / 255
    gm = np.stack([np.interp(lum[..., 0], pos, pal[:, c]) for c in range(3)], -1)
    # ambiente: mantém parte da cor original (nada de tirar cor bruscamente) e puxa o resto para a paleta
    # cores muito saturadas/fora da paleta (verde, azul vivo, neon) são domadas mais; tons suaves e quentes mudam pouco
    sat = ss[..., None]
    CROMA = np.interp(sat, [0.15, 0.35, 0.65], [0.65, 0.55, 0.25])   # croma preservado
    PAL = np.interp(sat, [0.15, 0.35, 0.65], [0.35, 0.40, 0.55])     # peso do mapa de paleta
    desat = L + (a - L) * CROMA
    env_full = desat * (1 - PAL) + gm * PAL
    # ambiente quente dominante (parede bege, madeira): esfria mais quando quente_amb > 0 (0 a 1)
    if quente_amb > 0:
        frio = (L + (a - L) * 0.25) * 0.4 + gm * 0.6
        amb = ((hh >= 10) & (hh <= 55) & (ss > 0.12)).astype(float)       # laranja/amarelo/bege (não o vermelho)
        amb = np.asarray(Image.fromarray((amb * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(4))).astype(float)[..., None] / 255
        env_full = env_full * (1 - quente_amb * amb) + frio * (quente_amb * amb)
    env = a * (1 - forca) + env_full * forca
    # pele: ajuste mínimo
    sk = (a * 0.97 + L * 0.03) * 0.985 + gm * 0.015
    out = env * (1 - m) + sk * m
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype("uint8"))

if __name__ == "__main__":
    tratar(Image.open(sys.argv[1]), float(sys.argv[3]) if len(sys.argv) > 3 else 1.0, (sys.argv[4] != "0") if len(sys.argv) > 4 else True, float(sys.argv[5]) if len(sys.argv) > 5 else 0.0, (sys.argv[6] == "1") if len(sys.argv) > 6 else False).save(sys.argv[2])

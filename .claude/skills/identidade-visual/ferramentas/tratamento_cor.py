#!/usr/bin/env python3
"""Tratamento de cor da identidade visual (v2).
Ambiente -> cinza neutro e frio; pele -> ajuste mínimo, com máscara suave.
Máscara de pele em YCbCr (funciona em peles escuras e sombras), fecha buracos
(narinas, sombras) e ignora regiões enormes de tom de pele (ex.: painel de madeira).
Uso: python3 -I tratamento_cor.py entrada.jpg saida.png [forca_ambiente=1.0]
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

def mascara_pele(im, max_frac=0.30):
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
    for i in range(1, n + 1):
        comp = lab == i
        a = comp.sum() / tot
        if a < 0.0015:
            continue
        if a > max_frac:
            # região enorme de cor de pele: só vale se contiver um rosto (close-up),
            # ou se não houver rosto detectado e não cobrir quase tudo; senão é parede/madeira
            tem_rosto = any(comp[y:y + hh, x:x + ww].mean() > 0.25 for (x, y, ww, hh) in rostos)
            if not (tem_rosto or (not rostos and a < 0.65)):
                continue
        out |= comp
    m = Image.fromarray((out * 255).astype("uint8")).resize((w, h), Image.BILINEAR)
    m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(max(6, min(h, w) // 90)))
    return np.asarray(m).astype(float)[..., None] / 255

def tratar(im, forca=1.0):
    im = im.convert("RGB")
    a = np.asarray(im).astype(float) / 255
    m = mascara_pele(im)
    # proteção por matiz: tons quentes (pele, lábios, madeira, parede) nunca ficam totalmente cinza,
    # mesmo fora da máscara -> evita manchas/"buracos" cinza na pele
    hsv = np.asarray(im.convert("HSV")).astype(float)
    hh, ss = hsv[..., 0] / 255 * 360, hsv[..., 1] / 255
    quente = (((hh <= 50) | (hh >= 335)) & (ss > 0.15)).astype(float)
    quente = np.asarray(Image.fromarray((quente * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(6))).astype(float)[..., None] / 255
    m = np.clip(m + 0.45 * quente, 0, 1)
    lum = (a * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    L = np.repeat(lum, 3, -1)
    dark, light = np.array([0x45, 0x49, 0x53]) / 255, np.array([0xED, 0xF0, 0xF0]) / 255
    tone = dark * (1 - lum) + light * lum
    env = (a * 0.22 + L * 0.78) * 0.7 + tone * 0.3
    env = a * (1 - forca) + env * forca
    sk = (a * 0.88 + L * 0.12) * 0.96 + tone * 0.04
    out = env * (1 - m) + sk * m
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype("uint8"))

if __name__ == "__main__":
    tratar(Image.open(sys.argv[1]), float(sys.argv[3]) if len(sys.argv) > 3 else 1.0).save(sys.argv[2])

#!/usr/bin/env python3
"""Tratamento de cor da identidade visual (APROVADO pelo usuário).
Ambiente -> cinza neutro e frio; pele -> ajuste mínimo, com máscara suave.
Uso: python3 -I tratamento_cor.py entrada.jpg saida.png [forca_ambiente=1.0]
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

def tratar(im, forca=1.0):
    im = im.convert("RGB")
    a = np.asarray(im).astype(float) / 255
    hsv = np.asarray(im.convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] / 255 * 360, hsv[..., 1] / 255, hsv[..., 2] / 255
    skin = ((h <= 40) | (h >= 345)) & (s > 0.18) & (s < 0.75) & (v > 0.25)
    m = Image.fromarray((skin * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(9))
    m = np.asarray(m).astype(float)[..., None] / 255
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

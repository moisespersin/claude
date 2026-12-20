#!/usr/bin/env python3
"""Tratamento de cor da identidade visual (v6) - recolor de FUNDOS LISOS predominantes.

Ideia: analisar a imagem, achar as áreas grandes, lisas e coloridas (parede, cortina, madeira, piso)
e adaptá-las para os cinzas da paleta, preservando luz/sombra (só muda a cor). Pessoas, pele e lábios
ficam fora. As bordas das máscaras são ajustadas à imagem (guided filter): sem halo, sem recorte.

Uso: python3 -I tratamento_cor.py entrada.jpg saida.png [croma_fundo=0.35] [debug.png]
  croma_fundo: quanto da cor original o fundo mantém (0 = cinza total, 1 = original)
Requer: numpy, pillow, scipy, opencv-python-headless (<4.12)
"""
import sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi

PALETA = np.array([[0x1F, 0x22, 0x28], [0x45, 0x49, 0x53], [0x91, 0x98, 0xA0], [0xC7, 0xCD, 0xD3], [0xED, 0xF0, 0xF0]], float) / 255
POS = np.array([0.0, 0.30, 0.60, 0.82, 1.0])


def guided(I, p, r, eps):
    """Guided filter (He et al.): suaviza p seguindo as bordas de I (I,p float32 2D)."""
    box = lambda x: cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1))
    mI, mp = box(I), box(p)
    cov = box(I * p) - mI * mp
    var = box(I * I) - mI * mI
    a = cov / (var + eps)
    b = mp - a * mI
    return box(a) * I + box(b)


def _rostos(rgb_small):
    g = cv2.equalizeHist(cv2.cvtColor(rgb_small, cv2.COLOR_RGB2GRAY))
    mn = max(30, min(g.shape) // 14)
    caixas = []
    for nome, flips in (("haarcascade_frontalface_default.xml", (False,)), ("haarcascade_profileface.xml", (False, True))):
        c = cv2.CascadeClassifier(cv2.data.haarcascades + nome)
        for flip in flips:
            img = g[:, ::-1] if flip else g
            for (x, y, w, h) in c.detectMultiScale(img, 1.1, 4, minSize=(mn, mn)):
                if flip:
                    x = g.shape[1] - x - w
                caixas.append((x, y, w, h))
    return caixas


def tratar(im, croma_fundo=0.35, debug=False):
    im = im.convert("RGB")
    W, H = im.size
    full = np.asarray(im).astype(np.float32) / 255
    k = max(1, int(round(min(W, H) / 700)))
    sm = np.ascontiguousarray(np.asarray(im)[::k, ::k])
    h, w = sm.shape[:2]
    lab = cv2.cvtColor(sm.astype(np.float32) / 255, cv2.COLOR_RGB2Lab)
    L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
    chroma = np.hypot(A, B)

    # --- pele (YCbCr) para proteger pessoas
    ycc = cv2.cvtColor(sm, cv2.COLOR_RGB2YCrCb).astype(float)
    Y, Cr, Cb = ycc[..., 0], ycc[..., 1], ycc[..., 2]
    pele_cor = (Cb > 70) & (Cb < 130) & (Cr > 135) & (Cr < 185) & (Y > 30)
    rostos = _rostos(sm)

    # --- lisura: gradiente de luminância suavizado
    gx, gy = cv2.Sobel(L, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(L, cv2.CV_32F, 0, 1, ksize=3)
    grad = cv2.blur(np.hypot(gx, gy), (9, 9))
    lisa = grad < np.percentile(grad, 60)

    # --- agrupamento por cor (a, b, L)
    pts = np.stack([A.ravel() * 1.6, B.ravel() * 1.6, L.ravel() * 0.08], 1).astype(np.float32)
    amostra = pts[::7]
    K = 8
    cv2.setRNGSeed(1)
    _, _, cent = cv2.kmeans(amostra, K, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 25, 0.5), 1, cv2.KMEANS_PP_CENTERS)
    d = ((pts[:, None, :] - cent[None, :, :]) ** 2).sum(-1)
    rot = d.argmin(1).reshape(h, w)

    # elipses dos rostos
    yy, xx = np.mgrid[0:h, 0:w]
    em_rosto = np.zeros((h, w), bool)
    for (x, y, ww, hh) in rostos:
        cx, cy = x + ww / 2, y + hh * 0.55
        em_rosto |= ((xx - cx) / (0.55 * ww)) ** 2 + ((yy - cy) / (0.65 * hh)) ** 2 <= 1

    alvo = np.zeros((h, w), np.float32)
    info = []
    for c in range(K):
        mc = rot == c
        area = mc.mean()
        if area < 0.03:
            continue
        croma_med = chroma[mc].mean()
        frac_lisa = lisa[mc].mean()
        frac_pele = pele_cor[mc].mean()
        cor_pele = frac_pele > 0.5
        # cluster que domina um rosto detectado = pele
        if rostos:
            dono_rosto = (mc & em_rosto).sum() / max(1, em_rosto.sum()) > 0.30
            ehpele = dono_rosto
        else:
            ehpele = cor_pele          # close-up sem rosto detectado: cor de pele é pessoa
        ok = (croma_med >= 11) and (frac_lisa >= 0.45) and (not ehpele)
        info.append((c, round(area, 3), round(float(croma_med), 1), round(float(frac_lisa), 2), bool(ehpele), ok))
        if ok:
            alvo[mc] = 1.0

    # só regiões grandes e conectadas
    lab_c, n = ndi.label(alvo > 0.5)
    for i in range(1, n + 1):
        if (lab_c == i).mean() < 0.02:
            alvo[lab_c == i] = 0
    # une pedaços da mesma superfície (sombra/luz dividem o agrupamento) e fecha buracos: evita "manchas"
    alvo = ndi.binary_closing(alvo > 0.5, iterations=max(4, h // 28))
    lab_c, n = ndi.label(alvo)
    for i in range(1, n + 1):
        if (lab_c == i).mean() < 0.06:
            alvo[lab_c == i] = 0
    alvo = ndi.binary_closing(alvo > 0.5, iterations=3)
    alvo = ndi.binary_fill_holes(alvo)
    alvo = ndi.binary_opening(alvo, iterations=2).astype(np.float32)

    # proteção: rostos (nunca recolorir); o resto da pele já fica fora porque seu agrupamento é "pele"
    alvo *= (~ndi.binary_dilation(em_rosto, iterations=max(2, h // 40))).astype(np.float32)

    # --- máscara em resolução total, com bordas coladas na imagem (sem halo)
    alvo_full = cv2.resize(alvo, (W, H), interpolation=cv2.INTER_LINEAR)
    gray = cv2.cvtColor(full, cv2.COLOR_RGB2GRAY)
    r = max(4, int(min(W, H) / 120))
    M = np.clip(guided(gray, alvo_full.astype(np.float32), r, 1e-4), 0, 1)
    M = np.clip((M - 0.15) / 0.7, 0, 1)             # endurece levemente: evita "névoa" fora da área
    M = M[..., None]

    # --- recolor: preserva luminância/sombras; reduz croma e inclina para o cinza frio da paleta
    labf = cv2.cvtColor(full, cv2.COLOR_RGB2Lab)
    Lf, Af, Bf = labf[..., 0], labf[..., 1], labf[..., 2]
    alvo_a, alvo_b = -0.8, -3.5                     # cinza levemente azulado (como #454953/#C7CDD3)
    t = np.clip(Lf / 100, 0, 1)
    peso_tom = 0.5 + 0.5 * (1 - t)                  # sombras recebem mais tom frio
    A2 = Af * croma_fundo + alvo_a * peso_tom * (1 - croma_fundo) * 1.2
    B2 = Bf * croma_fundo + alvo_b * peso_tom * (1 - croma_fundo) * 1.2
    rec = cv2.cvtColor(np.stack([Lf, A2, B2], -1).astype(np.float32), cv2.COLOR_Lab2RGB)
    # leve compressão das luzes/sombras rumo aos cinzas da paleta (15%)
    lum = (rec * [0.299, 0.587, 0.114]).sum(-1)
    gm = np.stack([np.interp(lum, POS, PALETA[:, c]) for c in range(3)], -1)
    rec = rec * 0.85 + gm * 0.15
    out = full * (1 - M) + rec * M

    if debug:
        ov = (full * 0.55 + np.array([0.9, 0.2, 0.3]) * 0.45 * M).clip(0, 1)
        return Image.fromarray((out.clip(0, 1) * 255).astype("uint8")), Image.fromarray((ov * 255).astype("uint8")), info
    return Image.fromarray((out.clip(0, 1) * 255).astype("uint8"))


if __name__ == "__main__":
    cf = float(sys.argv[3]) if len(sys.argv) > 3 else 0.35
    res = tratar(Image.open(sys.argv[1]), cf, debug=len(sys.argv) > 4)
    if len(sys.argv) > 4:
        res[0].save(sys.argv[2]); res[1].save(sys.argv[4]); print(res[2])
    else:
        res.save(sys.argv[2])

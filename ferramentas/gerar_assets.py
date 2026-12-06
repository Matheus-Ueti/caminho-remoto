#!/usr/bin/env python3
"""Gera as texturas e colagens de papel rasgado do novo visual do Caminho Remoto.

Tudo é desenhado em 2x e salvo em WebP. Uso: python3 gerar_assets.py <pasta_de_saida>
"""
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

SAIDA = sys.argv[1]
os.makedirs(SAIDA, exist_ok=True)
S = 2  # escala de desenho (2x)


def hexa(c):
    c = c.lstrip('#')
    return np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


# Paleta
CEU = hexa('#cbd9e6')
MOSTARDA = hexa('#dfac3c')
SOL = hexa('#e4b23d')
BEGE = hexa('#e9dfcd')
NUVEM = hexa('#f6f2ea')
SALVIA = hexa('#aebf9f')
SALVIA_ESCURA = hexa('#9fb08e')
AZUL = hexa('#4a7cb2')
AZUL_CLARO = hexa('#c8d8ea')
CAMINHO = hexa('#efe6d3')
CASA = hexa('#f3ede1')
TELHA = hexa('#c55f3c')
JANELA = hexa('#f0c95a')
OLIVA = hexa('#5c6b40')
OLIVA_CLARA = hexa('#6f8250')
AREIA = hexa('#e5d2ae')
CARVAO = hexa('#2b2d2f')
CARVAO_2 = hexa('#3b3f43')
FRANJA = np.array([0.965, 0.95, 0.915], np.float32)
FUNDO = hexa('#f2eee6')
KRAFT = hexa('#b98a5e')


# ---------- ruído ----------
def ruido(h, w, escala, seed, periodico=False):
    r = np.random.default_rng(seed)
    if escala <= 1:
        return r.random((h, w), dtype=np.float32)
    gh = max(2, int(round(h / escala)))
    gw = max(2, int(round(w / escala)))
    g = r.random((gh, gw), dtype=np.float32)
    z = ndimage.zoom(g, (h / gh, w / gw), order=3,
                     mode='grid-wrap' if periodico else 'reflect', grid_mode=True)
    z = z[:h, :w]
    if z.shape != (h, w):
        z = np.pad(z, ((0, h - z.shape[0]), (0, w - z.shape[1])), mode='edge')
    return z


def fbm(h, w, escalas, seed, periodico=False):
    total = np.zeros((h, w), np.float32)
    soma = 0.0
    for i, e in enumerate(escalas):
        p = (e / escalas[0]) ** 0.55
        total += p * ruido(h, w, e, seed + i * 101, periodico)
        soma += p
    total /= soma
    lo, hi = np.percentile(total[::4, ::4], [1, 99])
    return np.clip((total - lo) / (hi - lo + 1e-6), 0, 1)


def fibras(h, w, seed, densidade=1 / 420, periodico=False):
    r = np.random.default_rng(seed)
    img = Image.new('L', (w, h), 128)
    d = ImageDraw.Draw(img)
    n = int(h * w * densidade / (S * S))
    deslocs = [(0, 0)]
    if periodico:
        deslocs = [(dx, dy) for dx in (-w, 0, w) for dy in (-h, 0, h)]
    for _ in range(n):
        x, y = r.random() * w, r.random() * h
        ang = r.random() * math.pi
        comp = (5 + r.random() * 20) * S
        x2, y2 = x + math.cos(ang) * comp, y + math.sin(ang) * comp
        mx = (x + x2) / 2 + (r.random() - 0.5) * comp * 0.35
        my = (y + y2) / 2 + (r.random() - 0.5) * comp * 0.35
        v = 128 + int((r.random() - 0.3) * 70)
        for dx, dy in deslocs:
            d.line([(x + dx, y + dy), (mx + dx, my + dy), (x2 + dx, y2 + dy)], fill=v, width=1)
    a = np.asarray(img, np.float32) / 128 - 1
    return ndimage.gaussian_filter(a, 0.5 * S, mode='wrap' if periodico else 'reflect')


def campo_textura(h, w, seed, periodico=False, forca=1.0):
    """Fator multiplicativo (em torno de 1) com manchas, relevo, grão e fibras."""
    modo = 'wrap' if periodico else 'reflect'
    manchas = fbm(h, w, [200 * S, 100 * S, 50 * S], seed, periodico)
    relevo = fbm(h, w, [12 * S, 6 * S, 3 * S], seed + 7, periodico)
    gy, gx = np.gradient(relevo)
    luz = -gx * 0.6 - gy * 0.8
    luz /= (luz.std() + 1e-6)
    grao = ndimage.gaussian_filter(ruido(h, w, 1, seed + 13, periodico), 0.6 * S, mode=modo)
    grao = (grao - grao.mean()) / (grao.std() + 1e-6)
    fib = fibras(h, w, seed + 17, periodico=periodico)
    fator = 1 + forca * (0.05 * (manchas - 0.5) + 0.016 * luz + 0.010 * grao + 0.07 * fib)
    return fator.astype(np.float32)


# ---------- cena (RGB pré-multiplicado + alfa) ----------
def nova_cena(h, w, cor=None, seed=0, forca=1.0):
    cena = {'rgb': np.zeros((h, w, 3), np.float32), 'a': np.zeros((h, w), np.float32)}
    pad = 200
    cena['tex'] = campo_textura(h + pad, w + pad, seed + 999, forca=forca)
    cena['pad'] = pad
    if cor is not None:
        f = cena['tex'][:h, :w]
        cena['rgb'][:] = cor[None, None, :] * f[..., None]
        cena['a'][:] = 1
    return cena


def sobre(cena, y0, x0, rgb, a):
    h, w = a.shape
    R = cena['rgb'][y0:y0 + h, x0:x0 + w]
    A = cena['a'][y0:y0 + h, x0:x0 + w]
    R *= (1 - a)[..., None]
    R += rgb * a[..., None]
    A *= (1 - a)
    A += a


def ruido1d(seed, comprimentos=(260, 120, 55, 24, 11), amps=(1, .55, .33, .2, .12)):
    r = np.random.default_rng(seed)
    fases = r.random(len(comprimentos)) * 2 * math.pi
    soma = sum(amps)

    def f(t):
        return sum(a * np.sin(2 * math.pi * t / (c * S) + fz)
                   for a, c, fz in zip(amps, comprimentos, fases)) / soma
    return f


def rasgar(pts, amp, seed, passo=4, fechado=True):
    """Subdivide o polígono (coordenadas finais) e empurra os pontos pela normal."""
    P = [(x * S, y * S) for x, y in pts]
    if fechado:
        P = P + [P[0]]
    f = ruido1d(seed)
    out = []
    arco = 0.0
    for (x1, y1), (x2, y2) in zip(P[:-1], P[1:]):
        L = math.hypot(x2 - x1, y2 - y1)
        n = max(1, int(L / (passo * S)))
        nx, ny = (y2 - y1) / (L + 1e-9), -(x2 - x1) / (L + 1e-9)
        for i in range(n):
            t = i / n
            d = float(f(arco + t * L)) * amp * S
            out.append((x1 + (x2 - x1) * t + nx * d, y1 + (y2 - y1) * t + ny * d))
        arco += L
    return out


def mascara(h, w, poligonos):
    img = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(img)
    for pol in poligonos:
        d.polygon(pol, fill=255)
    return np.asarray(img, np.float32) / 255


def elipse(cx, cy, rx, ry, n=220, rot=0.0):
    c, s_ = math.cos(rot), math.sin(rot)
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x, y = rx * math.cos(t), ry * math.sin(t)
        pts.append((cx + x * c - y * s_, cy + x * s_ + y * c))
    return pts


def girar(pts, cx, cy, graus):
    a = math.radians(graus)
    c, s_ = math.cos(a), math.sin(a)
    return [(cx + (x - cx) * c - (y - cy) * s_, cy + (x - cx) * s_ + (y - cy) * c) for x, y in pts]


def peca(cena, m, cor, seed, aspereza=1.0, franja=1.0, sombra=1.0, alfa=1.0, cor_franja=FRANJA):
    """Aplica uma peça de papel rasgado (máscara m, já em resolução de desenho)."""
    H, W = m.shape
    ys, xs = np.nonzero(m > 0.5)
    if len(ys) == 0:
        return
    mg = int(36 * S)
    y0, y1 = max(0, ys.min() - mg), min(H, ys.max() + mg + 1)
    x0, x1 = max(0, xs.min() - mg), min(W, xs.max() + mg + 1)
    mk = m[y0:y1, x0:x1]
    h, w = mk.shape
    b = ndimage.gaussian_filter(mk, 2.2 * S * aspereza)
    n1 = fbm(h, w, [22 * S, 11 * S, 5 * S], seed + 1)
    n2 = ruido(h, w, 1.4 * S, seed + 2)
    t_corpo = 0.5 + (n1 - 0.5) * 0.5 + (n2 - 0.5) * 0.10
    a_corpo = np.clip((b - t_corpo) / 0.035 + 0.5, 0, 1)
    b2 = ndimage.gaussian_filter(mk, 3.4 * S * aspereza)
    n3 = fbm(h, w, [70 * S, 35 * S, 17 * S], seed + 3)
    larg = np.clip((n3 - 0.3) * 1.7, 0, 1) * 0.34 * franja
    n4 = ruido(h, w, 1.1 * S, seed + 4)
    t_franja = 0.5 - larg + (n4 - 0.5) * 0.16
    a_franja = np.maximum(np.clip((b2 - t_franja) / 0.05 + 0.5, 0, 1) * (franja > 0), a_corpo)
    if sombra > 0:
        sh = ndimage.shift(a_franja, (4.5 * S, 2.5 * S), order=1, mode='constant')
        sh = ndimage.gaussian_filter(sh, 5 * S) * 0.34 * sombra
        sh = sh * (1 - a_franja)
        sobre(cena, y0, x0, np.broadcast_to(np.array([0.22, 0.17, 0.12], np.float32), (h, w, 3)), sh)
    r = np.random.default_rng(seed)
    oy, ox = int(r.integers(0, cena['pad'])), int(r.integers(0, cena['pad']))
    tex = cena['tex'][y0 + oy:y1 + oy, x0 + ox:x1 + ox]
    if franja > 0:
        a_f = np.clip(a_franja - a_corpo, 0, 1) * alfa
        sobre(cena, y0, x0, cor_franja[None, None, :] * (0.5 + 0.5 * tex)[..., None], a_f)
    sobre(cena, y0, x0, cor[None, None, :] * tex[..., None], a_corpo * alfa)


def rabisco(cena, linhas, espessura=5.0, cor=CARVAO, alfa=0.92, seed=0):
    """Traços de caneta (coordenadas finais)."""
    H, W = cena['a'].shape
    img = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(img)
    e = int(round(espessura * S))
    for pts in linhas:
        P = [(x * S, y * S) for x, y in pts]
        d.line(P, fill=255, width=e, joint='curve')
        for (x, y) in (P[0], P[-1]):
            d.ellipse([x - e / 2 + 0.5, y - e / 2 + 0.5, x + e / 2 - 0.5, y + e / 2 - 0.5], fill=255)
    a = np.asarray(img, np.float32) / 255
    ys, xs = np.nonzero(a)
    if len(ys) == 0:
        return
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a = ndimage.gaussian_filter(a[y0:y1, x0:x1], 0.35 * S)
    a *= (0.86 + 0.14 * ruido(y1 - y0, x1 - x0, 1.5 * S, seed)) * alfa
    sobre(cena, y0, x0, np.broadcast_to(cor, (y1 - y0, x1 - x0, 3)), a)


def bezier(p0, p1, p2, p3, n=200):
    out = []
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        x = u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0]
        y = u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]
        out.append((x, y))
    return out


def estrela(cx, cy, r):
    return [[(cx, cy - r), (cx, cy + r)], [(cx - r, cy), (cx + r, cy)]]


def salvar(cena, nome, tamanho_final, qualidade=86):
    a = np.clip(cena['a'], 0, 1)
    rgb = cena['rgb'] / np.maximum(a, 1e-6)[..., None]
    rgba = np.dstack([np.clip(rgb, 0, 1), a])
    img = Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA')
    img = img.resize(tamanho_final, Image.LANCZOS)
    if np.all(a > 0.999):
        img = img.convert('RGB')
    caminho = os.path.join(SAIDA, nome)
    img.save(caminho, 'WEBP', quality=qualidade, method=6)
    print(nome, img.size, os.path.getsize(caminho) // 1024, 'KB')


def onda(x0, x1, base, ampls, seed, fundo, extra=0):
    r = np.random.default_rng(seed)
    fases = r.random(len(ampls)) * 2 * math.pi
    pts = []
    for i in range(121):
        x = x0 + (x1 - x0) * i / 120
        y = base + sum(a * math.sin(2 * math.pi * x / c + f) for (a, c), f in zip(ampls, fases))
        pts.append((x, y))
    return pts + [(x1 + extra, fundo), (x0, fundo)]


# ---------- colagem principal ----------
def heroi():
    LF, AF = 2200, 1000
    H, W = AF * S, LF * S
    cena = nova_cena(H, W, CEU, seed=1)

    def p(pts, cor, seed, amp=5, **kw):
        peca(cena, mascara(H, W, [rasgar(pts, amp, seed)]), cor, seed, **kw)

    p([(-60, -60), (650, -60), (575, 110), (440, 240), (250, 330), (-60, 410)], MOSTARDA, 11, amp=9)
    p([(1530, -60), (2260, -60), (2260, 560), (1990, 500), (1765, 420), (1640, 250)], BEGE, 12, amp=8)
    nuvem_a = [elipse(cx, cy, r, r * 0.92) for cx, cy, r in [(690, 150, 58), (765, 118, 80), (855, 140, 66), (925, 158, 46)]]
    peca(cena, mascara(H, W, [rasgar(e, 3, 20 + i) for i, e in enumerate(nuvem_a)]), NUVEM, 21)
    nuvem_b = [elipse(cx, cy, r, r * 0.92) for cx, cy, r in [(1115, 205, 44), (1178, 175, 62), (1246, 190, 54), (1298, 210, 38)]]
    peca(cena, mascara(H, W, [rasgar(e, 3, 30 + i) for i, e in enumerate(nuvem_b)]), NUVEM, 31)
    p(elipse(1930, 215, 118, 118), SOL, 13, amp=6)
    p(onda(-60, 2260, 640, [(55, 900), (24, 380), (9, 150)], 14, 1060), SALVIA, 14, amp=4)
    p(elipse(1460, 1085, 645, 765), AZUL, 15, amp=7)
    centro = bezier((1180, 1040), (1600, 820), (1240, 560), (1455, 352))
    esq, dirt = [], []
    for i in range(len(centro)):
        t = i / (len(centro) - 1)
        x, y = centro[i]
        xa, ya = centro[max(0, i - 1)]
        xb, yb = centro[min(len(centro) - 1, i + 1)]
        tx, ty = xb - xa, yb - ya
        L = math.hypot(tx, ty) + 1e-9
        nx, ny = -ty / L, tx / L
        larg = (175 * (1 - t) + 34 * t) / 2
        esq.append((x + nx * larg, y + ny * larg))
        dirt.append((x - nx * larg, y - ny * larg))
    p(esq + dirt[::-1], CAMINHO, 16, amp=4, sombra=0.7)
    tracos = []
    i = 18
    while i < 168:
        tracos.append(centro[i:i + 9])
        i += 18
    rabisco(cena, tracos, espessura=4.5, alfa=0.75, seed=3)
    # casa
    p([(1388, 262), (1524, 262), (1524, 374), (1388, 374)], CASA, 17, amp=2.5)
    p([(1362, 274), (1456, 180), (1550, 274)], TELHA, 18, amp=3)
    p([(1412, 296), (1468, 296), (1468, 344), (1412, 344)], JANELA, 19, amp=1.5, sombra=0.4)
    p([(1488, 318), (1511, 318), (1511, 374), (1488, 374)], AZUL, 22, amp=1.5, sombra=0.4)
    rabisco(cena, [[(1424, 305), (1456, 305), (1456, 327), (1424, 327), (1424, 305)],
                   [(1418, 334), (1462, 334)]], espessura=3.2, seed=4)
    # árvore
    p(elipse(1612, 318, 50, 54), OLIVA_CLARA, 23, amp=3)
    rabisco(cena, [[(1612, 362), (1612, 398)]], espessura=6, seed=5)
    # capelo voando
    corpo = girar([(1075, 282), (1175, 282), (1170, 322), (1080, 322)], 1125, 278, -12)
    p(corpo, CARVAO_2, 24, amp=2, franja=0.6)
    tampo = girar([(1030, 262), (1125, 226), (1220, 262), (1125, 298)], 1125, 278, -12)
    p(tampo, CARVAO, 25, amp=2.5, franja=0.8)
    borla = girar([(1125, 262), (1192, 274), (1203, 322)], 1125, 278, -12)
    rabisco(cena, [borla], espessura=5, cor=MOSTARDA, alfa=1, seed=6)
    pb = girar([(1194, 318), (1212, 318), (1212, 346), (1194, 346)], 1125, 278, -12)
    p(pb, MOSTARDA, 26, amp=1.5, franja=0.5, sombra=0.5)
    rabisco(cena, [[(965, 250), (1008, 262)], [(950, 287), (998, 292)], [(968, 324), (1006, 316)]],
            espessura=6, seed=7)
    # morros da frente
    p(onda(-60, 980, 790, [(26, 700), (10, 240)], 27, 1060, extra=260), SALVIA_ESCURA, 27, amp=4)
    p(onda(-60, 1150, 880, [(30, 820), (12, 300)], 28, 1060, extra=200), AREIA, 28, amp=5)
    pts = []
    for i in range(61):
        x = 1580 + 700 * i / 60
        u = (x - 1580) / 700
        pts.append((x, 1015 - 345 * u ** 0.75 + 14 * math.sin(x / 70)))
    p(pts + [(2280, 1060), (1580, 1060)], OLIVA, 29, amp=5)
    # rabiscos do céu
    raios = []
    for ang in (150, 185, 220, 255):
        a = math.radians(ang)
        raios.append([(1930 + math.cos(a) * 146, 215 - math.sin(a) * 146),
                      (1930 + math.cos(a) * 188, 215 - math.sin(a) * 188)])
    rabisco(cena, raios, espessura=7, seed=8)
    rabisco(cena, estrela(990, 150, 17) + estrela(1690, 112, 13) + estrela(860, 330, 11),
            espessura=4.5, seed=9)
    # leve queda de luz nas bordas
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    rr = ((xx / W - 0.55) ** 2 + (yy / H - 0.45) ** 2)
    cena['rgb'] *= (1 - 0.10 * rr)[..., None]
    salvar(cena, 'heroi.webp', (LF, AF), qualidade=82)


# ---------- papéis para border-image ----------
def papel(nome, cor, seed, w=520, h=300, margem=22, amp=4.5):
    H, W = h * S, w * S
    cena = nova_cena(H, W, None, seed=seed)
    m = margem
    r = np.random.default_rng(seed)
    j = lambda: float(r.uniform(-3, 3))
    pts = [(m + j(), m + j()), (w - m + j(), m + j()), (w - m + j(), h - m + j()), (m + j(), h - m + j())]
    peca(cena, mascara(H, W, [rasgar(pts, amp, seed, passo=3)]), cor, seed, sombra=0.85)
    salvar(cena, nome, (W, H), qualidade=88)


def fita(nome, cor, seed, w=130, h=40):
    H, W = h * S, w * S
    cena = nova_cena(H, W, None, seed=seed)
    r = np.random.default_rng(seed)
    pts = []
    for i in range(9):
        pts.append((8 + (4 if i % 2 else 0) + r.uniform(-1, 1), 8 + (h - 16) * i / 8))
    pts = pts[::-1]
    top = [(8, 8), (w - 8, 9)]
    dir_ = [(w - 8 - (4 if i % 2 else 0) + r.uniform(-1, 1), 9 + (h - 17) * i / 8) for i in range(9)]
    pol = [(x * S, y * S) for x, y in top + dir_ + [(8, h - 8)] + pts]
    peca(cena, mascara(H, W, [pol]), cor, seed, aspereza=0.3, franja=0, sombra=0.1, alfa=0.82)
    salvar(cena, nome, (W, H), qualidade=90)


def selo(nome, cor, seed, tam=120):
    H = W = tam * S
    cena = nova_cena(H, W, None, seed=seed)
    peca(cena, mascara(H, W, [rasgar(elipse(tam / 2, tam / 2, tam / 2 - 14, tam / 2 - 14), 3, seed)]), cor, seed)
    salvar(cena, nome, (W, H), qualidade=88)


# ---------- ícones ----------
def icone(nome, desenhar, seed, tam=320):
    H = W = tam * S
    cena = nova_cena(H, W, None, seed=seed)

    def p(pts, cor, sd, amp=2.5, **kw):
        peca(cena, mascara(H, W, [rasgar(pts, amp, sd)]), cor, sd, **kw)
    desenhar(cena, p)
    salvar(cena, nome, (W, H), qualidade=88)


def icone_vaga(cena, p):
    p(girar([(62, 78), (228, 78), (228, 252), (62, 252)], 145, 165, -9), SALVIA, 101)
    folha = girar([(92, 62), (242, 62), (242, 240), (92, 240)], 167, 151, 4)
    p(folha, CASA, 102)
    p(girar([(108, 82), (144, 82), (144, 116), (108, 116)], 167, 151, 4), MOSTARDA, 103, amp=1.2, sombra=0.4)
    linhas = [girar(l, 167, 151, 4) for l in ([(156, 92), (222, 92)], [(156, 108), (204, 108)],
                                                  [(110, 140), (222, 140)], [(110, 162), (200, 162)],
                                                  [(110, 184), (214, 184)])]
    rabisco(cena, linhas, espessura=4.5, seed=11)
    p(elipse(222, 218, 40, 40), AZUL_CLARO, 104, amp=1.5, franja=0.6)
    rabisco(cena, [elipse(222, 218, 42, 42, n=60) + [elipse(222, 218, 42, 42, n=60)[0]],
                   [(252, 249), (288, 286)]], espessura=9, seed=12)
    rabisco(cena, [[(262, 54), (276, 36)], [(276, 74), (298, 66)]], espessura=6, seed=13)


def icone_estudo(cena, p):
    p([(34, 128), (160, 150), (286, 128), (286, 252), (160, 276), (34, 252)], AZUL, 111, amp=2)
    p([(48, 116), (156, 138), (156, 260), (48, 240)], CASA, 112, amp=1.8)
    p([(164, 138), (272, 116), (272, 240), (164, 260)], CASA, 113, amp=1.8)
    p([(208, 128), (226, 124), (228, 206), (217, 196), (210, 208)], TELHA, 114, amp=0.8, franja=0.3, sombra=0.5)
    rabisco(cena, [[(66, 152), (138, 166)], [(66, 176), (138, 190)], [(66, 200), (122, 211)],
                   [(182, 166), (200, 162)], [(182, 190), (250, 176)], [(182, 214), (240, 202)]],
            espessura=4.2, seed=21)
    rabisco(cena, [[(160, 56), (160, 86)], [(118, 70), (134, 92)], [(202, 70), (186, 92)]], espessura=6, seed=22)


def icone_certificado(cena, p):
    p(girar([(46, 92), (262, 92), (262, 236), (46, 236)], 154, 164, 6), SALVIA, 121)
    p(girar([(44, 74), (266, 74), (266, 226), (44, 226)], 155, 150, -3), CASA, 122)
    rabisco(cena, [girar([(84, 108), (226, 108)], 155, 150, -3)], espessura=7, seed=31)
    rabisco(cena, [girar(l, 155, 150, -3) for l in ([(84, 136), (206, 136)], [(84, 158), (186, 158)])],
            espessura=4, seed=32)
    p([(198, 220), (222, 220), (214, 292), (200, 278), (188, 290)], AZUL, 123, amp=0.8, franja=0.3, sombra=0.5)
    p([(222, 220), (246, 220), (256, 290), (242, 278), (230, 292)], AZUL, 124, amp=0.8, franja=0.3, sombra=0.5)
    p(elipse(222, 214, 38, 38), SOL, 125, amp=2)
    rabisco(cena, [[(205, 214), (217, 227), (240, 200)]], espessura=6, seed=33)


def icone_candidatura(cena, p):
    pts_trilha = bezier((26, 296), (60, 250), (90, 280), (128, 236), n=60)
    rabisco(cena, [pts_trilha[i:i + 7] for i in range(0, 56, 12)], espessura=4.5, seed=41)
    p([(58, 172), (284, 70), (150, 214)], CASA, 131, amp=1.5)
    p([(150, 214), (284, 70), (194, 268)], AZUL_CLARO, 132, amp=1.5)
    p([(150, 214), (194, 268), (166, 236)], AZUL, 133, amp=0.8, franja=0.4, sombra=0.5)
    rabisco(cena, [[(250, 158), (270, 172)], [(232, 186), (246, 206)]], espessura=6, seed=42)


def icone_capelo(cena, p):
    p([(96, 170), (224, 170), (218, 232), (102, 232)], CARVAO_2, 141, amp=1.5, franja=0.6)
    p([(34, 140), (160, 92), (286, 140), (160, 188)], CARVAO, 142, amp=2, franja=0.8)
    rabisco(cena, [[(160, 140), (246, 156), (256, 220)]], espessura=6, cor=MOSTARDA, alfa=1, seed=51)
    p([(246, 216), (266, 216), (266, 252), (246, 252)], MOSTARDA, 143, amp=1, franja=0.5, sombra=0.5)
    rabisco(cena, [[(40, 72), (62, 92)], [(78, 50), (88, 76)], [(122, 40), (124, 66)]], espessura=6, seed=52)


# ---------- texturas que se repetem ----------
def textura_tile(nome, cor, seed, tam=512, forca=1.0, pintas=0):
    H = W = tam * S
    f = campo_textura(H, W, seed, periodico=True, forca=forca)
    rgb = cor[None, None, :] * f[..., None]
    if pintas:
        r = np.random.default_rng(seed + 5)
        pm = ruido(H, W, 1, seed + 6, True) > (1 - pintas)
        pm = ndimage.gaussian_filter(pm.astype(np.float32), 0.8 * S, mode='wrap')
        rgb *= (1 - 0.35 * np.clip(pm * 3, 0, 1))[..., None]
    img = Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGB')
    img.save(os.path.join(SAIDA, nome), 'WEBP', quality=84, method=6)
    print(nome, img.size, os.path.getsize(os.path.join(SAIDA, nome)) // 1024, 'KB')


def faixa(nome, cor, seed, papel_embaixo=True, larg=1200, alt=60, forca=1.0):
    """Borda rasgada que se repete na horizontal. O lado do papel some aos poucos (funde no fundo)."""
    H, W = alt * S, larg * S
    r = np.random.default_rng(seed)
    x = np.arange(W, dtype=np.float32)
    perfil = np.zeros(W, np.float32)
    for comp, amp in ((600, 7), (300, 4.5), (150, 3), (60, 1.8), (25, 1.1), (12, .6)):
        n = max(1, round(larg / comp))
        perfil += amp * S * np.sin(2 * math.pi * n * x / W + r.random() * 2 * math.pi)
    yy = np.arange(H, dtype=np.float32)[:, None]
    meio = alt * 0.42 * S if papel_embaixo else alt * 0.58 * S
    if papel_embaixo:
        mk = (yy > meio + perfil[None, :]).astype(np.float32)
    else:
        mk = (yy < meio + perfil[None, :]).astype(np.float32)
    modo = ['nearest', 'wrap']
    b = ndimage.gaussian_filter(mk, 2.2 * S, mode=modo)
    n1 = fbm(H, W, [22 * S, 11 * S, 5 * S], seed + 1, True)
    n2 = ruido(H, W, 1.4 * S, seed + 2, True)
    a_corpo = np.clip((b - (0.5 + (n1 - 0.5) * 0.5 + (n2 - 0.5) * 0.1)) / 0.035 + 0.5, 0, 1)
    b2 = ndimage.gaussian_filter(mk, 3.4 * S, mode=modo)
    n3 = fbm(H, W, [70 * S, 35 * S, 17 * S], seed + 3, True)
    larg_f = np.clip((n3 - 0.3) * 1.7, 0, 1) * 0.34
    n4 = ruido(H, W, 1.1 * S, seed + 4, True)
    a_franja = np.maximum(np.clip((b2 - (0.5 - larg_f + (n4 - 0.5) * 0.16)) / 0.05 + 0.5, 0, 1), a_corpo)
    tex = campo_textura(H, W, seed + 9, periodico=True, forca=forca)
    cena = {'rgb': np.zeros((H, W, 3), np.float32), 'a': np.zeros((H, W), np.float32)}
    desloc = (4.5 * S, 0) if not papel_embaixo else (-1 * S, 0)
    sh = ndimage.shift(a_franja, desloc, order=1, mode='nearest')
    sh = ndimage.gaussian_filter(sh, (5 * S, 3 * S), mode=modo) * (0.34 if not papel_embaixo else 0.16)
    sobre(cena, 0, 0, np.broadcast_to(np.array([0.22, 0.17, 0.12], np.float32), (H, W, 3)), sh * (1 - a_franja))
    sobre(cena, 0, 0, FRANJA[None, None, :] * (0.5 + 0.5 * tex)[..., None], np.clip(a_franja - a_corpo, 0, 1))
    sobre(cena, 0, 0, cor[None, None, :] * tex[..., None], a_corpo)
    # o lado do papel some aos poucos para fundir com o fundo da seção
    if papel_embaixo:
        fade = np.clip((H - yy) / (H * 0.28), 0, 1)
    else:
        fade = np.clip(yy / (H * 0.28), 0, 1)
    cena['rgb'] *= fade[..., None]
    cena['a'] *= fade[:, 0][:, None] if fade.ndim == 2 else fade
    salvar(cena, nome, (W, H), qualidade=88)


if __name__ == '__main__':
    so = sys.argv[2:] if len(sys.argv) > 2 else None

    def quer(n):
        return so is None or n in so
    if quer('tiles'):
        textura_tile('papel-fundo.webp', FUNDO, 201, forca=0.8)
        textura_tile('kraft.webp', KRAFT, 202, forca=1.6, pintas=0.0015)
    if quer('faixas'):
        faixa('borda-papel-cima.webp', FUNDO, 211, papel_embaixo=False, forca=0.8)
        faixa('borda-papel-baixo.webp', FUNDO, 212, papel_embaixo=True, forca=0.8)
        faixa('borda-kraft.webp', KRAFT, 213, papel_embaixo=True, forca=1.6)
    if quer('papeis'):
        papel('papel-branco.webp', hexa('#f7f3eb'), 301)
        papel('papel-creme.webp', hexa('#ece4d4'), 302)
        papel('papel-azul.webp', AZUL_CLARO, 303)
        papel('papel-salvia.webp', hexa('#c3cfb4'), 304)
        papel('papel-areia.webp', hexa('#eedcbd'), 305)
        fita('fita-1.webp', hexa('#d8c29c'), 311)
        fita('fita-2.webp', hexa('#cdb58c'), 312, w=110)
        selo('selo-mostarda.webp', SOL, 321)
    if quer('icones'):
        icone('icone-vaga.webp', icone_vaga, 401)
        icone('icone-estudo.webp', icone_estudo, 402)
        icone('icone-certificado.webp', icone_certificado, 403)
        icone('icone-candidatura.webp', icone_candidatura, 404)
        icone('icone-capelo.webp', icone_capelo, 405)
    if quer('heroi'):
        heroi()


# ---------- área do aluno ----------
def avatar_vazio(cena, p):
    p(elipse(160, 160, 138, 138), AZUL_CLARO, 501, amp=3)
    p(elipse(160, 250, 84, 54), CASA, 502, amp=2)
    p(elipse(160, 128, 46, 50), CASA, 503, amp=2)
    rabisco(cena, [[(262, 70), (280, 52)], [(276, 96), (300, 90)]], espessura=6, seed=61)


def roseta(cena, p):
    p([(118, 190), (154, 190), (140, 300), (122, 282), (104, 300)], AZUL, 511, amp=1, franja=0.3, sombra=0.5)
    p([(166, 190), (202, 190), (218, 298), (198, 282), (180, 302)], AZUL, 512, amp=1, franja=0.3, sombra=0.5)
    pts = []
    for i in range(48):
        t = 2 * math.pi * i / 48
        r = 92 if i % 2 == 0 else 80
        pts.append((160 + r * math.cos(t), 150 + r * math.sin(t)))
    p(pts, SOL, 513, amp=1)
    p(elipse(160, 150, 62, 62), hexa('#f0c95a'), 514, amp=1.5, sombra=0.4)
    rabisco(cena, [[(134, 152), (152, 172), (190, 128)]], espessura=8, seed=62)


def icone_arquivo(cena, p):
    p(girar([(70, 40), (220, 40), (260, 80), (260, 290), (70, 290)], 165, 165, -4), CASA, 521, amp=1.5)
    p(girar([(220, 40), (260, 80), (220, 80)], 165, 165, -4), hexa('#ddd3bf'), 522, amp=0.6, franja=0.3, sombra=0.6)
    linhas = [girar(l, 165, 165, -4) for l in ([(100, 120), (200, 120)], [(100, 150), (228, 150)],
                                                  [(100, 180), (210, 180)], [(100, 210), (228, 210)],
                                                  [(100, 240), (180, 240)])]
    rabisco(cena, linhas, espessura=5, seed=63)
    p(girar([(96, 70), (150, 70), (150, 96), (96, 96)], 165, 165, -4), TELHA, 523, amp=0.8, franja=0.4, sombra=0.4)


if __name__ == '__main__' and 'aluno' in sys.argv[2:]:
    icone('avatar-vazio.webp', avatar_vazio, 601)
    icone('roseta.webp', roseta, 602)
    icone('icone-arquivo.webp', icone_arquivo, 603)
    selo('selo-azul.webp', AZUL_CLARO, 611)
    selo('selo-salvia.webp', hexa('#c3cfb4'), 612)
    selo('selo-cinza.webp', hexa('#dcd8d0'), 613)


# ---------- colagem em camadas (para animar) ----------
def para_imagem(cena, tamanho):
    a = np.clip(cena['a'], 0, 1)
    rgb = cena['rgb'] / np.maximum(a, 1e-6)[..., None]
    rgba = np.dstack([np.clip(rgb, 0, 1), a])
    img = Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), 'RGBA')
    return img.resize(tamanho, Image.LANCZOS)


def heroi_camadas():
    LF, AF = 2200, 1000
    camadas = {
        'fundo': None,
        'nuvem-a': (590, 0, 1010, 260),
        'nuvem-b': (1030, 70, 1380, 295),
        'capelo': (920, 170, 1260, 400),
        'raios': (1740, 90, 1930, 420),
        'brilhos': (835, 85, 1715, 355),
    }
    for nome, caixa in camadas.items():
        if caixa is None:
            bx, by, bw, bh = 0, 0, LF, AF
        else:
            bx, by, bw, bh = caixa[0], caixa[1], caixa[2] - caixa[0], caixa[3] - caixa[1]
        H, W = bh * S, bw * S
        cena = nova_cena(H, W, CEU if nome == 'fundo' else None, seed=1 if nome == 'fundo' else 70 + len(nome))

        def sh(pts):
            return [(x - bx, y - by) for x, y in pts]

        def p(pts, cor, seed, amp=5, **kw):
            peca(cena, mascara(H, W, [rasgar(sh(pts), amp, seed)]), cor, seed, **kw)

        def r(linhas, **kw):
            rabisco(cena, [sh(l) for l in linhas], **kw)

        if nome == 'fundo':
            p([(-60, -60), (650, -60), (575, 110), (440, 240), (250, 330), (-60, 410)], MOSTARDA, 11, amp=9)
            p([(1530, -60), (2260, -60), (2260, 560), (1990, 500), (1765, 420), (1640, 250)], BEGE, 12, amp=8)
            p(elipse(1930, 215, 118, 118), SOL, 13, amp=6)
            p(onda(-60, 2260, 640, [(55, 900), (24, 380), (9, 150)], 14, 1060), SALVIA, 14, amp=4)
            p(elipse(1460, 1085, 645, 765), AZUL, 15, amp=7)
            centro = bezier((1180, 1040), (1600, 820), (1240, 560), (1455, 352))
            esq, dirt = [], []
            for i in range(len(centro)):
                t = i / (len(centro) - 1)
                x, y = centro[i]
                xa, ya = centro[max(0, i - 1)]
                xb, yb = centro[min(len(centro) - 1, i + 1)]
                tx, ty = xb - xa, yb - ya
                L = math.hypot(tx, ty) + 1e-9
                nx, ny = -ty / L, tx / L
                larg = (175 * (1 - t) + 34 * t) / 2
                esq.append((x + nx * larg, y + ny * larg))
                dirt.append((x - nx * larg, y - ny * larg))
            p(esq + dirt[::-1], CAMINHO, 16, amp=4, sombra=0.7)
            tracos = []
            i = 18
            while i < 168:
                tracos.append(centro[i:i + 9])
                i += 18
            r(tracos, espessura=4.5, alfa=0.75, seed=3)
            p([(1388, 262), (1524, 262), (1524, 374), (1388, 374)], CASA, 17, amp=2.5)
            p([(1362, 274), (1456, 180), (1550, 274)], TELHA, 18, amp=3)
            p([(1412, 296), (1468, 296), (1468, 344), (1412, 344)], JANELA, 19, amp=1.5, sombra=0.4)
            p([(1488, 318), (1511, 318), (1511, 374), (1488, 374)], AZUL, 22, amp=1.5, sombra=0.4)
            r([[(1424, 305), (1456, 305), (1456, 327), (1424, 327), (1424, 305)], [(1418, 334), (1462, 334)]],
              espessura=3.2, seed=4)
            p(elipse(1612, 318, 50, 54), OLIVA_CLARA, 23, amp=3)
            r([[(1612, 362), (1612, 398)]], espessura=6, seed=5)
            p(onda(-60, 980, 790, [(26, 700), (10, 240)], 27, 1060, extra=260), SALVIA_ESCURA, 27, amp=4)
            p(onda(-60, 1150, 880, [(30, 820), (12, 300)], 28, 1060, extra=200), AREIA, 28, amp=5)
            pts = []
            for k in range(61):
                x = 1580 + 700 * k / 60
                u = (x - 1580) / 700
                pts.append((x, 1015 - 345 * u ** 0.75 + 14 * math.sin(x / 70)))
            p(pts + [(2280, 1060), (1580, 1060)], OLIVA, 29, amp=5)
            yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
            rr = ((xx / W - 0.55) ** 2 + (yy / H - 0.45) ** 2)
            cena['rgb'] *= (1 - 0.10 * rr)[..., None]
            salvar(cena, 'heroi-fundo.webp', (LF, AF), qualidade=82)
            continue
        if nome == 'nuvem-a':
            circ = [elipse(cx, cy, rr_, rr_ * 0.92) for cx, cy, rr_ in [(690, 150, 58), (765, 118, 80), (855, 140, 66), (925, 158, 46)]]
            peca(cena, mascara(H, W, [rasgar(sh(e), 3, 20 + k) for k, e in enumerate(circ)]), NUVEM, 21)
        elif nome == 'nuvem-b':
            circ = [elipse(cx, cy, rr_, rr_ * 0.92) for cx, cy, rr_ in [(1115, 205, 44), (1178, 175, 62), (1246, 190, 54), (1298, 210, 38)]]
            peca(cena, mascara(H, W, [rasgar(sh(e), 3, 30 + k) for k, e in enumerate(circ)]), NUVEM, 31)
        elif nome == 'capelo':
            r([[(965, 250), (1008, 262)], [(950, 287), (998, 292)], [(968, 324), (1006, 316)]], espessura=6, seed=7)
            p(girar([(1075, 282), (1175, 282), (1170, 322), (1080, 322)], 1125, 278, -12), CARVAO_2, 24, amp=2, franja=0.6)
            p(girar([(1030, 262), (1125, 226), (1220, 262), (1125, 298)], 1125, 278, -12), CARVAO, 25, amp=2.5, franja=0.8)
            r([girar([(1125, 262), (1192, 274), (1203, 322)], 1125, 278, -12)], espessura=5, cor=MOSTARDA, alfa=1, seed=6)
            p(girar([(1194, 318), (1212, 318), (1212, 346), (1194, 346)], 1125, 278, -12), MOSTARDA, 26, amp=1.5, franja=0.5, sombra=0.5)
        elif nome == 'raios':
            raios = []
            for ang in (150, 185, 220, 255):
                a_ = math.radians(ang)
                raios.append([(1930 + math.cos(a_) * 146, 215 - math.sin(a_) * 146),
                              (1930 + math.cos(a_) * 188, 215 - math.sin(a_) * 188)])
            r(raios, espessura=7, seed=8)
        elif nome == 'brilhos':
            r(estrela(990, 150, 17) + estrela(1690, 112, 13) + estrela(860, 330, 11), espessura=4.5, seed=9)
        parte = para_imagem(cena, (bw, bh))
        cheia = Image.new('RGBA', (LF, AF), (0, 0, 0, 0))
        cheia.paste(parte, (bx, by), parte)
        caminho = os.path.join(SAIDA, 'heroi-' + nome + '.webp')
        cheia.save(caminho, 'WEBP', quality=88, method=6)
        print('heroi-' + nome + '.webp', os.path.getsize(caminho) // 1024, 'KB')


if __name__ == '__main__' and 'camadas' in sys.argv[2:]:
    heroi_camadas()

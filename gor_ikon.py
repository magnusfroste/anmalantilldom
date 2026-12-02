#!/usr/bin/env python3
"""Ikoner för Från anmälan till dom: tingsrättens pelarrad på appens blå.
Kör: python3 gor_ikon.py  (skriver site.webmanifest:ns ikoner + favicon-48.png)"""
import os
from PIL import Image, ImageDraw

INK = (46, 94, 140)      # appens accent (tingsrättens blå)
PAPER = (251, 247, 239)
GOLD = (232, 185, 74)
DAMP = (110, 103, 88)
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def draw(size, maskable=False):
    S = size * 4
    im = Image.new("RGB", (S, S), INK)
    d = ImageDraw.Draw(im)
    if maskable:
        pass  # fullbleed-färg, motivet skalas ned
    # soclen
    d.rounded_rectangle([S*0.12, S*0.76, S*0.88, S*0.86], radius=S*0.03, fill=PAPER)
    # tre pelare (läsbara ända ned till 48 px: grova, jämna mellanrum)
    for i in range(3):
        x = S*(0.20 + i*0.22)
        w = S*0.12
        d.rectangle([x, S*0.42, x+w, S*0.76], fill=PAPER)
    #fronton (tak)
    d.polygon([(S*0.14, S*0.42), (S*0.86, S*0.42), (S*0.50, S*0.24)], fill=PAPER)
    # guldplupp i frontongaveln (tennplugg/sigill)
    r = S*0.06
    d.ellipse([S*0.50-r, S*0.36-r, S*0.50+r, S*0.36+r], fill=GOLD)
    im = im.resize((size, size), Image.LANCZOS)
    return im


def main():
    draw(48).save(os.path.join(PUB, "favicon-48.png"))
    draw(192).save(os.path.join(PUB, "icon-192.png"))
    draw(512).save(os.path.join(PUB, "icon-512.png"))
    draw(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    m = draw(512, maskable=True)
    full = Image.new("RGB", (512, 512), INK)
    inner = m.resize((int(512*0.8), int(512*0.8)), Image.LANCZOS)
    full.paste(inner, (512*1//10, 512*1//10))
    full.save(os.path.join(PUB, "icon-maskable-512.png"))
    print("ikoner klara")


main()
# Erzeugt build/icon.png (1024 px) – Aufruf: python3 build/make-icon.py build/icon.png  (benötigt Pillow; danach icon.ico/Laufzeit-Icon siehe Kommentar unten)
# App-Symbol mit PIL zeichnen (SVG-Renderer hier nicht verfügbar) – Maße im 200er-Raster des Maskottchens
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import math, sys
S = 4096; K = S / 1024                     # Arbeitsgröße, danach verkleinern
img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
def lay(): return Image.new('RGBA', (S, S), (0, 0, 0, 0))
def P(x, y): return (152 * K + x * 3.6 * K, 140 * K + y * 3.6 * K)    # Maskottchen-Koordinaten → Bild
def R(r): return r * 3.6 * K
# Hintergrund: abgerundetes Quadrat mit Verlauf
bg = lay(); m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).rounded_rectangle([100 * K, 100 * K, 924 * K, 924 * K], radius=185 * K, fill=255)
gd = ImageDraw.Draw(bg)
for y in range(int(100 * K), int(924 * K)):
    t = (y - 100 * K) / (824 * K); c = tuple(int(a + (b - a) * t) for a, b in zip((38, 43, 54), (11, 12, 16))); gd.line([(0, y), (S, y)], fill=c + (255,))
img.paste(bg, (0, 0), m)
glow = lay(); ImageDraw.Draw(glow).ellipse([250 * K, 220 * K, 774 * K, 744 * K], fill=(47, 155, 255, 70)); glow = glow.filter(ImageFilter.GaussianBlur(90 * K))
g2 = Image.new('RGBA', (S, S)); g2.paste(glow, (0, 0), m); img = Image.alpha_composite(img, g2)
d = ImageDraw.Draw(img)
# Schallplatte
cx, cy = P(100, 104); r = R(86)
d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(16, 17, 22, 255))
ov = lay(); od = ImageDraw.Draw(ov)
for rr in (76, 66, 56, 46): q = R(rr); od.ellipse([cx - q, cy - q, cx + q, cy + q], outline=(255, 255, 255, 26), width=int(R(1.4)))
od.arc([cx - R(80), cy - R(80), cx + R(80), cy + R(80)], start=200, end=245, fill=(255, 255, 255, 55), width=int(R(4)))
img = Image.alpha_composite(img, ov); d = ImageDraw.Draw(img)
# Kopf
hx, hy = P(100, 112); d.ellipse([hx - R(58), hy - R(52), hx + R(58), hy + R(52)], fill=(166, 126, 88, 255), outline=(90, 62, 39, 255), width=int(R(3)))
sh = lay(); ImageDraw.Draw(sh).ellipse([hx - R(48), hy - R(48), hx + R(40), hy + R(10)], fill=(255, 255, 255, 40)); sh = sh.filter(ImageFilter.GaussianBlur(R(10))); img = Image.alpha_composite(img, sh); d = ImageDraw.Draw(img)
# Gesichtsmaske (helle Fläche): zwei Ellipsen + Kinn
d.ellipse([*P(54, 76), *P(146, 152)], fill=(243, 223, 194, 255))
d.polygon([P(70, 82), P(100, 90), P(130, 82), P(140, 100), P(60, 100)], fill=(243, 223, 194, 255))
# Augenflecken (gedreht)
def patch(xc, yc, ang):
    L = lay(); ImageDraw.Draw(L).ellipse([xc - R(17), yc - R(10), xc + R(17), yc + R(10)], fill=(90, 62, 39, 255))
    return L.rotate(-ang, center=(xc, yc), resample=Image.BICUBIC)
for (x, y, a) in ((78, 106, 18), (122, 106, -18)): px, py = P(x, y); img = Image.alpha_composite(img, patch(px, py, a))
d = ImageDraw.Draw(img)
# geschlossene Augen (Bögen)
for x in (78, 122): ex, ey = P(x, 104); d.arc([ex - R(8), ey - R(5), ex + R(8), ey + R(5)], start=20, end=160, fill=(243, 223, 194, 255), width=int(R(3.2)))
# Nase, Lächeln, Bäckchen
nx, ny = P(100, 121); d.ellipse([nx - R(8), ny - R(5.5), nx + R(8), ny + R(5.5)], fill=(58, 39, 24, 255))
sx, sy = P(100, 128); d.arc([sx - R(12), sy - R(6), sx + R(12), sy + R(7)], start=25, end=155, fill=(58, 39, 24, 255), width=int(R(3)))
ov = lay(); od = ImageDraw.Draw(ov)
for x in (68, 132): bx, by = P(x, 126); od.ellipse([bx - R(5), by - R(5), bx + R(5), by + R(5)], fill=(255, 138, 122, 115))
img = Image.alpha_composite(img, ov); d = ImageDraw.Draw(img)
# Kopfhörer-Bügel
bx0, by0 = P(44, 46); bx1, by1 = P(156, 170)
d.arc([bx0, by0, bx1, by1], start=180, end=360, fill=(29, 32, 39, 255), width=int(R(11)))
d.arc([bx0 + R(3), by0 + R(3), bx1 - R(3), by1 - R(3)], start=182, end=358, fill=(47, 155, 255, 255), width=int(R(5)))
for x0 in (30, 146):
    a, b = P(x0, 96), P(x0 + 24, 134); d.rounded_rectangle([*a, *b], radius=R(11), fill=(240, 130, 40, 255), outline=(122, 58, 8, 255), width=int(R(2.5)))
    h1, h2 = P(x0 + 5, 104), P(x0 + 11, 126); ov = lay(); ImageDraw.Draw(ov).rounded_rectangle([*h1, *h2], radius=R(3), fill=(255, 255, 255, 90)); img = Image.alpha_composite(img, ov); d = ImageDraw.Draw(img)
# zZ und Note
try: f1 = ImageFont.truetype('/usr/share/fonts/truetype/lato/Lato-Black.ttf', int(R(24))); f2 = ImageFont.truetype('/usr/share/fonts/truetype/lato/Lato-Black.ttf', int(R(16)))
except Exception: f1 = f2 = ImageFont.load_default()
d.text(P(148, 24), 'z', font=f1, fill=(159, 208, 255, 255)); d.text(P(165, 10), 'z', font=f2, fill=(140, 190, 240, 255))
nx0, ny0 = P(24, 55); d.ellipse([nx0 - R(6), ny0 - R(5), nx0 + R(6), ny0 + R(5)], fill=(61, 220, 132, 255))
d.polygon([P(28, 36), P(42, 32), P(42, 38), P(31, 41), P(31, 56), P(28, 56)], fill=(61, 220, 132, 255))
out = img.resize((1024, 1024), Image.LANCZOS); out.save(sys.argv[1])

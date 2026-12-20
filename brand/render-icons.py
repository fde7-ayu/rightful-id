import math, re, sys
from PIL import Image, ImageDraw

P1 = "M163 0H1013A472 472 0 0 1 1242 884L1600 1298H1425Q1287 1298 1197 1193L777 708H1013A236 236 0 0 0 1249 472A236 236 0 0 0 1013 236H507Q367 236 276 129Z"
P2 = "M0 354H643Q783 354 874 459L987 590H517L1130 1298H960Q817 1298 726 1193Z"
W, H = 1600.0, 1298.0

def tokens(d):
    return re.findall(r"[A-Za-z]|-?\d*\.?\d+", d)

def arc_points(x1, y1, rx, ry, phi, fa, fs, x2, y2, n=64):
    phi = math.radians(phi); c, s = math.cos(phi), math.sin(phi)
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    x1p, y1p = c*dx + s*dy, -s*dx + c*dy
    lam = x1p**2/rx**2 + y1p**2/ry**2
    if lam > 1: rx *= math.sqrt(lam); ry *= math.sqrt(lam)
    num = rx*rx*ry*ry - rx*rx*y1p*y1p - ry*ry*x1p*x1p
    den = rx*rx*y1p*y1p + ry*ry*x1p*x1p
    co = math.sqrt(max(0, num/den)) * (-1 if fa == fs else 1)
    cxp, cyp = co*rx*y1p/ry, -co*ry*x1p/rx
    cx = c*cxp - s*cyp + (x1+x2)/2; cy = s*cxp + c*cyp + (y1+y2)/2
    def ang(ux, uy, vx, vy):
        a = math.atan2(ux*vy - uy*vx, ux*vx + uy*vy); return a
    t1 = ang(1, 0, (x1p-cxp)/rx, (y1p-cyp)/ry)
    dt = ang((x1p-cxp)/rx, (y1p-cyp)/ry, (-x1p-cxp)/rx, (-y1p-cyp)/ry)
    if not fs and dt > 0: dt -= 2*math.pi
    if fs and dt < 0: dt += 2*math.pi
    pts = []
    for i in range(1, n+1):
        t = t1 + dt*i/n
        pts.append((cx + rx*math.cos(t)*c - ry*math.sin(t)*s, cy + rx*math.cos(t)*s + ry*math.sin(t)*c))
    return pts

def flatten(d):
    t = tokens(d); i = 0; pts = []; x = y = 0; cmd = None
    def num():
        nonlocal i; v = float(t[i]); i += 1; return v
    while i < len(t):
        if t[i].isalpha(): cmd = t[i]; i += 1
        if cmd == 'M': x, y = num(), num(); pts.append((x, y))
        elif cmd == 'H': x = num(); pts.append((x, y))
        elif cmd == 'L': x, y = num(), num(); pts.append((x, y))
        elif cmd == 'Q':
            qx, qy, ex, ey = num(), num(), num(), num()
            for k in range(1, 33):
                u = k/32
                pts.append(((1-u)**2*x + 2*(1-u)*u*qx + u*u*ex, (1-u)**2*y + 2*(1-u)*u*qy + u*u*ey))
            x, y = ex, ey
        elif cmd == 'A':
            rx, ry, rot, fa, fs, ex, ey = num(), num(), num(), num(), num(), num(), num()
            pts += arc_points(x, y, rx, ry, rot, int(fa), int(fs), ex, ey)
            x, y = ex, ey
        elif cmd == 'Z': pass
    return pts

def render(size, color, pad_frac=0.06, ss=8):
    """Square transparent PNG with the R mark centred, `pad_frac` margin each side."""
    big = size*ss
    im = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    inner = big*(1 - 2*pad_frac)
    sc = inner / max(W, H)
    ox = (big - W*sc)/2; oy = (big - H*sc)/2
    for p in (P1, P2):
        dr.polygon([(ox + px*sc, oy + py*sc) for px, py in flatten(p)], fill=color)
    return im.resize((size, size), Image.LANCZOS)

if __name__ == "__main__":
    out = sys.argv[1]; hexcol = sys.argv[2]
    col = tuple(int(hexcol[j:j+2], 16) for j in (0, 2, 4)) + (255,)
    sizes = {"favicon-16x16.png": 16, "favicon-32x32.png": 32, "apple-touch-icon.png": 180,
             "android-chrome-192x192.png": 192, "android-chrome-512x512.png": 512, "mstile-150x150.png": 150}
    for name, s in sizes.items():
        render(s, col, 0.08 if s <= 32 else 0.12).save(f"{out}/{name}", optimize=True)
    ico = render(256, col, 0.06)
    ico.save(f"{out}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    render(1024, col, 0.06).save(f"{out}/rightful-mark.png", optimize=True)

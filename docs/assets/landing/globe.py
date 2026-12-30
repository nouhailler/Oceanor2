"""Globe de la page de présentation : image NASA Blue Marble (domaine public) en projection orthographique,
avec, en option, l'anomalie de température de surface NOAA OISST v2.1 d'un jour réel superposée sur l'océan.

Usage :
  python3 docs/assets/landing/globe.py <blue-marble.jpg> <earth-water.png> <map.json|-> <sortie.webp> <lat0> <lon0> [taille]
  map.json : réponse réelle de /api/map (enregistrée), ou « - » pour le globe seul, sans donnée.
Palette : ANOM_STOPS de src/lib/analysis.ts (identique à la carte de l'application).
"""
import json, sys
import numpy as np
from PIL import Image, ImageFilter

ANOM_STOPS = [(-3, (37, 52, 148)), (-2, (44, 127, 184)), (-1, (65, 182, 196)), (-0.25, (199, 233, 238)), (0, (245, 245, 240)),
              (0.25, (254, 232, 200)), (1, (253, 174, 97)), (2, (230, 85, 50)), (3, (178, 24, 43)), (4.5, (110, 0, 60))]

def ramp(v):
    xs = np.array([s[0] for s in ANOM_STOPS]); out = np.zeros(v.shape + (3,))
    for c in range(3):
        out[..., c] = np.interp(v, xs, [s[1][c] for s in ANOM_STOPS])
    return out

def main():
    tex_p, water_p, map_p, out_p, lat0, lon0 = sys.argv[1:7]
    size = int(sys.argv[7]) if len(sys.argv) > 7 else 1600
    lat0, lon0 = np.radians(float(lat0)), np.radians(float(lon0))
    tex = np.asarray(Image.open(tex_p).convert('RGB'), dtype=np.float32)
    H, W = tex.shape[:2]
    water = np.asarray(Image.open(water_p).convert('L').resize((W, H), Image.BILINEAR), dtype=np.float32) / 255

    overlay = None
    if map_p != '-':
        m = json.load(open(map_p))
        lats, lons = np.array(m['lats']), np.array(m['lons'])
        a = np.array([np.nan if x is None else x for x in m['anom']], dtype=float).reshape(len(lats), len(lons))
        # grille en latitudes croissantes → image du nord au sud ; longitudes −180..180
        a = a[::-1]
        order = np.argsort(np.where(lons > 180, lons - 360, lons)); a = a[:, order]
        # Prolonge de deux mailles vers la côte (moyenne des voisines) pour que la superposition, masquée
        # ensuite par le masque d'eau de la NASA, ne laisse pas de liseré clair le long du littoral.
        for _ in range(2):
            pad = np.pad(a, 1, constant_values=np.nan)
            nb = np.stack([pad[1 + dy:pad.shape[0] - 1 + dy, 1 + dx:pad.shape[1] - 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx])
            fill = np.nanmean(np.where(np.isnan(nb), np.nan, nb), axis=0) if np.any(~np.isnan(nb)) else a
            a = np.where(np.isnan(a), fill, a)
        valid = ~np.isnan(a)
        rgb = ramp(np.nan_to_num(a)); alpha = valid.astype(float)
        small = np.dstack([rgb * alpha[..., None], alpha * 255]).astype(np.uint8)
        im = Image.fromarray(small, 'RGBA').resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(3))
        ov = np.asarray(im, dtype=np.float32)
        al = ov[..., 3:4] / 255
        col = np.where(al > 0.01, ov[..., :3] / np.maximum(al, 0.01), 0)
        # La grille couvre 89.875°S..89.875°N ; recadrage implicite par la taille de l'image.
        overlay = (col, np.clip(al[..., 0] * 1.4, 0, 1) * water)

    R = size * 0.47; cx = cy = size / 2
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    x = (xx - cx) / R; y = (cy - yy) / R
    rho2 = x * x + y * y; inside = rho2 <= 1
    z = np.sqrt(np.clip(1 - rho2, 0, 1))
    # orthographique inverse
    lat = np.arcsin(np.clip(z * np.sin(lat0) + y * np.cos(lat0), -1, 1))
    lon = lon0 + np.arctan2(x, z * np.cos(lat0) - y * np.sin(lat0))
    u = ((np.degrees(lon) + 180) % 360) / 360 * (W - 1)
    v = (90 - np.degrees(lat)) / 180 * (H - 1)
    ui, vi = u.astype(int), v.astype(int)
    img = tex[vi, ui]
    if overlay is not None:
        col, al = overlay
        k = (al[vi, ui] * 0.82)[..., None]
        img = img * (1 - k) + col[vi, ui] * k
    # éclairage doux (lumière en haut à gauche) et assombrissement du limbe
    light = np.array([-0.45, 0.35, 0.82]); light /= np.linalg.norm(light)
    lam = np.clip(x * light[0] + y * light[1] + z * light[2], 0, 1)
    shade = 0.28 + 0.72 * lam ** 0.8
    img = img * shade[..., None]
    rgba = np.zeros((size, size, 4), np.float32)
    rgba[..., :3] = img; rgba[..., 3] = inside * 255
    # lissage du bord
    edge = np.clip((1 - np.sqrt(rho2)) * R, 0, 1); rgba[..., 3] *= edge
    # halo atmosphérique fin
    d = np.sqrt(rho2); halo = np.clip(1 - (d - 1) / 0.05, 0, 1) * (d > 1)
    halo = halo ** 2.2
    atm = np.array([110, 200, 235], np.float32)
    hal_a = halo * 150
    out_a = rgba[..., 3] + hal_a * (1 - rgba[..., 3] / 255)
    rgba[..., :3] = np.where(out_a[..., None] > 0, (rgba[..., :3] * rgba[..., 3:4] + atm * hal_a[..., None] * (1 - rgba[..., 3:4] / 255)) / np.maximum(out_a[..., None], 1e-3), 0)
    rgba[..., 3] = out_a
    # rim bleuté à l'intérieur du disque
    rim = np.clip((d - 0.86) / 0.14, 0, 1) ** 2 * inside
    rgba[..., :3] = rgba[..., :3] * (1 - rim[..., None] * 0.45) + atm * rim[..., None] * 0.45
    Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA').save(out_p, 'WEBP', quality=82, method=6)
    print(out_p)

if __name__ == '__main__':
    main()

# tools/istoria-anaglyfo.py — το ανάγλυφο για την καρτέλα «Στον χάρτη» της istoria-voithima.html.
#
# Πηγή: τα δημόσια terrain tiles της Mapzen στο AWS Open Data (μορφή «terrarium», Web Mercator).
# Τρέχει ΜΙΑ φορά στο Mac. Το αποτέλεσμα (webp) μπαίνει στο repo· καμία κλήση δικτύου στο runtime.
# Θάλασσα = διάφανη (η σελίδα ζωγραφίζει το νερό). Χρώμα = η παλέτα «Β+» που διάλεξε (02/12/26, als-v809).
#
#   python3 -I tools/istoria-anaglyfo.py <z> <lon0> <lon1> <lat0> <lat1> <out.webp> [feather_px] [υπερύψωση]
#   Όσα έγιναν (als-v809): z6 6 48 26 48 vasi 0 13 · z7 17.5 37.0 32.8 42.6 mesogeios 110 6.6 · z9 19.3 29.4 34.7 41.3 aigaio 260 2.2
#   (η χαμηλή ανάλυση «ισιώνει» τις κλίσεις: η ευρεία θέλει ~3× υπερύψωση για να μη φαίνεται ραφή)
#
# Οι γωνίες (lon/lat) ΠΡΕΠΕΙ να είναι ίδιες με του TXRELIEF στη σελίδα: εκεί τοποθετείται η εικόνα.
import io, math, sys, urllib.request
import numpy as np
from PIL import Image

Z = int(sys.argv[1]); LON0, LON1, LAT0, LAT1 = map(float, sys.argv[2:6]); OUT = sys.argv[6]
FEATHER = int(sys.argv[7]) if len(sys.argv) > 7 else 0
EXAG = float(sys.argv[8]) if len(sys.argv) > 8 else 2.2

def px(lon, lat):
    n = 256 * 2 ** Z
    return (lon + 180) / 360 * n, (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n

x0, y0 = px(LON0, LAT1); x1, y1 = px(LON1, LAT0)
tx0, ty0, tx1, ty1 = int(x0 // 256), int(y0 // 256), int(x1 // 256), int(y1 // 256)
W, H = (tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256
mos = np.zeros((H, W, 3))
for ty in range(ty0, ty1 + 1):
    for tx in range(tx0, tx1 + 1):
        url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{tx}/{ty}.png'
        im = Image.open(io.BytesIO(urllib.request.urlopen(url, timeout=40).read())).convert('RGB')
        mos[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = np.asarray(im, dtype=np.float64)
elev = mos[..., 0] * 256 + mos[..., 1] + mos[..., 2] / 256 - 32768
e = elev[int(round(y0 - ty0 * 256)):int(round(y1 - ty0 * 256)), int(round(x0 - tx0 * 256)):int(round(x1 - tx0 * 256))]

cell = 40075016.686 * math.cos(math.radians((LAT0 + LAT1) / 2)) / (256 * 2 ** Z)
gy, gx = np.gradient(e * EXAG, cell)
slope = np.pi / 2 - np.arctan(np.hypot(gx, gy)); aspect = np.arctan2(-gx, gy)
az, alt = math.radians(315), math.radians(45)
shade = np.clip(np.sin(alt) * np.sin(slope) + np.cos(alt) * np.cos(slope) * np.cos(az - aspect), 0, 1)

stops = [(0, (236, 224, 190)), (300, (226, 210, 168)), (900, (206, 184, 138)), (1800, (176, 150, 108)), (2900, (150, 126, 92)), (5200, (138, 116, 86))]
h = np.clip(e, 0, 5200); col = np.zeros(e.shape + (3,))
for (a, ca), (b, cb) in zip(stops, stops[1:]):
    m = (h >= a) & (h <= b); t = ((h - a) / (b - a))[m][:, None]
    col[m] = np.array(ca) * (1 - t) + np.array(cb) * t
rgb = np.clip(col * (0.62 + 0.52 * shade)[..., None], 0, 255).astype(np.uint8)
alpha = np.where(e > 0.5, 255.0, 0.0)
if FEATHER:   # σβήσιμο στις άκρες, για να μη φαίνεται ραφή πάνω στην ευρεία εικόνα
    hh, ww = alpha.shape
    ry = np.clip(np.minimum(np.arange(hh), np.arange(hh)[::-1]) / FEATHER, 0, 1)
    rx = np.clip(np.minimum(np.arange(ww), np.arange(ww)[::-1]) / FEATHER, 0, 1)
    alpha = alpha * np.minimum.outer(ry, rx)
img = Image.fromarray(np.dstack([rgb, alpha.astype(np.uint8)]), 'RGBA')
img.save(OUT, 'WEBP', quality=80, method=6)
print(OUT, img.width, 'x', img.height, 'tiles', (tx1 - tx0 + 1) * (ty1 - ty0 + 1))

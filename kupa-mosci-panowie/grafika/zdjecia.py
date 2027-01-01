"""Pobiera kadry z galerii Filmwebu i przycina do okna karty: python3 grafika/zdjecia.py [folder_z_gotowymi_webp]
Kadry są chronione prawem autorskim, więc nie trafiają do gita (tylko prywatny prototyp)."""
import subprocess, sys, time
from io import BytesIO
from pathlib import Path
from PIL import Image
A = Path(__file__).parent.parent / 'assets'
BAZA = {'1101': ['https://fwcdn.pl/fph/11/85/1185/{}_1.10.webp'], '1136': ['https://fwcdn.pl/fph/12/03/1203/{}_1.10.webp'],
        '490': ['https://fwcdn.pl/fph/01/37/137/{}_4.10.webp', 'https://fwcdn.pl/fph/01/37/137/{}_5.10.webp']}
def pobierz(i):
    for k, adresy in BAZA.items():
        if str(i).startswith(k):
            for u in adresy:
                r = subprocess.run(['curl', '-sf', '-m', '30', u.format(i)], capture_output=True); time.sleep(1)
                if r.returncode == 0: return r.stdout
    raise SystemExit(f'Nie udało się pobrać zdjęcia {i}')
# nazwa: (id zdjęcia, środek x, środek y, wysokość kadru), wszystko w ułamkach zdjęcia
P = {
 'andrzej_kmicic': (1101567, .5, .5, 1), 'michal_wolodyjowski': (1136814, .62, .5, 1), 'ketling': (1136813, .27, .5, .92),
 'jan_skrzetuski': (490824, .5, .36, .64), 'adam_nowowiejski': (1136822, .5, .5, 1), 'longinus_podbipieta': (490822, .5, .32, .64),
 'jurko_bohun': (490823, .5, .32, .64), 'tuhaj_bej': (490827, .5, .42, .64), 'husaria': (490819, .5, .36, .64), 'kozacy_zaporoscy': (490798, .55, .5, 1),
 'jan_onufry_zagloba': (1101575, .5, .5, 1), 'boguslaw_radziwill': (1101584, .5, .5, 1), 'azja_tuhajbejowicz': (1136804, .24, .42, .72),
 'basia_wolodyjowska': (1136816, .62, .5, 1), 'rzedzian': (490813, .5, .4, .64), 'kuklinowski': (1101560, .775, .47, .36), 'stary_kiemlicz': (1101552, .2, .55, .6),
 'general_muller': (1101560, .95, .38, .35), 'bohdan_chmielnicki': (490793, .6, .5, 1), 'tatarski_zwiad': (490776, .5, .5, 1), 'szwedzki_zwiad': (1101560, .2, .5, 1),
 'olenka_billewiczowna': (1101599, .5, .4, .64), 'ksiadz_kordecki': (1101576, .52, .62, .62), 'janusz_radziwill': (1101587, .5, .36, .64),
 'jan_kazimierz': (1101596, .5, .4, .64), 'jan_sobieski': (1136812, .32, .55, .88), 'krzysia_drohojowska': (1136829, .7, .5, 1), 'helena_kurcewiczowna': (490771, .5, .5, 1),
 'jeremi_wisniowiecki': (490814, .5, .36, .64), 'dwor_krolewski': (490775, .5, .5, 1), 'konfederaci': (1101568, .45, .5, 1),
}
W = {
 'potop_szwedzki': (1101560, .5, .5, 1), 'kapitulacja_pod_ujsciem': (1101574, .5, .5, 1), 'zdrada_w_kiejdanach': (1101580, .5, .5, 1),
 'bitwa_nad_zoltymi_wodami': (490788, .45, .5, 1), 'obrona_jasnej_gory': (1101570, .4, .5, 1), 'powrot_krola': (1101562, .5, .5, 1), 'odzyskanie_warszawy': (1101572, .62, .5, 1),
 'bitwa_pod_beresteczkiem': (490792, .6, .5, 1), 'wojna_partyzancka': (1101581, .5, .5, 1), 'intrygi_magnackie': (1101579, .45, .5, 1), 'sluzba_na_kresach': (1136803, .4, .5, 1),
 'najazd_tatarski': (490804, .5, .5, 1), 'ucieczka_z_rozlogow': (490799, .45, .5, 1), 'ugoda_zborowska': (490808, .5, .5, 1), 'powstanie_chmielnickiego': (490806, .5, .5, 1),
 'obrona_kamienca': (1136824, .6, .5, 1), 'kapitulacja_kamienca': (1136821, .5, .5, 1), 'bitwa_pod_chocimiem': (1136810, .4, .5, 1), 'obrona_zbaraza': (490784, .45, .5, 1), 'uczta_magnacka': (1101566, .45, .5, 1),
}
cache = {}
def zdjecie(i):
    if i not in cache:
        lok = Path(sys.argv[1]) / f'{i}.webp' if len(sys.argv) > 1 else None
        if lok and lok.exists(): d = lok.read_bytes()
        else: d = pobierz(i)
        cache[i] = Image.open(BytesIO(d)).convert('RGB')
    return cache[i]
for folder, M in (('postacie', P), ('wydarzenia', W)):
    (A / folder).mkdir(parents=True, exist_ok=True)
    for n, (i, cx, cy, h) in M.items():
        im = zdjecie(i); hh = h * im.height; ww = hh * 864 / 834
        if ww > im.width: ww = im.width; hh = ww * 834 / 864
        x = min(max(cx * im.width - ww / 2, 0), im.width - ww); y = min(max(cy * im.height - hh / 2, 0), im.height - hh)
        im.resize((864, 834), Image.LANCZOS, box=(x, y, x + ww, y + hh)).save(A / folder / f'{n}.jpg', quality=93)

# Google Arts & Culture: (adres, środek x, środek y, wysokość) w pikselach. Roch: kadr przysłany przez właściciela, trzeba go mieć lokalnie.
INNE = {
 'anusia_borzobohata': ('https://lh3.googleusercontent.com/ci/ACXH6ONzOgiKK86Urh6jd88AXzxj38Yh1zBnhNP2COxi9WoEdj1eVKQ0OgAoyFlAVxewXtOmGtF8sD4=w1400', 680, 480, 640),  # Anna Nehrebecka, zdjęcia próbne do „Potopu", fot. J. Troszczyński
 'pawel_sapieha': ('https://lh3.googleusercontent.com/ci/ACXH6OMJzUwxVT0pDMCd2zIPKj87s3EYypmIepx0kYRJiNn3mhTvCDDK-oaHUlt5_4copqGnxrUF=w1400', 450, 480, 780),  # portret XVII w., dawniej uznawany za W. Gosiewskiego, wg Kałamajskiej-Saeed Jan Ferdynand Sapieha
 'stefan_czarniecki': ('https://lh3.googleusercontent.com/ci/ACXH6OORNyuNelgvfDwML1MXiF6m_PZ6G7kLI7d9YMx352JNyscjOcuWTNuCzWKO9zwtFEtQaQHF4g=w1600', 540, 475, 470),
 'karol_gustaw': ('https://fototeka.fn.org.pl/public/cache3/1-F-2480-1853-1500x.jpg', 690, 537, 1074),  # Leon Niemczyk
}
for n, (u, cx, cy, hh) in INNE.items():
    im = Image.open(BytesIO(subprocess.run(['curl', '-sf', '-m', '30', u], capture_output=True, check=True).stdout)).convert('RGB'); ww = hh * 786 / 834
    x = min(max(cx - ww / 2, 0), im.width - ww); y = min(max(cy - hh / 2, 0), im.height - hh)
    im = im.resize((786, 834), Image.LANCZOS, box=(x, y, x + ww, y + hh))
    im.save(A / 'postacie' / f'{n}.jpg', quality=93)

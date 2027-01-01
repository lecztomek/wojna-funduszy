"""Wersja czarno-biała wszystkich plików do druku: python3 czarnobiale.py  ->  out/*_cb.pdf
Pasek: czarny = Szabla, biały = Fortel, szary = Autorytet. Zdjęcia rozjaśnione pod drukarkę."""
import csv, json, shutil, subprocess as sp, sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps, ImageStat

CB, TMP = Path('assets/cb'), Path('out/cb_tmp')
for d in ('ramki', 'rewersy/postacie', 'rewersy/wydarzenia', 'postacie', 'wydarzenia'): (CB / d).mkdir(parents=True, exist_ok=True)
TMP.mkdir(parents=True, exist_ok=True)
sp.run(['node', 'grafika/ramki.js', 'cb'], check=True); sp.run(['node', 'grafika/tor.js', 'cb'], check=True); sp.run(['node', 'grafika/instrukcja.js', 'cb'], check=True); sp.run(['node', 'grafika/makieta.js', 'cb'], check=True)
for t in ('postacie', 'wydarzenia'):
    for f in Path('assets', t).glob('*.jpg'):
        im = ImageOps.autocontrast(Image.open(f).convert('L'), cutoff=1)
        m = max(.08, ImageStat.Stat(im).median[0] / 255); g = 1.0
        while m ** g < .5 and g > .6: g -= .02  # ciemne zdjęcia jaśniej, bo drukarka je przyciemni
        im.point([round(255 * (i / 255) ** g) for i in range(256)]).filter(ImageFilter.UnsharpMask(6, 60, 3)).save(CB / t / f.name, quality=93)
    if t == 'postacie': sp.run(['node', 'grafika/efekty.js', 'cb'], check=True)
    shutil.rmtree(f'out/{t}_cb', ignore_errors=True)
    R = list(csv.DictReader(open(f'{t}.csv', encoding='utf-8-sig'), delimiter=';')); L = json.load(open(f'layout_{t}.json'))
    for x in L['texts']: x['color'] = '#FFFFFF' if x.get('key') in ('Pkt', 'Zdolnosc') or 'value' in x else '#000000'
    for rama in sorted({r['Rama'] for r in R}):
        for x in L['texts']:
            if x.get('rotate'): x['color'] = '#FFFFFF' if rama == '1' else '#000000'
        json.dump(L, open(TMP / 'l.json', 'w'))
        with open(TMP / 'k.csv', 'w', newline='') as f:
            w = csv.DictWriter(f, R[0].keys(), delimiter=';'); w.writeheader(); w.writerows(r for r in R if r['Rama'] == rama)
        sp.run([sys.executable, 'generate_cards.py', '--layout', TMP / 'l.json', '--csv', TMP / 'k.csv', '--assets', CB, '--out', f'out/{t}_cb/', '--format', 'jpeg', '--jpeg-quality', '93'], check=True, stdout=sp.DEVNULL)
    for f in Path(f'out/{t}_cb').glob('*.jpg'): Image.open(f).convert('L').save(f, quality=93)
    n = len(list(Path(f'out/{t}_cb').glob('*.jpg'))); assert n == len(R), (t, n)
    sp.run([sys.executable, 'cards_9up_duplex_a4.py', f'out/{t}_cb', CB / 'rewersy' / t, f'out/{t}_cb.pdf', '--trim', '1.3', '--cut-lines', '--gray', '--quality', '72'], check=True)
    # duże karty, 4 na kartce
    sp.run([sys.executable, 'cards_9up_duplex_a4.py', f'out/{t}_cb', CB / 'rewersy' / t, f'out/{t}_duze_cb.pdf', '--per-page', '4', '--margin-mm', '6', '--dpi', '270', '--back-dpi', '150', '--trim', '1.3', '--cut-lines', '--gray', '--quality', '72'], check=True)
shutil.rmtree(TMP)

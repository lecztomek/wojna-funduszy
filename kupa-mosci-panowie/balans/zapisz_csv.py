"""Przepisuje talię NOWA z talie.py do postacie.csv (punkty, zdolność, tekst efektu)."""
import csv, json, sys
sys.path.insert(0, 'balans')
from talie import NOWA, PRZYDOMEK
d = {k['n']: k for k in NOWA}
R = list(csv.DictReader(open('postacie.csv', encoding='utf-8-sig'), delimiter=';'))
assert {r['Nazwa'] for r in R} == set(d)
NAJ = dict(Szabla='Najwyższa Szabla', Fortel='Najwyższy Fortel', Autorytet='Najwyższy Autorytet')
def opis(m):
    if not m: return '', ''
    if 'soj' in m:
        c, v, _ = m['soj'][0]
        if isinstance(c, str): return 'Sztuczka', f'+{v} za każdą moją kartę ze znakiem {c} (karty, nie punkty)'
        return 'Kombos', f'+{v} za każdego, kogo mam: ' + ', '.join(c)
    if 'konf' in m: c, v = m['konf'][0]; return 'Polowanie', f'+{v}, gdy wróg ma kogoś z nich: ' + ', '.join(c)
    if 'blok' in m: return 'Blokada', ', '.join(m['blok']) + ' u wroga nie punktuje'
    if 'top' in m: return 'Blokada', NAJ[m['top']] + ' wroga nie punktuje'
    if 'szarza' in m: return 'Sztuczka', f"+{m['szarza']} tylko w rundzie, w której ją wystawiam"
    if 'glowy' in m: return 'Sztuczka', f"+{m['glowy'][1]}, gdy wróg ma 3 karty ze znakiem {m['glowy'][0]}"
    for k, t in dict(wraca='Gdy go wymieniam, wraca na rękę, a nie na odrzucone', ochr='Wróg nie szkodzi moim Autorytetom', mob='Co rundę mogę wymienić na stole 2 karty zamiast 1', odz='Gdy go wystawiam, zamieniam kartę z ręki na dowolną z odrzuconych',
                     wieztop='Wróg nie może wymienić najwyższej Szabli', sab='Autorytety wroga nie dostają premii',
                     zwiad='Na początku rundy podglądam następne wydarzenie', zmiana='Raz na partię dobieram drugie wydarzenie i wybieram jedno z dwóch').items():
        if k in m: return 'Sztuczka', t
    if 'front' in m: return 'Sztuczka', 'Przechodzi na stronę wroga, gdy wróg ma: ' + ', '.join(m['front'])
    return 'Słaby punkt', '0 dla mnie, gdy wróg ma: ' + ', '.join(m['pada'])
for nr, r in enumerate(R, 1):
    k = d[r['Nazwa']]; assert k['k'] == r['Kategoria']; r.update(Nr=nr, Pkt=k['p'], Zdolnosc=opis(k['m'])[0], Efekt=opis(k['m'])[1])  # do czytania; na karcie rysuje grafika/efekty.js
with open('postacie.csv', 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, R[0].keys(), delimiter=';', lineterminator='\n'); w.writeheader(); w.writerows(R)
json.dump([dict(nr=i, n=r['Nazwa'], k=r['Kategoria'], foto=r['Foto'], m=d[r['Nazwa']]['m'], d=PRZYDOMEK.get(r['Nazwa'], '')) for i, r in enumerate(R, 1)], open('balans/karty.json', 'w'), ensure_ascii=False, indent=0)  # dla grafika/efekty.js

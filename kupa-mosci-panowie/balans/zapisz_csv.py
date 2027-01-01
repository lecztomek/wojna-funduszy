"""Przepisuje talię NOWA z talie.py do postacie.csv (punkty, zdolność, tekst efektu)."""
import csv, re, sys
sys.path.insert(0, 'balans')
from talie import NOWA
d = {k['n']: k for k in NOWA}
R = list(csv.DictReader(open('postacie.csv', encoding='utf-8-sig'), delimiter=';'))
assert {r['Nazwa'] for r in R} == set(d)
for r in R:
    k = d[r['Nazwa']]; assert k['k'] == r['Kategoria']; r.update(Pkt=k['p'], Zdolnosc=k['z'], Efekt=re.sub(r'(\+\d) za', '\\1\u00a0za', k['t']))  # twarda spacja
with open('postacie.csv', 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, R[0].keys(), delimiter=';', lineterminator='\n'); w.writeheader(); w.writerows(R)

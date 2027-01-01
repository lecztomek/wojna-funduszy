"""Rozgrywa kilka partii i zapisuje je słowami: python3 balans/partia.py > PRZYKLADOWE_PARTIE.md"""
import random, sys
sys.path.insert(0, 'balans')
from silnik import KAT, WYD, Partia, Talia, bity
from talie import NOWA
T = Talia(NOWA); IMIE = ('Podkowa', 'Półksiężyc', 'Strzała')
print('# Przykładowe partie automatów\n\nW nawiasie punkty karty w tej rundzie. Karta przekreślona: jej kategoria nie punktuje. **Zablokowana**: nie punktuje przez przeciwnika.')
for nr, (n, z) in enumerate([(2, 11), (2, 12), (2, 13), (3, 14)], 1):
    print(f'\n## Partia {nr}, {n} graczy'); byly = [0] * n
    def pisz(g, r, e, wyn):
        kat = WYD[e][1]; print(f'\n**Runda {r + 1}: {WYD[e][0]}** (punktuje: {", ".join(k for k, x in zip(KAT, kat) if x)})\n')
        for p in range(n):
            log = []; T.licz(g.st[p], [g.st[q] for q in range(n) if q != p], e, log); bl = {i for t, i, _ in log if t == 'blok'}; bo = {i: v for t, i, v in log if t == 'bonus'}
            wr = 0
            for q in range(n): wr |= g.st[q] if q != p else 0
            bl |= {i for i in bity(g.st[p]) if T.pada[i] & wr and not T.zbior(T.ochr, g.st[p]) >> i & 1}
            o = []
            for i in bity(g.st[p]):
                x = T.nazwy[i]
                if not kat[T.kat[i]]: x = f'~~{x}~~'
                elif any(t == 'front' and j == i for t, j, _ in log): x += ' (**zmienił front**: punkty dla wroga)'
                elif i in bl: x += ' (**zablokowana**)'
                else: x += f' ({T.pkt[i]}+{bo[i]})' if i in bo else f' ({T.pkt[i]})'
                o.append(x + (' ←nowa' if r and not byly[p] >> i & 1 else ''))
            print(f'- {IMIE[p]}, {wyn[p]} pkt: ' + ', '.join(o)); byly[p] = g.st[p]
        print(f'\nStan: ' + ', '.join(f'{IMIE[p]} {g.pz[p]}' for p in range(n)) + ('' if g.hist[-1] >= 0 else ' (remis rundy)'))
    g = Partia(T, n, random.Random(z), opcje=dict(dziennik=pisz)).graj()
    print('\n**Wygrywa: ' + ' i '.join(IMIE[p] for p in g.zw) + '**')

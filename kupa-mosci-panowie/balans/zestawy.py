"""Czy jakieś 2 albo 3 karty razem na starcie psują balans? python3 balans/zestawy.py <graczy> <2|3> [ziarno]  (ok. 1 min)
Bierze zestawy, które dostają za siebie premie (i kilka ochronnych), rozgrywa każdy, a najmocniejsze powtarza od nowa."""
import random, sys
from itertools import combinations
from multiprocessing import Pool
sys.path.insert(0, 'balans')
from silnik import Partia, Talia
from talie import NOWA
T = Talia(NOWA); ix = T.nazwy.index
OCHR = [(ix('Ksiądz Kordecki'), ix(x)) for x in ('Karol Gustaw', 'Braun', 'Jan Kazimierz')]


def graj(a):
    zest, n, ile, z = a; rng = random.Random(z); w = 0; k = 8 if n == 2 else 7
    for i in range(ile):
        g = Partia(T, n, rng); p = i % n; r = [c for c in range(T.n) if c not in zest]; rng.shuffle(r)
        for q in range(n): g.rece[q] = (list(zest) if q == p else []) + [r.pop() for _ in range(k - (len(zest) if q == p else 0))]
        g.start = [list(x) for x in g.rece]; g.talia = r; g.graj(); w += (p in g.zw) / len(g.zw)
    return w / ile


if __name__ == '__main__':
    n, m = int(sys.argv[1]), int(sys.argv[2]); z = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    pkt = lambda t: sum(T.licz(sum(1 << c for c in t), [0], -1)); syn = lambda t: pkt(t) - sum(pkt((c,)) for c in t)
    K = [t for t in combinations(range(T.n), m) if syn(t) > 0]
    K = sorted(K, key=lambda t: (-syn(t), -pkt(t)))[:36 if m == 2 else 30]
    if m == 2: K += OCHR
    A, B = (150, 500) if n == 2 else (70, 240); naz = lambda t: ' + '.join(T.nazwy[c] for c in t)
    with Pool(4) as P:
        V = P.map(graj, [(t, n, A, z * 10**6 + i) for i, t in enumerate(K)], 1); s = sorted(range(len(K)), key=lambda i: -V[i]); q = .25 if n == 2 else .22
        print(f'{n} graczy, zestawy po {m}: {len(K)}, średnio {sum(V) / len(V):.0%} (równo: {1 / n:.0%}), po {A} partii, błąd ±{(q / A) ** .5:.0%}')
        W = P.map(graj, [(K[i], n, B, z * 10**7 + i) for i in s[:7]], 1); print(f'najmocniejsze, od nowa po {B} partii, błąd ±{(q / B) ** .5:.1%}:')
        for i, v in sorted(zip(s[:7], W), key=lambda x: -x[1]): print(f'  {v:.1%}  {naz(K[i])}')
        print('najsłabsze (pierwszy przebieg): ' + '; '.join(f'{V[i]:.0%} {naz(K[i])}' for i in s[-3:]))

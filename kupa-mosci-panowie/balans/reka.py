"""Czy da się dostać rękę, z którą nie można wygrać? python3 balans/reka.py <graczy> [ziarno]  (ok. 1 min)
1) losowe ręce, 2) najgorsze z nich rozegrane od nowa, 3) najsłabsze z 20000 rąk według punktów najlepszej piątki."""
import random, sys
from itertools import combinations
from multiprocessing import Pool
sys.path.insert(0, 'balans')
from silnik import Partia, Talia
from talie import NOWA
T = Talia(NOWA)


def sila(h): return max(sum(T.licz(sum(1 << c for c in t), [0], -1)) for t in combinations(h, 5))


def graj(a):
    reka, n, ile, z = a; rng = random.Random(z); w = 0
    for i in range(ile):
        g = Partia(T, n, rng); p = i % n
        r = [c for c in range(T.n) if c not in reka]; rng.shuffle(r)
        for q in range(n): g.rece[q] = list(reka) if q == p else [r.pop() for _ in reka]
        g.start = [list(x) for x in g.rece]; g.talia = r; g.graj()
        w += (p in g.zw) / len(g.zw)
    return w / ile


if __name__ == '__main__':
    n = int(sys.argv[1]); z = int(sys.argv[2]) if len(sys.argv) > 2 else 1; rng = random.Random(z); k = 8 if n == 2 else 7
    los = lambda: tuple(rng.sample(range(T.n), k)); A, B, C = (160, 50, 250) if n == 2 else (90, 36, 180)
    with Pool(4) as P:
        H = [los() for _ in range(A)]; W = P.map(graj, [(h, n, B, z * 10**6 + i) for i, h in enumerate(H)], 2)
        kol = sorted(range(A), key=lambda i: W[i]); zle = [H[i] for i in kol[:6]]; dobre = [H[i] for i in kol[-6:]]
        D = [los() for _ in range(20000)]; slabe = [D[i] for i in sorted(range(len(D)), key=dict(enumerate(P.map(sila, D, 200))).get)[:6]]
        print(f'{n} graczy, {A} losowych rąk po {B} partii: najgorsza {min(W):.0%}, najlepsza {max(W):.0%}, równo byłoby {1 / n:.0%}')
        for naz, L in (('najgorsze z losowych, rozegrane od nowa', zle), ('najlepsze z losowych, od nowa', dobre), ('najsłabsze z 20000', slabe)):
            V = P.map(graj, [(h, n, C, z * 10**7 + i) for i, h in enumerate(L)], 1); print(f'\n{naz} (po {C} partii):')
            for h, v in sorted(zip(L, V), key=lambda x: x[1]): print(f'  {v:.0%}  ' + ', '.join(f'{T.nazwy[c]} {T.pkt[c]}' for c in h))

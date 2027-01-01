"""Porównanie: żeton za wygraną rundę kontra suma punktów ze wszystkich rund. python3 balans/suma.py 2|3 [partie]"""
import random, sys
from collections import Counter
from multiprocessing import Pool
sys.path.insert(0, 'balans')
from silnik import Partia, Talia
from talie import NOWA


def seria(a):
    n, op, ile, z = a; T = Talia(NOWA); r = random.Random(z); S = Counter(); w = op.get('suma') or [1] * 6
    for _ in range(ile):
        g = Partia(T, n, r, opcje=op).graj(); S['G'] += 1; R = g.rund - 1
        if op.get('suma'): przed = [sum(w[i] * g.pktrund[i][p] for i in range(R)) for p in range(n)]
        else: przed = [sum(g.wagi[i] for i in range(R) if g.hist[i] == p) for p in range(n)]
        if g.hist[0] >= 0: S['r'] += 1; S['rw'] += g.hist[0] in g.zw
        m = max(przed)
        if przed.count(m) == 1: S['l'] += 1; S['lw'] += przed.index(m) in g.zw
        k = sorted(g.razem); S['roz'] += k[-1] - k[-2]; S['max'] += k[-1]; S['bl'] += k[-1] - k[-2] <= 5; S['dz'] += len(g.zw) > 1
        x = [sum(h == p for h in g.hist) for p in range(n)]; S['wiecej'] += x[g.zw[0]] == max(x)
    return S


if __name__ == '__main__':
    n = int(sys.argv[1]); ile = int(sys.argv[2]); R = 5 if n == 2 else 6
    for nazwa, op in (('żetony, finał 2', dict(wagi=(1,) * (R - 1) + (2,))), ('żetony, finał 3', {}), ('suma', dict(suma=[1] * R)), ('suma, finał x2', dict(suma=[1] * (R - 1) + [2]))):
        with Pool(4) as P: S = sum(P.map(seria, [(n, op, ile // 8, 500 + i) for i in range(8)]), Counter())
        G = S['G']; print(f'{n} gr. {nazwa:16} wygrany 1. rundy {S["rw"] / S["r"]:.0%} | lider przed finałem {S["lw"] / S["l"]:.0%} | śr. suma zwycięzcy {S["max"] / G:.0f}, przewaga {S["roz"] / G:.1f}, o włos (do 5 pkt) {S["bl"] / G:.0%} | zwycięzca miał najwięcej wygranych rund {S["wiecej"] / G:.0%} | podział {S["dz"] / G:.1%}', flush=True)

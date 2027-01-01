"""Czy gra się zacina? python3 balans/blokady.py  (ok. 1 min)"""
import random, sys
from collections import Counter
from multiprocessing import Pool
sys.path.insert(0, 'balans')
from silnik import LIMIT, Partia, Talia
from talie import NOWA


class P(Partia):
    def wybierz_dolozenie(g, p, r, e):
        g.C['dokładanie'] += 1; g.C['brak karty do dołożenia'] += not g.dozw(p)
        return super().wybierz_dolozenie(p, r, e)

    def wybierz_wymiane(g, p, r, e, d):
        a = g.S['bezruchu']; w = super().wybierz_wymiane(p, r, e, d)
        g.C['wymiana'] += 1; g.C['brak dozwolonej karty do wymiany'] += not g.dozw(p); g.C['cały stół uwięziony'] += g.S['bezruchu'] > a
        return w


def seria(a):
    n, styl, ile, z = a; T = Talia(NOWA); rng = random.Random(z); C = Counter()
    def po(g, r, e, wyn):
        C['rundy'] += 1; C['drużyny'] += n
        karty = sorted(g.talia + g.odrz + sum(g.rece, []) + [i for s in g.st for i in range(36) if s >> i & 1])
        assert karty == list(range(36)), 'zgubiona lub podwojona karta'
        for p in range(n):
            k = LIMIT[r] - g.st[p].bit_count(); assert k >= 0
            C['drużyna niepełna'] += k > 0; C['drużyna niepełna o 2+'] += k > 1; C['drużyna 0 pkt'] += wyn[p] == 0
            C['pusta ręka'] += not g.rece[p]
        C['runda: wszyscy 0'] += not any(wyn)
    for _ in range(ile):
        g = P(T, n, rng, [styl] * n, dict(dziennik=po)); g.C = C; g.graj(); C['partie'] += 1
        C['rund bez rozstrzygnięcia 3+'] += g.hist.count(-1) >= 3; C['nikt nie wygrał rundy'] += not any(g.pz)
    return C


if __name__ == '__main__':
    for n, styl, ile in ((2, 'plan', 4000), (3, 'plan', 1600), (2, 'los', 40000), (3, 'los', 40000)):
        with Pool(4) as Q: C = sum(Q.map(seria, [(n, styl, ile // 8, 900 + i) for i in range(8)]), Counter())
        print(f'\n{n} graczy, {styl}: {C["partie"]} partii dograno do końca')
        for k, b in (('brak karty do dołożenia', 'dokładanie'), ('brak dozwolonej karty do wymiany', 'wymiana'), ('cały stół uwięziony', 'wymiana'), ('pusta ręka', 'drużyny'), ('drużyna niepełna', 'drużyny'), ('drużyna niepełna o 2+', 'drużyny'), ('drużyna 0 pkt', 'drużyny'), ('runda: wszyscy 0', 'rundy'), ('rund bez rozstrzygnięcia 3+', 'partie'), ('nikt nie wygrał rundy', 'partie')):
            print(f'  {k:34} {C[k]:6} z {C[b]} ({C[k] / C[b]:.2%})')

"""python3 balans/raport.py STARA|NOWA [gracze 2|3] [partie] [style, np. plan,los]"""
import random, sys, time
from collections import Counter
from multiprocessing import Pool
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import talie
from silnik import Partia, Talia


def seria(a):
    naz, n, ile, ziarno, style, op = a
    T = Talia(getattr(talie, naz) if isinstance(naz, str) else naz); rng = random.Random(ziarno); K = T.n
    S = Counter(); wyg = [0.] * n; dost = [0] * K; dw = [0.] * K; pol = {k: [0.] * K for k in ('nastole', 'zagrane', 'wartosc', 'akt')}
    for _ in range(ile):
        g = Partia(T, n, rng, style, op).graj(); S.update(g.S); S['partie'] += 1
        for p in range(n):
            w = (p in g.zw) / len(g.zw); wyg[p] += w
            for c in g.start[p]: dost[c] += 1; dw[c] += w
        for k, v in pol.items():
            for i, x in enumerate(getattr(g, k)): v[i] += x
        pz = [0] * n; lid = None
        for i, h in enumerate(g.hist):
            if i == g.rund - 1: S['otwarty'] += sorted(pz)[-1] - sorted(pz)[-2] <= g.wagi[-1]
            if h >= 0: pz[h] += g.wagi[i]
            m = max(pz); l = [p for p in range(n) if pz[p] == m]
            if len(l) == 1:
                if lid is not None and l[0] != lid: S['zmlidera'] += 1
                lid = l[0]
        S['dzielone'] += len(g.zw) > 1
        pz = [sum(w for w, h in zip(g.wagi[:-1], g.hist[:-1]) if h == p) for p in range(n)]; m = max(pz)
        if pz.count(m) == 1: S['lf'] += 1; S['lfw'] += pz.index(m) in g.zw
        if g.hist[0] >= 0: S['r1'] += 1; S['r1w'] += g.hist[0] in g.zw
    return S, wyg, dost, dw, pol


def bieg(naz, n=2, ile=8000, style=None, ziarno=7, op=None):
    with Pool(4) as P: W = P.map(seria, [(naz, n, ile // 16, ziarno * 1000 + i, style, op) for i in range(16)])
    S = Counter()
    for w in W: S.update(w[0])
    sm = lambda f: [sum(x) for x in zip(*map(f, W))]
    return S, sm(lambda w: w[1]), sm(lambda w: w[2]), sm(lambda w: w[3]), {k: sm(lambda w: w[4][k]) for k in W[0][4]}


def druk(naz, n, ile, style):
    t = time.time(); S, wyg, d, dw, pol = bieg(naz, n, ile, style); G = S['partie']; R = S['rundy']; D = S['druzyny']; T = Talia(getattr(talie, naz))
    print(f'== {naz}, {n} graczy, {G} partii, {time.time() - t:.0f} s; wygrane wg miejsca: ' + ' '.join(f'{w / G:.1%}' for w in wyg))
    print(f'średni wynik drużyny {S["pkt"] / D:.1f}, przewaga {S["marg"] / R:.1f}, remisy rund {S["remisy"] / R:.0%}, partie dzielone {S["dzielone"] / G:.1%}, finał otwarty {S["otwarty"] / G:.0%}, zmiany lidera {S["zmlidera"] / G:.2f}/partię, wygrany 1. rundy wygrywa partię {S["r1w"] / max(1, S["r1"]):.0%}')
    print(f'KOMBO: drużyna z min. 1 premią {S["zbonusem"] / D:.0%}, z min. 2: {S["duetow"] / D:.0%}, premii na drużynę {S["bonusy"] / D:.2f}, udział premii w punktach {S["pktbonus"] / S["pkt"]:.0%}')
    print(f'INTERAKCJA: rundy z interakcją {S["interrund"] / R:.0%}; na partię: ' + ', '.join(f'{k} {S[k] / G:.2f}' for k in ('blok', 'sab', 'elim', 'zakaz', 'wiez', 'chron', 'zmiana', 'wym', 'przetas')))
    L = sorted(range(T.n), key=lambda i: -dw[i] / d[i])
    print('karta                  k p | wygrane z kartą na start | śr. wkład pkt | na stole (rund/partię) | użycia efektu jednorazowego')
    for i in L: print(f'{T.nazwy[i]:22} {"SFA"[T.kat[i]]} {T.pkt[i]} | {(dw[i] / d[i] - 1 / n) * 100:+5.1f} | {pol["wartosc"][i] / max(1, pol["nastole"][i]):4.1f} | {pol["nastole"][i] / G:.2f} | {pol["akt"][i] / G:.2f}')


if __name__ == '__main__':
    import signal; signal.signal(signal.SIGPIPE, signal.SIG_DFL)
    a = sys.argv[1:] + [None] * 4
    druk(a[0] or 'NOWA', int(a[1] or 2), int(a[2] or 8000), a[3] and a[3].split(','))

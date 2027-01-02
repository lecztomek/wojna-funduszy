"""Symulator partii. Karty i ich działanie: talie.py. Użycie: python3 balans/raport.py

Gracze-automaty widzą tylko jawne informacje: stół, własną rękę i wydarzenie (kolejne, gdy mają Zwiad).
Przyjęte tam, gdzie zasady milczą: wymieniona i usunięta karta idzie na stos odrzuconych, pusty stos kart = tasujemy odrzucone,
puste miejsce po eliminacji uzupełnia się w następnej rundzie.
"""
import csv, math, random
from itertools import combinations
from pathlib import Path

WYD = [(r['Nazwa'], tuple(int(r[k]) for k in ('Szabla', 'Fortel', 'Autorytet')))
       for r in csv.DictReader(open(Path(__file__).parent.parent / 'wydarzenia.csv', encoding='utf-8-sig'), delimiter=';')]
KAT = ('Szabla', 'Fortel', 'Autorytet')
UKL = {u: sum(w[1] == u for w in WYD) for _, u in WYD}; UKL = [(next(i for i, w in enumerate(WYD) if w[1] == u), k / len(WYD)) for u, k in UKL.items()]  # po jednym wydarzeniu na układ cech, z wagą


def bity(m):
    while m:
        b = m & -m
        yield b.bit_length() - 1
        m ^= b


class Talia:
    """Zamienia opis z talie.py na maski bitowe. Cel = lista nazw albo nazwa kategorii."""
    def __init__(s, karty):
        s.k = karty; s.n = len(karty); s.nazwy = [k['n'] for k in karty]
        s.kat = [KAT.index(k['k']) for k in karty]; s.pkt = [k['p'] for k in karty]
        ix = {n: i for i, n in enumerate(s.nazwy)}
        s.mk = [sum(1 << i for i in range(s.n) if s.kat[i] == c) for c in range(3)]
        def m(x):
            if not x: return 0
            if isinstance(x, str): return (1 << s.n) - 1 if x == '*' else s.mk[KAT.index(x)]
            return sum(1 << ix[a] for a in x)
        g = lambda p: [m(k['m'].get(p)) for k in karty]
        s.blok, s.sab, s.zakaz, s.wiez, s.elim, s.ochr, s.pada, s.front = map(g, ('blok', 'sab', 'zakaz', 'wiez', 'elim', 'ochr', 'pada', 'front'))
        # szarza: premia tylko w rundzie wystawienia; glowy: premia, gdy jeden wróg ma 3 karty cechy; wraca: ze stołu na rękę
        s.szarza = [k['m'].get('szarza', 0) for k in karty]; s.wraca = sum(1 << i for i, k in enumerate(karty) if k['m'].get('wraca'))
        s.glowy = [(s.mk[KAT.index(k['m']['glowy'][0])], k['m']['glowy'][1]) if 'glowy' in k['m'] else None for k in karty]
        s.nowe = 0  # ustawia Partia na początku rundy
        s.zmf = sum(1 << i for i, x in enumerate(s.front) if x)  # karty, które punktują dla posiadacza wskazanej postaci
        s.soj = [[(m(c) & ~(1 << i), v, kazdy) for c, v, kazdy in k['m'].get('soj', [])] for i, k in enumerate(karty)]
        s.konf = [[(m(c), v) for c, v in k['m'].get('konf', [])] for k in karty]
        s.top = [KAT.index(k['m']['top']) if 'top' in k['m'] else -1 for k in karty]
        nw = [w[0] for w in WYD]
        s.wieztop = [KAT.index(k['m']['wieztop']) if 'wieztop' in k['m'] else -1 for k in karty]
        s.wyd = [({nw.index(a) for a in k['m']['wyd'][0]}, k['m']['wyd'][1]) if 'wyd' in k['m'] else (set(), 0) for k in karty]
        for p in ('mob', 'odz', 'zwiad', 'zmiana'): setattr(s, p, sum(1 << i for i, k in enumerate(karty) if k['m'].get(p)))

    def zbior(s, pole, t):
        r = 0
        for i in bity(t): r |= pole[i]
        return r

    def licz(s, me, wrogowie, e, log=None):
        """Punkty [Szabla, Fortel, Autorytet] drużyny `me`; e = nr wydarzenia albo -1 (średnio po wydarzeniach)."""
        ob = sb = pr = ws = prw = 0; topy = []
        for o in wrogowie:
            ws |= o
            for i in bity(o):
                ob |= s.blok[i]; sb |= s.sab[i]; prw |= s.ochr[i] & o
                if s.top[i] >= 0: topy.append((s.top[i], i))
        for i in bity(me): pr |= s.ochr[i]
        ob &= ~pr; sb &= ~pr
        w = {}
        for i in bity(me):
            b = 0
            for c, v, kazdy in s.soj[i]:
                h = (c & me).bit_count()
                if h: b += v * (h if kazdy else 1)
            for c, v in s.konf[i]:
                if c & ws: b += v
            if s.szarza[i] and e >= 0 and s.nowe >> i & 1: b += s.szarza[i]
            if s.glowy[i] and any((o & s.glowy[i][0]).bit_count() >= 3 for o in wrogowie): b += s.glowy[i][1]
            we, v = s.wyd[i]
            if v: b += (v if e in we else 0) if e >= 0 else v * len(we) / 12
            if s.pada[i] & ws and not pr >> i & 1: w[i] = 0; continue
            if s.front[i] & ws and not pr >> i & 1:
                if log is not None: log.append(('front', i, s.pkt[i]))
                w[i] = 0; continue
            if b and sb >> i & 1:
                if log is not None: log.append(('sab', i, b))
                b = 0
            if ob >> i & 1:
                if log is not None: log.append(('blok', i, s.pkt[i] + b))
                w[i] = 0; continue
            if b and log is not None: log.append(('bonus', i, b))
            w[i] = s.pkt[i] + b
        for c, kto in topy:
            kand = [i for i in w if s.kat[i] == c and not pr >> i & 1 and w[i] > 0]
            if kand:
                i = max(kand, key=lambda i: (s.pkt[i], w[i]))
                if log is not None: log.append(('blok', i, w[i]))
                w[i] = 0
        r = [0, 0, 0]
        for i, v in w.items(): r[s.kat[i]] += v
        for i in bity(s.zmf & ws & ~prw):
            if s.front[i] & me: r[s.kat[i]] += s.pkt[i]
        return r


LIMIT = (3, 4, 5, 5, 5, 5)
sg = lambda x: 1 / (1 + math.exp(-max(-30, min(30, x))))


class Partia:
    def __init__(g, T, n, rng, style=None, opcje=None):
        o = opcje or {}; g.pogon = o.get('pogon', '')  # co dostaje gracz za liderem: 'wymiana', 'karta', 'ostatni' (można łączyć)
        g.wagi = o.get('wagi') or ((1, 1, 1, 1, 3) if n == 2 else (1, 1, 1, 1, 1, 3)); g.dziennik = o.get('dziennik')
        g.suma = o.get('suma')  # lista mnożników rund: wygrywa największa suma punktów drużyn ze wszystkich rund
        g.razem = [0] * n
        g.T = T; g.n = n; g.rng = rng; g.rund = 5 if n == 2 else 6; g.styl = style or ['plan'] * n
        g.talia = list(range(T.n)); rng.shuffle(g.talia)
        g.wyd = list(range(len(WYD))); rng.shuffle(g.wyd)
        g.odrz = []; g.rece = [[g.talia.pop() for _ in range(8 if n == 2 else 7)] for _ in range(n)]
        g.start = [list(r) for r in g.rece]; g.st = [0] * n; g.uzyte = 0; g.pz = [0] * n; g.wiedza = [None] * n
        if o.get('rund'): g.rund = o['rund']; g.wagi = (1,) * (g.rund - 1) + (3,)
        g.S = dict(bonusy=0, druzyny=0, zbonusem=0, pkt=0, pktbonus=0, front=0, blok=0, sab=0, elim=0, zakaz=0, wiez=0, chron=0, przetas=0,
                   remisy=0, marg=0, rundy=0, wym=0, zmiana=0, interrund=0, duetow=0, wolne=0, wiezgracz=0, zablok=0, bezruchu=0, pogon=0)
        g.nastole = [0] * T.n; g.zagrane = [0] * T.n; g.wartosc = [0.] * T.n; g.hist = []; g.pktrund = []; g.akt = [0] * T.n

    # --- ocena położenia
    def ocena(g, p, t, r, e):
        T = g.T; w = [g.st[q] for q in range(g.n) if q != p]
        def marg(e):
            ja = T.licz(t, w, e)
            oni = [T.licz(o, [t] + [x for x in w if x is not o], e) for o in w]
            return ja, oni
        s = WYD[e][1]
        ja, oni = marg(e); f = lambda v: v[0] * s[0] + v[1] * s[1] + v[2] * s[2]
        if g.suma:
            zost = g.rund - 1 - r; mn = sum(g.suma[r + 1:]); a = g.razem[p] + g.suma[r] * f(ja); b = [g.razem[q] + g.suma[r] * f(o) for q, o in zip([q for q in range(g.n) if q != p], oni)]
            if zost:
                ja, oni = marg(-1)
                if g.wiedza[p] is not None:
                    s = WYD[g.wiedza[p]][1]; a += g.suma[r + 1] * f(ja); b = [x + g.suma[r + 1] * f(o) for x, o in zip(b, oni)]; mn -= g.suma[r + 1]
                a += .45 * mn * sum(ja); b = [x + .45 * mn * sum(o) for x, o in zip(b, oni)]  # 0,6 szansy na punktowanie, część drużyny się wymieni
            return 6 * sg((a - max(b)) / (2 + 2 * zost)) + a * .001
        u = sg((f(ja) - max(map(f, oni))) / 1.8) * g.wagi[r]
        if g.styl[p] == 'zachlanny': return u + f(ja) * .001
        zost = g.rund - 1 - r; sr = sum(g.wagi[r + 1:]) / zost if zost else 0
        if zost:
            ja, oni = marg(-1)
            if g.wiedza[p] is not None:
                s = WYD[g.wiedza[p]][1]; u += sg((f(ja) - max(map(f, oni))) / 3) * g.wagi[r + 1]; zost -= 1
            # przyszłość: średnia ze wszystkich układów kategorii, z premią za drużynę wszechstronną
            u += .5 * (zost + .5) * sr * sum(sg((sum(ja[c] for c in cs) - max(sum(o[c] for c in cs) for o in oni)) / 3.5) for cs in ((0,), (1,), (2,), (0, 1), (0, 2), (1, 2))) / 6 * 1.6
        return u + sum(ja) * .001

    def dozw(g, p):
        z = 0
        for q in range(g.n):
            if q != p: z |= g.T.zbior(g.T.zakaz, g.st[q])
        return [c for c in g.rece[p] if not z >> c & 1]

    def efekt_ruchu(g, p, t, c):  # stół wroga po eliminacji
        return [g.st[q] & ~(g.T.elim[c] & ~g.T.zbior(g.T.ochr, g.st[q])) if q != p else t for q in range(g.n)]

    def ocena_z(g, p, t, c, r, e):
        if g.T.zmiana >> c & 1:  # Zagłoba wchodzi: wydarzenie zmieni się na następne z kupki, znane tylko komuś ze Zwiadem
            return g.ocena(p, t, r, g.wiedza[p]) if g.wiedza[p] is not None else sum(k * g.ocena(p, t, r, x) for x, k in UKL)
        if g.T.elim[c]:
            st = g.st; g.st = g.efekt_ruchu(p, t, c)
            try: return g.ocena(p, t, r, e)
            finally: g.st = st
        return g.ocena(p, t, r, e) + (.05 if (g.T.odz | g.T.zwiad) >> c & 1 else 0)

    def wybierz_dolozenie(g, p, r, e):
        R = g.dozw(p)
        if not R: return None
        if g.styl[p] == 'los': return g.rng.choice(R)
        return max(R, key=lambda c: g.ocena_z(p, g.st[p] | 1 << c, c, r, e))

    def wybierz_wymiane(g, p, r, e, dokladka):
        R = g.dozw(p); z = 0
        for q in range(g.n):
            if q != p: z |= g.T.zbior(g.T.wiez, g.st[q])
        z &= ~g.T.zbior(g.T.ochr, g.st[p])
        for q in range(g.n):
            if q != p:
                for i in bity(g.st[q]):
                    if g.T.wieztop[i] >= 0:
                        k = [x for x in bity(g.st[p] & g.T.mk[g.T.wieztop[i]] & ~g.T.zbior(g.T.ochr, g.st[p]))]
                        if k: z |= 1 << max(k, key=lambda x: g.T.pkt[x])
        z &= g.st[p]
        if not R or not g.st[p]: return None
        if g.styl[p] == 'los':
            o = [x for x in bity(g.st[p] & ~z)]
            return (g.rng.choice(o), g.rng.choice(R)) if o and g.rng.random() < .5 else None
        b0 = g.ocena(p, g.st[p], r, e) + .03; best = None; zl = 0
        g.S['wolne'] += 1; g.S['wiezgracz'] += bool(z)
        for x in bity(g.st[p]):
            for c in R:
                u = g.ocena_z(p, g.st[p] & ~(1 << x) | 1 << c, c, r, e)
                if z >> x & 1:
                    if u > b0 and not (best and u < best[2]): g.cel_wiez.add(x); zl = 1
                    continue
                if u > b0: b0 = u; best = (x, c, u)
        g.S['zablok'] += zl; g.S['bezruchu'] += bool(z) and z == g.st[p]
        return best and best[:2]

    def wystaw(g, ruchy):
        """ruchy: [(gracz, zdejmowana albo None, karta)] odsłaniane naraz"""
        T = g.T; przed = list(g.st); zwiad = []
        for p, x, c in ruchy:
            if x is not None:
                g.st[p] &= ~(1 << x); przed[p] &= ~(1 << x); (g.rece[p] if T.wraca >> x & 1 else g.odrz).append(x); g.S['wym'] += 1
            g.st[p] |= 1 << c; g.rece[p].remove(c); g.zagrane[c] += 1
        for p, x, c in ruchy:
            if T.elim[c]:
                for q in range(g.n):
                    if q != p:
                        h = T.elim[c] & przed[q] & g.st[q]; o = h & T.zbior(T.ochr, g.st[q])
                        g.S['chron'] += o.bit_count()
                        for y in bity(h & ~o): g.st[q] &= ~(1 << y); g.odrz.append(y); g.S['elim'] += 1; g.akt[c] += 1; g.inter = 1
            if T.zmiana >> c & 1: g.e = g.wyd.pop(); g.wiedza = [None] * g.n; g.S['zmiana'] += 1; g.akt[c] += 1; g.inter = 1
            if T.zwiad >> c & 1: zwiad.append((p, c))
            if T.odz >> c & 1 and g.odrz and g.rece[p]:
                w = lambda k: sum(T.licz(g.st[p] | 1 << k, [g.st[q] for q in range(g.n) if q != p], -1))
                a = max(g.odrz, key=w); b = min(g.rece[p], key=w)
                if w(a) > w(b): g.odrz.remove(a); g.odrz.append(b); g.rece[p].remove(b); g.rece[p].append(a); g.akt[c] += 1
        for p, c in zwiad: g.wiedza[p] = g.wyd[-1]; g.akt[c] += 1  # po Zagłobie, więc podgląda już następne

    def graj(g):
        T = g.T; S = g.S
        for r in range(g.rund):
            e = g.e = g.wyd.pop(); kol = [(r + i) % g.n for i in range(g.n)]; g.inter = 0; g.cel_wiez = set()
            poczatek = list(g.st); T.nowe = ~sum(g.st); tyl = [p for p in range(g.n) if g.pz[p] < max(g.pz)]
            if 'ostatni' in g.pogon: kol.sort(key=lambda p: -g.pz[p])
            g.wiedza = [None] * g.n  # podejrzane wydarzenie właśnie odkryto
            if r == 0:
                for brak, kk in ((3, kol), (2, kol[::-1])):  # po jednej odkrytej, druga od końca (A B B A); trzecia zakryta niżej
                    for p in kk:
                        R = g.dozw(p); e = g.e
                        if g.styl[p] == 'los': c = g.rng.choice(R)
                        else:
                            t = max(combinations(R, brak), key=lambda t: g.ocena_z(p, g.st[p] | sum(1 << c for c in t), next((c for c in t if T.zmiana >> c & 1), t[0]), r, e))
                            c = max(t, key=lambda c: g.ocena_z(p, g.st[p] | 1 << c, c, r, e))
                        g.wystaw([(p, None, c)])
            else:
                for p in kol:
                    if T.mob & poczatek[p] & g.st[p] and (w := g.wybierz_wymiane(p, r, g.e, 0)):
                        g.wystaw([(p, *w)]); g.akt[next(bity(T.mob))] += 1
                if 'wymiana' in g.pogon:
                    for p in kol:
                        if p in tyl and (w := g.wybierz_wymiane(p, r, e, 0)): g.wystaw([(p, *w)]); g.S['pogon'] += 1
                if r < 3:
                    for p in kol:
                        if w := g.wybierz_wymiane(p, r, g.e, 1): g.wystaw([(p, *w)])
                else:
                    ru = [(p, *w) for p in kol if (w := g.wybierz_wymiane(p, r, g.e, 0))]
                    g.wystaw(ru)
            puste = [LIMIT[r] - g.st[p].bit_count() for p in range(g.n)]
            if r >= 3: puste = [min(a, LIMIT[r] - b.bit_count()) for a, b in zip(puste, poczatek)]
            for _ in range(max(puste)):
                ru = [(p, None, c) for p in kol if puste[p] > 0 and (c := g.wybierz_dolozenie(p, r, g.e)) is not None]
                for p, *_x in ru: puste[p] -= 1
                g.wystaw(ru)
            # zakazy i uwięzienia, które naprawdę coś zmieniły
            for p in range(g.n):
                z = len(g.rece[p]) - len(g.dozw(p)); S['zakaz'] += z
                if z: g.inter = 1
            S['wiez'] += len(g.cel_wiez); g.inter |= bool(g.cel_wiez)
            e = g.e; s = WYD[e][1]; wyn = []
            for p in range(g.n):
                log = []; w = T.licz(g.st[p], [g.st[q] for q in range(g.n) if q != p], e, log); wyn.append(sum(a * b for a, b in zip(w, s)))
                S['druzyny'] += 1; b = [l for l in log if l[0] == 'bonus']; S['bonusy'] += len(b); S['zbonusem'] += bool(b); S['duetow'] += len(b) >= 2
                S['pktbonus'] += sum(l[2] for l in b if s[T.kat[l[1]]])
                for t, i, v in log:
                    if t != 'bonus': S[t] += 1; g.inter = 1
            # wkład karty: o ile gorszy byłby margines bez niej
            for p in range(g.n):
                o = [g.st[q] for q in range(g.n) if q != p]; f = lambda v: sum(a * b for a, b in zip(v, s))
                baza = wyn[p] - max(wyn[q] for q in range(g.n) if q != p)
                for i in bity(g.st[p]):
                    t = g.st[p] & ~(1 << i); g.nastole[i] += 1
                    g.wartosc[i] += baza - (f(T.licz(t, o, e)) - max(f(T.licz(x, [t] + [y for y in o if y is not x], e)) for x in o))
            m = max(wyn); zw = [p for p in range(g.n) if wyn[p] == m]; S['rundy'] += 1; S['pkt'] += sum(wyn)
            S['marg'] += m - sorted(wyn)[-2]; S['interrund'] += g.inter; g.pktrund.append(wyn)
            if len(zw) == 1: g.pz[zw[0]] += g.wagi[r]; g.hist.append(zw[0])
            else: S['remisy'] += 1; g.hist.append(-1)
            for p in range(g.n): g.razem[p] += (g.suma[r] if g.suma else 1) * wyn[p]
            if g.dziennik: g.dziennik(g, r, e, wyn)
            if r < g.rund - 1:
                for p in kol:
                    while len(g.rece[p]) < (7 if g.n == 2 else 6) + ('karta' in g.pogon and g.pz[p] < max(g.pz)):
                        if not g.talia:
                            if not g.odrz: break
                            g.talia, g.odrz = g.odrz, []; g.rng.shuffle(g.talia); S['przetas'] += 1
                        g.rece[p].append(g.talia.pop())
        m = max(g.pz); zw = [p for p in range(g.n) if g.pz[p] == m]
        if len(zw) > 1:
            k = [g.pktrund[-1][p] for p in zw]; zw = [p for p in zw if g.pktrund[-1][p] == max(k)]
        if g.suma:
            m = max(g.razem); zw = [p for p in range(g.n) if g.razem[p] == m]
            if len(zw) > 1:
                k = [g.pktrund[-1][p] for p in zw]; zw = [p for p in zw if g.pktrund[-1][p] == max(k)]
        g.zw = zw
        return g

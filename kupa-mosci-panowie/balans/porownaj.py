"""Porównuje warianty zasad: jak bardzo wygrana 1. rundy ustawia partię. Użycie: python3 balans/porownaj.py [2|3]"""
import random, sys
sys.path.insert(0, 'balans')
from raport import bieg
import talie


def moneta(w, n, ile=200000):  # ta sama punktacja, ale rundy wygrywa los: dolna granica
    r = random.Random(1); ok = 0
    for _ in range(ile):
        h = [0] + [r.randrange(n) for _ in w[1:]]; pz = [sum(x for x, y in zip(w, h) if y == p) for p in range(n)]
        z = [p for p in range(n) if pz[p] == max(pz)]; ok += (0 in z) and (len(z) == 1 or h[-1] == 0 or (h[-1] not in z) / len(z))
    return ok / ile


if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    A = (1, 1, 1, 1, 3) if n == 2 else (1, 1, 1, 1, 1, 3); B = (1, 1, 2, 2, 3) if n == 2 else (1, 1, 2, 2, 3, 3)
    print(f'{n} graczy; przy samym losie wygrany 1. rundy wygrywa partię: {moneta(A, n):.0%} (punktacja {A}), {moneta(B, n):.0%} ({B})')
    for nazwa, op in [('OBECNE ZASADY', dict(pogon='')), ('rosnące punkty', dict(wagi=B, pogon='')), ('za liderem: dodatkowa wymiana', dict(pogon='wymiana')), ('za liderem: +1 karta na ręce', dict(pogon='karta')),
                      ('rosnące + wymiana', dict(wagi=B, pogon='wymiana')), ('rosnące + karta', dict(wagi=B, pogon='karta'))]:
        S, *_ = bieg('NOWA', n, 3200 if n == 2 else 960, op=op, ziarno=3); G = S['partie']
        print(f'{nazwa:32} wygrany 1. rundy wygrywa {S["r1w"] / S["r1"]:.0%} | lider przed finałem wygrywa {S["lfw"] / S["lf"]:.0%} | zmiany lidera {S["zmlidera"] / G:.2f} | finał otwarty {S["otwarty"] / G:.0%}')

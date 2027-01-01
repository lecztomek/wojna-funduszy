"""Siła każdej karty na 2 i 3 graczy: python3 balans/rownosc.py 9600 3600 41 (ok. 90 s)"""
import sys; sys.path.insert(0,'balans')
from raport import bieg; from talie import NOWA
r={}
for n,k in ((2,int(sys.argv[1])),(3,int(sys.argv[2]))):
    S,wyg,d,w,pol=bieg('NOWA',n,k,ziarno=int(sys.argv[3])); G=S['partie'];R=S['rundy'];D=S['druzyny']
    r[n]=[100*(a/b-1/n) for a,b in zip(w,d)]; r['u',n]=[x/G for x in pol['nastole']]
    f=[sum(x for x,c in zip(r[n],NOWA) if c['k']==k)/12 for k in ('Szabla','Fortel','Autorytet')]
    print(f'{n} gr.: miejsca',[f'{x/G:.1%}' for x in wyg],f"r1 {S['r1w']/S['r1']:.0%} lider {S['lfw']/S['lf']:.0%} finał otwarty {S['otwarty']/G:.0%} remisy rund {S['remisy']/R:.0%} podział {S['dzielone']/G:.1%} kombo {S['zbonusem']/D:.0%} 2+ {S['duetow']/D:.0%} inter {S['interrund']/R:.0%} przewaga {S['marg']/R:.1f} blok {S['blok']/G:.1f} elim {S['elim']/G:.1f} zabl {S['zablok']/S['wolne']:.1%} całk {S['bezruchu']/S['wolne']:.2%}",'kategorie SFA',[round(x,1) for x in f],f"|w|<=2: {sum(abs(x)<=2 for x in r[n])}, <=3: {sum(abs(x)<=3 for x in r[n])}")
for i in sorted(range(36),key=lambda i:-r[2][i]-r[3][i]): print(f"{NOWA[i]['n']:22} {NOWA[i]['k'][0]}{NOWA[i]['p']} 2gr {r[2][i]:+.1f} 3gr {r[3][i]:+.1f} na stole {r['u',2][i]:.1f} {r['u',3][i]:.1f}")

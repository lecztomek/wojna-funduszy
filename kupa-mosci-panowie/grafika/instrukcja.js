// Instrukcja (1 kartka A4 dwustronnie) i ściągi graczy (3 na A4): node grafika/instrukcja.js [cb]  ->  out/instrukcja*.pdf, out/sciagi*.pdf
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const CB = process.argv[2] === 'cb', A = path.join(__dirname, CB ? '../assets/cb/ramki' : '../assets/ramki');
const b64 = f => fs.readFileSync(f).toString('base64');
const f = (n, p) => `@font-face{font-family:${n};src:url(data:font/ttf;base64,${b64(path.join(__dirname, '../fonty', p))})}`;
const znak = n => `<img src="data:image/png;base64,${b64(path.join(A, `znak_${n}.png`))}">`;
const C = CB ? { g: '#000', l: '#777', t: '#fff', p: '#EEE' } : { g: '#7A2226', l: '#B98A3A', t: '#FFFDF7', p: '#F6EACB' };
const efekty = [
  ['Kombos: +2 za każdego, kogo mam', 'Premia za każdą pokazaną postać w <b>twojej</b> drużynie. Dwie postacie to +4.'],
  ['Polowanie: +4 gdy wróg ma kogoś z nich', 'Premia raz, gdy choć jedna z tych postaci leży u <b>wroga</b>.'],
  ['Blokada: wróg nie punktuje', 'Najwyższa karta podanej cechy albo pokazana postać u wroga daje dziś 0 punktów.'],
  ['Słaby punkt: 0 dla mnie, gdy wróg ma', 'Ta karta nie punktuje, dopóki pokazana postać leży u wroga.'],
];
const sztuczki = [
  ['Zagłoba', 'Jeśli leży na stole na początku rundy, raz na partię możesz odrzucić odkryte wydarzenie i odkryć nowe z kupki. Połóż na nim żeton „Zużyte”.'],
  ['Rzędzian', 'Gdy go wystawiasz, możesz odrzucić kartę z ręki i wziąć na rękę dowolną z odrzuconych.'],
  ['Tatarski zwiad', 'Jeśli leży na stole na początku rundy, podejrzyj następne wydarzenie i odłóż je z powrotem.'],
  ['Stefan Czarniecki', 'Jeśli leży na stole na początku rundy, możesz w tej rundzie wymienić 2 karty zamiast 1. Pierwszą wymieniasz jawnie, przed innymi ruchami.'],
  ['Husaria', 'Premia +5 do Szabli, tylko w rundzie, w której ją wystawiasz. Potem daje 0.'],
  ['Longinus Podbipięta', 'Premia +6, gdy jeden z wrogów ma na stole co najmniej 3 karty ze znakiem szabel.'],
  ['Jan Kazimierz', 'Gdy zdejmujesz go przy wymianie, wraca na rękę zamiast na odrzucone.'],
  ['Ksiądz Kordecki', 'Na twoje Autorytety, także na niego, nie działa blokada, słaby punkt, utrata premii ani zmiana strony.'],
  ['Jan Sobieski', 'Premia +1 za każdą twoją kartę ze znakiem szabel, także gdy Szable dziś nie punktują. Liczysz karty, nie punkty.'],
  ['Jurko Bohun', 'Wróg nie może zdjąć ze stołu swojej najwyższej Szabli. Inne karty wymienia normalnie.'],
  ['Roch i Braun', 'Gdy wróg ma <b>Zagłobę</b>, Roch daje swoje punkty jemu, nie tobie. Tak samo Braun, gdy wróg ma <b>Oleńkę</b>. Karta dalej leży u ciebie.'],
  ['Konfederaci', 'Autorytety wroga dają tylko liczbę ze znaku, bez premii.'],
];
const styl = `<style>${f('GG', 'GrenzeGotisch-SemiBold.ttf')}${f('AL', 'Alegreya-SemiBold.ttf')}${f('CZ', 'Cinzel-ExtraBold.ttf')}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font:11pt/1.28 AL;color:#111}
.s{width:210mm;height:296.5mm;padding:12mm 13mm 10mm;break-after:page;overflow:hidden;display:flex;flex-direction:column;gap:3.6mm}.s:last-child{break-after:auto}
h1{font:38pt/1 GG;color:${C.g};text-align:center}h1+p{text-align:center;font-size:12pt}
h2{font:19pt/1 GG;color:${C.g};border-bottom:.5mm solid ${C.l};padding-bottom:1.1mm;margin-bottom:1.8mm}
b{font-weight:normal;-webkit-text-stroke:.28pt #000;color:#000}.k{display:grid;grid-template-columns:1fr 1fr;gap:6mm}
li{margin:0 0 1mm 5mm}table{border-collapse:collapse;width:100%}td,th{border:.25mm solid ${C.l};padding:1.1mm 2mm;text-align:left;font-weight:normal;vertical-align:top}th{background:${C.g};color:${C.t}}
.z{display:flex;justify-content:space-around;text-align:center}.z img{height:21mm}.r{background:${C.p};border:.4mm solid ${C.g};border-radius:3mm;padding:2.6mm 3.5mm}
.e{columns:2;column-gap:6mm}.e p{break-inside:avoid;margin-bottom:1.5mm}.e i{font:13.5pt/1.1 GG;color:${C.g};display:block}td.n,th.n{text-align:center;white-space:nowrap}</style>`;
const html = styl + `<div class="s"><div><h1>Kupą, mości panowie!</h1><p>Karciana gra taktyczna dla 2–3 osób na motywach Trylogii Henryka Sienkiewicza</p></div>
<div class="k"><div><h2>O co chodzi</h2><p>Zbierasz drużynę postaci. W każdej rundzie wydarzenie mówi, które cechy punktują. Wygrywasz rundę, gdy twoja drużyna ma najwięcej punktów. Drużyna <b>zostaje na stole</b> przez całą partię, więc budujesz ją z rundy na rundę.</p></div>
<div><h2>Trzy cechy</h2><div class="z">${znak('szabla')}${znak('fortel')}${znak('autorytet')}</div>${CB ? '<p style="text-align:center;font-size:10pt">Pasek karty: czarny, biały, szary</p>' : ''}</div></div>
<div class="k"><div><h2>Karta postaci</h2><ul><li><b>Znak z liczbą</b>: cecha i punkty (0–4).</li><li><b>Pasek z boku</b>: cecha i nazwa, widać je w ręce.</li><li><b>Efekt na dole</b>: najwyżej jeden, hasło i portrety. Działa, dopóki karta leży na stole.</li><li><b>Cytat na dole</b>: karta bez efektu. Może za to dawać premie innym.</li></ul></div>
<div><h2>Przygotowanie</h2><ol><li>Potasuj osobno postacie i wydarzenia.</li><li>Rozdaj karty postaci według tabeli.</li><li>Połóż tor rund, żeton „Runda” na polu 1. Weźcie swoje żetony.</li><li>Wylosujcie, kto zaczyna: dostaje żeton „Zaczyna”.</li></ol></div></div>
<table><tr><th></th><th class="n">Karty na start</th><th class="n">Po rundzie dobierz do</th><th class="n">Liczba rund</th></tr><tr><td>2 graczy</td><td class="n">8</td><td class="n">7</td><td class="n">5</td></tr><tr><td>3 graczy</td><td class="n">7</td><td class="n">6</td><td class="n">6</td></tr></table>
<div><h2>Przebieg rundy</h2><ol><li><b>Wydarzenie.</b> Odkryj jedną kartę wydarzenia. Jej znaki pokazują, które cechy punktują w tej rundzie.</li><li><b>Ruchy.</b> Ruszacie się po kolei od gracza z żetonem „Zaczyna”, według tabeli niżej.</li><li><b>Punkty.</b> Każdy sumuje swoją drużynę. Zwycięzca kładzie żeton na polu rundy. Przy remisie nikt nie punktuje: połóżcie żeton „Remis”.</li><li><b>Koniec rundy.</b> Dobierzcie karty do limitu. Przesuńcie „Rundę” na następne pole, a „Zaczyna” przekażcie w lewo.</li></ol></div>
<table><tr><th class="n">Runda</th><th class="n">Drużyna</th><th>Co robisz</th></tr>
<tr><td class="n">1</td><td class="n">3 karty</td><td>Po kolei każdy wystawia <b>jedną kartę odkrytą</b>, potem drugą <b>od końca</b> (A, B, B, A). Trzecią każdy kładzie zakrytą i odsłaniacie je <b>jednocześnie</b>.</td></tr>
<tr><td class="n">2 i 3</td><td class="n">4, potem 5</td><td>Po kolei każdy może <b>jawnie wymienić</b> jedną postać. Potem wszyscy dokładają nową kartę zakrytą i odsłaniacie je <b>jednocześnie</b>.</td></tr>
<tr><td class="n">od 4</td><td class="n">5 kart</td><td>Każdy może <b>wymienić jedną</b> postać albo dołożyć, jeśli mu brakuje. Wybierzcie w tajemnicy i odsłońcie <b>jednocześnie</b>.</td></tr></table>
<p><b>Wymiana:</b> zdejmij postać ze stołu na stos odrzuconych i połóż w jej miejsce kartę z ręki.</p>
<div class="r"><h2 style="border:0;margin:0">Zwycięstwo</h2><p>Wygrana runda to <b>1 punkt</b>, a wygrany finał to <b>3 punkty</b>. Po ostatniej rundzie wygrywa gracz z największą liczbą punktów. Przy remisie wygrywa ten z remisujących, kto miał w finale mocniejszą drużynę. Jeśli nadal jest remis, dzielicie się zwycięstwem.</p></div></div>
<div class="s"><div><h2>Liczenie punktów</h2><ol><li>Liczą się tylko karty z cechą, którą pokazuje wydarzenie.</li><li>Pomiń karty, które przez efekt nie punktują.</li><li>Dodaj punkty ze znaków oraz premie z efektów.</li></ol></div>
<div class="r"><p><b>Ważne:</b> karta, która nie punktuje, <b>nadal działa</b>. Jej efekt jest czynny i liczy się jako sojusznik, także gdy jest zablokowana albo jej cecha nie punktuje.</p></div>
<div><h2>Cztery zwykłe efekty</h2><div class="e" style="font-size:10.2pt;line-height:1.17">${efekty.map(([a, b]) => `<p><i>${a}</i>${b}</p>`).join('')}</div></div>
<div><h2>Wyjątkowe sztuczki</h2><div class="e" style="font-size:10.2pt;line-height:1.17">${sztuczki.map(([a, b]) => `<p><i>${a}</i>${b}</p>`).join('')}</div></div>
<div class="k"><div><h2>Najczęstsze pytania</h2><ul style="font-size:10pt;line-height:1.16"><li><b>Najwyższa karta</b> ma największą liczbę w znaku, bez premii. Karty chronione przez Kordeckiego pomiń. Przy remisie wybiera właściciel efektu.</li><li><b>Przy 3 graczach</b> „wróg” to każdy z pozostałych. Blokada działa na obu, a polowanie daje premię raz.</li><li><b>Wymieniam czy dokładam?</b> W rundach 2 i 3 jedno i drugie: najpierw wymiana, jeśli chcesz, potem nowa karta, którą dokłada każdy. Od rundy 4 już tylko wymiana.</li><li><b>Masz na stole za mało kart?</b> Dołóż brakujące razem z innymi, gdy wszyscy kładą zakryte. To nie jest wymiana.</li><li><b>Skończył się stos?</b> Przetasuj odrzucone.</li></ul></div>
<div><h2>Przykład</h2><p style="margin-bottom:1.2mm">Obrona Jasnej Góry: Szabla i Autorytet. Wróg ma Janusza Radziwiłła, Kozaków, Krzysię, Müllera i Brauna.</p>
<table style="font-size:10.2pt;line-height:1.16"><tr><td>Soroka: +3 za Kiemlicza</td><td class="n">1+3</td></tr><tr><td>Wołodyjowski</td><td class="n">3</td></tr><tr><td>Braun wroga: mam Oleńkę, więc liczy się mnie</td><td class="n">4</td></tr><tr><td>Oleńka: blokuje ją Müller</td><td class="n">0</td></tr><tr><td>Kiemlicz i Zagłoba: Fortel dziś nie punktuje</td><td class="n">0</td></tr><tr><td><b>Ty 11, wróg 8</b> (Janusz 3, Kozacy 3, Krzysia 2)</td><td class="n"><b>11 : 8</b></td></tr></table></div></div></div>`;
// ściąga: 1/3 kartki A4 dla każdego gracza
const sciaga = `<div class="c"><div class="g"><h1>Ściąga gracza</h1><div class="z">${znak('szabla')}${znak('fortel')}${znak('autorytet')}</div></div><div class="kk"><div>
<h3>Runda</h3><p>1. Odkryj wydarzenie. 2. Ruchy. 3. Liczcie punkty. 4. Dobierz karty do <b>7</b> (2 graczy) lub <b>6</b> (3 graczy).</p>
<h3>Ruchy w rundzie nr</h3><table><tr><td class="n">1</td><td>Po 1 odkrytej, druga od końca, trzecia razem</td></tr><tr><td class="n">2 i 3</td><td>Wymień 1 jawnie, jeśli chcesz. Potem każdy dokłada, razem</td></tr><tr><td class="n">od 4</td><td>Wymień 1 / dołóż, jeśli brakuje. Razem</td></tr></table>
<h3>Zwycięstwo</h3><p>Runda: <b>1 punkt</b>. Finał: <b>3 punkty</b>. Remis rundy: nikt.</p></div><div>
<h3>Punkty w rundzie</h3><p>Liczą się tylko cechy z wydarzenia: liczba w znaku + premie. Karta, która nie punktuje, <b>nadal działa</b> i liczy się jako sojusznik.</p>
<h3>Pamiętaj</h3><ul><li><b>Najwyższa karta:</b> największa liczba w znaku, bez premii.</li><li><b>${CB ? 'Biały' : 'Kolorowy'} pasek:</b> patrzę na moją drużynę.</li><li><b>Czarny pasek:</b> patrzę na wroga.</li><li><b>„Za każdego”</b>: premia za każdą postać.</li><li><b>„Ma kogoś z nich”</b>: premia tylko raz.</li><li><b>Karta bez efektu</b> może dawać premie innym.</li></ul></div></div></div>`;
const sciagi = styl + `<style>.a{height:296.5mm;padding:6mm 8mm;display:grid;grid-template-rows:repeat(3,1fr);gap:4mm}.c{border:.5mm solid ${C.g};border-radius:3mm;padding:3mm 5mm;font-size:10.5pt;line-height:1.2;overflow:hidden}
.g{display:flex;justify-content:space-between;align-items:center;border-bottom:.5mm solid ${C.l};padding-bottom:1mm}.g h1{font-size:23pt}.g .z{gap:5mm}.c .z img{height:13mm}.kk{display:grid;grid-template-columns:1fr 1.12fr;gap:6mm}h3{font:14pt/1 GG;color:${C.g};margin:2mm 0 .8mm}.c td{padding:.7mm 1.6mm}.c li{margin-bottom:.5mm}</style><div class="a">${sciaga.repeat(3)}</div>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 794, height: 1122 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const miejsce = await p.evaluate(() => [...document.querySelectorAll('.s')].map(s => { const d = s.getBoundingClientRect(), k = s.lastElementChild.getBoundingClientRect(); return Math.round((d.bottom - k.bottom) / 3.78); }));
  console.log('wolne mm na dole stron:', miejsce.join(', ')); if (miejsce.some(m => m < 7)) throw new Error('tekst nie mieści się na stronie');
  const out = path.join(__dirname, '../out'); fs.mkdirSync(out, { recursive: true });
  await p.pdf({ path: path.join(out, CB ? 'instrukcja_cb.pdf' : 'instrukcja.pdf'), preferCSSPageSize: true, printBackground: true });
  await p.setContent(sciagi); await p.evaluate(() => document.fonts.ready);
  if (await p.evaluate(() => [...document.querySelectorAll('.c')].some(c => c.scrollHeight > c.clientHeight + 1))) throw new Error('ściąga się nie mieści');
  await p.pdf({ path: path.join(out, CB ? 'sciagi_cb.pdf' : 'sciagi.pdf'), preferCSSPageSize: true, printBackground: true });
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });

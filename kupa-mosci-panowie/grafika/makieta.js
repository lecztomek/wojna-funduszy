// Makieta partii: wszystkie ruchy krok po kroku, strona 1 = 2 graczy, strona 2 = 3 graczy: node grafika/makieta.js [cb]  ->  out/makieta.pdf / out/makieta_cb.pdf
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const CB = process.argv[2] === 'cb';
const f = (n, p) => `@font-face{font-family:${n};src:url(data:font/ttf;base64,${fs.readFileSync(path.join(__dirname, '../fonty', p)).toString('base64')})}`;
const C = CB ? { g: '#000', l: '#777', p: '#EEE' } : { g: '#7A2226', l: '#B98A3A', p: '#F6EACB' };
const G = CB ? [['A', '#000', '#FFF'], ['B', '#FFF', '#000'], ['C', '#C4C4C4', '#000']] : [['A', '#5B2A6E', '#FFF'], ['B', '#1E1E22', '#FFF'], ['C', '#C9A13B', '#000']];
// karta 9 x 13 mm z literą gracza; zakryta = kratka i znak zapytania
const karta = (x, y, [l, t, c], zakryta) => `<g transform="translate(${x} ${y})"><rect width="9" height="13" rx="1.2" fill="${zakryta ? '#FFF' : t}" stroke="#000" stroke-width=".4"/>` +
  (zakryta ? `<rect x=".9" y=".9" width="7.2" height="11.2" rx=".7" fill="url(#kr)" stroke="#000" stroke-width=".2"/><circle cx="4.5" cy="6.5" r="2.9" fill="${t}" stroke="#000" stroke-width=".3"/><text x="4.5" y="8" font-size="4.4" fill="${c}">${l}</text>` : `<text x="4.5" y="8.9" font-size="7" fill="${c}">${l}</text>`) + '</g>';
const svg = (w, s) => `<svg viewBox="0 0 ${w} 15" style="width:${w}mm;height:15mm"><defs><pattern id="kr" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H1.6M0 0V1.6" stroke="#777" stroke-width=".35"/></pattern></defs><g font-family="GG" text-anchor="middle">${s}</g></svg>`;
const strz = x => `<path d="M${x} 5.6 h3.6 m-1.5 -1.5 l1.5 1.5 l-1.5 1.5 M${x + 3.6} 9.6 h-3.6 m1.5 -1.5 l-1.5 1.5 l1.5 1.5" fill="none" stroke="#000" stroke-width=".55"/>`;
const rz = (n, d) => Array.from({ length: n }, (_, i) => d(i));
const K = {
  wyd: () => ['Wydarzenie', svg(13, `<rect x=".5" y="2" width="12" height="11" rx="1.2" fill="#FFF" stroke="#000" stroke-width=".4"/><text x="6.5" y="10.4" font-size="8" fill="${C.g}">!</text>`), 'odkryj jedno'],
  // po jednej odkrytej, druga karta od końca: A B, potem B A
  poJednej: (gr, t, op) => { const k = 11.5; return [t, svg(gr.length * k - 1.5, gr.map((g, i) => karta(.5 + i * k, 1, g) + (i ? `<path d="M${i * k - 1.9} 7.5 h1.9 m-.8 -.8 l.8 .8 l-.8 .8" fill="none" stroke="#000" stroke-width=".45"/>` : '')).join('')), op, gr.length * .58]; },
  zakryta: (gr, t) => ['Wszyscy naraz', svg(gr.length * 7 + 3, gr.map((g, i) => karta(.5 + i * 7, 1, g, 1)).join('')), t],
  wymiana: g => [`Gracz ${g[0]}`, svg(15, karta(.5, 1, g) + strz(10.4)), 'wymień 1, jeśli chcesz'],
  tajna: gr => ['Wszyscy naraz', svg(gr.length * 7 + 8, gr.map((g, i) => karta(.5 + i * 7, 1, g, 1)).join('') + strz(gr.length * 7 + 3.4)), 'wymień 1 / dołóż, jeśli brakuje; odsłońcie razem'],
  punkty: p => ['Punkty', svg(13, `<circle cx="6.5" cy="7.5" r="6" fill="${p > 1 ? C.g : '#FFF'}" stroke="#000" stroke-width=".5"/><text x="6.5" y="10.5" font-size="8.5" fill="${p > 1 ? '#FFF' : '#000'}">${p}</text>`), p > 1 ? 'finał za 3 punkty' : 'zwycięzca: żeton'],
  dobierz: n => ['Karty', svg(14, rz(3, i => `<rect x="${.5 + i * 1.6}" y="${.6 + i * .6}" width="9" height="12.4" rx="1.2" fill="#FFF" stroke="#000" stroke-width=".4"/>`).join('') + `<text x="8.2" y="10.8" font-size="8" fill="#000">${n}</text>`), `dobierz do ${n}`],
};
const strona = (n, start, limit, rund) => {
  const gr = G.slice(0, n), DR = [3, 4, 5, 5, 5, 5];
  const rundy = rz(rund, r => {
    const kol = rz(n, i => gr[(r + i) % n]), fin = r === rund - 1;
    const kroki = [K.wyd(), ...(r === 0 ? [K.poJednej(kol, '1. karta', 'każdy po jednej, odkrytej'), K.poJednej([...kol].reverse(), '2. karta', 'po jednej odkrytej, od końca'), K.zakryta(kol, '3. karta zakryta, odsłońcie razem')] : r < 3 ? [...kol.map(K.wymiana), K.zakryta(kol, 'dołóż nową zakrytą, odsłońcie razem')] : [K.tajna(kol)]), K.punkty(fin ? 3 : 1), ...(fin ? [] : [K.dobierz(limit)])];
    return `<div class="r"><div class="l"><b>${fin ? 'Finał' : 'Runda ' + (r + 1)}</b><span>zaczyna ${kol[0][0]}</span><svg viewBox="0 0 24 6" style="width:24mm;height:6mm">${rz(5, i => `<rect x="${.4 + i * 4.7}" y=".4" width="3.8" height="5.2" rx=".6" fill="${i < DR[r] ? C.g : '#FFF'}" stroke="#000" stroke-width=".3"/>`).join('')}</svg><span>na stole: ${DR[r]}</span></div>
      <div class="k">${kroki.map(([a, b, c, sz], i) => `<div class="b"${sz || a === 'Wszyscy naraz' ? ` style="flex-grow:${sz || 1.55}"` : ''}><i>${i + 1}</i><h3>${a}</h3>${b}<p>${c}</p></div>`).join('<em>›</em>')}</div></div>`;
  }).join('');
  return `<div class="s"><h1>Partia krok po kroku: ${n} graczy</h1>
  <div class="t"><p><b>Na start:</b> każdy bierze ${start} kart postaci. Wydarzenia leżą zakryte na stosie. Żeton „Zaczyna” dostaje gracz A, potem co rundę przechodzi dalej.</p><p><b>Wymiana:</b> zdejmij swoją kartę ze stołu na odrzucone i połóż w jej miejsce kartę z ręki. Nie musisz. W rundach 2 i 3 potem i tak <u>każdy dokłada</u> nową. <u>Brakuje karty</u> na stole? Dołóż ją, to nie wymiana.</p></div>
  <div class="m">${rundy}</div>
  <div class="t d"><p><b>Zaraz po kroku 1</b> działają karty, które już leżą na stole: Zagłoba (zmiana wydarzenia), Tatarzy (podgląd następnego), Czarniecki (dodatkowa wymiana).</p><p><b>Legenda:</b> litera na karcie to gracz, który ją kładzie. Karta w kratkę jest zakryta. Remis w rundzie: nikt nie dostaje punktu.</p></div></div>`;
};
const html = `<style>${f('GG', 'GrenzeGotisch-SemiBold.ttf')}${f('AL', 'Alegreya-SemiBold.ttf')}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font:9.8pt/1.15 AL;color:#111}
.s{width:210mm;height:296.5mm;padding:8mm 8mm;break-after:page;overflow:hidden;display:flex;flex-direction:column;gap:2.6mm}.s:last-child{break-after:auto}
h1{font:25pt/1 GG;color:${C.g};text-align:center}.t{display:grid;grid-template-columns:1fr 1fr;gap:6mm}.t b{font:13pt/1 GG;color:${C.g}}.d{background:${C.p};border:.4mm solid ${C.g};border-radius:3mm;padding:1.8mm 3.5mm}
.m{flex:1;display:flex;flex-direction:column;gap:1.6mm;min-height:0}.r{flex:1;min-height:0;display:flex;border:.45mm solid ${C.g};border-radius:3mm;overflow:hidden}
.l{flex:none;width:28mm;background:${C.p};border-right:.45mm solid ${C.g};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1mm}.l b{font:19pt/1 GG;color:${C.g}}
.k{flex:1;display:flex;align-items:center;justify-content:space-evenly;padding:0 1mm}.k em{font:15pt/1 GG;color:${C.l}}
.b{position:relative;text-align:center;flex:1 1 0;min-width:0;padding-top:.6mm;display:flex;flex-direction:column;align-items:center}.b h3{font:12pt/1 GG;margin:.6mm 0 .8mm;white-space:nowrap}.b p{font-size:8.8pt;line-height:1.1;margin-top:.6mm;height:3.3em;padding:0 .3mm}.b svg{max-width:100%}
.b i{font:10pt/4.6mm GG;width:5mm;height:5mm;border-radius:50%;background:${C.g};color:#FFF}</style>${strona(2, 8, 7, 5)}${strona(3, 7, 6, 6)}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const zle = await p.evaluate(() => [...document.querySelectorAll('.s,.r,.b')].filter(e => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2).map(e => e.className + ': ' + e.innerText.slice(0, 40)));
  if (zle.length) throw new Error('nie mieści się: ' + zle.join(' | '));
  await p.pdf({ path: path.join(__dirname, '../out', CB ? 'makieta_cb.pdf' : 'makieta.pdf'), preferCSSPageSize: true, printBackground: true }); await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });

// Tor rund i żetony, A4, wymiary w milimetrach: node grafika/tor.js [cb]   (cb = czarno-białe)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const f = (n, p) => `@font-face{font-family:${n};src:url(data:font/ttf;base64,${fs.readFileSync(path.join(__dirname, '../fonty', p)).toString('base64')})}`;
const CB = process.argv[2] === 'cb', GOLD = CB ? '#666666' : '#B98A3A', INK = CB ? '#000000' : '#2B1A0E', BORDO = CB ? '#000000' : '#7A2226';
// czarno-białe: żetony graczy są czarne, białe i szare
const szaro = s => CB ? s.replace(/#FBF3DF|#FFFBF0/g, '#FFFFFF').replace(/#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})\b/g, (_, r, g, b) => { const y = Math.round(.299 * parseInt(r, 16) + .587 * parseInt(g, 16) + .114 * parseInt(b, 16)).toString(16).padStart(2, '0'); return '#' + y + y + y; }) : s;
const t = (x, y, s, txt, c = INK, ff = 'GG', extra = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-family="${ff}" text-anchor="middle" ${extra}>${txt}</text>`;
const KARTY = ['3 karty', '4 karty', '5 kart', '5 kart', '5 kart', '5 kart'];
const RUCH = [['Zbierz', 'drużynę'], ['Wymiana', '+ nowa karta'], ['Wymiana', '+ nowa karta'], ['1 wymiana,', 'jeśli chcesz'], ['1 wymiana,', 'jeśli chcesz'], ['1 wymiana,', 'jeśli chcesz']];
// pole rundy: okrąg 26 mm na żeton 25 mm
const tor = (y, gracze, n, reka, dobor) => {
  const kr = 182 / n; let o = `<g transform="translate(10 ${y})"><rect width="190" height="112" rx="5" fill="#FBF3DF" stroke="${BORDO}" stroke-width="1.6"/><rect x="2" y="2" width="186" height="108" rx="4" fill="none" stroke="${GOLD}" stroke-width=".5"/>
   ${t(95, 15, 11, 'Kupą, mości panowie!', BORDO)}${t(95, 23.5, 5.2, `${gracze} graczy · na start ${reka} kart · po rundzie dobierz do ${dobor}`, INK, 'AL')}`;
  for (let i = 0; i < n; i++) {
    const x = 4 + kr * (i + .5), fin = i === n - 1;
    if (i && n < 6) o += `<path d="M${x - kr / 2 - 1.6} 54 l3.2 3 l-3.2 3" fill="none" stroke="${GOLD}" stroke-width="1"/>`;
    o += t(x, 37, 6.6, fin ? 'Finał' : `Runda ${i + 1}`, fin ? BORDO : INK) +
      `<circle cx="${x}" cy="57" r="13.2" fill="${fin ? '#F0D9A0' : '#FFFBF0'}" stroke="${fin ? BORDO : GOLD}" stroke-width="${fin ? 1.2 : .8}"/>` +
      t(x, 60.5, 11, fin ? '3' : '1', fin ? BORDO : '#B9A070') + t(x, 66, 4.2, fin ? 'punkty' : 'punkt', fin ? BORDO : '#8A7040', 'AL') +
      t(x, 80.5, 6, KARTY[i]) + RUCH[i].map((w, j) => t(x, 86.5 + j * 5, 4.3, w, INK, 'AL')).join('');
  }
  return o + t(95, 103.5, 4.5, 'Zwycięzca rundy kładzie swój żeton na jej polu. Remis: żeton „Remis”, nikt nie punktuje.', '#5B4630', 'AL') + '</g>';
};
const ZNAK = {
  podkowa: '<path d="M-5.2 5.4 C-9 -1 -6 -7.4 0 -7.4 C6 -7.4 9 -1 5.2 5.4" fill="none" stroke="#FFF6E0" stroke-width="3" stroke-linecap="round"/><path d="M0 -2.6 V6 M-2.6 .6 H2.6" stroke="#FFF6E0" stroke-width="1.5" stroke-linecap="round"/>',
  ksiezyc: '<path d="M-7 -1 A7.2 7.2 0 1 0 7 -1 A7.6 6 0 0 1 -7 -1Z" fill="#FFF6E0"/><path d="M0 -8.6 L1.3 -5 L5 -5 L2 -2.7 L3.1 .9 L0 -1.3 L-3.1 .9 L-2 -2.7 L-5 -5 L-1.3 -5Z" fill="#FFF6E0"/>',
  strzala: '<path d="M0 -8.6 L4.4 -2.4 L1.2 -3.4 V7.6 H-1.2 V-3.4 L-4.4 -2.4Z" fill="#FFF6E0"/><path d="M-5 1.6 H5 M-3.6 5 H3.6" stroke="#FFF6E0" stroke-width="1.7" stroke-linecap="round"/>',
};
const zeton = (x, y, c, srodek) => `<g transform="translate(${x} ${y})"><circle r="12.5" fill="${c}"${CB ? ' stroke="#000000" stroke-width=".4"' : ''}/><circle r="11.4" fill="none" stroke="${GOLD}" stroke-width=".7"/>${srodek}</g>`;
const X = i => 25 + i * 32;
const jasny = (a, b, c = INK, s1 = 5.6, s2 = 4.2) => t(0, b ? -.2 : 1.9, s1, a, c) + (b ? t(0, 5, s2, b, c, 'AL') : '');
const gracze = [['#5B2A6E', 'podkowa', 'Gracz 1: Podkowa'], ['#1E1E22', 'ksiezyc', 'Gracz 2: Półksiężyc'], ['#8A6A1F', 'strzala', 'Gracz 3: Strzała']];
if (CB) { gracze[0][0] = '#000000'; gracze[1][0] = '#FFFFFF'; gracze[2][0] = '#C4C4C4'; for (const k of ['ksiezyc', 'strzala']) ZNAK[k] = ZNAK[k].replace(/#FFF6E0/g, '#000000'); }
let z = '';
gracze.forEach(([c, k, n], r) => { const y = 33 + r * 38; z += t(105, y - 15, 5, n); for (let i = 0; i < 6; i++) z += zeton(X(i), y, c, ZNAK[k]); });
z += t(105, 132, 5, 'Żetony wspólne');
for (let i = 0; i < 4; i++) z += zeton(X(i), 147, '#E9DDC3', jasny('Remis', 'bez punktu'));
z += zeton(X(4), 147, BORDO, jasny('Runda', 'gramy tę', '#FFF6E0')) + zeton(X(5), 147, '#2F5D46', jasny('Zaczyna', 'tę rundę', '#FFF6E0', 5.2));
z += zeton(X(0), 179, CB ? '#333333' : '#B9690F', jasny('Zagłoba', 'zużyte', '#FFF6E0', 5.2));
const opis = ['Jak używać', 'Żeton „Runda” leży na polu obecnej rundy.', 'Po rundzie zwycięzca kładzie tam swój żeton, a przy remisie kładziecie „Remis”.', '„Runda” przechodzi na następne pole, a „Zaczyna” do następnego gracza.',
  'Punkty: każdy Twój żeton na torze to 1, a na polu „Finał” 3.', '„Zużyte” połóż na Zagłobie, gdy zmieni wydarzenie.'];
z += opis.map((w, i) => i ? `<text x="20" y="${207 + i * 8}" font-size="5" font-family="AL" fill="${INK}">${i}. ${w}</text>` : t(105, 205, 7.5, w, BORDO)).join('');
const str = s => `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">${s}</svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 794, height: 2246 }, deviceScaleFactor: 1.6 });
  await p.setContent(`<style>${f('GG', 'GrenzeGotisch-SemiBold.ttf')}${f('AL', 'Alegreya-SemiBold.ttf')}@page{size:A4;margin:0}body{margin:0}svg{display:block;break-after:page}svg:last-child{break-after:auto}</style>${szaro(str(tor(20, 2, 5, 8, 7) + tor(155, 3, 6, 7, 6)) + str(z))}`);
  await p.evaluate(() => document.fonts.ready);
  const out = path.join(__dirname, '../out'); fs.mkdirSync(out, { recursive: true });
  await p.pdf({ path: path.join(out, CB ? 'tor_i_zetony_cb.pdf' : 'tor_i_zetony.pdf'), preferCSSPageSize: true, printBackground: true });
  await b.close();
})();

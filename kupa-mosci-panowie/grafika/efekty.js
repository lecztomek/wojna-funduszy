// Ramki kart postaci z efektami jako hasło + portrety: node grafika/efekty.js [cb]  ->  assets/[cb/]karty/<Nr>.png
// Treść bierze z balans/karty.json (robi go balans/zapisz_csv.py), więc zawsze zgadza się z symulatorem.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const { CB, KAT, GOLD, W, H, rama, szaro, znakCechy } = require('./ramki.js');
const K = JSON.parse(fs.readFileSync(path.join(__dirname, '../balans/karty.json')));
const A = path.join(__dirname, CB ? '../assets/cb' : '../assets'), OUT = path.join(A, 'karty'); fs.mkdirSync(OUT, { recursive: true });
const b64 = p => fs.readFileSync(p).toString('base64');
const font = ['GrenzeGotisch-SemiBold', 'Alegreya-SemiBold'].map((p, i) => `@font-face{font-family:${['GG', 'AL'][i]};src:url(data:font/ttf;base64,${b64(path.join(__dirname, '../fonty', p + '.ttf'))})}`).join('');
// twarze: nazwa na portrecie, środek i bok kwadratu w pikselach zdjęcia
const T = {
  'Andrzej Kmicic': ['Kmicic', 385, 395, 430], 'Michał Wołodyjowski': ['Wołodyjowski', 310, 400, 400], 'Roch Kowalski': ['Roch', 390, 400, 430], 'Ketling': ['Ketling', 355, 350, 270],
  'Jan Skrzetuski': ['Skrzetuski', 350, 370, 340], 'Soroka': ['Soroka', 410, 300, 480], 'Longinus Podbipięta': ['Longinus', 445, 355, 310], 'Jurko Bohun': ['Bohun', 543, 240, 300],
  'Stefan Czarniecki': ['Czarniecki', 418, 190, 210], 'Tuhaj-bej': ['Tuhaj-bej', 430, 500, 560], 'Husaria': ['Husaria', 345, 450, 340], 'Kozacy zaporoscy': ['Kozacy', 408, 396, 270],
  'Jan Onufry Zagłoba': ['Zagłoba', 416, 350, 400], 'Bogusław Radziwiłł': ['Bogusław', 475, 365, 400], 'Azja Tuhajbejowicz': ['Azja', 424, 210, 300], 'Basia Wołodyjowska': ['Basia', 487, 225, 320],
  'Bohdan Chmielnicki': ['Chmielnicki', 455, 430, 470], 'Stary Kiemlicz': ['Kiemlicz', 595, 416, 330], 'Generał Müller': ['Müller', 495, 404, 400], 'Sakowicz': ['Sakowicz', 480, 290, 480], 'Braun': ['Braun', 385, 320, 520],
  'Rzędzian': ['Rzędzian', 495, 440, 500], 'Kuklinowski': ['Kuklinowski', 428, 290, 300], 'Oleńka Billewiczówna': ['Oleńka', 416, 430, 640], 'Ksiądz Kordecki': ['Kordecki', 440, 360, 230], 'Tatarski zwiad': ['Tatarzy', 376, 430, 420],
  'Janusz Radziwiłł': ['Janusz', 500, 400, 370], 'Karol Gustaw': ['Karol Gustaw', 340, 420, 470], 'Jan Kazimierz': ['Jan Kazimierz', 428, 425, 320], 'Jan Sobieski': ['Sobieski', 424, 370, 270], 'Islam Girej': ['Islam Girej', 468, 440, 620],
  'Krzysia Drohojowska': ['Krzysia', 535, 220, 310], 'Helena Kurcewiczówna': ['Helena', 357, 390, 460], 'Jeremi Wiśniowiecki': ['Jeremi', 468, 390, 350],
};
const foto = Object.fromEntries(K.map(k => [k.n, path.join(A, k.foto)]));
const NR = { Szabla: 1, Fortel: 2, Autorytet: 3 }, MN = { Szabla: 'Szable', Fortel: 'Fortele', Autorytet: 'Autorytety' }, NAJ = { Szabla: 'najwyższa Szabla', Fortel: 'najwyższy Fortel', Autorytet: 'najwyższy Autorytet' };
// mechanika -> kafelki {wrog, haslo, twarze | znak+tekst | tekst}
const kafelki = (m, d) => {
  const o = [];
  for (const [c, v, kazdy] of m.soj || []) o.push(!Array.isArray(c) ? { znakPkt: `+${v}`, haslo: 'za każdą moją kartę', znak: c, tekst: 'z takim znakiem|(karty, nie punkty)' } : { znakPkt: `+${v}`, haslo: c.length === 1 ? 'gdy mam' : kazdy ? 'za każdego, kogo mam' : 'gdy mam choć jednego', twarze: c });
  for (const [c, v] of m.konf || []) o.push({ wrog: 1, znakPkt: `+${v}`, haslo: c.length > 1 ? 'gdy wróg ma kogoś z nich' : 'gdy wróg ma', twarze: c });
  if (m.pada) o.push({ wrog: 1, znakPkt: '0', haslo: m.pada.length > 1 ? 'dla mnie, gdy wróg ma kogoś' : 'dla mnie, gdy wróg ma', twarze: m.pada });
  if (m.front) o.push({ wrog: 1, haslo: 'Przechodzi do wroga, który ma', twarze: m.front });
  if (m.blok) o.push({ wrog: 1, haslo: 'Wróg: nie punktuje', twarze: m.blok });
  if (m.top) o.push({ wrog: 1, haslo: 'Wróg: nie punktuje', znak: m.top, tekst: NAJ[m.top] });
  // niepowtarzalne: każda tylko na jednej karcie
  if (m.szarza) o.push({ znakPkt: `+${m.szarza}`, haslo: 'Szabli. Szarża!', znak: 'Szabla', tekst: 'tylko w rundzie,|gdy ją wystawiam' });
  if (m.glowy) o.push({ wrog: 1, znakPkt: `+${m.glowy[1]}`, haslo: 'gdy wróg ma 3 takie karty', znak: m.glowy[0], tekst: 'Ścinam|trzy głowy!' });
  if (m.wraca) o.push({ haslo: 'Gdy go wymieniam', tekst: 'wraca mi na rękę,|a nie na odrzucone' });
  if (m.ochr) o.push({ haslo: 'Wróg im nie szkodzi', znak: m.ochr, tekst: 'moje ' + MN[m.ochr] });
  if (m.wieztop) o.push({ wrog: 1, haslo: 'Wróg: nie może wymienić', znak: m.wieztop, tekst: NAJ[m.wieztop] });
  if (m.sab) o.push({ wrog: 1, haslo: 'Wróg: bez premii', znak: m.sab, tekst: 'jego ' + MN[m.sab] });
  if (m.mob) o.push({ haslo: 'Co rundę', tekst: 'mogę wymienić na stole|2 karty zamiast 1' });
  if (m.odz) o.push({ haslo: 'Gdy go wystawiam', tekst: 'zamieniam kartę z ręki|na dowolną z odrzuconych' });
  if (m.zwiad) o.push({ haslo: 'Na początku rundy', tekst: 'podglądam|następne wydarzenie' });
  if (m.zmiana) o.push({ haslo: 'Raz na partię', tekst: 'odrzucam wydarzenie|i odkrywam nowe' });
  if (!o.length) o.push({ przydomek: d });
  return o;
};
const PUSTY = 'R0lGODlhAQABAIAAALm5uQAAACwAAAAAAQABAAACAkQBADs='; // brak zdjęcia
const X0 = 162, SZ = 778; let id = 0;
const txt = (x, y, s, t, c, max, ff = 'GG', anc = 'middle') => `<text class="f" data-m="${max}" x="${x}" y="${y}" font-size="${s}" font-family="${ff}" fill="${c}" text-anchor="${anc}">${t}</text>`;
const kafel = (k, t, y, h) => {
  // karta bez efektu: ten sam panel, w środku tylko cytat między ozdobnymi kreskami
  if (t.przydomek !== undefined) {
    const m = X0 + SZ / 2, c = CB ? '#555555' : k.c, kr = yy => `<path d="M${m - 230} ${yy} H${m - 26} M${m + 26} ${yy} H${m + 230}" stroke="${c}" stroke-width="4"/><path d="M${m} ${yy - 15} l15 15 l-15 15 l-15 -15Z" fill="${c}"/>`;
    return `<rect x="${X0}" y="${y}" width="${SZ}" height="${h}" rx="22" fill="#FFFDF6" stroke="#1A1210" stroke-width="5"/>${kr(y + 62)}${t.przydomek.split('|').map((l, i, a) => txt(m, y + h / 2 + 22 + (i - (a.length - 1) / 2) * 76, a.length > 1 ? 68 : 84, l, '#1A1210', SZ - 60)).join('')}${kr(y + h - 62)}`;
  }
  const tlo = t.wrog ? '#1A1210' : CB ? '#FFFFFF' : k.c, lit = t.wrog || !CB ? '#FFF6E0' : '#000000', P = 74, n = `k${id++}`;
  let o = `<clipPath id="${n}"><rect x="${X0}" y="${y}" width="${SZ}" height="${h}" rx="22"/></clipPath><g clip-path="url(#${n})"><rect x="${X0}" y="${y}" width="${SZ}" height="${h}" fill="${t.wrog ? (CB ? '#DDDDDD' : '#E9D9C6') : '#FFFDF6'}"/><rect x="${X0}" y="${y}" width="${SZ}" height="${P}" fill="${tlo}"/></g>
    <path d="M${X0} ${y + P} H${X0 + SZ}" stroke="#1A1210" stroke-width="4"/><rect x="${X0}" y="${y}" width="${SZ}" height="${h}" rx="22" fill="none" stroke="#1A1210" stroke-width="5"/>`;
  o += t.znakPkt ? txt(X0 + 24, y + 59, 76, t.znakPkt, lit, 120, 'GG', 'start') + txt(X0 + 118, y + 53, 53, t.haslo, lit, SZ - 136, 'GG', 'start') : txt(X0 + SZ / 2, y + 54, 56, t.haslo, lit, SZ - 40);
  const g = y + P, hh = h - P;
  if (t.twarze) {
    const N = t.twarze.length, kol = Math.min(SZ / N, 250), d = Math.min(kol - 14, hh - 64), x1 = X0 + SZ / 2 - kol * (N - 1) / 2, cy = g + (hh - 52) / 2 + 2;
    t.twarze.forEach((a, i) => {
      const [im, fx, fy, fs_] = T[a], cx = x1 + i * kol, s = d / fs_, c = `k${id++}`;
      o += `<clipPath id="${c}"><circle cx="${cx}" cy="${cy}" r="${d / 2}"/></clipPath><image clip-path="url(#${c})" href="data:image/jpeg;base64,${fs.existsSync(foto[a]) ? b64(foto[a]) : PUSTY}" transform="translate(${cx - fx * s} ${cy - fy * s}) scale(${s})" style="clip-path:none" data-c="${c}"/>
        <circle cx="${cx}" cy="${cy}" r="${d / 2}" fill="none" stroke="#1A1210" stroke-width="6"/>`;
      if (t.x) { const r = d / 2 * .71; for (const [w, cc] of [[20, '#FFFFFF'], [11, CB ? '#000000' : '#A3141C']]) o += `<path d="M${cx - r} ${cy + r} L${cx + r} ${cy - r}" stroke="${cc}" stroke-width="${w}"/>`; }
      o += txt(cx, y + h - 14, 46, im, '#1A1210', kol - 8);
    });
  } else {
    const w = (t.tekst || '').split('|'), zn = t.znak ? 1 : 0, sk = Math.min(1, (hh - 20) / 300), mx = zn ? X0 + 500 : X0 + SZ / 2;
    if (zn) o += znakCechy(X0 + 140, g + hh / 2 + 6, KAT[NR[t.znak]], sk * .95, true).replace(/id="(zl|st|em)"/g, `id="$1${id}"`).replace(/url\(#(zl|st|em)\)/g, `url(#$1${id++})`);
    w.forEach((l, i) => o += txt(mx, g + hh / 2 + 21 + (i - (w.length - 1) / 2) * 66, 62, l, '#1A1210', zn ? 520 : SZ - 40));
  }
  return o;
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
  for (const k of K) {
    const t = kafelki(k.m, k.d), hk = 384, wys = 800, y0 = 262 + wys + 20;
    if (t.length > 1) throw new Error(`${k.n}: ${t.length} efekty`);
    // obrazek w kole: clip-path na grupie, bo image ma własną skalę
    const tr = t.map((e, i) => kafel(KAT[NR[k.k]], e, y0 + i * (hk + 12), hk)).join('').replace(/<image clip-path="url\(#(k\d+)\)"([^>]*?) style="[^"]*" data-c="[^"]*"\/>/g, '<g clip-path="url(#$1)"><image$2/></g>');
    const svg = rama(KAT[NR[k.k]], wys, `<g>${tr}</g>`), obr = []; // zdjęcia omijamy przy zamianie kolorów na szarości
    const bez = svg.replace(/data:image\/jpeg;base64,[^"]+/g, u => `@@${obr.push(u) - 1}@@`);
    await p.setContent(`<style>${font}</style><body style="margin:0;background:transparent">${szaro(bez).replace(/@@(\d+)@@/g, (_, i) => obr[i])}`); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => document.querySelectorAll('.f').forEach(e => { const w = e.getComputedTextLength(), m = +e.dataset.m; if (w > m) e.setAttribute('font-size', e.getAttribute('font-size') * m / w); }));
    await p.screenshot({ path: path.join(OUT, `${k.nr}.png`), omitBackground: true });
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });

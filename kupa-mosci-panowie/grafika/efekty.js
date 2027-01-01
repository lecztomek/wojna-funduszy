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
  'Jan Skrzetuski': ['Skrzetuski', 350, 370, 340], 'Adam Nowowiejski': ['Nowowiejski', 483, 200, 300], 'Longinus Podbipięta': ['Longinus', 445, 355, 310], 'Jurko Bohun': ['Bohun', 543, 240, 300],
  'Stefan Czarniecki': ['Czarniecki', 418, 190, 210], 'Tuhaj-bej': ['Tuhaj-bej', 430, 500, 560], 'Husaria': ['Husaria', 345, 450, 340], 'Kozacy zaporoscy': ['Kozacy', 408, 396, 270],
  'Jan Onufry Zagłoba': ['Zagłoba', 416, 350, 400], 'Bogusław Radziwiłł': ['Bogusław', 475, 365, 400], 'Azja Tuhajbejowicz': ['Azja', 424, 210, 300], 'Basia Wołodyjowska': ['Basia', 487, 225, 320],
  'Bohdan Chmielnicki': ['Chmielnicki', 455, 430, 470], 'Rzędzian': ['Rzędzian', 495, 440, 500], 'Kuklinowski': ['Kuklinowski', 428, 290, 300], 'Oleńka Billewiczówna': ['Oleńka', 416, 440, 480], 'Ksiądz Kordecki': ['Kordecki', 440, 360, 230], 'Tatarski zwiad': ['Tatarzy', 376, 430, 420],
  'Janusz Radziwiłł': ['Janusz', 500, 400, 370], 'Karol Gustaw': ['Karol Gustaw', 340, 420, 470], 'Jan Kazimierz': ['Jan Kazimierz', 428, 425, 320], 'Jan Sobieski': ['Sobieski', 424, 370, 270], 'Paweł Sapieha': ['Sapieha', 415, 380, 340],
  'Krzysia Drohojowska': ['Krzysia', 535, 220, 310], 'Helena Kurcewiczówna': ['Helena', 357, 390, 460], 'Jeremi Wiśniowiecki': ['Jeremi', 468, 390, 350],
};
const foto = Object.fromEntries(K.map(k => [k.n, path.join(A, k.foto)]));
const NR = { Szabla: 1, Fortel: 2, Autorytet: 3 }, MN = { Szabla: 'Szable', Fortel: 'Fortele', Autorytet: 'Autorytety' }, NAJ = { Szabla: 'najwyższa Szabla', Fortel: 'najwyższy Fortel', Autorytet: 'najwyższy Autorytet' };
const kto = (c, x) => Array.isArray(c) ? { twarze: c, x } : { znak: c, tekst: 'wszystkie ' + MN[c] };
// mechanika -> kafelki {wrog, haslo, twarze | znak+tekst | tekst}
const kafelki = m => {
  const o = [];
  for (const [c, v, kazdy] of m.soj || []) o.push({ znakPkt: `+${v}`, haslo: c.length === 1 ? 'gdy mam' : kazdy ? 'za każdego, kogo mam' : 'gdy mam choć jednego', twarze: c });
  for (const [c, v] of m.konf || []) o.push({ wrog: 1, znakPkt: `+${v}`, haslo: 'gdy wróg ma kogoś z nich', twarze: c });
  if (m.wyd) o.push({ znakPkt: `+${m.wyd[1]}`, haslo: 'w tych wydarzeniach', tekst: 'Obrona: Jasnej Góry,|Kamieńca lub Zbaraża' });
  if (m.pada) o.push({ wrog: 1, znakPkt: '0', haslo: m.pada.length > 1 ? 'dla mnie, gdy wróg ma kogoś' : 'dla mnie, gdy wróg ma', twarze: m.pada });
  if (m.blok) o.push({ wrog: 1, haslo: 'Wróg: nie punktuje', ...kto(m.blok, 1) });
  if (m.top) o.push({ wrog: 1, haslo: 'Wróg: nie punktuje', znak: m.top, tekst: NAJ[m.top] });
  if (m.sab) o.push({ wrog: 1, haslo: 'Wróg: bez premii', ...kto(m.sab) });
  if (m.elim) o.push({ wrog: 1, haslo: 'Wróg: spada ze stołu', ...kto(m.elim, 1) });
  if (m.zakaz) o.push({ wrog: 1, haslo: 'Wróg: nie może wystawić', ...kto(m.zakaz, 1) });
  if (m.wieztop) o.push({ wrog: 1, haslo: 'Wróg: nie może wymienić', znak: m.wieztop, tekst: NAJ[m.wieztop] });
  if (m.ochr) o.push({ haslo: m.ochr.length === 1 ? 'Wróg mu nie szkodzi' : 'Wróg im nie szkodzi', ...kto(m.ochr) });
  if (m.mob) o.push({ haslo: 'Co rundę', tekst: 'dodatkowa|jawna wymiana' });
  if (m.odz) o.push({ haslo: 'Raz, po wystawieniu', tekst: 'zamień kartę z ręki|na dowolną z odrzuconych' });
  if (m.zwiad) o.push({ haslo: 'Na początku rundy', tekst: 'podejrzyj|następne wydarzenie' });
  if (m.zmiana) o.push({ haslo: 'Raz na partię', tekst: 'dobierz drugie wydarzenie|i wybierz jedno z dwóch' });
  return o;
};
const wymiary = f => { const d = fs.readFileSync(f); for (let i = 2; i < d.length;) { const m = d[i + 1]; if (m >= 0xC0 && m <= 0xC3) return [d.readUInt16BE(i + 7), d.readUInt16BE(i + 5)]; i += 2 + d.readUInt16BE(i + 2); } return [864, 834]; };
const PUSTY = 'R0lGODlhAQABAIAAALm5uQAAACwAAAAAAQABAAACAkQBADs='; // brak zdjęcia
const X0 = 162, SZ = 778; let id = 0;
const txt = (x, y, s, t, c, max, ff = 'GG', anc = 'middle') => `<text class="f" data-m="${max}" x="${x}" y="${y}" font-size="${s}" font-family="${ff}" fill="${c}" text-anchor="${anc}">${t}</text>`;
const kafel = (k, t, y, h) => {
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
    const t = kafelki(k.m), dwa = t.length > 1, hk = dwa ? 284 : 384, wys = dwa ? 606 : 800, y0 = 262 + wys + 20;
    if (!t.length || t.length > 2) throw new Error(`${k.n}: ${t.length} efekty`);
    // obrazek w kole: clip-path na grupie, bo image ma własną skalę
    const tr = t.map((e, i) => kafel(KAT[NR[k.k]], e, y0 + i * (hk + 12), hk)).join('').replace(/<image clip-path="url\(#(k\d+)\)"([^>]*?) style="[^"]*" data-c="[^"]*"\/>/g, '<g clip-path="url(#$1)"><image$2/></g>');
    const svg = rama(KAT[NR[k.k]], wys, `<g>${tr}</g>`), obr = []; // zdjęcia omijamy przy zamianie kolorów na szarości
    const bez = svg.replace(/data:image\/jpeg;base64,[^"]+/g, u => `@@${obr.push(u) - 1}@@`);
    // dwa kafelki = niższe okno: zdjęcie węższe i przesunięte tak, żeby twarz była w środku
    let pod = '';
    if (dwa && fs.existsSync(foto[k.n])) {
      const ty = (T[k.n] || [0, 0, 330])[2], szer = 796, [fw, fh] = wymiary(foto[k.n]), wysF = szer * fh / fw;
      const gora = Math.max(0, Math.min(wysF - wys - 4, ty * wysF / 834 - wys * .5));
      pod = `<div style="position:absolute;z-index:-1;left:158px;top:260px;width:${szer - 10}px;height:${wys + 4}px;background:url(data:image/jpeg;base64,${b64(foto[k.n])}) 50% ${-gora}px/${szer}px auto"></div>`;
    }
    await p.setContent(`<style>${font}</style><body style="margin:0;background:transparent">${pod}${szaro(bez).replace(/@@(\d+)@@/g, (_, i) => obr[i])}`); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => document.querySelectorAll('.f').forEach(e => { const w = e.getComputedTextLength(), m = +e.dataset.m; if (w > m) e.setAttribute('font-size', e.getAttribute('font-size') * m / w); }));
    await p.screenshot({ path: path.join(OUT, `${k.nr}.png`), omitBackground: true });
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });

// Rysuje ramki kart i zaślepkę obrazka: node grafika/ramki.js [cb]   (cb = wersja czarno-biała do assets/cb)
const { chromium } = require('playwright'); const path = require('path');
const W = 1024, H = 1536, CB = process.argv[2] === 'cb', OUT = path.join(__dirname, CB ? '../assets/cb/ramki' : '../assets/ramki');
const KAT = { 1: { c: '#8A1C22', d: '#3A080B', znak: 'szabla' }, 2: { c: '#A85A1C', d: '#45200A', znak: 'lis' }, 3: { c: '#234A82', d: '#0D1D3A', znak: 'korona' } };
const GOLD = CB ? '#6E6E6E' : '#B98A3A';
// czarno-białe: kategorię odróżnia pasek (czarny / biały / szary) i kształt znaku
if (CB) [['#000000', '#000000'], ['#FFFFFF', '#FFFFFF'], ['#BDBDBD', '#BDBDBD']].forEach((p, i) => Object.assign(KAT[i + 1], { c: '#2A2A2A', d: '#000000', pas: p }));
const szaro = s => CB ? s.replace(/#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})\b/g, (_, r, g, b) => { const y = Math.round(.299 * parseInt(r, 16) + .587 * parseInt(g, 16) + .114 * parseInt(b, 16)).toString(16).padStart(2, '0'); return '#' + y + y + y; }) : s;
// okno z wciętymi narożnikami
const okno = (x, y, w, h, r) => `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 0 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 0 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 0 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 0 ${x + r} ${y}Z`;
const papier = `<filter id="p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .018" numOctaves="5" seed="7"/>
  <feColorMatrix values="0 0 0 0 .62  0 0 0 0 .47  0 0 0 0 .25  .55 0 0 0 -.17"/></filter>`;
// Znak cechy: jego kształt mówi, jaki to typ punktów; liczba (z layoutu) stoi w środku, w punkcie 0,0
const defsZnaku = k => `<defs><linearGradient id="zl" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="#F4DFA3"/><stop offset=".45" stop-color="#C79A47"/><stop offset="1" stop-color="#7B5619"/></linearGradient>
  <linearGradient id="st" x1="0" x2="1"><stop stop-color="#8D8B86"/><stop offset=".45" stop-color="#F3F0E8"/><stop offset=".55" stop-color="#B9B6AE"/><stop offset="1" stop-color="#6E6C68"/></linearGradient>
  <radialGradient id="em" cx=".45" cy=".35" r=".8"><stop stop-color="${k.c}"/><stop offset="1" stop-color="${k.d}"/></radialGradient></defs>`;
const CIEN = '#1C110A';
const ZNAKI = {
  szabla: (k, pusty) => {
    const sz = kat => `<g transform="${kat}"><g stroke="${CIEN}" stroke-width="5" stroke-linejoin="round">
      <path d="M-9 94 C-15 20 -14 -74 30 -172 C20 -84 15 6 10 94Z" fill="url(#st)"/>
      <path d="M-7 104 L-9 138 Q-10 156 8 158 L17 150 Q7 146 8 134 L8 104Z" fill="#3B2415"/>
      <path d="M-38 92 Q-44 99 -38 106 L-8 104 H8 L38 106 Q44 99 38 92 L8 94 H-8Z" fill="url(#zl)"/></g>
      <path d="M-3 86 C-7 20 -5 -60 20 -136" fill="none" stroke="#5F5D59" stroke-width="2"/></g>`;
    return sz('rotate(41)') + sz('scale(-1,1) rotate(41)') +
      `<circle r="96" fill="${CIEN}"/><circle r="91" fill="url(#zl)"/><circle r="76" fill="${CIEN}"/><circle r="72" fill="url(#em)"/>` +
      Array.from({ length: 16 }, (_, i) => `<circle transform="rotate(${i * 22.5}) translate(0 -83.5)" r="3.6" fill="#5A3C10"/>`).join('') +
      (pusty ? Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 -54 L9 -18 L0 -6 L-9 -18Z" fill="url(#zl)"/>`).join('') + '<circle r="9" fill="url(#zl)"/>' : '');
  },
  lis: k => {
    const d = 'M-110 -132 L-54 -76 L0 -90 L54 -76 L110 -132 L124 -34 L98 30 L42 82 L0 128 L-42 82 L-98 30 L-124 -34Z';
    const pol = `<path d="M-102 -106 L-66 -70 L-92 -42Z" fill="${CIEN}" opacity=".75"/>
      <path d="M-118 -28 L-94 28 L-40 78 L0 120 L-10 92 L-46 46Z" fill="#E2CFA6"/><path d="M-94 28 L-40 78 L0 120 L-10 98 L-44 62Z" fill="#B99B66"/>
      <path d="M-98 -22 L-60 -2 L-70 8Z" fill="#F0DDAE" stroke="${CIEN}" stroke-width="3"/><path d="M-54 -76 L-66 -34 L-102 -30" fill="none" stroke="#C79A47" stroke-width="2.5" opacity=".7"/>`;
    return `<path d="${d}" fill="none" stroke="${CIEN}" stroke-width="18" stroke-linejoin="round"/><path d="${d}" fill="url(#em)" stroke="url(#zl)" stroke-width="9" stroke-linejoin="round"/>
      ${pol}<g transform="scale(-1,1)">${pol}</g><path d="M-15 102 L15 102 L0 122Z" fill="${CIEN}"/><path d="${d}" fill="none" stroke="url(#zl)" stroke-width="6" stroke-linejoin="round"/>`;
  },
  korona: (k, pusty) => {
    const czapka = 'M-90 74 C-134 8 -118 -64 -40 -78 Q0 -86 40 -78 C118 -64 134 8 90 74 Q0 94 -90 74Z', obrecz = 'M-94 68 Q0 90 94 68 L89 112 Q0 134 -89 112Z';
    const krzyz = 'M-5 -106 V-122 H-18 V-132 H-5 V-146 H5 V-132 H18 V-122 H5 V-106Z';
    const bok = `<path d="M-90 72 C-134 8 -118 -64 -40 -78 Q-18 -84 0 -84" fill="none" stroke="${CIEN}" stroke-width="22"/><path d="M-90 72 C-134 8 -118 -64 -40 -78 Q-18 -84 0 -84" fill="none" stroke="url(#zl)" stroke-width="14"/>
      ${[[-107, 34], [-113, 4], [-107, -26], [-88, -53], [-58, -71]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#FFF8E6" stroke="#5A3C10" stroke-width="1.5"/>`).join('')}
      <path d="M-72 74 V48 Q-88 52 -88 38 Q-76 40 -72 20 Q-68 40 -56 38 Q-56 52 -72 48" fill="url(#zl)" stroke="${CIEN}" stroke-width="3"/>`;
    return `<path d="${czapka}" fill="url(#em)" stroke="${CIEN}" stroke-width="10"/>${bok}<g transform="scale(-1,1)">${bok}</g>
      <path d="${krzyz}" fill="url(#zl)" stroke="${CIEN}" stroke-width="5" stroke-linejoin="round"/><circle cy="-95" r="15" fill="url(#zl)" stroke="${CIEN}" stroke-width="5"/>
      <path d="${obrecz}" fill="url(#zl)" stroke="${CIEN}" stroke-width="6" stroke-linejoin="round"/>
      ${[[-62, 95], [0, 103], [62, 95]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -12 L15 0 L0 12 L-15 0Z" fill="#7A1620" stroke="#4A2F0B" stroke-width="2.5"/>`).join('')}${[[-32, 100], [32, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#FFF8E6" stroke="#4A2F0B" stroke-width="2"/>`).join('')}
      ${pusty ? `<path d="M0 -58 Q20 -30 10 -4 Q34 -26 42 2 Q40 20 20 18 H12 L16 44 H-16 L-12 18 H-20 Q-40 20 -42 2 Q-34 -26 -10 -4 Q-20 -30 0 -58Z" fill="url(#zl)"/>` : ''}`;
  },
};
const znakCechy = (x, y, k, skala = 1, pusty = false) => `${defsZnaku(k)}<g transform="translate(${x} ${y}) scale(${skala})">${ZNAKI[k.znak](k, pusty)}</g>`;
// karta postaci ma z lewej pasek cechy (widoczny w wachlarzu), więc okno i pole efektu są węższe
// wys = wysokość okna obrazka, tresc = kafelki efektów (efekty.js); bez nich stara wstęga i pole tekstu (wydarzenia)
const rama = (k, wys = 826, tresc = '') => { const L = k.znak ? 162 : 84, S = 940 - L, M = L + S / 2; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${papier}
  <radialGradient id="g" cx=".5" cy=".45" r=".8"><stop offset=".55" stop-color="#FBF3DF"/><stop offset="1" stop-color="#EBD8AF"/></radialGradient>
  <linearGradient id="pas" x2="0" y2="1"><stop stop-color="${k.pas ? k.pas[0] : k.c}"/><stop offset="1" stop-color="${k.pas ? k.pas[1] : k.d}"/></linearGradient>
  <mask id="m"><rect width="100%" height="100%" fill="#fff"/><path d="${okno(L, 262, S, wys, 46)}" fill="#000"/></mask></defs>
  <g mask="url(#m)">
    ${CB ? '<rect width="100%" height="100%" fill="#FFFFFF"/>' : '<rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" filter="url(#p)" opacity=".55"/>'}
    ${k.znak ? `<path d="M138 30 H64 Q30 30 30 64 V1472 Q30 1506 64 1506 H138Z" fill="url(#pas)"/><path d="M138 30 V1506" stroke="${CB ? '#000000' : GOLD}" stroke-width="5"/>` : ''}
    <rect x="30" y="30" width="964" height="1476" rx="34" fill="none" stroke="${k.c}" stroke-width="12"/>
    <rect x="46" y="46" width="932" height="1444" rx="24" fill="none" stroke="${GOLD}" stroke-width="4"/>
  </g>
  <path d="${okno(L - 6, 256, S + 12, wys + 12, 46)}" fill="none" stroke="${k.c}" stroke-width="12"/>
  <path d="${okno(L + 4, 266, S - 8, wys - 8, 42)}" fill="none" stroke="${GOLD}" stroke-width="4"/>
  ${tresc || `<path d="${okno(L, 1140, S, 314, 30)}" fill="#FFFBF0" fill-opacity=".8" stroke="${k.c}" stroke-width="5"/>
  <path d="${okno(L + 12, 1152, S - 24, 290, 26)}" fill="none" stroke="${GOLD}" stroke-width="2"/>
  <g transform="translate(${M - 512} 0)"><path d="M202 1092 H822 L796 1134 L822 1176 H202 L228 1134Z" fill="${k.d}"/><path d="M214 1098 H810 L787 1134 L810 1170 H214 L237 1134Z" fill="${k.c}" stroke="${GOLD}" stroke-width="3"/></g>`}
  ${k.znak ? znakCechy(152, 172, k) : ''}</svg>`; };
// zaślepka: widoczna, dopóki nie ma pliku z obrazkiem
const zaslepka = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="a" y2="1" x2="0"><stop stop-color="#E9DDC3"/><stop offset="1" stop-color="#CDB98F"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#a)"/>
  <g fill="#9C855A" opacity=".6" transform="translate(512 0)">
   <path d="M-330 1100 Q-320 900 -120 850 L-60 800 H60 L120 850 Q320 900 330 1100Z"/>
   <ellipse cy="690" rx="112" ry="142"/><path d="M-142 620 Q-150 480 0 462 Q150 480 142 620 Q0 582 -142 620Z"/>
   <path d="M62 500 Q66 360 176 318 Q160 420 96 512Z"/></g></svg>`;
// --- wydarzenia i rewersy ---
const ZIEL = CB ? { c: '#2A2A2A', d: '#000000' } : { c: '#2F5D46', d: '#183628' };
const font = `<style>@font-face{font-family:GG;src:url(data:font/ttf;base64,${require('fs').readFileSync(path.join(__dirname, '../fonty/GrenzeGotisch-SemiBold.ttf')).toString('base64')})}</style>`;
// medalion kategorii z podpisem (ikona na karcie wydarzenia)
const znak = (k, podpis) => `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="252">${font}
  ${znakCechy(120, 102, k, .68, true)}<text x="120" y="240" text-anchor="middle" font-family="GG" font-size="54" fill="${k.d}">${podpis}</text></svg>`;
// zaślepka wydarzenia: pole bitwy z chorągwiami
const choragiew = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0 H5 V620 H-5Z"/><path d="M5 14 Q90 -14 170 22 Q230 44 290 20 L236 96 L290 172 Q220 190 160 168 Q90 146 5 172Z"/></g>`;
const zaslepkaW = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="a" y2="1" x2="0"><stop stop-color="#E9DDC3"/><stop offset="1" stop-color="#CDB98F"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#a)"/><circle cx="690" cy="560" r="96" fill="#F3EAD3"/>
  <path d="M0 860 Q260 740 520 850 T1024 800 V1200 H0Z" fill="#9C855A" opacity=".35"/>
  <g fill="#9C855A" opacity=".65">${choragiew(300, 420, 1)}${choragiew(560, 560, .75)}${choragiew(170, 620, .6)}
  <path d="M0 980 Q300 880 600 960 T1024 930 V1200 H0Z"/></g></svg>`;
// rewers jest identyczny po obrocie o 180 stopni, więc nie zdradza ułożenia karty
const SZABLE = `<g transform="rotate(32)" fill="#F0DDAE" stroke="#F0DDAE" stroke-linecap="round" stroke-linejoin="round">${[0, 180].map(o => `<g transform="rotate(${o})">
  <path d="M-30 86 C-74 30 -76 -60 -18 -142 C-46 -58 -42 20 -10 78Z" stroke-width="3"/>
  <path d="M-50 96 L10 70" stroke-width="12"/><path d="M-18 86 L2 126 L-14 134" fill="none" stroke-width="15"/></g>`).join('')}</g>`;
const SLONCE = `<g fill="#F0DDAE">${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M-13 -58 L0 ${i % 2 ? -104 : -146} L13 -58Z"/>`).join('')}
  <circle r="54"/></g>`;
const rewers = (k, srodek, kolo) => {
  const tytul = `<g transform="translate(0 -452)" text-anchor="middle" font-family="GG" fill="#F0DDAE"><text y="4" font-size="132">Kupą,</text><text y="106" font-size="94">mości panowie!</text>
    <path d="M-250 158 H-40 M40 158 H250" stroke="${GOLD}" stroke-width="4"/><path d="M0 138 l20 20 l-20 20 l-20 -20Z" fill="${GOLD}"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${font}<defs>
    <pattern id="w" width="96" height="128" patternUnits="userSpaceOnUse" x="464" y="704">
      <path d="M48 0 L96 64 L48 128 L0 64Z" fill="none" stroke="${GOLD}" stroke-opacity=".38" stroke-width="2.5"/>
      <g fill="${GOLD}" fill-opacity=".34"><path d="M48 44 Q56 56 64 64 Q56 72 48 84 Q40 72 32 64 Q40 56 48 44Z"/><circle r="6"/><circle cx="96" r="6"/><circle cy="128" r="6"/><circle cx="96" cy="128" r="6"/></g></pattern>
    <radialGradient id="g" cx=".5" cy=".5" r=".75"><stop stop-color="${k.c}"/><stop offset="1" stop-color="${k.d}"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="#F6EACB"/>
    <rect x="30" y="30" width="964" height="1476" rx="34" fill="url(#g)"/>
    <path d="${okno(56, 56, 912, 1424, 60)}" fill="url(#w)" stroke="${GOLD}" stroke-width="8"/>
    <path d="${okno(74, 74, 876, 1388, 52)}" fill="none" stroke="${GOLD}" stroke-width="3"/>
    <g transform="translate(512 768)">
      ${[0, 180].map(o => `<g transform="rotate(${o})"><path d="${okno(-330, -590, 660, 352, 40)}" fill="${k.d}" stroke="${GOLD}" stroke-width="6"/><path d="${okno(-316, -576, 632, 324, 34)}" fill="none" stroke="${GOLD}" stroke-width="2"/>${tytul}</g>`).join('')}
      <circle r="212" fill="${k.d}"/><circle r="204" fill="${GOLD}"/><circle r="190" fill="${kolo}"/><circle r="174" fill="none" stroke="#F0DDAE" stroke-opacity=".5" stroke-width="3"/>
      ${srodek}</g></svg>`;
};
module.exports = { CB, KAT, GOLD, W, H, rama, szaro, znakCechy };
if (require.main === module) (async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  const zapisz = async (svg, plik) => { await p.setContent(`<body style="margin:0;background:transparent">${szaro(svg)}`); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(OUT, plik), omitBackground: true }); };
  await zapisz(zaslepka, 'zaslepka.png'); await zapisz(zaslepkaW, 'zaslepka_wydarzenie.png');
  await zapisz(rama(ZIEL), 'rama_wydarzenie.png');
  await p.setViewportSize({ width: 240, height: 252 });
  await zapisz(znak(KAT[1], 'Szabla'), 'znak_szabla.png'); await zapisz(znak(KAT[2], 'Fortel'), 'znak_fortel.png'); await zapisz(znak(KAT[3], 'Autorytet'), 'znak_autorytet.png');
  await p.setViewportSize({ width: W, height: H });
  // osobne foldery, bo tak przyjmuje je cards_9up_duplex_a4.py
  for (const [n, k, s, c] of [['postacie', { c: '#7A2226', d: '#3F0F13' }, SZABLE, '#8E1F24'], ['wydarzenia', ZIEL, SLONCE, '#2F5D46']]) {
    // czarno-biały rewers jest jasny: mniej tonera
    const r = CB ? rewers({ c: '#FFFFFF', d: '#FFFFFF' }, s, '#FFFFFF').replace(/#F0DDAE/g, '#111111').replace('#F6EACB', '#FFFFFF').replace('rx="34" fill="url(#g)"', 'rx="34" fill="#FFFFFF" stroke="#111111" stroke-width="12"') : rewers(k, s, c);
    await p.setContent(`<body style="margin:0">${szaro(r)}`); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, '../rewersy', n, 'rewers.jpg'), type: 'jpeg', quality: 95 });
  }
  await b.close();
})();

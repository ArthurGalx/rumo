/* Rumo — arte em pixel: sprites próprios, textura de grama e paisagem pixelizada.
   Cada sprite é uma grade de letras; cada letra é uma cor da paleta e "." é transparente. */
(() => {
'use strict';
const PAL = {
  o:'#5a3418', K:'#2d5016', D:'#3e7a1e', G:'#5da62a', L:'#8fce3c', Y:'#d8ec5a',
  W:'#fff6d0', P:'#fde08a', O:'#f6b04a', R:'#e0603a', C:'#c9d23a', U:'#ffd84a', u:'#f5a623',
  s:'#8a5a32', S:'#5e3a1e', w:'#f3e3c3', B:'#6db8ea', b:'#3a7fc0', r:'#a83a22', M:'#ffe98a', m:'#e8b84a', p:'#f4a6a0'
};
const SPR = {
  leaf:[
    '................',
    '...........KKKK.',
    '.........KKLLYK.',
    '........KLLYYLK.',
    '......KKLYLLLDK.',
    '.....KLLYLLLGDK.',
    '....KLLYLLGGDK..',
    '...KLLLLLGDGDK..',
    '...KLLLGDGGDK...',
    '..KLLGGDGGDDK...',
    '..KLGGDGGDDK....',
    '..KGGDGDDKK.....',
    '..KGDDKKK.......',
    '.KDKKK..........',
    '.K..............',
    'K...............'],
  flower:[
    '....oooo....',
    '...oWPPPo...',
    '.oooWPPOooo.',
    'oWPPoPOoPPOo',
    'oWPPPRRPPPOo',
    '.oPPRCCRPOo.',
    'oWPPPRRPPPOo',
    'oWPPoPOoPPOo',
    '.oooWPPOoooK',
    '...oPPPOoKGK',
    '....oooo.KGK',
    '........KGK.'],
  sun:[
    '.....uu.....',
    '.u...uu...u.',
    '..u.oooo.u..',
    '...oUUUUo...',
    '..oUWWUUuo..',
    'uuoUWUUUuouu',
    'uuoUUUUUuouu',
    '..oUUUUuuo..',
    '...ouuuuo...',
    '..u.oooo.u..',
    '.u...uu...u.',
    '.....uu.....'],
  sprout:[
    '............',
    '..KK....KK..',
    '.KLLK..KLLK.',
    '.KLYLKKLYLK.',
    '..KLLGKGLK..',
    '...KKGGKK...',
    '.....GD.....',
    '.....GD.....',
    '...ssGDss...',
    '..sSSSSSSs..',
    '.sSSSSSSSSs.',
    '............'],
  mush:[
    '............',
    '....oooo....',
    '..ooRRWRoo..',
    '.oRWRRRRRRo.',
    '.oRRRRWWRRo.',
    'oRRWRRWWRRRo',
    'oooooooooooo',
    '...owwwwo...',
    '...owwwwo...',
    '...owwwwo...',
    '...oooooo...',
    '............'],
  drop:[
    '.....oo.....',
    '....oBBo....',
    '....oBBo....',
    '...oBWBBo...',
    '..oBWBBBBo..',
    '..oBWBBBBo..',
    '.oBBBBBBbbo.',
    '.oBBBBBBbbo.',
    '.oBBBBBbbbo.',
    '..oBBbbbbo..',
    '...oobbboo..',
    '.....ooo....'],
  heart:[
    '............',
    '..ooo..ooo..',
    '.oRRRooRRRo.',
    'oRWRRRRRRRRo',
    'oRWRRRRRRRRo',
    'oRRRRRRRRrRo',
    '.oRRRRRRrRo.',
    '..oRRRRrRo..',
    '...oRRrRo...',
    '....oRRo....',
    '.....oo.....',
    '............'],
  moon:[
    '............',
    '....oooo....',
    '...oMMMoo...',
    '..oMMMo.....',
    '.oMMmo......',
    '.oMMmo......',
    '.oMMmo......',
    '.oMMMmo.....',
    '..oMMMmoooo.',
    '..ooMMMMMMo.',
    '....oooooo..',
    '............'],
  book:[
    '............',
    '.oooo..oooo.',
    'oWWWWooWWWWo',
    'oWssWooWssWo',
    'oWWWWooWWWWo',
    'oWssWooWssWo',
    'oWWWWooWWWWo',
    'oWssWooWssWo',
    'oWWWWooWWWWo',
    'orrrrorrrrro',
    '.ooooooooooo',
    '............'],
  seed:[
    '............',
    '............',
    '............',
    '.....oo.....',
    '....osso....',
    '...ossWso...',
    '...osssso...',
    '...osssso...',
    '....oSSo....',
    '.....oo.....',
    '............',
    '............']
};
const cache = {};
function grid(name) { return SPR[name] || SPR.leaf; }
/* devolve um data URL PNG do sprite no tamanho nativo; o CSS amplia com image-rendering: pixelated */
function spr(name) {
  if (cache[name]) return cache[name];
  const g = grid(name), h = g.length, w = Math.max(...g.map(r => r.length));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  g.forEach((row, j) => [...row].forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, j, 1, 1); } }));
  return (cache[name] = c.toDataURL());
}
const size = name => { const g = grid(name); return [Math.max(...g.map(r => r.length)), g.length]; };
/* <img> pronto, em múltiplo inteiro do tamanho nativo para os pixels ficarem iguais */
function img(name, scale = 2, cls = '') {
  const [w, h] = size(name);
  return `<img class="px ${cls}" src="${spr(name)}" width="${w * scale}" height="${h * scale}" alt="" aria-hidden="true">`;
}

/* gerador pseudoaleatório com semente, para a textura ser sempre a mesma */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* textura de grama: tufos escuros, pontinhos claros e flores miúdas, transparente para aceitar qualquer cor de campo */
function grass() {
  if (cache._grass) return cache._grass;
  const N = 72, c = document.createElement('canvas'); c.width = N; c.height = N;
  const x = c.getContext('2d'), R = rng(7);
  const px = (i, j, col) => { x.fillStyle = col; x.fillRect(((i % N) + N) % N, ((j % N) + N) % N, 1, 1); };
  for (let k = 0; k < 26; k++) { const i = R() * N | 0, j = R() * N | 0, d = 'rgba(0,0,0,.16)'; px(i, j, d); px(i + 2, j, d); px(i + 1, j + 1, d); px(i + 1, j, 'rgba(0,0,0,.08)'); }
  for (let k = 0; k < 30; k++) px(R() * N | 0, R() * N | 0, 'rgba(255,244,210,.13)');
  const flowers = [['#fff6d0', '#ffd84a'], ['#f4a6a0', '#fff6d0'], ['#fde08a', '#e0603a'], ['#cfc6f0', '#fff6d0']];
  for (let k = 0; k < 5; k++) {
    const i = 4 + R() * (N - 8) | 0, j = 4 + R() * (N - 8) | 0, [pe, ce] = flowers[k % flowers.length];
    px(i, j - 1, pe); px(i - 1, j, pe); px(i + 1, j, pe); px(i, j + 1, pe); px(i, j, ce);
    px(i, j + 2, 'rgba(30,60,10,.5)');
  }
  return (cache._grass = c.toDataURL());
}

/* paisagem solarpunk desenhada em vetor e depois reduzida e quantizada: vira pixel art de verdade */
function sceneSvg(t, night) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" width="1440" height="900">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset="1" stop-color="${t.sky[1]}"/></linearGradient></defs>
  <rect width="1440" height="900" fill="url(#sky)"/>
  <circle cx="1180" cy="170" r="112" fill="${t.sun}" opacity=".3"/><circle cx="1180" cy="170" r="64" fill="${t.sun}"/>
  <g fill="#fffaf0"><path d="M210 176a40 40 0 0 1 70-30 52 52 0 0 1 94 12 34 34 0 0 1 22 38H210z"/><path d="M760 120a28 28 0 0 1 50-20 36 36 0 0 1 66 8 24 24 0 0 1 16 26H760z"/></g>
  <path d="M0 560C200 470 380 480 560 530s380 20 560-50 300-30 320-10V900H0z" fill="${t.h[2]}"/>
  <g transform="translate(860 520)"><path d="M-84 0a84 84 0 0 1 168 0z" fill="${t.sun}"/><g fill="none" stroke="#5a3418" stroke-width="7"><path d="M-84 0a84 84 0 0 1 168 0M-50 0a50 84 0 0 1 100 0M0-84V0M-76-36H76M0-84v-34"/></g></g>
  <path d="M1062 352V520" stroke="#fffaf0" stroke-width="12"/>
  <g fill="#fffaf0"><path d="M1062 352l-10-92 10-10 10 10z"/><path d="M1062 352l-10-92 10-10 10 10z" transform="rotate(120 1062 352)"/><path d="M1062 352l-10-92 10-10 10 10z" transform="rotate(240 1062 352)"/></g>
  <path d="M0 650C180 580 360 600 520 640s360 40 560-20 280-50 360-30V900H0z" fill="${t.h[1]}"/>
  <g fill="${t.tree}"><circle cx="140" cy="598" r="40"/><circle cx="196" cy="618" r="30"/><circle cx="1267" cy="580" r="44"/><circle cx="1326" cy="598" r="32"/></g>
  <g fill="#5a3418"><rect x="134" y="620" width="14" height="40"/><rect x="1260" y="604" width="14" height="44"/></g>
  <g transform="translate(330 548)">
    <rect x="0" y="22" width="120" height="76" fill="#f3e3c3"/><path d="M-14 30L60-24l74 54z" fill="#a83a22"/>
    <path d="M72-8l46 32-22 0-44-30z" fill="#3a5a8a"/>
    <rect x="22" y="42" width="24" height="24" fill="#6db8ea"/><rect x="74" y="50" width="26" height="48" fill="#5a3418"/>
    <path d="M6 98V40M114 98V50" stroke="#3e7a1e" stroke-width="9"/>
  </g>
  <path d="M0 760C240 700 520 720 760 750s480 10 680-40V900H0z" fill="${t.h[0]}"/>
  <g fill="#fff6d0"><rect x="294" y="774" width="14" height="14"/><rect x="894" y="784" width="14" height="14"/><rect x="1314" y="754" width="14" height="14"/><rect x="464" y="804" width="12" height="12"/></g>
  <g fill="#ffd84a"><rect x="298" y="778" width="6" height="6"/><rect x="898" y="788" width="6" height="6"/><rect x="1318" y="758" width="6" height="6"/></g>
  ${night ? `<rect width="1440" height="900" fill="#0d1726" opacity=".6"/><g fill="#f6e27a">${[[220,640],[560,700],[760,620],[1010,690],[1220,660],[420,740],[1360,720],[90,700]].map(([a, b]) => `<rect x="${a}" y="${b}" width="10" height="10"/>`).join('')}</g>` : ''}
  </svg>`;
}
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
function scene(t, night, cb) {
  const key = 'scene:' + JSON.stringify(t) + night;
  if (cache[key]) return cb(cache[key]);
  const W = 320, H = 200, im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    // mesma regra do "slice" pela base: cobre a largura e alinha embaixo
    const sc = Math.max(W / 1440, H / 900), dw = 1440 * sc, dh = 900 * sc;
    x.drawImage(im, (W - dw) / 2, H - dh, dw, dh);
    const d = x.getImageData(0, 0, W, H), a = d.data;
    // paleta: cores do tema, um degradê do céu em 6 faixas e as cores fixas
    const pal = [...t.h, t.tree, t.sun, '#fffaf0', '#5a3418', '#f3e3c3', '#a83a22', '#3a5a8a', '#6db8ea', '#3e7a1e', '#fff6d0', '#ffd84a'].map(hex);
    const s0 = hex(t.sky[0]), s1 = hex(t.sky[1]);
    for (let k = 0; k <= 6; k++) pal.push(s0.map((v, i) => Math.round(v + (s1[i] - v) * k / 6)));
    const sunHalo = hex(t.sun).map((v, i) => Math.round(v * .3 + (s0[i] + s1[i]) / 2 * .7)); pal.push(sunHalo);
    if (night) { const n = pal.map(c3 => c3.map((v, i) => Math.round(v * .4 + [13, 23, 38][i] * .6))); pal.length = 0; pal.push(...n, hex('#f6e27a')); }
    for (let i = 0; i < a.length; i += 4) {
      let best = 0, bd = 1e9;
      for (let k = 0; k < pal.length; k++) { const p = pal[k], dr = a[i] - p[0], dg = a[i + 1] - p[1], db = a[i + 2] - p[2], dd = dr * dr + dg * dg + db * db; if (dd < bd) { bd = dd; best = k; } }
      a[i] = pal[best][0]; a[i + 1] = pal[best][1]; a[i + 2] = pal[best][2]; a[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    cb(cache[key] = c.toDataURL());
  };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sceneSvg(t, night));
}
/* reduz uma imagem do usuário para virar pixel art (opcional) */
function pixelate(dataUrl, cb) {
  const key = 'px:' + dataUrl.length + dataUrl.slice(-40);
  if (cache[key]) return cb(cache[key]);
  const im = new Image();
  im.onload = () => {
    const W = 220, H = Math.max(1, Math.round(im.height * W / im.width));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    c.getContext('2d').drawImage(im, 0, 0, W, H);
    cb(cache[key] = c.toDataURL());
  };
  im.src = dataUrl;
}

/* jardim da semana em pixel: semente → broto → muda → botão → flor → colheita */
function garden(p) {
  p = Math.max(0, Math.min(1.2, p || 0));
  const key = 'garden:' + Math.round(Math.min(p, 1.2) * 40);
  if (cache[key]) return cache[key];
  const W = 40, H = 48, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const px = (i, j, col) => { x.fillStyle = col; x.fillRect(i, j, 1, 1); };
  const blit = (name, ox, oy) => grid(name).forEach((row, j) => [...row].forEach((ch, i) => { if (PAL[ch]) px(ox + i, oy + j, PAL[ch]); }));
  if (p >= 1) { blit('sun', 2, 2); }
  // canteiro de terra
  for (let i = 6; i < 34; i++) for (let j = 41; j < 46; j++) px(i, j, j === 41 ? '#8a5a32' : (i + j) % 5 ? '#5e3a1e' : '#6e4628');
  for (let i = 4; i < 36; i++) px(i, 46, '#3e2610');
  for (let j = 41; j < 46; j++) { px(5, j, '#3e2610'); px(34, j, '#3e2610'); }
  if (p <= 0) { blit('seed', 14, 32); return (cache[key] = c.toDataURL()); }
  const h = Math.round(3 + Math.min(1, p) * 26), top = 40 - h, cx = 20;
  for (let j = top; j <= 40; j++) { px(cx, j, '#3e7a1e'); px(cx - 1, j, j % 3 ? '#5da62a' : '#3e7a1e'); }
  const n = Math.min(6, 1 + Math.floor(Math.min(1, p) * 6));
  for (let k = 0; k < n; k++) {
    const y = 38 - Math.round(k * (h - 4) / Math.max(1, n)), side = k % 2 ? -1 : 1, big = k < n - 1 || p > .4;
    const L = big ? [[1,0,'K'],[2,-1,'K'],[3,-1,'K'],[4,-1,'K'],[5,0,'K'],[1,1,'K'],[2,1,'K'],[3,1,'K'],[4,1,'K'],[2,0,'L'],[3,0,'Y'],[4,0,'G']]
                  : [[1,0,'K'],[2,-1,'K'],[3,0,'K'],[2,1,'K'],[2,0,'L']];
    L.forEach(([dx, dy, ch]) => px(cx + (side > 0 ? dx : -dx - 1), y + dy, PAL[ch]));
  }
  if (p >= .5 && p < .75) { [[0,-2],[-1,-1],[1,-1],[0,-1],[-1,0],[1,0],[0,0]].forEach(([dx, dy], i) => px(cx + dx, top + dy - 1, i < 1 ? '#5a3418' : i < 4 ? '#f4a6a0' : '#e0603a')); }
  if (p >= .75) blit('flower', cx - 6, top - 10);
  if (p >= 1) { blit('mush', 1, 30); blit('sprout', 28, 30); }
  return (cache[key] = c.toDataURL());
}

window.PX = { spr, img, size, grass, scene, pixelate, garden, names:Object.keys(SPR) };
})();

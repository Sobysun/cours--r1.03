// R1.03 · Chapitre IV — Visualiser : la boîte en tôle (optimisation), version 2D (perspective isométrique)
const fmt = (x, n = 0) => { const v = Math.abs(x) < 0.5 * 10 ** -n ? 0 : x; return (n ? v.toFixed(n) : String(Math.round(v))).replace('.', ',').replace(/^-/, '−'); };
const mil = x => Math.round(x).toLocaleString('fr-FR').replace(/\s/g, ' ');
const lisse = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const entre = (u, a, b) => lisse((u - a) / (b - a));
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
const OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#8a8f99', BLEU = '#4d9bff', VERT = '#5fd38d', ROUGE = '#ff4a3c', ORANGE = '#ff8a3c';
const el = id => document.getElementById(id);

// ---------- canevas ----------
const vue = el('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function taille() { DPR = Math.min(2, devicePixelRatio || 1); W = vue.clientWidth; H = vue.clientHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);

// ---------- modèle (cours, chapitre IV, application « boîte obtenue par pliage d'une tôle ») ----------
const L = 30;
const V = x => x * (L - 2 * x) ** 2;
const Vp = x => (L - 2 * x) * (L - 6 * x);

// ---------- état ----------
let etape = 0, t0 = performance.now(), xc = 5, xj = 3;
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);

const NOTES = [[
  "On choisit <b>une seule variable</b> (le côté x découpé) et son <b>domaine physique</b> : 0 < x < 15 cm.",
  "On exprime la grandeur à optimiser : le fond mesure (30 − 2x)², la hauteur vaut x, donc <b>V(x) = x(30 − 2x)²</b>.",
], [
  "On dérive puis on <b>factorise</b> : V′(x) = (30 − 2x)(30 − 6x). Sur ]0 ; 15[, V′ a le signe de 30 − 6x.",
  "V′ passe de + à − en x = 5 : le volume est <b>maximal</b> pour x = 5 cm, V(5) = 2000 cm³ = 2 L. La tangente y est horizontale.",
], [
  "On conclut avec le problème concret : découper des carrés de <b>5 cm</b> donne le bac le plus grand, de <b>2 litres</b>.",
]];
const ETAPES = [
  { txt: "On découpe un carré de côté <b>x</b> à chaque coin d'une tôle de <b>30 cm</b>, puis on plie les bords : on obtient un bac sans couvercle." },
  { txt: "Quand x varie, le bac change de forme et son <b>volume</b> V(x) aussi. La <b>dérivée</b> s'annule au sommet de la courbe : c'est le <b>maximum</b>." },
  { txt: "<b>À vous de jouer</b> : choisissez le côté découpé x et cherchez le plus grand bac." },
];
const legende = el('legende'), nav = el('points');
nav.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...nav.children];
function aller(e) {
  etape = Math.max(0, Math.min(ETAPES.length - 1, e));
  legende.innerHTML = ETAPES[etape].txt;
  P.forEach((b, i) => b.classList.toggle('actif', i === etape));
  el('prec').disabled = etape === 0; el('suiv').disabled = etape === ETAPES.length - 1;
  t0 = performance.now();
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + NOTES.slice(0, etape + 1).map((g, k) => g.map(n => `<div class="rnote${k === etape ? ' neuve' : ''}">${n}</div>`).join('')).join('');
  el('jouer').style.display = etape === 2 ? 'flex' : 'none';
  synchro();
}
el('prec').onclick = () => aller(etape - 1);
el('suiv').onclick = () => aller(etape + 1);
el('rejouer').onclick = () => aller(0);
P.forEach((b, i) => b.onclick = () => aller(i));
retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));
const iX = el('iX');
function synchro() { iX.value = xj; el('vX').textContent = fmt(xj, 1) + ' cm'; }
iX.oninput = () => { xj = +iX.value; synchro(); };

// ---------- scénario ----------
const BAL = [0.5, 6.5];                                   // étape 2 : balayage de x de 0,3 à 14,7 cm
function scenario(u) {                                    // → x, angle de pliage, coins (0 en place → 1 tombés), tracé de la courbe jusqu'à
  if (etape === 0) return { x: 5, pli: entre(u, 2.4, 4.4), coins: entre(u, 1.2, 2.2), apparition: entre(u, 0.1, 0.8), xt: 0 };
  if (etape === 1) {
    if (u < BAL[1]) { const x = 0.3 + 14.4 * Math.min(1, Math.max(0, (u - BAL[0]) / (BAL[1] - BAL[0]))); return { x, pli: 1, coins: 1, apparition: 1, xt: x }; }
    const k = entre(u, 6.8, 8.0); return { x: 14.7 + (5 - 14.7) * k, pli: 1, coins: 1, apparition: 1, xt: 15 };
  }
  return { x: xj, pli: 1, coins: 1, apparition: 1, xt: 15 };
}

// ---------- équation ----------
function majEquation(u, sc) {
  let h = '';
  if (etape === 0) h = `<div class="eq">V(x) = x × (30 − 2x)²</div><div class="sous">hauteur x · fond carré de côté 30 − 2x · domaine <b>0 < x < 15</b> cm</div>`;
  if (etape === 1) {
    if (u < 7) h = `<div class="eq">x = ${fmt(sc.x, 1)} cm &nbsp;⟶&nbsp; V = ${fmt(sc.x, 1)} × ${fmt(L - 2 * sc.x, 1)}² = <span style="color:${OR}">${mil(V(sc.x))} cm³</span></div><div class="sous">le volume augmente, puis diminue : il passe par un <b>maximum</b></div>`;
    else h = `<div class="eq">V′(x) = (30 − 2x)(30 − 6x) = 0 &nbsp;⟺&nbsp; x = <span style="color:${VERT}">5 cm</span></div><div class="sous">V(5) = 5 × 20² = <b style="color:${OR}">2000 cm³ = 2 L</b> : le volume maximal</div>`;
  }
  if (etape === 2) { const p = Vp(sc.x), m = Math.abs(sc.x - 5) < 0.01; h = `<div class="eq">x = ${fmt(sc.x, 1)} cm &nbsp;⟶&nbsp; V = <span style="color:${OR}">${mil(V(sc.x))} cm³</span> &nbsp;·&nbsp; V′(x) = <span style="color:${m ? OR : p > 0 ? VERT : ROUGE}">${mil(p)}</span></div><div class="sous">${m ? '<b>maximum</b> : V′ = 0, impossible de faire mieux' : p > 0 ? 'V′ > 0 : en augmentant x, on <b>gagne</b> encore du volume' : 'V′ < 0 : en augmentant x, on <b>perd</b> du volume'}</div>`; }
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- outils de dessin ----------
function texte(t, px, py, c = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = c; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function ligne(x1, y1, x2, y2, c, l = 1, tirets = null) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function fleche(x1, y1, x2, y2, c, l = 2) { const Lg = Math.hypot(x2 - x1, y2 - y1); if (Lg < 2) return; const t = Math.atan2(y2 - y1, x2 - x1), tl = Math.min(9, Lg * 0.45); ligne(x1, y1, x2 - tl * 0.7 * Math.cos(t), y2 - tl * 0.7 * Math.sin(t), c, l); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - tl * Math.cos(t - 0.42), y2 - tl * Math.sin(t - 0.42)); ctx.lineTo(x2 - tl * Math.cos(t + 0.42), y2 - tl * Math.sin(t + 0.42)); ctx.fill(); }
function pastille(t, px, py, c, taille = 12, al = 'center') { ctx.font = `700 ${taille}px "Segoe UI", system-ui, sans-serif`; const w = ctx.measureText(t).width + 14, x = Math.max(4, Math.min(W - w - 4, al === 'left' ? px : al === 'right' ? px - w : px - w / 2)); ctx.fillStyle = 'rgba(11,12,16,.9)'; ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, py - 11, w, 22, 7); ctx.fill(); ctx.stroke(); texte(t, x + w / 2, py, c, taille, 'center', 700); }
function point(px, py, c, r = 6) { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 2; ctx.stroke(); }

// ---------- la tôle en perspective isométrique ----------
// repère de la tôle : X et Y dans le plan (0 → 30 cm), Z vers le haut
function boite(z, sc, u) {
  const s = Math.min(z.w / 56, z.h / 42), c30 = Math.cos(Math.PI / 6), s30 = 0.5;
  const ox = z.x + z.w / 2, oy = z.y + z.h * 0.5 - 15 * s30 * s + 12 * s;
  const Pr = (X, Y, Zz) => [ox + (X - Y) * c30 * s, oy + ((X + Y) - L) * s30 * s - Zz * s];
  const poly = (pts, fond, trait = 'rgba(220,230,240,.55)') => { ctx.beginPath(); pts.forEach((p, i) => { const q = Pr(...p); ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = fond; ctx.fill(); ctx.strokeStyle = trait; ctx.lineWidth = 1; ctx.stroke(); };
  const x = sc.x, th = sc.pli * Math.PI / 2, a = sc.apparition;
  ctx.globalAlpha = a;
  // ombre au sol
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); [[x, x], [L - x, x], [L - x, L - x], [x, L - x]].forEach((p, i) => { const q = Pr(p[0] + 1.5, p[1] + 1.5, -0.4); ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); ctx.closePath(); ctx.fill();
  const acier = (k, al = 1) => { const v = Math.round(70 + 150 * k); return `rgba(${v},${v + 8},${v + 18},${al})`; };
  // pli d'un rabat : point (X, Y) du rabat → 3D ; d = distance à l'arête de pliage
  const rab = {
    av: (X, Y) => { const d = x - Y; return [X, x - d * Math.cos(th), d * Math.sin(th)]; },        // côté Y = 0
    ar: (X, Y) => { const d = Y - (L - x); return [X, L - x + d * Math.cos(th), d * Math.sin(th)]; }, // côté Y = 30
    g: (X, Y) => { const d = x - X; return [x - d * Math.cos(th), Y, d * Math.sin(th)]; },          // côté X = 0
    d: (X, Y) => { const d = X - (L - x); return [L - x + d * Math.cos(th), Y, d * Math.sin(th)]; },  // côté X = 30
  };
  const rabats = [
    { f: rab.av, pts: [[x, x], [L - x, x], [L - x, 0], [x, 0]], k: 0.42 },          // côtés du fond (vus de l'intérieur)
    { f: rab.g, pts: [[x, x], [x, L - x], [0, L - x], [0, x]], k: 0.3 },
    { f: rab.d, pts: [[L - x, x], [L - x, L - x], [L, L - x], [L, x]], k: 0.62 },    // côtés de devant (vus de l'extérieur)
    { f: rab.ar, pts: [[x, L - x], [L - x, L - x], [L - x, L], [x, L]], k: 0.88 },
  ];
  // fond
  poly([[x, x, 0], [L - x, x, 0], [L - x, L - x, 0], [x, L - x, 0]], acier(0.6 - 0.4 * sc.pli));
  // rabats arrière et gauche (derrière), puis droit et avant (devant)
  rabats.forEach((r, i) => poly(r.pts.map(p => r.f(...p)), acier(0.6 + (r.k - 0.6) * sc.pli, i >= 2 ? 1 - 0.2 * sc.pli : 1)));
  // coins découpés : se soulèvent puis tombent
  if (sc.coins < 1) {
    const k = sc.coins, dz = 10 * Math.sin(k * Math.PI) - 40 * k * k;
    ctx.globalAlpha = a * (1 - k);
    for (const [X0, Y0] of [[0, 0], [L - x, 0], [0, L - x], [L - x, L - x]]) poly([[X0, Y0, dz], [X0 + x, Y0, dz], [X0 + x, Y0 + x, dz], [X0, Y0 + x, dz]], acier(0.75), 'rgba(255,74,60,.7)');
    ctx.globalAlpha = a;
  }
  // traits de découpe (avant la découpe) et de pliage
  if (etape === 0 && u < 2.4) {
    ctx.setLineDash([4, 3]); ctx.strokeStyle = ROUGE; ctx.lineWidth = 1.5;
    for (const seg of [[[x, 0], [x, x], [0, x]], [[L - x, 0], [L - x, x], [L, x]], [[0, L - x], [x, L - x], [x, L]], [[L, L - x], [L - x, L - x], [L - x, L]]]) { ctx.beginPath(); seg.forEach((p, i) => { const q = Pr(p[0], p[1], 0.05); ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); ctx.stroke(); }
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
  // cotes : 30 cm (tôle à plat), puis x et 30 − 2x (bac plié)
  if (etape === 0 && u < 2.4 && a > 0.5) { const p1 = Pr(0, L + 3, 0), p2 = Pr(L, L + 3, 0); fleche((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, p1[0], p1[1], GRIS, 1.4); fleche((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, p2[0], p2[1], GRIS, 1.4); pastille('30 cm', (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 2, TEXTE, 12); const q = Pr(L - x / 2, x / 2, 0.1); pastille('x', q[0], q[1], ROUGE, 12); }
  if (sc.pli > 0.98 && (etape > 0 || u > 4.5)) {
    const h1 = Pr(L - x + 2.5, L - x + 2.5, 0), h2 = Pr(L - x + 2.5, L - x + 2.5, x); ligne(h1[0], h1[1], h2[0], h2[1], ROUGE, 2); pastille(`x = ${fmt(x, 1)}`, h1[0] + 6, (h1[1] + h2[1]) / 2, ROUGE, 11.5, 'left');
    const b1 = Pr(x, L - x + 2.5, 0), b2 = Pr(L - x, L - x + 2.5, 0); ligne(b1[0], b1[1], b2[0], b2[1], BLEU, 2); pastille(`30 − 2x = ${fmt(L - 2 * x, 1)}`, (b1[0] + b2[0]) / 2 - 6, (b1[1] + b2[1]) / 2 + 14, BLEU, 11.5, 'right');
    const ct = Pr(L / 2, L / 2, x + 4); if (etape > 0 || u > 5) pastille(`V = ${mil(V(x))} cm³`, ct[0], Math.min(ct[1], z.y + z.h - 14), OR, 13);
  }
}

// ---------- le graphique V(x) ----------
function graphe(z, sc, u) {
  const g = { X: x => z.x + 50 + (z.w - 70) * x / 15, Y: v => z.y + z.h - 30 - (z.h - 50) * v / 2200 };
  ctx.fillStyle = 'rgba(15,17,22,.6)'; ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.fill();
  for (let x = 0; x <= 15; x += 2.5) { ligne(g.X(x), g.Y(0), g.X(x), g.Y(2200), 'rgba(255,255,255,.05)'); if (x % 5 === 0) texte(String(x), g.X(x), g.Y(0) + 13, GRIS, 11, 'center', 500); }
  for (let v = 500; v <= 2000; v += 500) { ligne(g.X(0), g.Y(v), g.X(15), g.Y(v), 'rgba(255,255,255,.05)'); texte(mil(v), g.X(0) - 7, g.Y(v), GRIS, 11, 'right', 500); }
  fleche(g.X(0), g.Y(0), g.X(15) + 12, g.Y(0), '#8a8f99', 1.4); fleche(g.X(0), g.Y(0), g.X(0), g.Y(2200) - 8, '#8a8f99', 1.4);
  texte('x (cm)', g.X(15) + 6, g.Y(0) + 26, GRIS, 12, 'right', 700); texte('V (cm³)', g.X(0) + 6, z.y + 12, OR, 12, 'left', 700);
  if (etape === 0) return g;
  // la courbe (tracée pendant le balayage)
  const x1 = Math.min(15, sc.xt);
  ctx.strokeStyle = OR; ctx.lineWidth = 2.8; ctx.beginPath(); for (let i = 0; i <= 150; i++) { const x = x1 * i / 150; ctx[i ? 'lineTo' : 'moveTo'](g.X(x), g.Y(V(x))); } ctx.stroke();
  // maximum : tangente horizontale (étape 2, phase finale) ; toujours visible ensuite
  const km = etape === 1 ? entre(u, 8.0, 8.8) : 1;
  if (km > 0) {
    ctx.globalAlpha = km;
    ligne(g.X(5 - 2.8), g.Y(2000), g.X(5 + 2.8), g.Y(2000), VERT, 2.4); ligne(g.X(5), g.Y(2000), g.X(5), g.Y(0), 'rgba(95,211,141,.6)', 1.4, [5, 4]); ligne(g.X(0), g.Y(2000), g.X(5), g.Y(2000), 'rgba(95,211,141,.4)', 1.2, [5, 4]);
    point(g.X(5), g.Y(2000), VERT, 7); pastille('max : V(5) = 2000 cm³', g.X(5) + 14, g.Y(2000) - 22, VERT, 11.5, 'left'); pastille('5', g.X(5), g.Y(0) + 13, VERT, 11);
    // signe de V′ de part et d'autre
    texte('V′ > 0', g.X(2.2), g.Y(V(2.2)) + 22, VERT, 12, 'center', 700); texte('V′ < 0', g.X(9.5), g.Y(V(9.5)) + 22, ROUGE, 12, 'center', 700);
    ctx.globalAlpha = 1;
  }
  // le point courant
  point(g.X(sc.x), g.Y(V(sc.x)), etape === 2 ? (Math.abs(sc.x - 5) < 0.01 ? VERT : TEXTE) : TEXTE, 6.5);
  if (etape === 2) { ligne(g.X(sc.x), g.Y(0), g.X(sc.x), g.Y(V(sc.x)), 'rgba(255,255,255,.25)', 1.2, [4, 4]); const p = Vp(sc.x) / 2200 * 15 * 0.18, dx = 1.6; ligne(g.X(sc.x - dx), g.Y(V(sc.x) - Vp(sc.x) * dx), g.X(sc.x + dx), g.Y(V(sc.x) + Vp(sc.x) * dx), Math.abs(sc.x - 5) < 0.01 ? VERT : Vp(sc.x) > 0 ? VERT : ROUGE, 2); }
  return g;
}

// ---------- mise en page ----------
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const u = (t - t0) / 1000, sc = scenario(u);
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);
  document.body.classList.toggle('compact', compact);
  const eqB = equation.innerHTML ? equation.getBoundingClientRect().bottom : 40;
  const yT = eqB + 12, yB = bas - 10;
  let zB, zG;
  if (portrait) { const hb = (yB - yT) * 0.46; zB = { x: 8, y: yT, w: W - 16, h: hb }; zG = { x: 8, y: yT + hb + 8, w: W - 16, h: yB - yT - hb - 8 }; }
  else { const zw = compact ? W - 24 : W - 380, wb = zw * 0.46; zB = { x: 12, y: yT, w: wb, h: yB - yT }; zG = { x: 12 + wb + 16, y: yT, w: zw - wb - 16, h: Math.min(yB - yT, (zw - wb) * 0.8) }; zG.y = yT + (yB - yT - zG.h) / 2; }
  boite(zB, sc, u);
  graphe(zG, sc, u);
  majEquation(u, sc);
}

function boucle(t) { if (W && H) dessiner(t); requestAnimationFrame(boucle); }
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

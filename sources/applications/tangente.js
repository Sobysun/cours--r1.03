// R1.03 · Chapitre IV — Visualiser : la tangente qui roule (signe de la dérivée et variations), version 2D
const fmt = (x, n = 0) => { const v = Math.abs(x) < 0.5 * 10 ** -n ? 0 : x; return (n ? v.toFixed(n) : String(Math.round(v))).replace('.', ',').replace(/^-/, '−'); };
const lisse = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const entre = (u, a, b) => lisse((u - a) / (b - a));
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
const OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#8a8f99', BLEU = '#4d9bff', VERT = '#5fd38d', ROUGE = '#ff4a3c';
const el = id => document.getElementById(id);

// ---------- canevas ----------
const vue = el('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function taille() { DPR = Math.min(2, devicePixelRatio || 1); W = vue.clientWidth; H = vue.clientHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);

// ---------- la fonction du cours ----------
const f = x => x ** 3 - 6 * x * x + 9 * x + 1;
const fp = x => 3 * x * x - 12 * x + 9;
const coul = p => Math.abs(p) < 0.18 ? OR : p > 0 ? VERT : ROUGE;

// ---------- état ----------
let etape = 0, t0 = performance.now(), a = 0, aJ = 2;
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);

const NOTES = [[
  "Le nombre dérivé <b>f′(a)</b> est la <b>pente</b> de la tangente à la courbe au point d'abscisse a.",
  "La fonction <b>dérivée</b> f′ associe à chaque x la pente de la tangente : ici f′(x) = 3x² − 12x + 9 = 3(x − 1)(x − 3).",
  "Là où la tangente est <b>horizontale</b>, f′ s'annule.",
], [
  "Si f′ > 0 sur un intervalle, f y est <b>croissante</b> ; si f′ < 0, f y est <b>décroissante</b>.",
  "Si f′ s'annule <b>en changeant de signe</b>, f admet un extremum local : un maximum si f′ passe de + à −, un minimum si f′ passe de − à +.",
], [
  "Équation de la tangente au point d'abscisse a : <b>y = f′(a)(x − a) + f(a)</b>.",
]];
const ETAPES = [
  { txt: "La <b>tangente</b> parcourt la courbe (<b style=\"color:#5fd38d\">verte</b> si elle monte, <b style=\"color:#ff4a3c\">rouge</b> si elle descend, <b style=\"color:#e8c35a\">dorée</b> si elle est horizontale) et sa <b>pente</b> dessine en dessous la courbe de la <b>dérivée</b> f′." },
  { txt: "Le <b>tableau de variations</b> : le signe de f′ donne le sens de variation de f, et ses zéros donnent les <b>extremums</b>." },
  { txt: "<b>À vous de jouer</b> : déplacez le point et lisez l'équation de la tangente." },
];
const N = () => etape - 1;                                   // numéro affiché (l'ancienne étape 1, tangente seule, est fusionnée avec la 2)
const legende = el('legende'), nav = el('points');
nav.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...nav.children];
function aller(e) {
  etape = 1 + Math.max(0, Math.min(ETAPES.length - 1, e));
  legende.innerHTML = ETAPES[N()].txt;
  P.forEach((b, i) => b.classList.toggle('actif', i === N()));
  el('prec').disabled = N() === 0; el('suiv').disabled = N() === ETAPES.length - 1;
  t0 = performance.now();
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + NOTES.slice(0, N() + 1).map((g, k) => g.map(n => `<div class="rnote${k === N() ? ' neuve' : ''}">${n}</div>`).join('')).join('');
  el('jouer').style.display = etape === 3 ? 'flex' : 'none';
  synchro();
}
el('prec').onclick = () => aller(N() - 1);
el('suiv').onclick = () => aller(N() + 1);
el('rejouer').onclick = () => aller(0);
P.forEach((b, i) => b.onclick = () => aller(i));
retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));
const iA = el('iA');
function synchro() { iA.value = aJ; el('vA').textContent = fmt(aJ, 2); }
iA.oninput = () => { aJ = +iA.value; synchro(); };

// ---------- position du point selon l'étape ----------
function aVoulu(u) {
  if (etape === 0) return 4 * entre(u, 0.5, 7.5) ** 1;
  if (etape === 1) return 4 * Math.min(1, Math.max(0, (u - 0.5) / 7));
  if (etape === 2) return 4;
  return aJ;
}

// ---------- équation ----------
function majEquation(u) {
  let h = '';
  const p = fp(a), sens = Math.abs(p) < 0.18 ? 'est <b>horizontale</b> : f′(a) = 0' : p > 0 ? '<b>monte</b> : f′(a) > 0' : '<b>descend</b> : f′(a) < 0';
  if (etape === 0) h = `<div class="eq">a = ${fmt(a, 2)} &nbsp;⟶&nbsp; f′(a) = <span style="color:${coul(p)}">${fmt(p, 2)}</span></div><div class="sous">la tangente ${sens}</div>`;
  if (etape === 1) h = `<div class="eq">f′(x) = 3x² − 12x + 9 = 3(x − 1)(x − 3)</div><div class="sous">f′(${fmt(a, 2)}) = <b style="color:${coul(p)}">${fmt(p, 2)}</b> : la tangente ${sens}</div>`;
  if (etape === 2) h = `<div class="eq">f′ > 0 ⟹ f <span style="color:${VERT}">croissante</span> &nbsp;·&nbsp; f′ < 0 ⟹ f <span style="color:${ROUGE}">décroissante</span></div><div class="sous">maximum local <b>f(1) = 5</b> · minimum local <b>f(3) = 1</b></div>`;
  if (etape === 3) { const b = f(a) - p * a; h = `<div class="eq">y = f′(a)(x − a) + f(a) = <span style="color:${coul(p)}">${fmt(p, 2)}</span> x ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}</div><div class="sous">a = ${fmt(a, 2)} : f(a) = ${fmt(f(a), 2)} · f′(a) = ${fmt(p, 2)}</div>`; }
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- outils de dessin ----------
function texte(t, px, py, c = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = c; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function ligne(x1, y1, x2, y2, c, l = 1, tirets = null) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function fleche(x1, y1, x2, y2, c, l = 2) { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return; const t = Math.atan2(y2 - y1, x2 - x1), tl = Math.min(10, L * 0.45); ligne(x1, y1, x2 - tl * 0.7 * Math.cos(t), y2 - tl * 0.7 * Math.sin(t), c, l); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - tl * Math.cos(t - 0.42), y2 - tl * Math.sin(t - 0.42)); ctx.lineTo(x2 - tl * Math.cos(t + 0.42), y2 - tl * Math.sin(t + 0.42)); ctx.fill(); }
function pastille(t, px, py, c, taille = 12, al = 'center') { ctx.font = `700 ${taille}px "Segoe UI", system-ui, sans-serif`; const w = ctx.measureText(t).width + 14, x = Math.max(4, Math.min(W - w - 4, al === 'left' ? px : al === 'right' ? px - w : px - w / 2)); ctx.fillStyle = 'rgba(11,12,16,.9)'; ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, py - 11, w, 22, 7); ctx.fill(); ctx.stroke(); texte(t, x + w / 2, py, c, taille, 'center', 700); }
function point(px, py, c, r = 6) { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 2; ctx.stroke(); }
function repere(z, ymin, ymax, nom, pasY) {
  const g = { X: x => z.x + 34 + (z.w - 50) * (x + 0.3) / 4.6, Y: y => z.y + 12 + (z.h - 24) * (1 - (y - ymin) / (ymax - ymin)) };
  ctx.fillStyle = 'rgba(15,17,22,.6)'; ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.fill();
  for (let x = 1; x <= 4; x++) ligne(g.X(x), g.Y(ymin), g.X(x), g.Y(ymax), 'rgba(255,255,255,.05)', 1);
  for (let y = Math.ceil(ymin / pasY) * pasY; y <= ymax; y += pasY) if (y) { ligne(g.X(-0.3), g.Y(y), g.X(4.3), g.Y(y), 'rgba(255,255,255,.05)', 1); texte(String(y).replace('-', '−'), g.X(0) - 7, g.Y(y), GRIS, 10.5, 'right', 500); }
  fleche(g.X(-0.3), g.Y(0), g.X(4.3) + 8, g.Y(0), '#8a8f99', 1.3); fleche(g.X(0), g.Y(ymin), g.X(0), g.Y(ymax) - 4, '#8a8f99', 1.3);
  for (let x = 1; x <= 4; x++) texte(String(x), g.X(x), g.Y(0) + 11, GRIS, 10.5, 'center', 500);
  if (nom.startsWith('f′')) texte(nom, g.X(0) + 8, z.y + 12, BLEU, 12, 'left', 700); else texte(nom, g.X(2.3), z.y + 13, OR, 12, 'center', 700);
  return g;
}
function courbe(g, fn, x1, x2, c, l = 2.6) { if (x2 <= x1) return; ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const x = x1 + (x2 - x1) * i / 120; ctx[i ? 'lineTo' : 'moveTo'](g.X(x), g.Y(fn(x))); } ctx.stroke(); }
function zones(g, x2) {                                              // aire signée sous f′ : vert si f′ > 0, rouge si f′ < 0
  const n = 160; for (let i = 0; i < n; i++) { const xa = 4 * i / n, xb = 4 * (i + 1) / n; if (xa >= x2) break; const xm = (xa + Math.min(xb, x2)) / 2; ctx.fillStyle = fp(xm) >= 0 ? 'rgba(95,211,141,.18)' : 'rgba(255,74,60,.18)'; ctx.beginPath(); ctx.moveTo(g.X(xa), g.Y(0)); ctx.lineTo(g.X(xa), g.Y(fp(xa))); ctx.lineTo(g.X(Math.min(xb, x2)), g.Y(fp(Math.min(xb, x2)))); ctx.lineTo(g.X(Math.min(xb, x2)), g.Y(0)); ctx.fill(); }
}

// ---------- tableau de variations ----------
function tableau(z, u) {
  const lc = 52, xs = [0, 1, 3, 4], X = i => z.x + lc + 18 + (z.w - lc - 36) * i / 3;
  const h1 = Math.min(30, z.h * 0.22), h2 = h1, h3 = z.h - h1 - h2 - 6, y0 = z.y + 3;
  ctx.fillStyle = 'rgba(15,17,22,.88)'; ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.fill(); ctx.stroke();
  ligne(z.x + lc, z.y + 4, z.x + lc, z.y + z.h - 4, '#3a3f4a'); ligne(z.x + 6, y0 + h1, z.x + z.w - 6, y0 + h1, '#3a3f4a'); ligne(z.x + 6, y0 + h1 + h2, z.x + z.w - 6, y0 + h1 + h2, '#3a3f4a');
  texte('x', z.x + lc / 2, y0 + h1 / 2, TEXTE, 13, 'center', 700); texte('f′(x)', z.x + lc / 2, y0 + h1 + h2 / 2, BLEU, 13, 'center', 700); texte('f(x)', z.x + lc / 2, y0 + h1 + h2 + h3 / 2, OR, 13, 'center', 700);
  xs.forEach((x, i) => texte(String(x), X(i), y0 + h1 / 2, TEXTE, 13));
  // apparitions successives (étape 3), tout visible à l'étape 4 ; colonne active à l'étape 4
  const vu = k => etape === 3 || (etape === 2 && u > 0.5 + 0.55 * k);
  if (etape === 3) { const i = a < 1 - 0.03 ? 0 : a <= 1 + 0.03 ? -1 : a < 3 - 0.03 ? 1 : a <= 3 + 0.03 ? -2 : 2; ctx.fillStyle = 'rgba(232,195,90,.12)'; if (i >= 0) ctx.fillRect(X(i) + 8, z.y + 4, X(i + 1) - X(i) - 16, z.h - 8); else { const k = -i; ctx.fillRect(X(k) - 14, z.y + 4, 28, z.h - 8); } }
  const signes = [['+', VERT], ['−', ROUGE], ['+', VERT]], vals = [[1, 'b'], [5, 'h'], [1, 'b'], [5, 'h']];
  const ySig = y0 + h1 + h2 / 2, yH = y0 + h1 + h2 + 14, yB = y0 + h1 + h2 + h3 - 14;
  if (vu(0)) { texte('0', X(1), ySig, OR, 13, 'center', 700); texte('0', X(2), ySig, OR, 13, 'center', 700); ligne(X(1), y0 + h1 + 3, X(1), y0 + h1 + h2 - 3, 'rgba(232,195,90,.4)', 1, [3, 3]); ligne(X(2), y0 + h1 + 3, X(2), y0 + h1 + h2 - 3, 'rgba(232,195,90,.4)', 1, [3, 3]); }
  signes.forEach(([s, c], i) => { if (vu(1 + i)) texte(s, (X(i) + X(i + 1)) / 2, ySig, c, 17, 'center', 800); });
  vals.forEach(([v, p], i) => { if (vu(4 + (i === 0 ? 0 : i))) texte(String(v), X(i), p === 'h' ? yH : yB, i === 1 || i === 2 ? OR : TEXTE, 13.5, 'center', 700); });
  signes.forEach(([, c], i) => { if (!vu(5 + i)) return; const hautVersBas = vals[i][1] === 'h'; const xa = X(i) + 12, xb = X(i + 1) - 12, ya = hautVersBas ? yH + 6 : yB - 6, yb = hautVersBas ? yB - 6 : yH + 6; fleche(xa, ya, xb, yb, c, 2); });
}

// ---------- mise en page ----------
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const u = (t - t0) / 1000;
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);
  document.body.classList.toggle('compact', compact);
  const eqB = equation.innerHTML ? equation.getBoundingClientRect().bottom : 40;
  const yT = eqB + 12, yB = bas - 10;
  let zF, zD, zT;
  if (portrait) { const ht = Math.min(150, (yB - yT) * 0.26), hg = yB - yT - ht - 10; zF = { x: 8, y: yT, w: W - 16, h: hg * 0.56 }; zD = { x: 8, y: yT + hg * 0.56 + 6, w: W - 16, h: hg * 0.44 - 6 }; zT = { x: 8, y: yB - ht, w: W - 16, h: ht }; }
  else { const zw = compact ? W - 24 : W - 380, wg = zw * 0.6, hg = yB - yT; zF = { x: 12, y: yT, w: wg, h: hg * 0.56 }; zD = { x: 12, y: yT + hg * 0.56 + 8, w: wg, h: hg * 0.44 - 8 }; const wt = zw - wg - 16; zT = { x: 12 + wg + 16, y: yT + (hg - Math.min(hg, 230)) / 2, w: wt, h: Math.min(hg, 230) }; }
  const gF = repere(zF, -0.6, 6.4, 'f(x) = x³ − 6x² + 9x + 1', 1), gD = repere(zD, -4.5, 10.5, 'f′(x)', 3);
  // courbe de f
  courbe(gF, f, -0.15, 4.1, OR, 2.6);
  // f′ : construite à l'étape 2, entière ensuite
  const xmax = etape === 0 ? 0 : etape === 1 ? a : 4.15;
  if (etape >= 1) { zones(gD, Math.min(4, xmax)); courbe(gD, fp, etape === 1 ? 0 : -0.15, xmax, BLEU, 2.6); }
  if (etape >= 2 || (etape === 1 && a > 1.02)) { point(gD.X(1), gD.Y(0), OR, 5); texte('1', gD.X(1), gD.Y(0) - 12, OR, 11, 'center', 700); }
  if (etape >= 2 || (etape === 1 && a > 3.02)) { point(gD.X(3), gD.Y(0), OR, 5); texte('3', gD.X(3), gD.Y(0) - 12, OR, 11, 'center', 700); }
  // extremums (étapes 3-4)
  if (etape >= 2) { const k = etape === 2 ? entre(u, 4.5, 5.3) : 1; if (k > 0) { ctx.globalAlpha = k; point(gF.X(1), gF.Y(5), OR, 6); pastille('max local : f(1) = 5', gF.X(1) - 10, gF.Y(5) - 12, OR, 11, 'right'); point(gF.X(3), gF.Y(1), OR, 6); pastille('min local : f(3) = 1', gF.X(3), gF.Y(1) + 24, OR, 11); ctx.globalAlpha = 1; } }
  // le point et sa tangente
  if (etape !== 2) {
    ctx.save(); ctx.beginPath(); ctx.rect(zF.x, zF.y, zF.w, zF.h); ctx.clip();
    const p = fp(a), c = coul(p), dx = 0.75 / Math.sqrt(1 + (p * (gF.Y(0) - gF.Y(1)) / (gF.X(1) - gF.X(0))) ** 2 / 4);
    ligne(gF.X(a - dx), gF.Y(f(a) - p * dx), gF.X(a + dx), gF.Y(f(a) + p * dx), c, 3);
    point(gF.X(a), gF.Y(f(a)), c, 6.5);
    ctx.restore();
    { // équation de la tangente, écrite à côté du point (du côté où la courbe ne passe pas)
      const b = f(a) - p * a, eqT = Math.abs(p) < 0.18 ? `tangente : y = ${fmt(f(a), 2)}` : `tangente : y = ${fmt(p, 2)} x ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}`;
      const yl = Math.max(zF.y + 26, Math.min(zF.y + zF.h - 14, gF.Y(f(a)) + (a < 2 || etape === 3 ? -30 : 32)));
      pastille(eqT, gF.X(a), yl, c, 12);
    }
    if (etape === 1) { ligne(gF.X(a), gF.Y(f(a)) + 8, gD.X(a), gD.Y(p) - 8, 'rgba(255,255,255,.25)', 1.2, [4, 4]); point(gD.X(a), gD.Y(p), c, 6); }
    if (etape === 3) { ligne(gF.X(a), gF.Y(f(a)), gF.X(a), gF.Y(0), 'rgba(255,255,255,.25)', 1, [4, 4]); point(gD.X(a), gD.Y(p), c, 6); ligne(gD.X(a), gD.Y(0), gD.X(a), gD.Y(p), c, 2); }
  }
  // repères des zéros de la tangente horizontale, laissés derrière le point (étape 1)
  if (etape === 1) for (const x0 of [1, 3]) if (a > x0 + 0.05) { ligne(gF.X(x0 - 0.45), gF.Y(f(x0)), gF.X(x0 + 0.45), gF.Y(f(x0)), 'rgba(232,195,90,.55)', 2, [5, 4]); }
  tableau(zT, u);
}

// ---------- boucle ----------
function boucle(t) {
  const u = (t - t0) / 1000;
  a = aVoulu(u);
  majEquation(u);
  if (W && H) dessiner(t);
  requestAnimationFrame(boucle);
}
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

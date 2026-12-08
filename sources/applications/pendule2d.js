// R1.03 · Chapitre I — Visualiser : le pendule simple et l'analyse dimensionnelle (version 2D, une idée par étape)
// Simulation exacte θ'' = −(g/L)·sin θ (RK4), amplitude 10°, période mesurée au passage par la verticale.
const fmt = (x, n = 2) => x.toFixed(n).replace('.', ',');
const lisse = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';

// ---------- canevas ----------
const vue = document.getElementById('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function taille() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = vue.clientWidth; H = vue.clientHeight;
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
}
window.addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);
taille();

// ---------- état physique ----------
let L = 1, m = 0.2, g = 9.81;           // valeurs réelles (simulation)
let Laff = 1, maff = 0.2;               // valeurs affichées (animées en douceur)
const TH0 = 10 * Math.PI / 180;
let th = TH0, om = 0, temps = 0, passage = null, T = null;
function relancer() { th = TH0; om = 0; temps = 0; passage = null; T = null; }
const acc = x => -(g / L) * Math.sin(x);
function pas(h) {
  const a1 = om, b1 = acc(th), a2 = om + h / 2 * b1, b2 = acc(th + h / 2 * a1);
  const a3 = om + h / 2 * b2, b3 = acc(th + h / 2 * a2), a4 = om + h * b3, b4 = acc(th + h * a3);
  const th1 = th + h / 6 * (a1 + 2 * a2 + 2 * a3 + a4);
  om += h / 6 * (b1 + 2 * b2 + 2 * b3 + b4);
  if (th < 0 && th1 >= 0) { const tc = temps + h * (-th) / (th1 - th); if (passage !== null) T = tc - passage; passage = tc; }
  th = th1; temps += h;
}

// ---------- chronomètre (un seul chiffre à regarder) ----------
document.body.append(document.getElementById('chrono'), document.getElementById('calcul'));   // hors de la barre du bas (transformée)
const chrono = document.getElementById('chrono');
let avant = null;                        // la valeur de l'étape précédente, pour comparer
function majChrono() {
  const mesure = T === null ? '<span class="attente">mesure…</span>' : `${fmt(T)} s`;
  let html = `<div class="titre">Période T</div><div class="valeur">${mesure}</div>`;
  if (avant) html = `<div class="titre">Période T</div><div class="avant">${avant.txt} : ${fmt(avant.T)} s</div><div class="valeur">${mesure}</div><div class="maintenant">${etatTxt()}</div>`;
  if (etape === 4 && T !== null) html += `<div class="formule">formule : 2π√(L/g) = ${fmt(2 * Math.PI * Math.sqrt(L / g))} s</div>`;
  if (chrono.innerHTML !== html) chrono.innerHTML = html;
}
const etatTxt = () => etape === 1 ? `${Math.round(m * 1000)} g` : etape === 2 ? `L = ${fmt(L)} m` : '';

// ---------- calcul dimensionnel, ligne par ligne ----------
const LIGNES = [
  'On cherche : T = k · L<sup>a</sup> · m<sup>b</sup> · g<sup>c</sup>',
  'Dimensions : [L] = L · [m] = M · [g] = L·T<sup>−2</sup>',
  'Donc : T = L<sup>a+c</sup> · M<sup>b</sup> · T<sup>−2c</sup>',
  'On identifie : a + c = 0 · b = 0 · −2c = 1',
  'D\'où : c = −½ · a = ½ · b = 0',
  '<b>T = k · √(L / g)</b>',
];
const calc = document.getElementById('calcul');
let tCalcul = 0;

// ---------- étapes ----------
const ETAPES = [
  { txt: "Un pendule : une bille au bout d'un fil. Sa <b>période T</b> est la durée d'un aller-retour.", L: 1, m: 0.2 },
  { txt: "On <b>quadruple la masse</b> : la période <b>ne change pas</b>.", L: 1, m: 0.8 },
  { txt: "On <b>divise la longueur par 4</b> : la période est <b>divisée par 2</b>.", L: 0.25, m: 0.8 },
  { txt: "<b>Analyse dimensionnelle</b> : quelle formule peut-on écrire avec L, m et g ?", L: 1, m: 0.2 },
  { txt: "<b>T = 2π √(L / g)</b> · À vous de jouer : changez L, m… ou partez sur la Lune !", L: 1, m: 0.2 },
];
let etape = 0;
const legende = document.getElementById('legende'), points = document.getElementById('points');
points.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...points.children];
function aller(e) {
  const prec = etape;
  etape = Math.max(0, Math.min(ETAPES.length - 1, e));
  const E = ETAPES[etape];
  avant = (etape === 1 || etape === 2) && prec === etape - 1 && T !== null ? { T, txt: etape === 1 ? `${Math.round(m * 1000)} g` : `L = ${fmt(L)} m` } : null;
  if ((etape === 1 || etape === 2) && !avant) avant = { T: 2 * Math.PI * Math.sqrt(ETAPES[etape - 1].L / 9.81) * 1.0019, txt: etape === 1 ? '200 g' : 'L = 1,00 m' };
  L = E.L; m = E.m; g = 9.81; relancer();
  legende.innerHTML = E.txt;
  P.forEach((x, i) => x.classList.toggle('actif', i === etape));
  document.getElementById('prec').disabled = etape === 0;
  document.getElementById('suiv').disabled = etape === ETAPES.length - 1;
  calc.style.display = etape === 3 ? 'block' : 'none'; tCalcul = performance.now();
  calc.innerHTML = LIGNES.map(l => `<div class="ligne">${l}</div>`).join('');
  document.getElementById('jouer').style.display = etape === 4 ? 'flex' : 'none';
  chrono.style.display = etape === 3 ? 'none' : 'block';
  synchro();
}
document.getElementById('prec').onclick = () => aller(etape - 1);
document.getElementById('suiv').onclick = () => aller(etape + 1);
document.getElementById('rejouer').onclick = () => aller(0);
P.forEach((x, i) => x.onclick = () => aller(i));

// ---------- « à vous de jouer » ----------
const iL = document.getElementById('iL'), iM = document.getElementById('iM');
function synchro() {
  iL.value = L; iM.value = m;
  document.getElementById('vL').textContent = fmt(L) + ' m';
  document.getElementById('vM').textContent = Math.round(m * 1000) + ' g';
  document.getElementById('terre').classList.toggle('actif', g > 5);
  document.getElementById('lune').classList.toggle('actif', g < 5);
}
iL.oninput = () => { L = +iL.value; relancer(); synchro(); };
iM.oninput = () => { m = +iM.value; relancer(); synchro(); };
document.getElementById('terre').onclick = () => { g = 9.81; relancer(); synchro(); };
document.getElementById('lune').onclick = () => { g = 1.62; relancer(); synchro(); };

// ---------- dessin ----------
const OR = '#e8b923', TEXTE = '#f3f1ea', GRIS = '#8a8f99';
function fleche(x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  for (const [x, y, s] of [[x1, y1, 1], [x2, y2, -1]]) { ctx.beginPath(); ctx.moveTo(x - 5, y + 8 * s); ctx.lineTo(x, y); ctx.lineTo(x + 5, y + 8 * s); ctx.stroke(); }
}
function dessiner() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const bas = document.getElementById('bas').getBoundingClientRect().top;
  const portrait = W < H;
  const haut = portrait ? 185 : 80;                        // laisser la place au titre (et au chronomètre en portrait)
  const dispo = Math.max(120, bas - haut - 30);
  const Lref = Math.max(1, Laff);
  const ech = Math.min(dispo / (Lref + 0.12), W * 0.9 / (2 * Lref * Math.sin(TH0) + 0.6));   // pixels par mètre
  const px = portrait ? W / 2 : W * 0.4, py = haut;
  // support
  ctx.fillStyle = '#2b2f37'; ctx.fillRect(px - 70, py - 10, 140, 10);
  ctx.strokeStyle = '#4a505c'; ctx.lineWidth = 1;
  for (let i = -70; i < 70; i += 10) { ctx.beginPath(); ctx.moveTo(px + i, py - 10); ctx.lineTo(px + i + 8, py - 18); ctx.stroke(); }
  const Lp = Laff * ech;
  // verticale et arc de balancement
  ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(232,185,35,.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(px, py, Lp, Math.PI / 2 - TH0, Math.PI / 2 + TH0); ctx.stroke(); ctx.setLineDash([]);
  // cote L
  const xc = px - Lp * Math.sin(TH0) - 46;
  ctx.strokeStyle = TEXTE; ctx.lineWidth = 1.2; fleche(xc, py, xc, py + Lp);
  ctx.font = '600 15px "Segoe UI", system-ui, sans-serif'; ctx.fillStyle = TEXTE; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(`L = ${fmt(Laff)} m`, xc - 8, py + Lp / 2);
  // fil et bille
  const bx = px + Lp * Math.sin(th), by = py + Lp * Math.cos(th);
  const r = 13 * Math.cbrt(maff / 0.2);
  ctx.strokeStyle = '#d9d4c8'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
  const grad = ctx.createRadialGradient(bx - r * 0.35, by - r * 0.35, r * 0.1, bx, by, r);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, '#c8ced6'); grad.addColorStop(1, '#5d636c');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2f37'; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
  // étiquette de masse
  ctx.textAlign = 'left'; ctx.fillStyle = TEXTE; ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`m = ${Math.round(maff * 1000)} g`, px + Lp * Math.sin(TH0) + r + 14, py + Lp * Math.cos(TH0));
  if (g < 5) { ctx.fillStyle = OR; ctx.textAlign = 'center'; ctx.fillText('Sur la Lune : g = 1,62 m/s²', px, py - 30); }
}

// ---------- boucle ----------
let tPrec = performance.now();
function boucle(t) {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  const n = Math.max(1, Math.round(dt / 0.0005)); for (let i = 0; i < n; i++) pas(dt / n);
  Laff += (L - Laff) * Math.min(1, dt * 4); maff += (m - maff) * Math.min(1, dt * 4);
  if (W && H) dessiner();
  majChrono();
  if (etape === 3) [...calc.children].forEach((d, i) => d.classList.toggle('vu', (t - tCalcul) > 700 + i * 1500));
  requestAnimationFrame(boucle);
}
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

// R1.03 · Chapitre II — Visualiser : le cercle trigonométrique (de la manivelle aux courbes sinus et cosinus), version 2D
const fmt = (x, n = 2) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(n).replace('.', ',').replace(/^-/, '−');
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
const BLEU = '#4d9bff', ORANGE = '#ff9a3c', OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#6e737d', TRAIT = '#3a3f4a';

// ---------- canevas ----------
const vue = document.getElementById('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function taille() { DPR = Math.min(2, devicePixelRatio || 1); W = vue.clientWidth; H = vue.clientHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);
taille();

// ---------- angles remarquables ----------
const R2 = '√2/2', R3 = '√3/2';
const REM = [
  [0, '0', '1', '0'], [30, 'π/6', R3, '1/2'], [45, 'π/4', R2, R2], [60, 'π/3', '1/2', R3], [90, 'π/2', '0', '1'],
  [120, '2π/3', '−1/2', R3], [135, '3π/4', '−' + R2, R2], [150, '5π/6', '−' + R3, '1/2'], [180, 'π', '−1', '0'],
  [210, '7π/6', '−' + R3, '−1/2'], [225, '5π/4', '−' + R2, '−' + R2], [240, '4π/3', '−1/2', '−' + R3], [270, '3π/2', '0', '−1'],
  [300, '5π/3', '1/2', '−' + R3], [315, '7π/4', R2, '−' + R2], [330, '11π/6', R3, '−1/2'],
];
const remarquable = d => REM.find(r => Math.abs(((d - r[0]) % 360 + 540) % 360 - 180) < 0.6);

// ---------- état ----------
let deg = 30, tourne = true, etape = 0;
let apparition = { bras: 1, cercle: 0, sin: 0, cos: 0, rep: 0 };   // opacités animées
const cible = { bras: 1, cercle: 0, sin: 0, cos: 0, rep: 0 };
let traceDepuis = null;                                            // les courbes se dessinent depuis cet angle

const ETAPES = [
  { txt: "Une <b>manivelle</b> tourne autour de son axe : sa position est donnée par l'<b>angle θ</b>.", c: { bras: 1, cercle: 0, sin: 0, cos: 0, rep: 0 } },
  { txt: "On prend un bras de longueur 1 : c'est le <b>cercle trigonométrique</b>. <span style='color:#4d9bff'><b>cos θ</b></span> et <span style='color:#ff9a3c'><b>sin θ</b></span> sont les projections du point M sur les axes.", c: { bras: 0, cercle: 1, sin: 0, cos: 0, rep: 0 } },
  { txt: "On reporte la <b>hauteur</b> de M en fonction de θ : la courbe <span style='color:#ff9a3c'><b>sin θ</b></span> se dessine.", c: { bras: 0, cercle: 1, sin: 1, cos: 0, rep: 0 }, trace: true },
  { txt: "On reporte l'<b>abscisse</b> de M : la courbe <span style='color:#4d9bff'><b>cos θ</b></span>, décalée d'un quart de tour.", c: { bras: 0, cercle: 1, sin: 1, cos: 1, rep: 0 }, trace: true },
  { txt: "<b>À vous de jouer</b> : déplacez θ ou touchez un repère du cercle pour lire les valeurs exactes.", c: { bras: 0, cercle: 1, sin: 1, cos: 1, rep: 1 } },
];
const legende = document.getElementById('legende'), points = document.getElementById('points');
points.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...points.children];
function aller(e) {
  etape = Math.max(0, Math.min(ETAPES.length - 1, e));
  const E = ETAPES[etape];
  Object.assign(cible, E.c);
  legende.innerHTML = E.txt;
  P.forEach((x, i) => x.classList.toggle('actif', i === etape));
  document.getElementById('prec').disabled = etape === 0;
  document.getElementById('suiv').disabled = etape === ETAPES.length - 1;
  if (E.trace) { deg = 0; traceDepuis = 0; } else traceDepuis = null;
  tourne = etape < 4;
  if (etape === 4) deg = 60;
  document.getElementById('jouer').style.display = etape === 4 ? 'flex' : 'none';
  synchro();
}
document.getElementById('prec').onclick = () => aller(etape - 1);
document.getElementById('suiv').onclick = () => aller(etape + 1);
document.getElementById('rejouer').onclick = () => aller(0);
P.forEach((x, i) => x.onclick = () => aller(i));

// ---------- « à vous de jouer » ----------
const iT = document.getElementById('iT'), bRot = document.getElementById('rot');
function synchro() { iT.value = Math.round(deg) % 360; bRot.textContent = tourne ? '⏸ Pause' : '▶ Tourner'; }
iT.oninput = () => { let d = +iT.value; const r = REM.find(r => Math.abs(r[0] - d) <= 2); if (r) d = r[0]; deg = d; tourne = false; synchro(); };
bRot.onclick = () => { tourne = !tourne; synchro(); };
let geo = null;                                                    // positions du dernier dessin, pour toucher les repères
cv.addEventListener('pointerdown', ev => {
  if (etape !== 4 || !geo) return;
  const r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  let best = null, dmin = 26;
  for (const R of REM) { const a = R[0] * Math.PI / 180, px = geo.cx + geo.R * Math.cos(a), py = geo.cy - geo.R * Math.sin(a); const d = Math.hypot(x - px, y - py); if (d < dmin) { dmin = d; best = R; } }
  if (best) { deg = best[0]; tourne = false; synchro(); }
});

// ---------- dessin ----------
function texte(t, x, y, coul = TEXTE, taille = 15, al = 'center', gras = 600) { ctx.fillStyle = coul; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }
function ligne(x1, y1, x2, y2, coul, l = 1, tirets = null) { ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function dessiner() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const bas = document.getElementById('bas').getBoundingClientRect().top;
  const portrait = W < H * 0.95;
  const A = apparition, rad = (((deg % 360) + 360) % 360) * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
  // mise en page : cercle à gauche et courbes à droite (paysage) ; cercle en haut, courbes en dessous (portrait)
  let R, cx, cy, gx0, gx1, gy;
  const graphe = Math.max(A.sin, A.cos);
  if (!portrait) {
    R = Math.min((bas - 170) / 2.6, W * 0.16);
    cx = W * (0.5 - 0.27 * graphe); cy = 70 + R * 1.25 + 20;
    gx0 = cx + R * 1.5; gx1 = Math.min(W - 30, gx0 + Math.max(R * 4, W * 0.5)); gy = cy;
  } else {
    R = Math.min(W * 0.3, (bas - 200) / 5.3);
    cx = W / 2; cy = 95 + R * 1.2; gx0 = 34; gx1 = W - 18; gy = cy + R * 2.8 + 62;
  }
  geo = { cx, cy, R };
  ctx.globalAlpha = 1;
  // axes du cercle
  ligne(cx - R * 1.3, cy, cx + R * 1.3, cy, TRAIT, 1.2); ligne(cx, cy + R * 1.3, cx, cy - R * 1.3, TRAIT, 1.2);
  // cercle
  ctx.globalAlpha = 0.25 + 0.75 * A.cercle;
  ctx.strokeStyle = A.cercle > 0.5 ? '#c9ccd4' : '#4a505c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = A.cercle;
  texte('1', cx + R + 10, cy + 13, GRIS, 13); texte('−1', cx - R - 12, cy + 13, GRIS, 13); texte('1', cx - 12, cy - R - 8, GRIS, 13); texte('−1', cx - 14, cy + R + 10, GRIS, 13);
  ctx.globalAlpha = 1;
  // angle θ
  const Mx = cx + R * c, My = cy - R * s;
  ctx.strokeStyle = OR; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R * 0.22, 0, -rad, true); ctx.stroke();
  texte('θ', cx + R * 0.32 * Math.cos(rad / 2), cy - R * 0.32 * Math.sin(rad / 2), OR, 17, 'center', 700);
  // repères des angles remarquables (étape 5)
  if (A.rep > 0.01) {
    ctx.globalAlpha = A.rep;
    for (const r of REM) {
      const a = r[0] * Math.PI / 180, px = cx + R * Math.cos(a), py = cy - R * Math.sin(a);
      ctx.fillStyle = Math.abs(r[0] - deg) < 0.6 ? OR : '#8a8f99'; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
      texte(`${r[0]}°`, cx + R * 1.16 * Math.cos(a), cy - R * 1.16 * Math.sin(a), '#9aa0aa', 11.5, 'center', 500);
    }
    ctx.globalAlpha = 1;
  }
  // projections cos (bleu) et sin (orange)
  if (A.cercle > 0.01) {
    ctx.globalAlpha = A.cercle;
    ligne(Mx, My, Mx, cy, BLEU, 1.2, [4, 4]); ligne(Mx, My, cx, My, ORANGE, 1.2, [4, 4]);
    ligne(cx, cy, Mx, cy, BLEU, 5); ligne(cx, cy, cx, My, ORANGE, 5);
    texte(`cos θ = ${fmt(c)}`, cx + R * c / 2, cy + (s >= 0 ? 16 : -16), BLEU, 14);
    texte(`sin θ = ${fmt(s)}`, c >= 0 ? cx - 10 : cx + R * 0.42, cy - R * s / 2, ORANGE, 14, c >= 0 ? 'right' : 'left');   // du côté opposé à M, en dehors de l'arc θ
    ctx.globalAlpha = 1;
  }
  // bras de la manivelle (étape 1), puis simple rayon
  if (A.bras > 0.01) {
    ctx.globalAlpha = A.bras;
    ctx.strokeStyle = '#9aa3ad'; ctx.lineCap = 'round'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(Mx, My); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = '#5d636c'; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9cfd6'; ctx.beginPath(); ctx.arc(Mx, My, 10, 0, Math.PI * 2); ctx.fill();
    texte('maneton', Mx + 12 * Math.cos(rad) + 32 * Math.sign(c || 1), My - 22, TEXTE, 13, 'center', 500);
    ctx.globalAlpha = 1;
  }
  ligne(cx, cy, Mx, My, TEXTE, 2 * (1 - A.bras) + 0.01);
  ctx.fillStyle = TEXTE; ctx.beginPath(); ctx.arc(Mx, My, 5.5, 0, Math.PI * 2); ctx.fill();
  if (A.cercle > 0.5) texte('M', Mx + 14 * c + 8, My - 14 * s - 6, TEXTE, 15, 'center', 700);
  // valeur de θ (en haut)
  const rr = remarquable(deg);
  {                                                                  // θ en degrés et en radians, à positions fixes (rien ne bouge)
    const d0 = ((Math.round(deg) % 360) + 360) % 360, r0 = d0 * Math.PI / 180, x0 = (portrait ? W / 2 : cx) - 95;
    ctx.font = '600 17px "Segoe UI", system-ui, sans-serif';
    texte('θ =', x0, 62, OR, 17, 'left'); texte(`${d0}°`, x0 + 82, 62, OR, 17, 'right');
    texte('≈', x0 + 98, 62, OR, 17, 'center'); texte(fmt(r0), x0 + 154, 62, OR, 17, 'right'); texte('rad', x0 + 160, 62, OR, 17, 'left');
  }
  // valeurs exactes aux angles remarquables
  if (A.rep > 0.5 && rr) {
    const t = `θ = ${rr[1]} rad    cos ${rr[0]}° = ${rr[2]}     sin ${rr[0]}° = ${rr[3]}`;
    ctx.font = '600 16px "Segoe UI", system-ui, sans-serif';
    const tP = `θ = ${rr[1]} rad`, tC = `cos ${rr[0]}° = ${rr[2]}`, tS = `sin ${rr[0]}° = ${rr[3]}`;
    const wp = ctx.measureText(tP).width, wc = ctx.measureText(tC).width, ws = ctx.measureText(tS).width;
    const uneLigne = wp + wc + ws + 70 < W - 16;
    const bx = portrait ? W / 2 : cx, by = portrait ? cy + R * 1.55 : cy + R * 1.45;
    const lw = uneLigne ? wp + wc + ws + 70 : Math.max(wp, wc + ws + 22) + 26, lh = uneLigne ? 30 : 52;
    ctx.fillStyle = 'rgba(11,12,16,.88)'; ctx.strokeStyle = OR; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(bx - lw / 2, by - 15, lw, lh, 8); ctx.fill(); ctx.stroke();
    if (uneLigne) { const x1 = bx - lw / 2 + 13; texte(tP, x1, by, OR, 16, 'left'); texte(tC, x1 + wp + 22, by, BLEU, 16, 'left'); texte(tS, x1 + wp + wc + 44, by, ORANGE, 16, 'left'); }
    else { texte(tP, bx, by, OR, 16); const x1 = bx - (wc + ws + 22) / 2; texte(tC, x1, by + 23, BLEU, 16, 'left'); texte(tS, x1 + wc + 22, by + 23, ORANGE, 16, 'left'); }
  }
  // courbes
  if (graphe > 0.01) {
    ctx.globalAlpha = graphe;
    const X = d => gx0 + (gx1 - gx0) * d / 360, Y = v => gy - R * v;
    ligne(gx0, gy, gx1 + 8, gy, TRAIT, 1.2); ligne(gx0, gy - R * 1.25, gx0, gy + R * 1.25, TRAIT, 1.2);
    for (const d of [90, 180, 270, 360]) { ligne(X(d), gy - R, X(d), gy + R, '#23262e', 1); texte(`${d}°`, X(d), gy + R + 14, GRIS, 12, 'center', 500); }
    texte('θ', gx1 + 16, gy, GRIS, 14); texte('1', gx0 - 10, gy - R, GRIS, 12); texte('−1', gx0 - 12, gy + R, GRIS, 12);
    ligne(gx0 - 3, gy - R, gx0 + 3, gy - R, GRIS, 1); ligne(gx0 - 3, gy + R, gx0 + 3, gy + R, GRIS, 1);
    const fin = traceDepuis === null ? 360 : Math.min(360, deg);
    const courbe = (f, coul, a) => { if (a < 0.01) return; ctx.globalAlpha = graphe * a; ctx.strokeStyle = coul; ctx.lineWidth = 2.6; ctx.beginPath();
      for (let d = 0; d <= fin; d += 2) { const x = X(d), y = Y(f(d * Math.PI / 180)); d ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
    courbe(Math.sin, ORANGE, A.sin); courbe(Math.cos, BLEU, A.cos);
    ctx.globalAlpha = graphe;
    const dd = ((deg % 360) + 360) % 360;
    if (A.sin > 0.01) { ctx.globalAlpha = A.sin; if (!portrait) ligne(Mx, My, X(dd), Y(s), 'rgba(255,154,60,.55)', 1.2, [3, 5]); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(X(dd), Y(s), 6, 0, Math.PI * 2); ctx.fill(); texte('sin θ', gx1, gy - R * 1.22, ORANGE, 14, 'right'); }
    if (A.cos > 0.01) { ctx.globalAlpha = A.cos; ctx.fillStyle = BLEU; ctx.beginPath(); ctx.arc(X(dd), Y(c), 6, 0, Math.PI * 2); ctx.fill(); texte('cos θ', gx1 - 62, gy - R * 1.22, BLEU, 14, 'right'); }
    ctx.globalAlpha = 1;
  }
}

// ---------- boucle ----------
let tPrec = performance.now();
function boucle(t) {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  if (tourne) {
    deg += 40 * dt;                                                  // un tour en 9 s
    if (deg >= 720) deg -= 360;                                      // après le premier tour, la courbe reste entière
    if (etape === 4) synchro();
  }
  for (const k in apparition) apparition[k] += (cible[k] - apparition[k]) * Math.min(1, dt * 3);
  if (W && H) dessiner();
  requestAnimationFrame(boucle);
}
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;
window.__angle = d => { deg = d; tourne = false; synchro(); };

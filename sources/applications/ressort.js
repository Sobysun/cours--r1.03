// R1.03 · Chapitre III — Visualiser : du tableau à la courbe (un ressort qu'on charge), version 2D
const fmt = (x, n = 0) => (n ? x.toFixed(n) : String(Math.round(x))).replace('.', ',').replace(/^-/, '−');
const lisse = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const entre = (u, a, b) => lisse((u - a) / (b - a));
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
const OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#8a8f99', ORANGE = '#ff8a3c', BLEU = '#4d9bff', VERT = '#5fd38d', ROUGE = '#ff4a3c';
const el = id => document.getElementById(id);

// ---------- canevas ----------
const vue = el('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function taille() { DPR = Math.min(2, devicePixelRatio || 1); W = vue.clientWidth; H = vue.clientHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);

// ---------- données (cours, chapitre III, exemple « tableau de valeurs ») ----------
const MES = [[0, 0], [20, 4.1], [40, 7.9], [60, 12.0], [80, 16.1]];   // F (N), x (mm) mesurés
const modele = F => 0.2 * F;                                          // loi de Hooke : x = 0,2 F (k = 5 N/mm)

// ---------- état ----------
let etape = 0, t0 = performance.now();
let Fc = 0;                    // charge accrochée (N)
let xs = 0, vs = 0;            // allongement affiché (mm) et sa vitesse : le ressort oscille un peu avant de s'arrêter
let xeq = 0;                   // allongement d'équilibre visé
let Fj = 50, pred = 8, lache = false, tLache = 0;   // étape « À vous de jouer »
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);

const NOTES = [[
  "Une <b>fonction</b> associe à chaque valeur de la variable (la charge F) une <b>unique</b> valeur (l'allongement x). 1<sup>er</sup> mode : le <b>tableau de valeurs</b>, qui ne donne la fonction qu'en quelques points.",
  "2<sup>e</sup> mode : la <b>courbe</b>. Chaque couple (F ; x) du tableau devient un point M(F ; x) du repère."], [
  "3<sup>e</sup> mode : la <b>formule</b> x = 0,2 F, qui permet tous les calculs. C'est la <b>loi de Hooke</b>, de raideur k = 5 N/mm."], [
  "<b>Image</b> de a : on part de a sur l'axe horizontal, on monte jusqu'à la courbe et on lit l'ordonnée. Par le calcul : x(a).",
  "<b>Antécédent</b> de b : on part de b sur l'axe vertical, on va jusqu'à la courbe et on lit l'abscisse. Par le calcul : on résout x(F) = b."], [
  "Le modèle n'est sûr que sur le <b>domaine des essais</b> (0 ≤ F ≤ 80 N). Au-delà, on <b>extrapole</b> : la courbe réelle peut s'écarter de la droite."]];
const ETAPES = [
  { txt: "On accroche des charges au ressort et on mesure son <b>allongement</b> : chaque mesure remplit le <b>tableau</b>, puis devient un <b>point</b> du repère." },
  { txt: "Les points sont presque <b>alignés</b> : on trace la droite qui les résume et on obtient la <b>formule</b> x = 0,2 F." },
  { txt: "<b>Image</b> de 50 N (absente du tableau), puis <b>antécédent</b> de 14 mm : on lit la courbe dans un sens, puis dans l'autre." },
  { txt: "<b>À vous de jouer</b> : choisissez F, <b>prédisez</b> l'allongement, puis <b>Lâchez</b>." },
];
const legende = el('legende'), nav = el('points');
nav.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...nav.children];
function aller(e) {
  etape = Math.max(0, Math.min(ETAPES.length - 1, e));
  legende.innerHTML = ETAPES[etape].txt;
  P.forEach((b, i) => b.classList.toggle('actif', i === etape));
  el('prec').disabled = etape === 0; el('suiv').disabled = etape === ETAPES.length - 1;
  t0 = performance.now(); lache = false;
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + NOTES.slice(0, etape + 1).map((g, k) => g.map(n => `<div class="rnote${k === etape ? ' neuve' : ''}">${n}</div>`).join('')).join('');
  el('jouer').style.display = etape === 3 ? 'flex' : 'none';
  synchro();
}
el('prec').onclick = () => aller(etape - 1);
el('suiv').onclick = () => aller(etape + 1);
el('rejouer').onclick = () => aller(0);
P.forEach((b, i) => b.onclick = () => aller(i));
retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));

// ---------- réglages ----------
const iF = el('iF'), iP = el('iP');
function synchro() { iF.value = Fj; iP.value = pred; el('vF').textContent = Fj + ' N'; el('vP').textContent = fmt(pred, 1) + ' mm'; }
iF.oninput = () => { Fj = +iF.value; lache = false; synchro(); };
iP.oninput = () => { pred = +iP.value; lache = false; synchro(); };
el('lacher').onclick = () => { lache = true; tLache = performance.now(); };

// ---------- ce que montre chaque étape (en fonction du temps) ----------
const T0 = 0.6, PAS = 2.6, AB = 4.4;                     // étape 1 : une charge toutes les 2,6 s ; étape 3 : l'antécédent commence à 4,4 s
const tLigne = i => i === 0 ? 0.4 : T0 + PAS * (i - 1) + 1.4; // instant où la ligne i du tableau se remplit
function scenario(u) {                                       // → { F, x visé, lignes du tableau remplies, retenu }
  if (etape === 0) {
    const k = Math.max(0, Math.min(4, Math.floor((u - T0) / PAS) + 1));
    return { F: MES[k][0], x: MES[k][1], lignes: MES.filter((_, i) => u > tLigne(i)).length };
  }
  if (etape === 1) return { F: 80, x: 16.1, lignes: 5 };
  if (etape === 2) return u < AB ? { F: 50, x: 10, lignes: 5 } : u < AB + 2.5 ? { F: 0, x: 0, lignes: 5 } : { F: 70, x: 14, lignes: 5 };
  return lache ? { F: Fj, x: modele(Fj), lignes: 5 } : { F: Fj, x: 0, lignes: 5, retenu: true };
}

// ---------- équation (en haut) ----------
function majEquation(u, sc) {
  let h = '';
  if (etape === 0) h = `<div class="eq"><span style="color:${ORANGE}">F = ${sc.F} N</span> &nbsp;⟶&nbsp; <span style="color:${BLEU}">x = ${fmt(Math.max(0, xs), 1)} mm</span></div><div class="sous">une charge ⟶ <b>un seul</b> allongement ; chaque mesure ⟶ un point M(F ; x)</div>`;
  if (etape === 1) h = `<div class="eq"><span style="color:${BLEU}">x</span> = 0,2 × <span style="color:${ORANGE}">F</span></div><div class="sous">loi de Hooke : raideur k = F / x = 5 N/mm</div>`;
  const B = u - AB;
  if (etape === 2 && u < AB) h = `<div class="eq">x(<span style="color:${ORANGE}">50</span>) = 0,2 × 50 = <span style="color:${u > 2.3 ? VERT : TEXTE}">10 mm</span></div><div class="sous"><b>image</b> de 50 N</div>`;
  if (etape === 2 && u >= AB) h = `<div class="eq">0,2 × F = <span style="color:${BLEU}">14</span> &nbsp;⟺&nbsp; F = 14 / 0,2 = <span style="color:${B > 2.3 ? VERT : TEXTE}">70 N</span></div><div class="sous"><b>antécédent</b> de 14 mm${B > 3.2 ? ' — vérification : 70 N donnent bien 14 mm ✓' : ''}</div>`;
  if (etape === 3) {
    const hors = Fj > 80 ? ` <span style="color:${ROUGE}">— hors du domaine des essais : extrapolation</span>` : '';
    if (!lache) h = `<div class="eq">F = <span style="color:${ORANGE}">${Fj} N</span> : combien vaut x ?</div><div class="sous">votre prédiction : <b>${fmt(pred, 1)} mm</b>${hors}</div>`;
    else { const e = Math.abs(modele(Fj) - pred), ok = e <= 1; h = `<div class="eq">x(${Fj}) = 0,2 × ${Fj} = <span style="color:${VERT}">${fmt(modele(Fj), 1)} mm</span></div><div class="sous">écart avec votre prédiction : <b style="color:${ok ? VERT : ROUGE}">${fmt(e, 1)} mm ${ok ? '✓ bravo' : '✗'}</b>${hors}</div>`; }
  }
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- outils de dessin ----------
function texte(t, px, py, coul = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = coul; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function ligne(x1, y1, x2, y2, coul, l = 1, tirets = null) { ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function fleche(x1, y1, x2, y2, coul, l = 2) { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return; const t = Math.atan2(y2 - y1, x2 - x1), tl = Math.min(10, L * 0.45); ligne(x1, y1, x2 - tl * 0.7 * Math.cos(t), y2 - tl * 0.7 * Math.sin(t), coul, l); ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - tl * Math.cos(t - 0.42), y2 - tl * Math.sin(t - 0.42)); ctx.lineTo(x2 - tl * Math.cos(t + 0.42), y2 - tl * Math.sin(t + 0.42)); ctx.fill(); }
function pastille(t, px, py, coul, taille = 13) { ctx.font = `700 ${taille}px "Segoe UI", system-ui, sans-serif`; const w = ctx.measureText(t).width + 14; ctx.fillStyle = 'rgba(11,12,16,.9)'; ctx.strokeStyle = coul; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(px - w / 2, py - 11, w, 22, 7); ctx.fill(); ctx.stroke(); texte(t, px, py, coul, taille, 'center', 700); }
function point(px, py, coul, r = 6, creux = false) { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); if (creux) { ctx.strokeStyle = coul; ctx.lineWidth = 2; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]); } else { ctx.fillStyle = coul; ctx.fill(); ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 2; ctx.stroke(); } }

// ---------- le ressort ----------
function ressort(z, sc) {                    // z : zone {x, y, w, h}
  const cx = z.x + Math.max(78, z.w * 0.32), yHaut = z.y + 18;
  const L0 = z.h * 0.3, kp = z.h * 0.36 / 20;                // longueur au repos (px) et pixels par mm
  const yBout = yHaut + 10 + L0 + Math.max(-2, xs) * kp;
  // support (poutre hachurée)
  ctx.fillStyle = '#2a2d33'; const bw = cx + 40 - z.x; ctx.fillRect(z.x + 6, z.y + 2, bw, 16);
  ctx.save(); ctx.beginPath(); ctx.rect(z.x + 6, z.y + 2, bw, 16); ctx.clip();
  for (let k = -2; k < 30; k++) ligne(z.x + 6 + k * 10, z.y + 18, z.x + 16 + k * 10, z.y + 2, '#3d424b', 2); ctx.restore();
  ligne(z.x + 6, z.y + 18, z.x + 6 + bw, z.y + 18, '#6e737d', 2);
  // spires
  const n = 14, r = Math.min(16, z.w * 0.08), y1 = yHaut + 10, y2 = yBout - 10;
  ligne(cx, yHaut, cx, y1, '#b9c0c9', 3);
  const g = ctx.createLinearGradient(cx - r, 0, cx + r, 0); g.addColorStop(0, '#6f7782'); g.addColorStop(0.45, '#e9eef3'); g.addColorStop(1, '#59606a');
  ctx.strokeStyle = g; ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(cx, y1);
  for (let i = 0; i <= n * 2; i++) { const yy = y1 + (y2 - y1) * (i + 0.5) / (n * 2 + 1); ctx.lineTo(cx + (i % 2 ? r : -r), yy); }
  ctx.lineTo(cx, y2); ctx.stroke();
  ligne(cx, y2, cx, yBout, '#b9c0c9', 3);
  // crochet et masses à fentes (10 N chacune)
  ctx.strokeStyle = '#b9c0c9'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, yBout + 7, 7, -Math.PI / 2, Math.PI * 0.9); ctx.stroke();
  const nb = Math.round(sc.F / 10), ep = Math.min(8, (z.h - (yBout - z.y) - 30) / 10), lm = Math.min(64, z.w * 0.3);
  let yy = yBout + 16;
  if (nb) { ligne(cx, yBout + 14, cx, yBout + 18, '#8f969f', 3); }
  for (let i = 0; i < nb; i++) {
    const gm = ctx.createLinearGradient(cx - lm / 2, 0, cx + lm / 2, 0); gm.addColorStop(0, '#5a3d17'); gm.addColorStop(0.5, '#c89a4a'); gm.addColorStop(1, '#5a3d17');
    ctx.fillStyle = gm; ctx.beginPath(); ctx.roundRect(cx - lm / 2, yy + 2, lm, ep - 1, 2); ctx.fill(); yy += ep;
  }
  if (nb) texte(`${sc.F} N`, cx - lm / 2 - 6, yBout + 18 + nb * ep / 2, ORANGE, 13, 'right', 700);
  if (sc.retenu) {                                           // plateau qui retient les masses avant le lâcher
    ctx.fillStyle = '#3a3f4a'; ctx.fillRect(cx - lm / 2 - 10, yy + 3, lm + 20, 6); ligne(cx - lm / 2 - 10, yy + 9, cx - lm / 2 - 10, z.y + z.h, '#3a3f4a', 4);
  }
  // règle graduée en mm (le zéro à la position de repos)
  const rx = cx + r + 26, yr0 = yHaut + 10 + L0;
  ctx.fillStyle = 'rgba(232,195,90,.08)'; ctx.fillRect(rx - 4, yr0 - 6, 30, 20 * kp + 12);
  ligne(rx, yr0, rx, yr0 + 20 * kp, '#6e737d', 1.5);
  for (let m = 0; m <= 20; m++) { const yt = yr0 + m * kp, l = m % 5 ? 5 : 10; ligne(rx, yt, rx + l, yt, '#6e737d', 1); if (m % 5 === 0) texte(String(m), rx + 22, yt, GRIS, 11, 'center', 500); }
  texte('mm', rx + 12, yr0 - 14, GRIS, 11, 'center', 500);
  if (etape === 3 && !lache) { const yp = yr0 + pred * kp; ligne(cx + r + 4, yp, rx, yp, BLEU, 1.6, [4, 3]); texte('?', rx - 10, yp - 9, BLEU, 13, 'center', 800); }
  // index de lecture : bout du ressort → règle
  const yb = yr0 + Math.max(0, xs) * kp;
  ligne(cx + r + 4, yb, rx, yb, ROUGE, 1.8);
  ctx.fillStyle = ROUGE; ctx.beginPath(); ctx.moveTo(rx, yb); ctx.lineTo(rx - 8, yb - 5); ctx.lineTo(rx - 8, yb + 5); ctx.fill();
  if (Math.abs(xs) > 0.3) { fleche(rx + 40, yr0, rx + 40, yb, BLEU, 2); texte(`x = ${fmt(Math.max(0, xs), 1)}`, rx + 46, (yr0 + yb) / 2, BLEU, 13, 'left', 700); }
  return { x: z.x + z.w * 0.5, y: z.y + z.h };
}

// ---------- le tableau ----------
function tableau(z, sc, u) {                 // renvoie le centre des cellules pour l'envol des points
  const lh = Math.min(30, z.h / 6.6), w = z.w, x = z.x, y = z.y + (z.h - lh * 6) / 2;
  ctx.fillStyle = 'rgba(15,17,22,.9)'; ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x, y, w, lh * 6 + 4, 10); ctx.fill(); ctx.stroke();
  texte('F (N)', x + w * 0.27, y + lh / 2 + 2, ORANGE, 13, 'center', 700); texte('x (mm)', x + w * 0.73, y + lh / 2 + 2, BLEU, 13, 'center', 700);
  ligne(x + 8, y + lh + 2, x + w - 8, y + lh + 2, '#3a3f4a', 1); ligne(x + w / 2, y + 6, x + w / 2, y + lh * 6 - 2, '#2c3039', 1);
  const centres = [];
  MES.forEach(([F, xm], i) => {
    const yy = y + lh * (i + 1.5) + 2; centres.push([x + w / 2, yy]);
    if (i >= sc.lignes) { texte('…', x + w * 0.27, yy, '#3a3f4a', 13); texte('…', x + w * 0.73, yy, '#3a3f4a', 13); return; }
    const neuve = etape === 0 && i === sc.lignes - 1 && u < tLigne(i) + 1.6;
    if (neuve) { ctx.fillStyle = 'rgba(232,195,90,.14)'; ctx.fillRect(x + 4, yy - lh / 2, w - 8, lh); }
    texte(String(F), x + w * 0.27, yy, TEXTE, 14, 'center', 600); texte(fmt(xm, 1), x + w * 0.73, yy, TEXTE, 14, 'center', 600);
  });
  return centres;
}

// ---------- le graphique ----------
function graphe(z) {
  const g = { x0: z.x + 44, y0: z.y + z.h - 34, w: z.w - 66, h: z.h - 56 };
  g.X = F => g.x0 + g.w * F / 100; g.Y = x => g.y0 - g.h * x / 20;
  ctx.fillStyle = 'rgba(15,17,22,.6)'; ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.fill();
  if (etape === 3) { ctx.fillStyle = 'rgba(255,74,60,.07)'; ctx.fillRect(g.X(80), g.y0 - g.h, g.X(100) - g.X(80), g.h); texte('extrapolation', (g.X(80) + g.X(100)) / 2, g.y0 - 12, 'rgba(255,74,60,.6)', 10.5, 'center', 600); }
  for (let F = 10; F <= 100; F += 10) ligne(g.X(F), g.y0, g.X(F), g.y0 - g.h, 'rgba(255,255,255,.05)', 1);
  for (let x = 2; x <= 20; x += 2) ligne(g.x0, g.Y(x), g.x0 + g.w, g.Y(x), 'rgba(255,255,255,.05)', 1);
  fleche(g.x0, g.y0, g.x0 + g.w + 14, g.y0, '#8a8f99', 1.5); fleche(g.x0, g.y0, g.x0, g.y0 - g.h - 14, '#8a8f99', 1.5);
  for (let F = 0; F <= 100; F += 20) texte(String(F), g.X(F), g.y0 + 13, GRIS, 11, 'center', 500);
  for (let x = 4; x <= 20; x += 4) texte(String(x), g.x0 - 8, g.Y(x), GRIS, 11, 'right', 500);
  texte('F (N)', g.x0 + g.w + 4, g.y0 + 25, ORANGE, 12, 'right', 700); texte('x (mm)', g.x0 + 4, g.y0 - g.h - 22, BLEU, 12, 'left', 700);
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
  const yT = eqB + 14, yB = bas - 12;
  let zR, zT, zG;
  if (portrait) {
    const hh = (yB - yT) * 0.5;
    zR = { x: 4, y: yT, w: W * 0.58, h: hh }; zT = { x: W * 0.6, y: yT, w: W * 0.38, h: hh };
    zG = { x: 8, y: yT + hh + 10, w: W - 16, h: yB - yT - hh - 10 };
  } else {
    const zw = compact ? W - 24 : W - 380, x0 = 12, hh = yB - yT;
    const wr = Math.max(225, Math.min(260, zw * 0.25)), wt = Math.min(190, zw * 0.2);
    zR = { x: x0, y: yT, w: wr, h: hh }; zT = { x: x0 + wr + 6, y: yT, w: wt, h: Math.min(hh, 240) };
    zG = { x: x0 + wr + wt + 24, y: yT, w: zw - wr - wt - 24, h: Math.min(hh, Math.max(240, (zw - wr - wt) * 0.75)) };
    zT.y = zG.y + (zG.h - zT.h) / 2;
  }
  ressort(zR, sc);
  const centres = tableau(zT, sc, u);
  const g = graphe(zG);
  // la droite x = 0,2 F
  if (etape >= 1) { const f = etape === 1 ? entre(u, 0.3, 1.8) : 1, Fm = etape === 3 ? 100 : 100 * f; ctx.strokeStyle = OR; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(g.X(0), g.Y(0)); ctx.lineTo(g.X(Fm), g.Y(modele(Fm))); ctx.stroke(); if (f > 0.9) pastille('x = 0,2 F', g.X(94) - 48, g.Y(modele(94)) - 4, OR); }
  // points de mesure (étape 2 : ils s'envolent du tableau)
  MES.forEach(([F, xm], i) => {
    let px = g.X(F), py = g.Y(xm);
    if (etape === 0) { const a = entre(u, tLigne(i) + 0.2, tLigne(i) + 1.0); if (a <= 0) return; const [cx, cy] = centres[i]; px = cx + (px - cx) * a; py = cy + (py - cy) * a - Math.sin(a * Math.PI) * 40; if (a >= 1) { ligne(g.X(F), g.y0, g.X(F), g.Y(xm), 'rgba(255,138,60,.35)', 1, [3, 3]); ligne(g.x0, g.Y(xm), g.X(F), g.Y(xm), 'rgba(77,155,255,.35)', 1, [3, 3]); } }
    point(px, py, TEXTE, 5.5);
  });
  // lectures guidées
  const chemin = (pts, a, coul) => { let L = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(d); L += d; } let r = L * a; for (let k = 1; k < pts.length && r > 0; k++) { const s = Math.min(1, r / seg[k - 1]), [ax, ay] = pts[k - 1], [bx, by] = pts[k]; const ex = ax + (bx - ax) * s, ey = ay + (by - ay) * s; if (s < 1) ligne(ax, ay, ex, ey, coul, 2.2, [6, 4]); else fleche(ax, ay, bx, by, coul, 2.2); r -= seg[k - 1]; } };
  if (etape === 2) { chemin([[g.X(50), g.y0], [g.X(50), g.Y(10)], [g.x0, g.Y(10)]], entre(u, 0.3, 2.3), VERT); pastille('50', g.X(50), g.y0 + 13, ORANGE); if (u > 1.3) point(g.X(50), g.Y(10), VERT, 6); if (u > 2.3) pastille('10', g.x0 - 18, g.Y(10), VERT); }
  if (etape === 2 && u > AB) { const B = u - AB; chemin([[g.x0, g.Y(14)], [g.X(70), g.Y(14)], [g.X(70), g.y0]], entre(B, 0.3, 2.3), BLEU); pastille('14', g.x0 - 18, g.Y(14), BLEU); if (B > 1.3) point(g.X(70), g.Y(14), BLEU, 6); if (B > 2.3) pastille('70', g.X(70), g.y0 + 13, BLEU); }
  if (etape === 3) {
    ligne(g.X(Fj), g.y0, g.X(Fj), g.Y(Math.max(pred, lache ? modele(Fj) : 0)), 'rgba(255,138,60,.4)', 1, [3, 3]);
    point(g.X(Fj), g.Y(pred), BLEU, 7, true); pastille('votre x', g.X(Fj) - 46, g.Y(pred), BLEU, 11);
    if (lache && (performance.now() - tLache) > 900) { const e = Math.abs(modele(Fj) - pred); point(g.X(Fj), g.Y(modele(Fj)), e <= 1 ? VERT : ROUGE, 7); }
  }
  xeq = sc.x;
}

// ---------- boucle ----------
let tPrec = performance.now();
function boucle(t) {
  const dt = Math.min(0.033, (t - tPrec) / 1000); tPrec = t;
  // ressort amorti : oscille un peu autour de sa position d'équilibre puis s'arrête
  const w0 = 11, zeta = 0.22; for (let k = 0; k < 4; k++) { const a = -w0 * w0 * (xs - xeq) - 2 * zeta * w0 * vs; vs += a * dt / 4; xs += vs * dt / 4; }
  const u = (t - t0) / 1000;
  majEquation(u, scenario(u));
  if (W && H) dessiner(t);
  requestAnimationFrame(boucle);
}
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

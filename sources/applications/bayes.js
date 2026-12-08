// R1.03 · Chapitre V — Visualiser : d'où vient la pièce défectueuse ? (arbre, probabilités totales, Bayes), version 2D
const fmt = (x, n = 0) => (n ? x.toFixed(n) : String(Math.round(x))).replace('.', ',').replace(/^-/, '−');
const pc = x => fmt(x * 100, (x * 100) % 1 ? 1 : 0) + ' %';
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

// ---------- modèle (cours, chapitre V, application « origine d'une pièce défectueuse ») ----------
const NT = 1000;
let p1 = 0.6, d1 = 0.02, d2 = 0.05;                       // part de M1, taux de défaut de M1 et de M2
let C = {}, pieces = [];
let graine = 11; const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
function calculer() {
  const n1 = Math.round(NT * p1), n2 = NT - n1, k1 = Math.round(n1 * d1), k2 = Math.round(n2 * d2);
  C = { n1, n2, k1, k2, b1: n1 - k1, b2: n2 - k2, pD: p1 * d1 + (1 - p1) * d2 };
  C.pDM2 = C.pD > 0 ? (1 - p1) * d2 / C.pD : 0; C.pDM1 = C.pD > 0 ? p1 * d1 / C.pD : 0;
  // 1000 pièces : machine et état, dans un ordre mélangé (graine fixe)
  graine = 11; pieces = [];
  for (let i = 0; i < NT; i++) pieces.push(i < n1 ? { m: 1, d: i < k1 } : { m: 2, d: i - n1 < k2 });
  for (let i = NT - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [pieces[i], pieces[j]] = [pieces[j], pieces[i]]; }
}
calculer();

// ---------- état ----------
let etape = 0, t0 = performance.now();
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);
const NOTES = [[
  "<b>Arbre pondéré</b> : la somme des probabilités issues d'un même nœud vaut 1.",
  "La probabilité d'un <b>chemin</b> est le <b>produit</b> des probabilités de ses branches : P(M1 ∩ D) = P(M1) × P<sub>M1</sub>(D).",
], [
  "<b>Probabilités totales</b> : P(D) est la <b>somme</b> des chemins qui mènent à D : P(D) = P(M1) P<sub>M1</sub>(D) + P(M2) P<sub>M2</sub>(D).",
], [
  "<b>Formule de Bayes</b> : on « retourne » le conditionnement : P<sub>D</sub>(M2) = P(M2 ∩ D) / P(D).",
  "Ne pas confondre P<sub>M2</sub>(D), le taux de défaut de M2, et P<sub>D</sub>(M2), la part de M2 parmi les pièces défectueuses.",
], [
  "Une machine minoritaire en volume peut fournir la majorité des défauts : c'est sur elle qu'il faut agir en priorité.",
]];
const ETAPES = [
  { txt: "<b>1000 pièces</b> sortent de l'atelier : elles se partagent entre les machines <b>M1</b> et <b>M2</b>, puis entre <b>défectueuses</b> (D) et bonnes." },
  { txt: "On rassemble toutes les pièces <b>défectueuses</b>, quelle que soit leur machine : c'est la formule des <b>probabilités totales</b>." },
  { txt: "On prend une pièce <b>défectueuse</b> : d'où vient-elle ? On regarde l'origine des pièces du bac : c'est la formule de <b>Bayes</b>." },
  { txt: "<b>À vous de jouer</b> : changez la part de production de M1 et les taux de défaut des deux machines." },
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
  if (etape < 3) { p1 = 0.6; d1 = 0.02; d2 = 0.05; calculer(); }
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + NOTES.slice(0, etape + 1).map((g, k) => g.map(n => `<div class="rnote${k === etape ? ' neuve' : ''}">${n}</div>`).join('')).join('');
  el('jouer').style.display = etape === 3 ? 'flex' : 'none';
  synchro();
}
el('prec').onclick = () => aller(etape - 1);
el('suiv').onclick = () => aller(etape + 1);
el('rejouer').onclick = () => aller(0);
P.forEach((b, i) => b.onclick = () => aller(i));
retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));
const iP = el('iP'), iD1 = el('iD1'), iD2 = el('iD2');
function synchro() { iP.value = p1; iD1.value = d1; iD2.value = d2; el('vP').textContent = pc(p1); el('vD1').textContent = pc(d1); el('vD2').textContent = pc(d2); }
iP.oninput = () => { p1 = +iP.value; calculer(); synchro(); };
iD1.oninput = () => { d1 = +iD1.value; calculer(); synchro(); };
iD2.oninput = () => { d2 = +iD2.value; calculer(); synchro(); };

// ---------- temps ----------
const T0 = 0.3, DT = 0.0055, TV = 0.55;                     // étape 1 : une pièce toutes les 5,5 ms, 0,55 s par branche
const TFIN = T0 + NT * DT + 2 * TV;
const f3 = x => fmt(x, 3).replace(/0+$/, '').replace(/,$/, '');

// ---------- équation ----------
function majEquation(u) {
  let h = '';
  if (etape === 0) {
    if (u < TFIN + 0.3) { const n = Math.min(NT, Math.max(0, Math.floor((u - T0 - 2 * TV) / DT) + 1)); h = `<div class="eq">${n} pièce${n > 1 ? 's' : ''} triée${n > 1 ? 's' : ''} sur 1000</div><div class="sous">chaque pièce suit un <b>chemin</b> de l'arbre</div>`; }
    else h = `<div class="eq">P(M2 ∩ D) = 0,4 × 0,05 = <span style="color:${ROUGE}">0,020</span></div><div class="sous">le long d'un chemin, on <b>multiplie</b> : 400 pièces × 5 % = <b>20 pièces</b></div>`;
  }
  if (etape === 1) h = `<div class="eq">P(D) = 0,6 × 0,02 + 0,4 × 0,05 = 0,012 + 0,020 = <span style="color:${ROUGE}">0,032</span></div><div class="sous">12 + 20 = <b>32 pièces défectueuses</b> sur 1000 : on <b>additionne</b> les chemins qui mènent à D</div>`;
  if (etape === 2) h = u < 3.2 ? `<div class="eq">P<sub>D</sub>(M2) = P(M2 ∩ D) / P(D) = 0,020 / 0,032 = <span style="color:${BLEU}">0,625</span></div><div class="sous"><b>20</b> des <b>32</b> pièces défectueuses viennent de M2</div>`
    : `<div class="eq">P<sub>M2</sub>(D) = <span style="color:${GRIS}">0,05</span> &nbsp;≠&nbsp; P<sub>D</sub>(M2) = <span style="color:${BLEU}">0,625</span></div><div class="sous">M2 ne fait que <b>40 %</b> des pièces, mais fournit <b>62,5 %</b> des défauts</div>`;
  if (etape === 3) h = `<div class="eq">P(D) = <span style="color:${ROUGE}">${f3(C.pD)}</span> &nbsp;·&nbsp; P<sub>D</sub>(M1) = <span style="color:${ORANGE}">${f3(C.pDM1)}</span> &nbsp;·&nbsp; P<sub>D</sub>(M2) = <span style="color:${BLEU}">${f3(C.pDM2)}</span></div><div class="sous">${C.k1 + C.k2} pièces défectueuses sur 1000 : ${C.k1} de M1, ${C.k2} de M2</div>`;
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- outils de dessin ----------
function texte(t, px, py, c = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = c; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function pastille(t, px, py, c, taille = 12, al = 'center') { ctx.font = `700 ${taille}px "Segoe UI", system-ui, sans-serif`; const w = ctx.measureText(t).width + 14, x = Math.max(4, Math.min(W - w - 4, al === 'left' ? px : al === 'right' ? px - w : px - w / 2)); ctx.fillStyle = 'rgba(11,12,16,.92)'; ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, py - 11, w, 22, 7); ctx.fill(); ctx.stroke(); texte(t, x + w / 2, py, c, taille, 'center', 700); }
function noeud(x, y, lab, sous, c, w = 92, h = 46, actif = 1) { ctx.globalAlpha = actif; ctx.fillStyle = 'rgba(15,17,22,.95)'; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 10); ctx.fill(); ctx.stroke(); texte(lab, x, y - (sous ? 9 : 0), c, 14, 'center', 800); if (sous) texte(sous, x, y + 11, TEXTE, 12, 'center', 600); ctx.globalAlpha = 1; }
function branche(x1, y1, x2, y2, c, ep, lab, actif = 1) {
  ctx.globalAlpha = actif; ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, ep); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo((x1 + x2) / 2, y1, (x1 + x2) / 2, y2, x2, y2); ctx.stroke(); ctx.lineCap = 'butt';
  if (lab) pastille(lab, (x1 + x2) / 2, (y1 + y2) / 2, c, 12);
  ctx.globalAlpha = 1;
}
const bez = (x1, y1, x2, y2, s) => { const mx = (x1 + x2) / 2, a = 1 - s; return [a ** 3 * x1 + 3 * a * a * s * mx + 3 * a * s * s * mx + s ** 3 * x2, a ** 3 * y1 + 3 * a * a * s * y1 + 3 * a * s * s * y2 + s ** 3 * y2]; };

// ---------- dessin ----------
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const u = (t - t0) / 1000;
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);
  document.body.classList.toggle('compact', compact);
  const eqB = equation.innerHTML ? equation.getBoundingClientRect().bottom : 40;
  const zw = portrait || compact ? W - 20 : W - 380, yT = eqB + 14, yB = bas - 12;
  // zones : l'arbre, puis le bac des pièces défectueuses
  let zA, zB;
  if (portrait) { const hb = etape >= 1 ? Math.min(190, (yB - yT) * 0.36) : 0; zA = { x: 10, y: yT, w: zw, h: yB - yT - hb - (hb ? 10 : 0) }; zB = { x: 10, y: yB - hb, w: zw, h: hb }; }
  else { const wb = etape >= 1 ? Math.max(200, zw * 0.28) : 0; zA = { x: 10, y: yT, w: zw - wb - (wb ? 14 : 0), h: yB - yT }; zB = { x: 10 + zA.w + 14, y: yT + (yB - yT) * 0.08, w: wb, h: (yB - yT) * 0.84 }; }
  const xR = zA.x + 60, xM = zA.x + zA.w * 0.42, xF = zA.x + zA.w - 66;
  const yC = zA.y + zA.h / 2, dy1 = zA.h * 0.25, dy2 = zA.h * 0.115;
  const yM1 = yC - dy1, yM2 = yC + dy1, F = [[yM1 - dy2, 1, true], [yM1 + dy2, 1, false], [yM2 - dy2, 2, true], [yM2 + dy2, 2, false]];
  const ep = q => 2 + 16 * q;                                       // épaisseur ∝ effectif
  const fini = etape > 0 || u > TFIN;
  const att = etape === 2 ? 0.35 : 1;                                // étape 3 : l'arbre passe au second plan
  // branches
  const eA = etape === 0 ? Math.min(1, (u - T0) / 0.6) : 1;
  branche(xR + 46, yC, xM - 46, yM1, ORANGE, ep(C.n1 / NT), fini ? fmt(p1, 2) : '', att * eA);
  branche(xR + 46, yC, xM - 46, yM2, BLEU, ep(C.n2 / NT), fini ? fmt(1 - p1, 2) : '', att * eA);
  for (const [yf, m, d] of F) {
    const ym = m === 1 ? yM1 : yM2, pr = m === 1 ? (d ? d1 : 1 - d1) : (d ? d2 : 1 - d2), n = m === 1 ? (d ? C.k1 : C.b1) : (d ? C.k2 : C.b2);
    const actif = etape === 1 || etape === 2 ? (d ? 1 : 0.3) : 1;
    branche(xM + 46, ym, xF - 50, yf, d ? ROUGE : '#6b7280', ep(n / NT), fini ? fmt(pr, d ? 3 : 2).replace(/0$/, '') : '', att * actif * eA);
  }
  // pièces en mouvement (étape 1)
  if (etape === 0) {
    for (let i = 0; i < NT; i++) {
      const a = u - (T0 + i * DT); if (a < 0 || a > 2 * TV) continue;
      const pz = pieces[i], ym = pz.m === 1 ? yM1 : yM2, yf = F.find(f => f[1] === pz.m && f[2] === pz.d)[0];
      const [x, y] = a < TV ? bez(xR + 46, yC, xM - 46, ym, a / TV) : bez(xM + 46, ym, xF - 50, yf, (a - TV) / TV);
      ctx.fillStyle = pz.d ? ROUGE : (pz.m === 1 ? 'rgba(255,138,60,.75)' : 'rgba(77,155,255,.75)'); ctx.beginPath(); ctx.arc(x, y, pz.d ? 3.6 : 2, 0, 7); ctx.fill();
    }
  }
  // compteurs des feuilles (étape 1 : ils montent)
  const compte = (m, d) => { if (etape > 0) return m === 1 ? (d ? C.k1 : C.b1) : (d ? C.k2 : C.b2); let n = 0; for (let i = 0; i < NT; i++) { const pz = pieces[i]; if (pz.m === m && pz.d === d && u - (T0 + i * DT) >= 2 * TV) n++; } return n; };
  noeud(xR, yC, '1000', 'pièces', OR, 84, 50, att);
  const compteM = m => { if (etape > 0) return m === 1 ? C.n1 : C.n2; let n = 0; for (let i = 0; i < NT; i++) if (pieces[i].m === m && u - (T0 + i * DT) >= TV) n++; return n; };
  noeud(xM, yM1, 'M1', String(compteM(1)), ORANGE, 84, 48, att);
  noeud(xM, yM2, 'M2', String(compteM(2)), BLEU, 84, 48, att);
  for (const [yf, m, d] of F) {
    const actif = (etape === 1 || etape === 2) && !d ? 0.3 : 1;
    noeud(xF, yf, d ? 'D' : 'D̄', String(compte(m, d)), d ? ROUGE : '#9aa3ad', 92, 44, att * actif);
    if (fini && d && etape < 2) { const pr = m === 1 ? p1 * d1 : (1 - p1) * d2; pastille(`${fmt(m === 1 ? p1 : 1 - p1, 1)} × ${fmt(m === 1 ? d1 : d2, 3).replace(/0+$/, '')} = ${f3(pr)}`, xF, yf - 34, ROUGE, 11.5); }
  }
  // le bac des pièces défectueuses (étapes 2 à 4)
  if (etape >= 1 && zB.w > 0 && zB.h > 0) {
    const nD = C.k1 + C.k2;
    ctx.fillStyle = 'rgba(15,17,22,.92)'; ctx.strokeStyle = ROUGE; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(zB.x, zB.y, zB.w, zB.h, 12); ctx.fill(); ctx.stroke();
    texte('bac des pièces défectueuses', zB.x + zB.w / 2, zB.y + 16, ROUGE, 12.5, 'center', 800);
    // grille de jetons : une pièce = un jeton, coloré selon sa machine à partir de l'étape 3
    const cols = Math.max(6, Math.ceil(Math.sqrt(nD * (zB.w - 24) / Math.max(60, zB.h - 84)))), rows = Math.ceil(nD / cols);
    const pas = Math.max(2, Math.min((zB.w - 24) / cols, (zB.h - 84) / Math.max(1, rows), 26)), r = pas * 0.36,   // jamais négatif (zone très basse en paysage)
          gx = zB.x + (zB.w - cols * pas) / 2 + pas / 2, gy = zB.y + 38 + pas / 2;
    const montre = etape === 1 ? Math.min(nD, Math.floor(nD * entre(u, 0.4, 2.6) + 1e-9)) : nD, colore = etape >= 2 ? (etape === 2 ? entre(u, 0.4, 1.4) : 1) : 0;
    for (let i = 0; i < montre; i++) {
      const vientDe2 = i >= C.k1, cx = gx + (i % cols) * pas, cy = gy + Math.floor(i / cols) * pas;
      ctx.fillStyle = colore > 0 ? (vientDe2 ? `rgba(77,155,255,${0.4 + 0.6 * colore})` : `rgba(255,138,60,${0.4 + 0.6 * colore})`) : ROUGE;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    }
    // vol des pièces défectueuses vers le bac (étape 2)
    if (etape === 1) for (let i = montre; i < nD && i < montre + 6; i++) {
      const s = (entre(u, 0.4, 2.6) * nD - i); if (s < -5) continue;
      const yf = i < C.k1 ? F[0][0] : F[2][0], tx = gx + (i % cols) * pas, ty = gy + Math.floor(i / cols) * pas, k = Math.max(0, Math.min(1, 1 + s / 5));
      ctx.fillStyle = ROUGE; ctx.beginPath(); ctx.arc(xF + 46 + (tx - xF - 46) * k, yf + (ty - yf) * k - Math.sin(k * Math.PI) * 30, r, 0, 7); ctx.fill();
    }
    const yl = zB.y + zB.h - 34;
    if (etape === 1) pastille(`${montre} pièce${montre > 1 ? 's' : ''} = ${C.k1} + ${C.k2}`, zB.x + zB.w / 2, yl, ROUGE, 12.5);
    if (etape >= 2 && colore > 0.5) { pastille(`M1 : ${C.k1}`, zB.x + zB.w * 0.27, yl, ORANGE, 12.5); pastille(`M2 : ${C.k2}`, zB.x + zB.w * 0.73, yl, BLEU, 12.5); }
    if (etape >= 2 && colore >= 1) texte(`part de M2 : ${C.k2} / ${nD} ≈ ${fmt(nD ? C.k2 / nD : 0, 3)}`, zB.x + zB.w / 2, yl + 22, BLEU, 12, 'center', 700);
  }
}

function boucle(t) { const u = (t - t0) / 1000; majEquation(u); if (W && H) dessiner(t); requestAnimationFrame(boucle); }
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

// R1.03 · Chapitre III — Visualiser : le seuil de rentabilité (fonctions affines), version 2D
const fmt = (x, n = 0) => (n ? x.toFixed(n) : String(Math.round(x))).replace('.', ',').replace(/^-/, '−');
const eur = x => (x < -0.5 ? '−' : '') + Math.round(Math.abs(x)).toLocaleString('fr-FR').replace(/\s/g, ' ');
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

// ---------- modèle (cours, chapitre III, application « seuil de rentabilité ») ----------
let p = 12, c = 4.5, Ff = 1200;                        // prix de vente, coût par pièce, frais fixes (€)
const C = q => c * q + Ff, R = q => p * q;
const QMAX = 300;
let Ymax = 4000, YmaxCible = 4000;                    // haut de l'axe des euros (s'adapte en douceur à l'étape 4)

// ---------- état ----------
let etape = 0, t0 = performance.now();
let q = 0;                                            // pièces produites (affichage)
let pieces = [], dernier = 0;                         // pièces qui roulent sur le tapis
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);

const NOTES = [[
  "Une fonction <b>affine</b> s'écrit f(x) = ax + b : sa courbe est une <b>droite</b>. <b>b</b> est l'ordonnée à l'origine (les frais fixes), <b>a</b> le coefficient directeur (le coût d'une pièce).",
  "Le coefficient directeur est un <b>taux constant</b> : a = (f(x₂) − f(x₁)) / (x₂ − x₁). Ici, +100 pièces ⟶ +450 €, soit a = 4,5 €/pièce.",
], [
  "Si b = 0, la fonction est <b>linéaire</b> : c'est une situation de <b>proportionnalité</b>, et la droite passe par l'origine.",
], [
  "Le <b>seuil de rentabilité</b> est l'abscisse du point d'intersection des deux droites : on résout R(q) = C(q).",
  "Lecture graphique d'une <b>inéquation</b> : R(q) > C(q) là où la droite de recette est au-dessus de celle du coût, soit q > 160.",
], [
  "Avec une marge par pièce p − c > 0, le seuil vaut q* = frais fixes / (p − c) : plus la marge est grande, plus le seuil est bas.",
]];
const ETAPES = [
  { txt: "Le <b>coût</b> de production : 1200 € de frais fixes avant la première pièce, puis 4,5 € par pièce. C'est une fonction <b>affine</b>." },
  { txt: "La <b>recette</b> : chaque pièce est vendue 12 €. Pas de pièce, pas de recette : la fonction est <b>linéaire</b>." },
  { txt: "La machine produit : d'abord une <b>perte</b>, puis les droites se croisent au <b>seuil de rentabilité</b>, et c'est le <b>bénéfice</b>." },
  { txt: "<b>À vous de jouer</b> : changez le prix de vente, le coût par pièce et les frais fixes. Le seuil se déplace." },
];
const legende = el('legende'), nav = el('points');
nav.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...nav.children];
function aller(e) {
  etape = Math.max(0, Math.min(ETAPES.length - 1, e));
  legende.innerHTML = ETAPES[etape].txt;
  P.forEach((b, i) => b.classList.toggle('actif', i === etape));
  el('prec').disabled = etape === 0; el('suiv').disabled = etape === ETAPES.length - 1;
  t0 = performance.now(); q = 0; dernier = 0; pieces = [];
  if (etape < 3) { p = 12; c = 4.5; Ff = 1200; }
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
const iPx = el('iPx'), iCu = el('iCu'), iFf = el('iFf');
function synchro() { iPx.value = p; iCu.value = c; iFf.value = Ff; el('vPx').textContent = fmt(p, p % 1 ? 1 : 0) + ' €'; el('vCu').textContent = fmt(c, c % 1 ? 1 : 0) + ' €'; el('vFf').textContent = eur(Ff) + ' €'; }
iPx.oninput = () => { p = +iPx.value; synchro(); };
iCu.oninput = () => { c = +iCu.value; synchro(); };
iFf.oninput = () => { Ff = +iFf.value; synchro(); };

// ---------- production au fil du temps ----------
const T_PROD = [0, 1.2, 4.6];                          // étapes 1-2 : la machine tourne de 1,2 s à 4,6 s (0 → 300 pièces)
function qVoulu(u) {
  if (etape <= 1) return QMAX * entre(u, 1.2, 4.6) ** 1;
  if (etape === 2) {                                   // 0 → 160 (arrêt d'1,5 s au croisement) → 280
    if (u < 5.6) return 160 * Math.min(1, Math.max(0, (u - 0.6) / 5));
    return 160 + 120 * Math.min(1, Math.max(0, (u - 7.1) / 3.6));
  }
  return (u % 9) < 7.5 ? QMAX * Math.min(1, (u % 9) / 7.5) : QMAX;   // à vous de jouer : la production recommence en boucle
}
const seuil = () => p > c ? Ff / (p - c) : Infinity;

// ---------- équation (en haut) ----------
function majEquation(u) {
  let h = '';
  const A = v => `<span style="color:${ORANGE}">${v}</span>`, Vt = v => `<span style="color:${VERT}">${v}</span>`;
  if (etape === 0) h = `<div class="eq">C(q) = ${A('4,5')} q + ${A('1200')}</div><div class="sous">coefficient directeur <b>4,5 €/pièce</b> · ordonnée à l'origine <b>1200 €</b></div>`;
  if (etape === 1) h = `<div class="eq">R(q) = ${Vt('12')} q</div><div class="sous">fonction <b>linéaire</b> : la recette est <b>proportionnelle</b> au nombre de pièces</div>`;
  if (etape === 2) {
    if (u < 5.6) { const b = R(q) - C(q); h = `<div class="eq">q = ${Math.round(q)} &nbsp; C = ${eur(C(q))} € &nbsp; R = ${eur(R(q))} €</div><div class="sous">résultat R − C = <b style="color:${b < -0.5 ? ROUGE : VERT}">${eur(b)} €</b> ${b < -0.5 ? '(perte)' : ''}</div>`; }
    else h = `<div class="eq">12 q = 4,5 q + 1200 ⟺ 7,5 q = 1200 ⟺ q = <span style="color:${OR}">160</span></div><div class="sous">au-delà de <b>160 pièces</b>, l'entreprise est bénéficiaire</div>`;
  }
  if (etape === 3) {
    const s = seuil();
    h = p > c ? `<div class="eq">q* = ${eur(Ff)} / (${fmt(p, p % 1 ? 1 : 0)} − ${fmt(c, c % 1 ? 1 : 0)}) ≈ <span style="color:${OR}">${Math.ceil(s - 1e-9)}</span> pièces</div><div class="sous">marge par pièce : <b>${fmt(p - c, (p - c) % 1 ? 1 : 0)} €</b>${s > QMAX ? ' — seuil au-delà de la production affichée' : ''}</div>`
      : `<div class="eq">p ≤ c : <span style="color:${ROUGE}">jamais rentable</span></div><div class="sous">chaque pièce vendue coûte plus qu'elle ne rapporte : les droites ne se croisent pas</div>`;
  }
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- outils de dessin ----------
function texte(t, px, py, coul = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = coul; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function ligne(x1, y1, x2, y2, coul, l = 1, tirets = null) { ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function fleche(x1, y1, x2, y2, coul, l = 2) { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return; const t = Math.atan2(y2 - y1, x2 - x1), tl = Math.min(10, L * 0.45); ligne(x1, y1, x2 - tl * 0.7 * Math.cos(t), y2 - tl * 0.7 * Math.sin(t), coul, l); ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - tl * Math.cos(t - 0.42), y2 - tl * Math.sin(t - 0.42)); ctx.lineTo(x2 - tl * Math.cos(t + 0.42), y2 - tl * Math.sin(t + 0.42)); ctx.fill(); }
function pastille(t, px, py, coul, taille = 13, al = 'center') { ctx.font = `700 ${taille}px "Segoe UI", system-ui, sans-serif`; const w = ctx.measureText(t).width + 14, x = Math.max(4, Math.min(W - w - 4, al === 'left' ? px : al === 'right' ? px - w : px - w / 2)); ctx.fillStyle = 'rgba(11,12,16,.9)'; ctx.strokeStyle = coul; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, py - 11, w, 22, 7); ctx.fill(); ctx.stroke(); texte(t, x + w / 2, py, coul, taille, 'center', 700); }
function point(px, py, coul, r = 6) { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fillStyle = coul; ctx.fill(); ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 2; ctx.stroke(); }
function ecrou(px, py, r, rot = 0) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = rot + k * Math.PI / 3; ctx[k ? 'lineTo' : 'moveTo'](px + r * Math.cos(a), py + r * Math.sin(a)); } ctx.closePath(); const g = ctx.createLinearGradient(px - r, py - r, px + r, py + r); g.addColorStop(0, '#e9eef3'); g.addColorStop(1, '#6f7782'); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = '#1b1d22'; ctx.beginPath(); ctx.arc(px, py, r * 0.42, 0, Math.PI * 2); ctx.fill(); }

// ---------- la machine, le tapis et le bac ----------
function atelier(z, t, enMarche) {
  const s = Math.min(z.h / 1.2, z.w / 2.45);                  // échelle
  const mx = z.x + 8, my = z.y + (z.h - s * 1.05) / 2, mw = s * 0.95, mh = s * 1.05;
  // machine
  const g = ctx.createLinearGradient(mx, 0, mx + mw, 0); g.addColorStop(0, '#3b4049'); g.addColorStop(0.5, '#59606b'); g.addColorStop(1, '#2c3037');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 10); ctx.fill();
  ctx.fillStyle = '#e8c35a'; ctx.fillRect(mx, my + mh - 10, mw, 10);
  for (let k = 0; k < 8; k++) { ctx.fillStyle = '#1b1d22'; ctx.beginPath(); ctx.moveTo(mx + k * mw / 8 + 4, my + mh); ctx.lineTo(mx + k * mw / 8 + 10, my + mh - 10); ctx.lineTo(mx + k * mw / 8 + 14, my + mh - 10); ctx.lineTo(mx + k * mw / 8 + 8, my + mh); ctx.fill(); }
  // vitre et outil qui tourne
  const vx = mx + mw * 0.1, vy = my + mh * 0.12, vw = mw * 0.58, vh = mh * 0.52;
  ctx.fillStyle = '#0f1a22'; ctx.beginPath(); ctx.roundRect(vx, vy, vw, vh, 6); ctx.fill();
  const ox = vx + vw / 2, oy = vy + vh * 0.42, rot = enMarche ? t / 60 : 0;
  ligne(ox, vy, ox, oy - 8, '#8f969f', 6);
  for (let k = 0; k < 4; k++) { const a = rot + k * Math.PI / 2; ligne(ox, oy, ox + 10 * Math.cos(a), oy + 4 * Math.sin(a), '#c9ced5', 3); }
  ctx.fillStyle = '#6f7782'; ctx.fillRect(vx + vw * 0.2, vy + vh * 0.72, vw * 0.6, vh * 0.12);
  if (enMarche) { for (let k = 0; k < 5; k++) { const a = (t / 90 + k * 1.3) % 1; ctx.fillStyle = `rgba(255,200,120,${0.8 * (1 - a)})`; ctx.beginPath(); ctx.arc(ox + Math.cos(k * 2.1) * 14 * a * 2, oy + 6 + a * 12, 1.6, 0, 7); ctx.fill(); } }
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(vx, vy, vw, vh, 6); ctx.stroke();
  // pupitre : écran avec le compteur
  const px = mx + mw * 0.73, py = my + mh * 0.12, pw = mw * 0.22, ph = mh * 0.3;
  ctx.fillStyle = '#20242b'; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 4); ctx.fill();
  ctx.fillStyle = enMarche ? VERT : '#3a3f4a'; ctx.beginPath(); ctx.arc(px + pw / 2, py + ph + 14, 5, 0, 7); ctx.fill();
  texte('q', px + pw / 2, py + ph * 0.28, GRIS, 10, 'center', 600); texte(String(Math.round(q)), px + pw / 2, py + ph * 0.66, OR, Math.min(15, pw * 0.42), 'center', 700);
  // tapis
  const tx = mx + mw, ty = my + mh * 0.78, tw = z.x + z.w - tx - s * 0.5, th = 10;
  ctx.fillStyle = '#1b1d22'; ctx.fillRect(tx, ty, tw, th);
  for (let k = 0; k * 14 < tw; k++) { const xx = tx + ((k * 14 + (enMarche ? t / 18 : 0)) % tw); ligne(xx, ty + 1, xx, ty + th - 1, '#3a3f4a', 1.5); }
  ligne(tx, ty + th + 6, tx + tw, ty + th + 6, '#3a3f4a', 3);
  // bac
  const bx = tx + tw + 4, bw = s * 0.46, bh = s * 0.4, by = ty + th + 10 - bh * 0.25;
  const remplit = Math.min(1, q / QMAX);
  ctx.save(); ctx.beginPath(); ctx.rect(bx + 3, by, bw - 6, bh - 3); ctx.clip();
  for (let k = 0; k < Math.round(remplit * 40); k++) { const col = k % 8, lig = Math.floor(k / 8); ecrou(bx + 9 + col * (bw - 18) / 7, by + bh - 9 - lig * 9 + (col % 2) * 3, 5, k); }
  ctx.restore();
  ctx.strokeStyle = '#8f969f'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 4, by + bh); ctx.lineTo(bx + bw - 4, by + bh); ctx.lineTo(bx + bw, by); ctx.stroke();
  // pièces en mouvement
  const now = t / 1000;
  pieces = pieces.filter(o => now - o.t < 1.1);
  for (const o of pieces) { const a = (now - o.t) / 1.1, xx = a < 0.75 ? tx + 8 + (tw - 8) * a / 0.75 : bx + bw / 2 + (a - 0.75) * 30, yy = a < 0.75 ? ty - 6 : ty - 6 + ((a - 0.75) / 0.25) ** 2 * (by + bh * 0.5 - ty); ecrou(xx, yy, 6, a * 6); }
  texte(`${Math.round(q)} pièces`, bx + bw / 2, by - 30, OR, 13, 'center', 700);
}

// ---------- le graphique ----------
function graphe(z, u) {
  const g = { x0: z.x + 58, y0: z.y + z.h - 34, w: z.w - 82, h: z.h - 58 };
  g.X = v => g.x0 + g.w * v / QMAX; g.Y = e => g.y0 - g.h * e / Ymax;
  ctx.fillStyle = 'rgba(15,17,22,.6)'; ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.fill();
  const pasE = Ymax > 5000 ? 2000 : 1000;
  for (let v = 50; v <= QMAX; v += 50) ligne(g.X(v), g.y0, g.X(v), g.y0 - g.h, 'rgba(255,255,255,.05)', 1);
  for (let e = pasE; e <= Ymax; e += pasE) { ligne(g.x0, g.Y(e), g.x0 + g.w, g.Y(e), 'rgba(255,255,255,.05)', 1); texte(eur(e), g.x0 - 8, g.Y(e), GRIS, 11, 'right', 500); }
  fleche(g.x0, g.y0, g.x0 + g.w + 14, g.y0, '#8a8f99', 1.5); fleche(g.x0, g.y0, g.x0, g.y0 - g.h - 14, '#8a8f99', 1.5);
  for (let v = 0; v <= QMAX; v += 50) texte(String(v), g.X(v), g.y0 + 13, GRIS, 11, 'center', 500);
  texte('q (pièces)', g.x0 + g.w + 4, g.y0 + 25, OR, 12, 'right', 700); texte('euros', g.x0 + 4, g.y0 - g.h - 22, GRIS, 12, 'left', 700);
  return g;
}

function droite(g, f, q1, coul, l = 2.8, tirets = null) { ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(g.X(0), g.Y(f(0))); ctx.lineTo(g.X(q1), g.Y(f(q1))); ctx.stroke(); ctx.setLineDash([]); }
function pente(g, f, coul, dE, u) {                      // triangle de pente entre q = 50 et q = 150
  const a = entre(u, 0, 0.8), b = entre(u, 0.8, 1.6); if (a <= 0) return;
  const x1 = g.X(50), x2 = g.X(50 + 100 * a), y1 = g.Y(f(50)), y2 = g.Y(f(50) + dE * b);
  ligne(x1, y1, x2, y1, coul, 2, [5, 4]); if (a >= 1) pastille('+100 pièces', (x1 + g.X(150)) / 2, y1 + 18, coul, 12);
  if (b > 0) { fleche(g.X(150), y1, g.X(150), y2, coul, 2); if (b >= 1) pastille(`+${eur(dE)} €`, g.X(150) + 8, (y1 + y2) / 2, coul, 12, 'left'); }
}

// ---------- mise en page ----------
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const u = (t - t0) / 1000;
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);
  document.body.classList.toggle('compact', compact);
  const eqB = equation.innerHTML ? equation.getBoundingClientRect().bottom : 40;
  const yT = eqB + 14, yB = bas - 12;
  let zM, zG;
  if (portrait) { const hm = Math.min(170, (yB - yT) * 0.34); zM = { x: 6, y: yT, w: W - 12, h: hm }; zG = { x: 8, y: yT + hm + 10, w: W - 16, h: yB - yT - hm - 10 }; }
  else { const zw = compact ? W - 24 : W - 380, wm = Math.max(280, Math.min(420, zw * 0.4)); zM = { x: 12, y: yT, w: wm, h: Math.min(yB - yT, wm * 0.62) }; zM.y = yT + (yB - yT - zM.h) / 2; zG = { x: 12 + wm + 18, y: yT, w: zw - wm - 18, h: Math.min(yB - yT, (zw - wm) * 0.8) }; }
  const enMarche = Math.abs(qVoulu(u) - qVoulu(u - 0.05)) > 0.01;
  atelier(zM, t, enMarche);
  const g = graphe(zG, u);
  // zones perte / bénéfice entre les droites (étapes 3-4)
  if (etape >= 2) {
    const s = Math.min(seuil(), QMAX), qz = etape === 2 ? q : QMAX;
    const zone = (a, b, coul) => { if (b <= a) return; ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(g.X(a), g.Y(C(a))); ctx.lineTo(g.X(b), g.Y(C(b))); ctx.lineTo(g.X(b), g.Y(R(b))); ctx.lineTo(g.X(a), g.Y(R(a))); ctx.closePath(); ctx.fill(); };
    zone(0, Math.min(qz, s), 'rgba(255,74,60,.16)'); zone(s, Math.max(s, qz), 'rgba(95,211,141,.18)');
    if (qz > 40) texte('perte', g.X(Math.min(qz, s) * 0.45), (g.Y(C(Math.min(qz, s) * 0.45)) + g.Y(R(Math.min(qz, s) * 0.45))) / 2, ROUGE, 12, 'center', 700);
    if (qz > s + 40) texte('bénéfice', g.X((s + qz) / 2 + 10), (g.Y(C((s + qz) / 2 + 10)) + g.Y(R((s + qz) / 2 + 10))) / 2, VERT, 12, 'center', 700);
  }
  // droite du coût
  if (etape === 0) {
    const a = entre(u, 0.2, 1.0); fleche(g.x0 - 0.5, g.y0, g.x0 - 0.5, g.Y(Ff * a), ORANGE, 5);
    if (a >= 1 && u < 4.8) pastille('frais fixes 1200 €', g.x0 + 10, g.Y(Ff) + 22, ORANGE, 12, 'left');
    if (q > 0) { droite(g, C, q, ORANGE); point(g.X(q), g.Y(C(q)), ORANGE); }
    pente(g, C, ORANGE, 450, u - 4.9);
  } else droite(g, C, QMAX, ORANGE);
  // droite de la recette
  if (etape === 1) { if (q > 0) { droite(g, R, q, VERT); point(g.X(q), g.Y(R(q)), VERT); } pente(g, R, VERT, 1200, u - 4.9); point(g.X(0), g.Y(0), VERT, 5); }
  else if (etape >= 2) droite(g, R, QMAX, VERT);
  // étiquettes des droites
  const lab = (txt, f, coul) => { const v = QMAX * 0.93; pastille(txt, g.x0 + g.w + 6, g.Y(f(v)) + (f === R ? -20 : 20), coul, 12, 'right'); };
  if (etape > 0 || u > 4.6) lab(etape === 3 ? `C = ${fmt(c, c % 1 ? 1 : 0)} q + ${eur(Ff)}` : 'C(q) = 4,5 q + 1200', C, ORANGE);
  if (etape > 1 || (etape === 1 && u > 4.6)) lab(etape === 3 ? `R = ${fmt(p, p % 1 ? 1 : 0)} q` : 'R(q) = 12 q', R, VERT);
  // étape 3 : les deux points avancent ensemble, puis le seuil
  if (etape >= 2) {
    const s = seuil();
    if (s <= QMAX && (etape === 3 || u > 5.6)) {
      const f = etape === 3 ? 1 : entre(u, 5.6, 6.2), xs = g.X(s), ys = g.Y(R(s));
      ligne(xs, ys, xs, g.y0, `rgba(232,195,90,${f})`, 1.6, [5, 4]); ligne(g.x0, ys, xs, ys, `rgba(232,195,90,${0.5 * f})`, 1.2, [5, 4]);
      ctx.beginPath(); ctx.arc(xs, ys, 8 + (etape === 2 && u < 7 ? 6 * Math.abs(Math.sin(u * 6)) : 0), 0, 7); ctx.fillStyle = OR; ctx.fill(); ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 2; ctx.stroke();
      pastille(`seuil : ${Math.ceil(s - 1e-9)} pièces`, xs, g.y0 + 13, OR, 12);
      if (etape === 2) pastille(`${eur(R(s))} €`, g.x0 - 6, ys, OR, 11, 'right');
    }
    const qq = etape === 2 ? q : Math.min(q, QMAX);
    if (qq > 0) { ligne(g.X(qq), g.Y(C(qq)), g.X(qq), g.Y(R(qq)), R(qq) >= C(qq) ? VERT : ROUGE, 3); point(g.X(qq), g.Y(C(qq)), ORANGE, 5); point(g.X(qq), g.Y(R(qq)), VERT, 5); }
    // tableau de bord (en haut à gauche du graphique, zone toujours vide)
    const bx = g.x0 + 12, by = g.y0 - g.h + 4, b = R(qq) - C(qq);
    ctx.fillStyle = 'rgba(11,12,16,.88)'; ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(bx, by, 158, 70, 9); ctx.fill(); ctx.stroke();
    texte(`coût C`, bx + 10, by + 14, ORANGE, 12, 'left', 600); texte(`${eur(C(qq))} €`, bx + 148, by + 14, ORANGE, 13, 'right', 700);
    texte(`recette R`, bx + 10, by + 34, VERT, 12, 'left', 600); texte(`${eur(R(qq))} €`, bx + 148, by + 34, VERT, 13, 'right', 700);
    ligne(bx + 8, by + 45, bx + 150, by + 45, '#3a3f4a', 1);
    texte(`R − C`, bx + 10, by + 57, TEXTE, 12, 'left', 600); texte(`${b > 0.5 ? '+' : ''}${eur(b)} €`, bx + 148, by + 57, b < -0.5 ? ROUGE : VERT, 14, 'right', 800);
  }
}

// ---------- boucle ----------
let tPrec = performance.now();
function boucle(t) {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  const u = (t - t0) / 1000, qv = qVoulu(u);
  if (qv < q - 1) { q = qv; dernier = Math.floor(q / 10); }       // la production recommence
  q = qv;
  if (Math.floor(q / 10) > dernier) { dernier = Math.floor(q / 10); pieces.push({ t: t / 1000 }); }
  // axe des euros : s'adapte aux réglages
  YmaxCible = Math.max(4000, Math.ceil(Math.max(R(QMAX), C(QMAX)) / 1000) * 1000);
  Ymax += (YmaxCible - Ymax) * Math.min(1, dt * 4);
  majEquation(u);
  if (W && H) dessiner(t);
  requestAnimationFrame(boucle);
}
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

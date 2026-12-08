// ════════════════════════════════════════════════════════════════════════════════════════════════
// cadre2d.js — socle commun des applications 2D « Visualiser » de R1.03
// ────────────────────────────────────────────────────────────────────────────────────────────────
// Une application 2D importe ce module, décrit ses étapes et fournit une fonction de dessin :
//
//   import { C, etapes, demarrer, repere, courbe, … } from './cadre2d.js';
//   etapes(ETAPES, NOTES, quandChange);   // ETAPES = [{ txt, seq? }], NOTES = [[note, …] par étape]
//   demarrer(u => { … dessin au temps u (s) depuis le début de l'étape … });
//
// Le module fournit :
//   • le canevas plein écran (net sur les écrans haute densité), redimensionné automatiquement ;
//   • la navigation par étapes (boutons ◀ ▶ ↺ et points du gabarit) et l'encadré « À retenir » ;
//   • les sous-titres synchronisés (seq) : le texte de la légende suit l'animation, un toucher passe à la suite ;
//   • zoneLibre() : la place disponible pour dessiner entre l'équation (en haut) et les boutons (en bas) ;
//   • des outils de dessin : texte, ligne, flèche, pastille, point, panneau, repère, courbe, découpe.
// La dernière étape est toujours « À vous de jouer » : elle affiche les contrôles #jouer de l'application.
// ════════════════════════════════════════════════════════════════════════════════════════════════

// ── Petits outils ───────────────────────────────────────────────────────────────────────────────
// Nombre à la française : virgule décimale, vrai signe moins, zéro propre (pas de « −0 »)
export const fmt = (x, n = 0) => {
  const v = Math.abs(x) < 0.5 * 10 ** -n ? 0 : x;
  return (n ? v.toFixed(n) : String(Math.round(v))).replace('.', ',').replace(/^-/, '−');
};
export const lisse = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);   // 0 → 1 en douceur
export const entre = (u, a, b) => lisse((u - a) / (b - a));                // 0 avant a, 1 après b
export const OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#8a8f99', BLEU = '#4d9bff', VERT = '#5fd38d', ROUGE = '#ff4a3c', VIOLET = '#b18cff', ORANGE = '#ffa45e';
export const el = id => document.getElementById(id);

// ── Canevas ─────────────────────────────────────────────────────────────────────────────────────
// C.W, C.H : taille en pixels CSS ; le dessin interne est multiplié par DPR (max 2) pour rester net.
export const C = { ctx: null, W: 0, H: 0, DPR: 1 };
const vue = el('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
C.ctx = cv.getContext('2d');
function taille() {
  C.DPR = Math.min(2, devicePixelRatio || 1);
  C.W = vue.clientWidth; C.H = vue.clientHeight;
  cv.width = C.W * C.DPR; cv.height = C.H * C.DPR;
  cv.style.width = C.W + 'px'; cv.style.height = C.H + 'px';
}
addEventListener('resize', taille);
if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);
taille();
export const canevas = cv;

// ── Étapes et sous-titres ───────────────────────────────────────────────────────────────────────
// S.etape : étape affichée ; S.t0 : instant de son début (le temps u de l'animation part de là).
export const S = { etape: 0, t0: performance.now() };
export function temps() { return (performance.now() - S.t0) / 1000; }

// Sous-titres : une étape peut avoir seq = [[t (s), texte], …] ; la légende affiche le texte du moment,
// avec une ligne de points (●) qui montre la progression. Toucher la légende saute à la phrase suivante.
let SEQ = null, iSeq = -1;
const legendeEl = el('legende');
function majSousTitre() {
  if (!SEQ) return;
  const u = temps(); let k = 0;
  SEQ.forEach(([t], i) => { if (t <= u) k = i; });
  if (k === iSeq) return;                            // rien de neuf : on ne touche pas au DOM
  iSeq = k;
  const fil = SEQ.length > 1
    ? `<div class="fil">${SEQ.map((_, i) => i === k ? '<b>●</b>' : '●').join(' ')}${k < SEQ.length - 1 ? ' &nbsp;· touchez le texte pour passer à la suite' : ''}</div>`
    : '';
  legendeEl.innerHTML = SEQ[k][1] + fil;
  legendeEl.classList.remove('neuf'); void legendeEl.offsetWidth; legendeEl.classList.add('neuf');   // relance l'animation d'apparition
}
legendeEl.addEventListener('click', () => { if (SEQ && iSeq < SEQ.length - 1) S.t0 = performance.now() - SEQ[iSeq + 1][0] * 1000 - 50; });

// L'encadré d'équation et « À retenir » sont sortis de la pile du bas : ils se placent seuls (CSS du gabarit).
export const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);

// Met en place la navigation. quandChange(e) est appelé à chaque changement d'étape. Renvoie aller(e).
export function etapes(ETAPES, NOTES, quandChange = () => {}) {
  const legende = el('legende'), nav = el('points');
  nav.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
  const P = [...nav.children];
  function aller(e) {
    S.etape = Math.max(0, Math.min(ETAPES.length - 1, e));
    SEQ = ETAPES[S.etape].seq || null; iSeq = -1;
    if (!SEQ) legende.innerHTML = ETAPES[S.etape].txt;
    P.forEach((b, i) => b.classList.toggle('actif', i === S.etape));
    el('prec').disabled = S.etape === 0; el('suiv').disabled = S.etape === ETAPES.length - 1;
    S.t0 = performance.now();
    // « À retenir » cumule les notes des étapes vues ; celles de l'étape en cours sont mises en valeur
    retenir.innerHTML = `<div class="titre">📌 À retenir</div>` +
      NOTES.slice(0, S.etape + 1).map((g, k) => g.map(n => `<div class="rnote${k === S.etape ? ' neuve' : ''}">${n}</div>`).join('')).join('');
    el('jouer').style.display = S.etape === ETAPES.length - 1 ? 'flex' : 'none';
    quandChange(S.etape);
    majSousTitre();
  }
  el('prec').onclick = () => aller(S.etape - 1);
  el('suiv').onclick = () => aller(S.etape + 1);
  el('rejouer').onclick = () => aller(0);
  P.forEach((b, i) => b.onclick = () => aller(i));
  retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));   // petits écrans : déplier / replier
  document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
  window.__aller = aller;                           // utilisé par les tests automatiques
  return aller;
}
export function majEquation(h) { if (equation.innerHTML !== h) equation.innerHTML = h; }   // évite de réécrire le DOM à chaque image

// ── Place disponible pour le dessin ─────────────────────────────────────────────────────────────
// Sous l'équation, au-dessus des boutons ; à gauche de « À retenir » sur grand écran en paysage.
// « compact » (paysage peu haut ou étroit) : « À retenir » se replie en pastille en haut à droite.
export function zoneLibre() {
  const { W, H } = C, portrait = W < H, compact = !portrait && (W < 1100 || H < 700);
  document.body.classList.toggle('compact', compact);
  const yT = (equation.innerHTML ? equation.getBoundingClientRect().bottom : 40) + 12;
  const yB = el('bas').getBoundingClientRect().top - 10;
  const droite = portrait || compact ? W - 8 : W - 370;
  return { x: 8, y: yT, w: droite - 8, h: Math.max(80, yB - yT), portrait, compact };
}

// ── Outils de dessin (coordonnées en pixels CSS) ────────────────────────────────────────────────
const POLICE = '"Segoe UI", system-ui, sans-serif';
export function texte(t, px, py, c = TEXTE, taille = 14, al = 'center', gras = 600, police = POLICE) {
  const x = C.ctx; x.fillStyle = c; x.font = `${gras} ${taille}px ${police}`; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(t, px, py);
}
export function ligne(x1, y1, x2, y2, c, l = 1, tirets = null) {
  const x = C.ctx; x.strokeStyle = c; x.lineWidth = l; x.setLineDash(tirets || []);
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); x.setLineDash([]);
}
export function fleche(x1, y1, x2, y2, c, l = 2) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return;
  const x = C.ctx, t = Math.atan2(y2 - y1, x2 - x1), tl = Math.min(10, L * 0.45);   // pointe ≤ 10 px et jamais plus longue que la flèche
  ligne(x1, y1, x2 - tl * 0.7 * Math.cos(t), y2 - tl * 0.7 * Math.sin(t), c, l);
  x.fillStyle = c; x.beginPath(); x.moveTo(x2, y2);
  x.lineTo(x2 - tl * Math.cos(t - 0.42), y2 - tl * Math.sin(t - 0.42));
  x.lineTo(x2 - tl * Math.cos(t + 0.42), y2 - tl * Math.sin(t + 0.42)); x.fill();
}
// Étiquette encadrée, toujours entièrement dans l'écran
export function pastille(t, px, py, c, taille = 12, al = 'center') {
  const x = C.ctx; x.font = `700 ${taille}px ${POLICE}`;
  const w = x.measureText(t).width + 14;
  const bx = Math.max(4, Math.min(C.W - w - 4, al === 'left' ? px : al === 'right' ? px - w : px - w / 2));
  x.fillStyle = 'rgba(11,12,16,.9)'; x.strokeStyle = c; x.lineWidth = 1.2;
  x.beginPath(); x.roundRect(bx, py - 11, w, 22, 7); x.fill(); x.stroke();
  texte(t, bx + w / 2, py, c, taille, 'center', 700);
}
export function point(px, py, c, r = 6) {
  const x = C.ctx; x.beginPath(); x.arc(px, py, Math.max(0, r), 0, Math.PI * 2);
  x.fillStyle = c; x.fill(); x.strokeStyle = '#0b0c10'; x.lineWidth = 2; x.stroke();
}
export function panneau(z, r = 10, fond = 'rgba(15,17,22,.6)') {   // fond sombre d'une zone z = { x, y, w, h }
  const x = C.ctx; x.fillStyle = fond; x.beginPath(); x.roundRect(z.x, z.y, Math.max(0, z.w), Math.max(0, z.h), r); x.fill();
}

// Repère orthogonal dans la zone z pour [x1, x2] × [y1, y2] (egal : même échelle sur les deux axes).
// Renvoie g : g.X(x), g.Y(y) convertissent en pixels ; g.x1…g.y2 sont les bornes réellement visibles.
export function repere(z, x1, x2, y1, y2, { pasX = 1, pasY = 1, nomX = 'x', nomY = 'y', marge = 26, egal = false, graduer = true } = {}) {
  let sx = (z.w - 2 * marge) / (x2 - x1), sy = (z.h - 2 * marge) / (y2 - y1);
  if (egal) { const s = Math.min(sx, sy); sx = sy = s; }
  const cx = z.x + z.w / 2 - sx * (x1 + x2) / 2, cy = z.y + z.h / 2 + sy * (y1 + y2) / 2;
  const g = { X: x => cx + sx * x, Y: y => cy - sy * y, sx, sy,
              x1: (z.x + 4 - cx) / sx, x2: (z.x + z.w - 4 - cx) / sx, y1: (cy - z.y - z.h + 4) / sy, y2: (cy - z.y - 4) / sy };
  panneau(z);
  const ctx = C.ctx; ctx.save(); ctx.beginPath(); ctx.rect(z.x, z.y, z.w, z.h); ctx.clip();
  if (graduer) {                                     // quadrillage léger
    for (let x = Math.ceil(g.x1 / pasX) * pasX; x <= g.x2; x += pasX) ligne(g.X(x), z.y, g.X(x), z.y + z.h, 'rgba(255,255,255,.06)', 1);
    for (let y = Math.ceil(g.y1 / pasY) * pasY; y <= g.y2; y += pasY) ligne(z.x, g.Y(y), z.x + z.w, g.Y(y), 'rgba(255,255,255,.06)', 1);
  }
  // axes, ramenés au bord de la zone si l'origine n'est pas visible
  const y0 = Math.max(z.y + 10, Math.min(z.y + z.h - 10, g.Y(0))), x0 = Math.max(z.x + 10, Math.min(z.x + z.w - 10, g.X(0)));
  fleche(z.x + 4, y0, z.x + z.w - 6, y0, GRIS, 1.3); fleche(x0, z.y + z.h - 4, x0, z.y + 6, GRIS, 1.3);
  if (graduer) {                                     // graduations (une décimale si le pas n'est pas entier)
    const nb = (v, pas) => Math.abs(v) < 1e-9 ? '' : fmt(v, Math.abs(pas - Math.round(pas)) > 1e-9 ? 1 : 0);
    for (let x = Math.ceil(g.x1 / pasX) * pasX; x <= g.x2 - pasX * 0.3; x += pasX) { const t = nb(x, pasX); if (t) texte(t, g.X(x), y0 + 11, GRIS, 10.5, 'center', 500); }
    for (let y = Math.ceil(g.y1 / pasY) * pasY; y <= g.y2 - pasY * 0.3; y += pasY) { const t = nb(y, pasY); if (t) texte(t, x0 - 6, g.Y(y), GRIS, 10.5, 'right', 500); }
  }
  texte(nomX, z.x + z.w - 10, y0 - 12, GRIS, 12, 'right', 700); texte(nomY, x0 + 8, z.y + 14, GRIS, 12, 'left', 700);
  ctx.restore();
  return g;
}
// Courbe de fn sur [x1, x2] (n segments) ; les valeurs non définies ou hors de portée coupent le tracé.
export function courbe(g, fn, x1, x2, c, l = 2.6, tirets = null, n = 240) {
  const ctx = C.ctx; ctx.strokeStyle = c; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath();
  let leve = true;
  for (let i = 0; i <= n; i++) {
    const x = x1 + (x2 - x1) * i / n, y = fn(x);
    if (!isFinite(y) || Math.abs(g.Y(y)) > 1e5) { leve = true; continue; }
    ctx[leve ? 'moveTo' : 'lineTo'](g.X(x), g.Y(y)); leve = false;
  }
  ctx.stroke(); ctx.setLineDash([]);
}
export function clip(z, fn) { const ctx = C.ctx; ctx.save(); ctx.beginPath(); ctx.rect(z.x, z.y, z.w, z.h); ctx.clip(); fn(); ctx.restore(); }

// Boucle d'animation : efface puis appelle dessiner(u) à chaque image (u = temps depuis le début de l'étape)
export function demarrer(dessiner) {
  function boucle() {
    majSousTitre();
    const { ctx, DPR, W, H } = C;
    if (W && H) { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H); dessiner(temps()); }
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}

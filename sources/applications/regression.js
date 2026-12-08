// R1.03 · Chapitre V — Visualiser : la droite des moindres carrés (régression linéaire), version 2D
const fmt = (x, n = 0) => { const v = Math.abs(x) < 0.5 * 10 ** -n ? 0 : x; return (n ? v.toFixed(n) : String(Math.round(v))).replace('.', ',').replace(/^-/, '−'); };
const lisse = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const entre = (u, a, b) => lisse((u - a) / (b - a));
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
const OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#8a8f99', BLEU = '#4d9bff', VERT = '#5fd38d', ROUGE = '#ff4a3c', VIOLET = '#b48cff';
const el = id => document.getElementById(id);

// ---------- canevas ----------
const vue = el('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function taille() { DPR = Math.min(2, devicePixelRatio || 1); W = vue.clientWidth; H = vue.clientHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);

// ---------- données (cahier d'entraînement, chapitre V : allongement d'un ressort) ----------
const X = [1, 2, 3, 4, 5], Y0 = [2.1, 3.9, 6.2, 7.8, 10.0];
let Y = [...Y0];
function stats() {
  const n = X.length, mx = X.reduce((a, b) => a + b) / n, my = Y.reduce((a, b) => a + b) / n;
  const vx = X.reduce((s, x) => s + (x - mx) ** 2, 0) / n, vy = Y.reduce((s, y) => s + (y - my) ** 2, 0) / n;
  const cov = X.reduce((s, x, i) => s + (x - mx) * (Y[i] - my), 0) / n, a = cov / vx;
  return { mx, my, vx, vy, cov, a, b: my - a * mx, r: vy > 0 ? cov / Math.sqrt(vx * vy) : 0 };
}
const somme = (a, b) => X.reduce((s, x, i) => s + (Y[i] - (a * x + b)) ** 2, 0);

// ---------- état ----------
let etape = 0, t0 = performance.now(), estime = false, tEst = 0, prise = -1;
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);
const NOTES = [[
  "Une <b>série double</b> (xᵢ ; yᵢ) se représente par un <b>nuage de points</b>. Son <b>point moyen</b> est G(x̄ ; ȳ).",
], [
  "La <b>droite des moindres carrés</b> rend minimale la somme des <b>carrés des écarts verticaux</b> S = Σ (yᵢ − a xᵢ − b)².",
  "Elle passe par G, avec <b>a = cov(x, y) / V(x)</b> et <b>b = ȳ − a x̄</b>.",
  "Le coefficient de corrélation <b>r = cov(x, y) / (σ<sub>x</sub> σ<sub>y</sub>)</b> est compris entre −1 et 1 : plus |r| est proche de 1, plus les points sont alignés.",
], [
  "On n'utilise la droite que <b>dans le domaine des mesures</b> (interpolation) : extrapoler loin des points est risqué.",
]];
const ETAPES = [
  { txt: "On charge un ressort de 1 à 5 kg et on mesure son <b>allongement</b> : chaque mesure devient un point. Puis on place le <b>point moyen</b> G." },
  { txt: "Une droite tourne autour de G. Pour chaque point, l'écart est dessiné comme un <b>carré</b> : la meilleure droite est celle dont la <b>somme des carrés</b> est la plus petite." },
  { txt: "<b>À vous de jouer</b> : faites glisser une mesure et regardez la droite, la somme des carrés et r réagir." },
];
const legende = el('legende'), nav = el('points');
nav.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...nav.children];
function aller(e) {
  etape = Math.max(0, Math.min(ETAPES.length - 1, e));
  legende.innerHTML = ETAPES[etape].txt;
  P.forEach((b, i) => b.classList.toggle('actif', i === etape));
  el('prec').disabled = etape === 0; el('suiv').disabled = etape === ETAPES.length - 1;
  t0 = performance.now(); estime = false;
  if (etape < 2) Y = [...Y0];
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + NOTES.slice(0, etape + 1).map((g, k) => g.map(n => `<div class="rnote${k === etape ? ' neuve' : ''}">${n}</div>`).join('')).join('');
  el('jouer').style.display = etape === 2 ? 'flex' : 'none';
}
el('prec').onclick = () => aller(etape - 1);
el('suiv').onclick = () => aller(etape + 1);
el('rejouer').onclick = () => aller(0);
P.forEach((b, i) => b.onclick = () => aller(i));
retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));
el('estimer').onclick = () => { estime = true; tEst = performance.now(); };
el('raz').onclick = () => { Y = [...Y0]; estime = false; };

// ---------- pente de la droite qui tourne (étape 2) ----------
const S0 = stats();
function penteEtape2(u) {
  if (u < 0.6) return S0.a + 1.6;
  if (u < 8.6) { const s = u - 0.6; return S0.a + 1.6 * Math.cos(1.25 * s) * Math.exp(-0.32 * s); }
  return S0.a;
}

// ---------- équation ----------
function majEquation(u) {
  let h = '';
  const s = stats();
  if (etape === 0) h = u < 3.6 ? `<div class="eq">mesure : x = <span style="color:${OR}">${Math.min(5, Math.max(1, Math.floor((u - 0.4) / 0.6) + 1))} kg</span> ⟶ y = <span style="color:${BLEU}">${fmt(Y[Math.min(4, Math.max(0, Math.floor((u - 0.4) / 0.6)))], 1)} mm</span></div><div class="sous">chaque mesure devient un point (x ; y)</div>`
    : `<div class="eq">G( x̄ ; ȳ ) = G( <span style="color:${OR}">3</span> ; <span style="color:${BLEU}">6</span> )</div><div class="sous">x̄ = (1 + 2 + 3 + 4 + 5) / 5 = 3 · ȳ = 30 / 5 = 6</div>`;
  if (etape === 1) {
    const a = penteEtape2(u), b = s.my - a * s.mx;
    h = u < 8.8 ? `<div class="eq">droite par G : y = <span style="color:${VIOLET}">${fmt(a, 2)}</span> x ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}</div><div class="sous">somme des carrés S = <b style="color:${VIOLET}">${fmt(somme(a, b), 2)}</b> mm² : on cherche la plus petite</div>`
      : `<div class="eq">a = cov / V(x) = 3,94 / 2 = <span style="color:${VERT}">1,97</span> &nbsp;·&nbsp; y = 1,97 x + 0,09</div><div class="sous">S minimale = <b>${fmt(somme(s.a, s.b), 2)}</b> mm² · r ≈ <b style="color:${VERT}">${fmt(s.r, 3)}</b> : points très bien alignés</div>`;
  }
  if (etape === 2) h = estime ? `<div class="eq">y(3,5) = ${fmt(s.a, 2)} × 3,5 ${s.b < 0 ? '−' : '+'} ${fmt(Math.abs(s.b), 2)} ≈ <span style="color:${OR}">${fmt(s.a * 3.5 + s.b, 2)} mm</span></div><div class="sous">estimation <b>dans</b> le domaine des mesures (1 à 5 kg) : interpolation</div>`
    : `<div class="eq">y = <span style="color:${VERT}">${fmt(s.a, 2)}</span> x ${s.b < 0 ? '−' : '+'} ${fmt(Math.abs(s.b), 2)} &nbsp;·&nbsp; r = <span style="color:${Math.abs(s.r) >= 0.95 ? VERT : ROUGE}">${fmt(s.r, 3)}</span></div><div class="sous">somme des carrés S = <b>${fmt(somme(s.a, s.b), 2)}</b> mm² ${Math.abs(s.r) < 0.95 ? '· points <b>mal alignés</b> : ajustement douteux' : ''}</div>`;
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- outils de dessin ----------
function texte(t, px, py, c = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = c; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function ligne(x1, y1, x2, y2, c, l = 1, tirets = null) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function fleche(x1, y1, x2, y2, c, l = 1.4) { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return; const t = Math.atan2(y2 - y1, x2 - x1), tl = Math.min(9, L * 0.45); ligne(x1, y1, x2 - tl * 0.7 * Math.cos(t), y2 - tl * 0.7 * Math.sin(t), c, l); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - tl * Math.cos(t - 0.42), y2 - tl * Math.sin(t - 0.42)); ctx.lineTo(x2 - tl * Math.cos(t + 0.42), y2 - tl * Math.sin(t + 0.42)); ctx.fill(); }
function pastille(t, px, py, c, taille = 12, al = 'center') { ctx.font = `700 ${taille}px "Segoe UI", system-ui, sans-serif`; const w = ctx.measureText(t).width + 14, x = Math.max(4, Math.min(W - w - 4, al === 'left' ? px : al === 'right' ? px - w : px - w / 2)); ctx.fillStyle = 'rgba(11,12,16,.92)'; ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, py - 11, w, 22, 7); ctx.fill(); ctx.stroke(); texte(t, x + w / 2, py, c, taille, 'center', 700); }
function point(px, py, c, r = 6) { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 2; ctx.stroke(); }

let G = null;                                                   // repère courant (pour le glisser-déposer)
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const u = (t - t0) / 1000, s = stats();
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);
  document.body.classList.toggle('compact', compact);
  const eqB = equation.innerHTML ? equation.getBoundingClientRect().bottom : 40;
  const zw = portrait || compact ? W - 20 : W - 380, yT = eqB + 12, yB = bas - 10;
  let zG, zT;
  if (portrait) { const ht = 150; zG = { x: 10, y: yT, w: zw, h: yB - yT - ht - 10 }; zT = { x: 10, y: yB - ht, w: zw, h: ht }; }
  else { const wt = Math.max(190, zw * 0.27); zG = { x: 10, y: yT, w: zw - wt - 14, h: yB - yT }; zT = { x: 10 + zG.w + 14, y: yT, w: wt, h: yB - yT }; }
  // repère : x de 0 à 6 kg, y de 0 à 13 mm
  const g = { x0: zG.x + 46, y0: zG.y + zG.h - 34, x1: zG.x + zG.w - 16, y1: zG.y + 18 };
  g.X = x => g.x0 + (g.x1 - g.x0) * x / 6; g.Y = y => g.y0 - (g.y0 - g.y1) * y / 13; g.iy = py => (g.y0 - py) / (g.y0 - g.y1) * 13;
  G = g;
  ctx.fillStyle = 'rgba(15,17,22,.6)'; ctx.beginPath(); ctx.roundRect(zG.x, zG.y, zG.w, zG.h, 10); ctx.fill();
  for (let x = 1; x <= 6; x++) { ligne(g.X(x), g.y0, g.X(x), g.y1, 'rgba(255,255,255,.05)'); texte(String(x), g.X(x), g.y0 + 13, GRIS, 11, 'center', 500); }
  for (let y = 2; y <= 12; y += 2) { ligne(g.x0, g.Y(y), g.x1, g.Y(y), 'rgba(255,255,255,.05)'); texte(String(y), g.x0 - 7, g.Y(y), GRIS, 11, 'right', 500); }
  fleche(g.x0, g.y0, g.x1 + 8, g.y0, '#8a8f99'); fleche(g.x0, g.y0, g.x0, g.y1 - 6, '#8a8f99');
  texte('charge x (kg)', g.x1, g.y0 + 27, OR, 11.5, 'right', 700); texte('allongement y (mm)', g.x0 + 6, g.y1 - 2, BLEU, 11.5, 'left', 700);
  // la droite courante et ses carrés
  let a = null, b = null;
  if (etape === 1) { a = penteEtape2(u); b = s.my - a * s.mx; }
  if (etape === 2) { a = s.a; b = s.b; }
  if (a !== null) {
    const ok = etape === 2 || u >= 8.6, c = ok ? VERT : VIOLET;
    ctx.save(); ctx.beginPath(); ctx.rect(g.x0, g.y1, g.x1 - g.x0, g.y0 - g.y1); ctx.clip();
    // carrés des écarts verticaux (côté = |écart|, à l'échelle de l'axe y)
    X.forEach((x, i) => {
      const yd = a * x + b, e = Y[i] - yd, cote = Math.abs(g.Y(Y[i]) - g.Y(yd));
      const px = g.X(x), sens = i % 2 ? -1 : 1;
      ctx.fillStyle = ok ? 'rgba(95,211,141,.22)' : 'rgba(180,140,255,.24)'; ctx.strokeStyle = ok ? 'rgba(95,211,141,.8)' : 'rgba(180,140,255,.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.rect(sens > 0 ? px : px - cote, Math.min(g.Y(Y[i]), g.Y(yd)), cote, cote); ctx.fill(); ctx.stroke();
      ligne(px, g.Y(Y[i]), px, g.Y(yd), c, 1.6);
    });
    ligne(g.X(0), g.Y(b), g.X(6), g.Y(a * 6 + b), c, 2.8);
    ctx.restore();
    if (ok) pastille(`y = ${fmt(a, 2)} x ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}`, g.X(5.2), g.Y(a * 5.2 + b) + 26, VERT, 12);
  }
  // les points de mesure (étape 1 : ils se posent un à un)
  X.forEach((x, i) => {
    const k = etape === 0 ? entre(u, 0.4 + 0.6 * i, 0.4 + 0.6 * i + 0.45) : 1; if (k <= 0) return;
    const px = g.X(x), py = g.Y(Y[i]) - (1 - k) * 40;
    ctx.globalAlpha = k; point(px, py, prise === i ? OR : TEXTE, prise === i ? 8 : 6.5); ctx.globalAlpha = 1;
    if (etape === 2 && Math.abs(Y[i] - Y0[i]) > 0.05) { ligne(px, g.Y(Y0[i]), px, py, 'rgba(232,195,90,.4)', 1, [3, 3]); point(px, g.Y(Y0[i]), 'rgba(138,143,153,.6)', 3.5); }
  });
  // point moyen G
  const kG = etape === 0 ? entre(u, 3.6, 4.4) : 1;
  if (kG > 0) { ctx.globalAlpha = kG; ligne(g.X(s.mx), g.y0, g.X(s.mx), g.Y(s.my), 'rgba(232,195,90,.5)', 1.2, [4, 4]); ligne(g.x0, g.Y(s.my), g.X(s.mx), g.Y(s.my), 'rgba(77,155,255,.5)', 1.2, [4, 4]); ctx.beginPath(); ctx.moveTo(g.X(s.mx), g.Y(s.my) - 9); ctx.lineTo(g.X(s.mx) + 9, g.Y(s.my)); ctx.lineTo(g.X(s.mx), g.Y(s.my) + 9); ctx.lineTo(g.X(s.mx) - 9, g.Y(s.my)); ctx.closePath(); ctx.fillStyle = OR; ctx.fill(); pastille(`G(${fmt(s.mx, 1).replace(',0', '')} ; ${fmt(s.my, 2).replace(',00', '')})`, g.X(s.mx) - 14, g.Y(s.my) - 22, OR, 11.5, 'right'); ctx.globalAlpha = 1; }
  // estimation à 3,5 kg (étape 3)
  if (etape === 2 && estime) { const k = entre((performance.now() - tEst) / 1000, 0, 1), ye = s.a * 3.5 + s.b; ligne(g.X(3.5), g.y0, g.X(3.5), g.y0 + (g.Y(ye) - g.y0) * k, OR, 1.8, [5, 4]); if (k >= 1) { ligne(g.X(3.5), g.Y(ye), g.x0, g.Y(ye), OR, 1.8, [5, 4]); point(g.X(3.5), g.Y(ye), OR, 6); pastille(`${fmt(ye, 2)} mm`, g.x0 + 4, g.Y(ye) - 16, OR, 11.5, 'left'); } }
  // panneau de droite : tableau des mesures et jauge de la somme des carrés
  tableau(zT, u, s, a, b);
}
function tableau(z, u, s, a, b) {
  ctx.fillStyle = 'rgba(15,17,22,.88)'; ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.fill(); ctx.stroke();
  const portrait = W < H, wt = portrait ? z.w * 0.5 : z.w, lh = Math.min(26, (portrait ? z.h : z.h * 0.45) / 7.2);
  texte('x (kg)', z.x + wt * 0.3, z.y + 18, OR, 12, 'center', 700); texte('y (mm)', z.x + wt * 0.72, z.y + 18, BLEU, 12, 'center', 700);
  ligne(z.x + 10, z.y + 30, z.x + wt - 10, z.y + 30, '#3a3f4a');
  X.forEach((x, i) => { const k = etape === 0 ? entre(u, 0.4 + 0.6 * i, 0.4 + 0.6 * i + 0.3) : 1; if (k <= 0) return; ctx.globalAlpha = k; const yy = z.y + 30 + lh * (i + 0.7); texte(String(x), z.x + wt * 0.3, yy, TEXTE, 13); texte(fmt(Y[i], 1), z.x + wt * 0.72, yy, Math.abs(Y[i] - Y0[i]) > 0.05 ? OR : TEXTE, 13, 'center', 700); ctx.globalAlpha = 1; });
  // jauge S
  if (a === null) return;
  const jx = portrait ? z.x + wt + 20 : z.x + 18, jy = portrait ? z.y + 14 : z.y + 30 + lh * 5.6 + 20, jw = portrait ? z.w - wt - 40 : z.w - 36, jh = portrait ? z.h - 46 : z.h - (jy - z.y) - 40;
  const S = somme(a, b), Smin = somme(s.a, s.b), Smax = Math.max(12, Smin * 1.6);
  texte('somme des carrés S', jx + jw / 2, jy, VIOLET, 12, 'center', 700);
  const bx = jx + jw / 2 - 22, by = jy + 14, bh = jh - 20;
  ctx.fillStyle = '#1b1d22'; ctx.beginPath(); ctx.roundRect(bx, by, 44, bh, 8); ctx.fill();
  const hS = bh * Math.min(1, S / Smax), ok = Math.abs(S - Smin) < 0.02;
  ctx.fillStyle = ok ? VERT : VIOLET; ctx.beginPath(); ctx.roundRect(bx + 4, by + bh - hS - 2, 36, Math.max(2, hS), 6); ctx.fill();
  const ym = by + bh - bh * Math.min(1, Smin / Smax) - 2; ligne(bx - 8, ym, bx + 52, ym, VERT, 1.6, [4, 3]); texte('min', bx + 56, ym, VERT, 11, 'left', 700);
  texte(`${fmt(S, 2)} mm²`, jx + jw / 2, by + bh + 14, ok ? VERT : VIOLET, 13, 'center', 800);
}

// ---------- glisser une mesure (étape 3) ----------
cv.addEventListener('pointerdown', e => {
  if (etape !== 2 || !G) return; const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
  let best = -1, dmin = 26; X.forEach((x, i) => { const d = Math.hypot(G.X(x) - px, G.Y(Y[i]) - py); if (d < dmin) { dmin = d; best = i; } });
  if (best >= 0) { prise = best; estime = false; cv.setPointerCapture(e.pointerId); e.preventDefault(); }
});
cv.addEventListener('pointermove', e => { if (prise < 0) return; const r = cv.getBoundingClientRect(); Y[prise] = Math.round(Math.max(0, Math.min(13, G.iy(e.clientY - r.top))) * 10) / 10; });
const lacher = () => { prise = -1; };
cv.addEventListener('pointerup', lacher); cv.addEventListener('pointercancel', lacher);
cv.style.touchAction = 'none';

function boucle(t) { const u = (t - t0) / 1000; majEquation(u); if (W && H) dessiner(t); requestAnimationFrame(boucle); }
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller; window.__G = () => G; window.__Y = Y;

// R1.03 · Chapitre III — Visualiser : le jet de la buse (fonction du second degré), version 2D
const fmt = (x, n = 0) => (n ? x.toFixed(n) : String(Math.round(x))).replace('.', ',').replace(/^-/, '−');
const lisse = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const entre = (u, a, b) => lisse((u - a) / (b - a));
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
const OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#8a8f99', ORANGE = '#ff8a3c', BLEU = '#4d9bff', VERT = '#5fd38d', ROUGE = '#ff4a3c', VIOLET = '#b48cff';
const el = id => document.getElementById(id);
const G = 9.81;

// ---------- canevas ----------
const vue = el('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function taille() { DPR = Math.min(2, devicePixelRatio || 1); W = vue.clientWidth; H = vue.clientHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);

// ---------- modèle (cours, chapitre III, application « trajectoire d'un jet de fluide ») ----------
let v = 10, th = 45, h = 1;                                  // vitesse (m/s), angle (°), hauteur de la buse (m)
function coefs() { const r = th * Math.PI / 180; return { a: -G / (2 * v * v * Math.cos(r) ** 2), b: Math.tan(r), c: h }; }
const f = (x, k = coefs()) => k.a * x * x + k.b * x + k.c;
function carac(k = coefs()) {                                // sommet, discriminant, racines
  const al = -k.b / (2 * k.a), be = f(al, k), D = k.b * k.b - 4 * k.a * k.c;
  const r1 = (-k.b - Math.sqrt(D)) / (2 * k.a), r2 = (-k.b + Math.sqrt(D)) / (2 * k.a);
  return { al, be, D, xp: Math.max(r1, r2), xn: Math.min(r1, r2) };
}

// ---------- état ----------
let etape = 0, t0 = performance.now();
let gouttes = [], eclats = [], tEmis = 0;
let vue2 = { xmin: -1.5, xmax: 12.5, ymin: -1.2, ymax: 4.4 }, cible = { ...vue2 };
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);

const NOTES = [[
  "Une fonction du <b>second degré</b> s'écrit f(x) = ax² + bx + c avec a ≠ 0. Sa courbe est une <b>parabole</b>, tournée vers le bas si a < 0, vers le haut si a > 0.",
  "c = f(0) est l'ordonnée à l'origine : ici, la hauteur de la buse.",
], [
  "Le <b>sommet</b> est S(α ; β) avec α = −b / (2a) et β = f(α). Si a < 0, c'est un <b>maximum</b>. La droite x = α est l'axe de symétrie.",
  "Les <b>racines</b> (f(x) = 0) dépendent de Δ = b² − 4ac. Si Δ > 0 : deux racines x = (−b ± √Δ) / (2a). Ici, seule la racine positive a un sens physique.",
], [
  "<b>Forme canonique</b> : f(x) = a(x − α)² + β. C'est la parabole y = ax², translatée de α horizontalement puis de β verticalement.",
], [
  "Modèle sans frottement de l'air. Pour une buse posée au sol (h = 0), la portée est maximale à 45°.",
]];
const ETAPES = [
  { txt: "Un jet de liquide sort d'une buse placée à <b>1 m</b> du sol, à 10 m/s et 45°. Sa trajectoire est une <b>parabole</b>." },
  { txt: "Le <b>sommet</b> donne la hauteur maximale du jet, puis la <b>racine positive</b> donne sa <b>portée</b> : l'endroit où il touche le sol." },
  { txt: "La <b>forme canonique</b> : la parabole de référence y = ax² glisse de α vers la droite, puis de β vers le haut, et retombe exactement sur le jet." },
  { txt: "<b>À vous de jouer</b> : réglez la vitesse, l'angle et la hauteur de la buse. Le sommet et la portée se recalculent." },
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
  if (etape < 3) { v = 10; th = 45; h = 1; }
  if (etape === 0) { gouttes = []; eclats = []; }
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
const iV = el('iV'), iT = el('iT'), iH = el('iH');
function synchro() { iV.value = v; iT.value = th; iH.value = h; el('vV').textContent = fmt(v, v % 1 ? 1 : 0) + ' m/s'; el('vT').textContent = th + '°'; el('vH').textContent = fmt(h, 1) + ' m'; }
iV.oninput = () => { v = +iV.value; synchro(); };
iT.oninput = () => { th = +iT.value; synchro(); };
iH.oninput = () => { h = +iH.value; synchro(); };

// ---------- équation (en haut) ----------
const n2 = x => fmt(x, 2), n4 = x => fmt(x, 4);
function majEquation(u) {
  const k = coefs(), s = carac(k);
  let H_ = '';
  if (etape === 0) H_ = `<div class="eq">y = <span style="color:${OR}">1</span> + x <span style="color:${BLEU}">− 0,0981</span> x²</div><div class="sous">a = −0,0981 < 0 : parabole tournée <b>vers le bas</b> · c = 1 m : la hauteur de la buse</div>`;
  if (etape === 1) H_ = u < 3.6
    ? `<div class="eq">α = −b / (2a) = −1 / (2 × (−0,0981)) ≈ <span style="color:${VERT}">5,10 m</span></div><div class="sous">β = y(α) ≈ <b style="color:${VERT}">3,55 m</b> : la hauteur maximale du jet</div>`
    : `<div class="eq">Δ = 1² − 4 × (−0,0981) × 1 ≈ 1,392 &nbsp;⟹&nbsp; x = (−1 − √Δ) / (2a) ≈ <span style="color:${ROUGE}">11,1 m</span></div><div class="sous">la <b>portée</b> du jet ; l'autre racine, x ≈ −0,92 m, est hors du domaine physique</div>`;
  if (etape === 2) {
    const A = 5.097 * entre(u, 0.8, 2.3), B = 3.548 * entre(u, 2.6, 4.1);
    H_ = `<div class="eq">y = −0,0981 (x − <span style="color:${VERT}">${n2(A)}</span>)² + <span style="color:${VERT}">${n2(B)}</span></div><div class="sous">${u < 0.8 ? 'parabole de référence y = −0,0981 x²' : u < 2.6 ? 'translation horizontale de α' : u < 4.2 ? 'puis translation verticale de β' : 'la forme canonique décrit <b>le même jet</b> ✓'}</div>`;
  }
  if (etape === 3) H_ = `<div class="eq">y = ${n2(k.c).replace(',00', '')} + ${n2(k.b)} x − ${n4(-k.a)} x²</div><div class="sous">sommet S( <b style="color:${VERT}">${n2(s.al)}</b> ; <b style="color:${VERT}">${n2(s.be)}</b> ) · portée <b style="color:${ROUGE}">${fmt(s.xp, 1)} m</b></div>`;
  if (equation.innerHTML !== H_) equation.innerHTML = H_;
}

// ---------- outils de dessin ----------
function texte(t, px, py, coul = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = coul; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function ligne(x1, y1, x2, y2, coul, l = 1, tirets = null) { ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function fleche(x1, y1, x2, y2, coul, l = 2) { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return; const t = Math.atan2(y2 - y1, x2 - x1), tl = Math.min(10, L * 0.45); ligne(x1, y1, x2 - tl * 0.7 * Math.cos(t), y2 - tl * 0.7 * Math.sin(t), coul, l); ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - tl * Math.cos(t - 0.42), y2 - tl * Math.sin(t - 0.42)); ctx.lineTo(x2 - tl * Math.cos(t + 0.42), y2 - tl * Math.sin(t + 0.42)); ctx.fill(); }
function pastille(t, px, py, coul, taille = 13, al = 'center') { ctx.font = `700 ${taille}px "Segoe UI", system-ui, sans-serif`; const w = ctx.measureText(t).width + 14, x = Math.max(4, Math.min(W - w - 4, al === 'left' ? px : al === 'right' ? px - w : px - w / 2)); ctx.fillStyle = 'rgba(11,12,16,.9)'; ctx.strokeStyle = coul; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, py - 11, w, 22, 7); ctx.fill(); ctx.stroke(); texte(t, x + w / 2, py, coul, taille, 'center', 700); }
function point(px, py, coul, r = 6) { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fillStyle = coul; ctx.fill(); ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 2; ctx.stroke(); }
function courbe(g, fn, x1, x2, coul, l = 2.6, tirets = null) { if (x2 <= x1) return; ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); const n = 80; for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n; ctx[i ? 'lineTo' : 'moveTo'](g.X(x), g.Y(fn(x))); } ctx.stroke(); ctx.setLineDash([]); }

// ---------- la scène = le repère (1 graduation = 1 m) ----------
function repere(z) {
  const g = { x0: z.x, y0: z.y, w: z.w, h: z.h };
  g.X = x => z.x + z.w * (x - vue2.xmin) / (vue2.xmax - vue2.xmin);
  g.Y = y => z.y + z.h * (1 - (y - vue2.ymin) / (vue2.ymax - vue2.ymin));
  // ciel et sol
  ctx.fillStyle = 'rgba(15,17,22,.6)'; ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.fill();
  const ys = g.Y(0);
  const gs = ctx.createLinearGradient(0, ys, 0, z.y + z.h); gs.addColorStop(0, '#2a2d33'); gs.addColorStop(1, '#16181c');
  ctx.save(); ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.clip();
  ctx.fillStyle = gs; ctx.fillRect(z.x, ys, z.w, z.y + z.h - ys);
  const pasX = (vue2.xmax - vue2.xmin) > 20 ? 2 : 1;
  for (let x = Math.ceil(vue2.xmin); x <= vue2.xmax; x += 1) ligne(g.X(x), z.y, g.X(x), ys, 'rgba(255,255,255,.045)', 1);
  for (let y = 1; y <= vue2.ymax; y += 1) ligne(z.x, g.Y(y), z.x + z.w, g.Y(y), 'rgba(255,255,255,.045)', 1);
  ligne(z.x, ys, z.x + z.w, ys, '#6e737d', 2);
  for (let x = Math.ceil(vue2.xmin); x <= vue2.xmax; x += pasX) { ligne(g.X(x), ys, g.X(x), ys + (x % 5 ? 4 : 8), '#6e737d', 1); if (x % (pasX * 2) === 0) texte(String(x), g.X(x), ys + 16, GRIS, 11, 'center', 500); }
  ligne(g.X(0), z.y + 6, g.X(0), ys, 'rgba(138,143,153,.6)', 1.2);
  for (let y = 1; y <= vue2.ymax; y += 1) texte(String(y), g.X(0) - 8, g.Y(y), GRIS, 11, 'right', 500);
  ctx.restore();
  texte('x (m)', z.x + z.w - 8, ys - 12, GRIS, 12, 'right', 700); texte('y (m)', g.X(0) + 8, z.y + 14, GRIS, 12, 'left', 700);
  return g;
}

function buse(g) {                                         // tube vertical + buse orientée de l'angle θ
  const r = th * Math.PI / 180, bx = g.X(0), by = g.Y(h), ys = g.Y(0);
  ctx.fillStyle = '#4a505a'; ctx.fillRect(bx - 18, ys - 4, 22, 8);
  const gt = ctx.createLinearGradient(bx - 8, 0, bx + 2, 0); gt.addColorStop(0, '#59606b'); gt.addColorStop(0.5, '#b9c0c9'); gt.addColorStop(1, '#3b4049');
  ctx.fillStyle = gt; ctx.fillRect(bx - 11, by, 9, ys - by);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(-r);
  const gb = ctx.createLinearGradient(0, -6, 0, 6); gb.addColorStop(0, '#d9dee5'); gb.addColorStop(1, '#59606b');
  ctx.fillStyle = gb; ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(4, -5); ctx.lineTo(4, 5); ctx.lineTo(-10, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.arc(bx - 6.5, by, 4, 0, 7); ctx.fill();
}

// ---------- le jet : gouttes en chute libre (positions exactes de la parabole) ----------
function jet(g, now, actif) {
  const r = th * Math.PI / 180, vx = v * Math.cos(r), vy = v * Math.sin(r);
  if (actif) while (tEmis < now) { gouttes.push({ t: tEmis, d: (Math.random() - 0.5) * 0.25 }); tEmis += 1 / 150; }
  else tEmis = now;
  const reste = [];
  for (const o of gouttes) {
    const t = now - o.t, x = vx * t, y = h + vy * t - G * t * t / 2;
    if (y < 0) { eclats.push({ x, t: now, s: Math.random() }); continue; }
    reste.push(o);
    const px = g.X(x), py = g.Y(y) + o.d * 7, al = 0.95 - 0.35 * Math.min(1, t / 2.5);
    ctx.fillStyle = `rgba(77,155,255,${0.22 * al})`; ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(150,205,255,${al})`; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 7); ctx.fill();
  }
  gouttes = reste.slice(-900);
  eclats = eclats.filter(e => now - e.t < 0.45).slice(-120);
  for (const e of eclats) { const a = (now - e.t) / 0.45; ctx.fillStyle = `rgba(140,200,255,${0.7 * (1 - a)})`; ctx.beginPath(); ctx.arc(g.X(e.x) + (e.s - 0.5) * 26 * a, g.Y(0) - Math.sin(a * Math.PI) * 10 * (0.5 + e.s), 2, 0, 7); ctx.fill(); }
}

// ---------- mise en page ----------
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const u = (t - t0) / 1000, now = t / 1000;
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);
  document.body.classList.toggle('compact', compact);
  const eqB = equation.innerHTML ? equation.getBoundingClientRect().bottom : 40;
  const yT = eqB + 14, yB = bas - 12;
  const zw = portrait || compact ? W - 16 : W - 372;
  const z = { x: 8, y: yT, w: zw, h: Math.min(yB - yT, zw * 0.62) };
  if (portrait) z.h = Math.min(yB - yT, zw * 1.2);
  const g = repere(z);
  const k = coefs(), s = carac(k);
  const r = th * Math.PI / 180, vx = v * Math.cos(r);
  ctx.save(); ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.clip();
  // la courbe (étape 1 : elle suit l'avant du jet)
  const front = etape === 0 ? Math.min(s.xp, vx * Math.max(0, u - 0.4)) : s.xp;
  courbe(g, x => f(x, k), 0, front, OR, 1.8, [7, 5]);
  jet(g, now, etape !== 0 || u > 0.4);
  // étape 2 : sommet, axe de symétrie, puis racines
  if (etape === 1) {
    const a = entre(u, 0.3, 1.3);
    ligne(g.X(s.al), g.Y(vue2.ymin), g.X(s.al), g.Y(vue2.ymin) + (g.Y(s.be + 0.4) - g.Y(vue2.ymin)) * a, VERT, 1.6, [6, 5]);
    if (u > 1.0) { point(g.X(s.al), g.Y(s.be), VERT, 7); pastille('S(5,10 ; 3,55)', g.X(s.al), g.Y(s.be) - 22, VERT); ligne(g.X(0), g.Y(s.be), g.X(s.al), g.Y(s.be), 'rgba(95,211,141,.45)', 1.2, [4, 4]); pastille('3,55', g.X(0) - 4, g.Y(s.be), VERT, 11, 'right'); }
    if (u > 1.6) texte('axe x = α', g.X(s.al) + 8, g.Y(0) - 14, VERT, 12, 'left', 700);
    if (u > 3.6) {
      const b = entre(u, 3.6, 4.4);
      courbe(g, x => f(x, k), s.xn, 0, `rgba(232,195,90,${0.45 * b})`, 1.6, [5, 5]);
      ctx.beginPath(); ctx.arc(g.X(s.xp), g.Y(0), 7 + 8 * (1 - b), 0, 7); ctx.strokeStyle = ROUGE; ctx.lineWidth = 2.5; ctx.stroke(); point(g.X(s.xp), g.Y(0), ROUGE, 5);
      pastille('portée 11,1 m', g.X(s.xp), g.Y(0) - 26, ROUGE);
      if (b >= 1) { point(g.X(s.xn), g.Y(0), 'rgba(255,74,60,.5)', 4); pastille('−0,92', g.X(s.xn), g.Y(0) + 22, 'rgba(255,74,60,.7)', 11); }
    }
  }
  // étape 3 : la parabole de référence y = a x² translatée
  if (etape === 2) {
    const A = s.al * entre(u, 0.8, 2.3), B = s.be * entre(u, 2.6, 4.1), op = entre(u, 0.1, 0.6);
    courbe(g, x => k.a * (x - A) ** 2 + B, vue2.xmin, vue2.xmax, `rgba(180,140,255,${op})`, 2.6, [8, 5]);
    point(g.X(A), g.Y(B), VIOLET, 6);
    if (u > 0.8) fleche(g.X(0), g.Y(0) + 26, g.X(A), g.Y(0) + 26, VERT, 2.2);
    if (u > 1.5) pastille(`α = ${n2(A)}`, (g.X(0) + g.X(A)) / 2, g.Y(0) + 44, VERT, 12);
    if (u > 2.6) fleche(g.X(s.al) + 22, g.Y(0), g.X(s.al) + 22, g.Y(B), VERT, 2.2);
    if (u > 3.2) pastille(`β = ${n2(B)}`, g.X(s.al) + 30, (g.Y(0) + g.Y(B)) / 2, VERT, 12, 'left');
    if (u > 4.2) { const fl = 0.5 + 0.5 * Math.sin(u * 5); pastille('y = −0,0981 (x − 5,10)² + 3,55', g.X(s.al), g.Y(s.be) - 26, `rgba(232,195,90,${0.6 + 0.4 * fl})`); }
    else pastille(u < 0.8 ? 'y = −0,0981 x²' : 'y = −0,0981 (x − α)² + β', g.X(A), g.Y(B) - 24, VIOLET, 12);
  }
  // étape 4 : sommet et portée en direct
  if (etape === 3) {
    ligne(g.X(s.al), g.Y(0), g.X(s.al), g.Y(s.be), 'rgba(95,211,141,.5)', 1.4, [5, 5]);
    point(g.X(s.al), g.Y(s.be), VERT, 6); pastille(`S(${n2(s.al)} ; ${n2(s.be)})`, g.X(s.al), g.Y(s.be) - 22, VERT, 12);
    point(g.X(s.xp), g.Y(0), ROUGE, 6); pastille(`portée ${fmt(s.xp, 1)} m`, g.X(s.xp), g.Y(0) - 24, ROUGE, 12);
  }
  ctx.restore();
  buse(g);
  if (etape === 0 && u > 0.4) pastille('buse : c = 1 m', g.X(0) + 14, g.Y(h) + 26, OR, 12, 'left');
}

// ---------- boucle ----------
let tPrec = performance.now();
function boucle(t) {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  const u = (t - t0) / 1000;
  // cadrage : s'adapte au jet à l'étape 4
  const s = carac();
  cible = etape === 3 ? { xmin: -1.5, xmax: Math.max(12.5, s.xp * 1.08 + 0.5), ymin: -1.2, ymax: Math.max(4.4, s.be * 1.15 + 0.4) } : { xmin: -1.5, xmax: 12.5, ymin: -1.2, ymax: 4.4 };
  for (const c of ['xmin', 'xmax', 'ymin', 'ymax']) vue2[c] += (cible[c] - vue2[c]) * Math.min(1, dt * 3);
  majEquation(u);
  if (W && H) dessiner(t);
  requestAnimationFrame(boucle);
}
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

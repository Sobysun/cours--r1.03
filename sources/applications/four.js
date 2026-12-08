// R1.03 · Chapitre III — Visualiser : la pièce qui refroidit (exponentielle et logarithme), version 2D
const fmt = (x, n = 0) => (n ? x.toFixed(n) : String(Math.round(x))).replace('.', ',').replace(/^-/, '−');
const lisse = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const entre = (u, a, b) => lisse((u - a) / (b - a));
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
const OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#8a8f99', ORANGE = '#ff8a3c', BLEU = '#4d9bff', VERT = '#5fd38d', ROUGE = '#ff4a3c', VIOLET = '#b48cff';
const el = id => document.getElementById(id);

// ---------- canevas ----------
const vue = el('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function taille() { DPR = Math.min(2, devicePixelRatio || 1); W = vue.clientWidth; H = vue.clientHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);

// ---------- modèle (cours, chapitre III, application « refroidissement d'une pièce ») ----------
const T0 = 800, TA = 20;
let tau = 15, Tc = 100, tj = 30;                              // constante de temps (min), seuil de manipulation (°C), temps choisi à l'étape 4 (min)
const T = t => TA + (T0 - TA) * Math.exp(-t / tau);
const tStar = () => tau * Math.log((T0 - TA) / (Tc - TA));
let Tmax = 80;                                                // fin de l'axe des temps (s'adapte à l'étape 4)

// ---------- état ----------
let etape = 0, t0 = performance.now(), tm = 0;               // tm : temps du modèle (min) affiché
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);

const NOTES = [[
  "La fonction <b>exponentielle</b> est strictement croissante et toujours positive. Ici, e<sup>−t/τ</sup> décroît de 1 vers 0 : la pièce tend vers la température ambiante.",
  "La droite T = 20 °C est une <b>asymptote horizontale</b> : la courbe s'en approche sans jamais l'atteindre.",
], [
  "τ est la <b>constante de temps</b> : la tangente à l'origine coupe l'asymptote en t = τ. Il reste 37 % de l'écart à τ, 5 % à 3τ et moins de 1 % à 5τ (régime permanent).",
], [
  "Le <b>logarithme</b> est la réciproque de l'exponentielle : e<sup>x</sup> = y ⟺ x = ln y (y > 0). Il permet de « sortir » t de l'exposant.",
], [
  "Plus τ est grand, plus le refroidissement est <b>lent</b> : tous les temps caractéristiques (τ, 3τ, 5τ) sont proportionnels à τ.",
]];
const ETAPES = [
  { txt: "La pièce sort du four à <b>800 °C</b> et refroidit à l'air (20 °C). Elle refroidit vite au début, puis de plus en plus lentement." },
  { txt: "La <b>constante de temps</b> τ = 15 min mesure la rapidité du refroidissement : on lit ce qui reste de l'écart à τ, 3τ et 5τ." },
  { txt: "À quel instant la pièce atteint-elle <b>100 °C</b> ? On lit la courbe, puis on calcule avec le <b>logarithme</b>." },
  { txt: "<b>À vous de jouer</b> : choisissez la constante de temps τ, puis faites avancer le temps." },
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
  if (etape < 3) tau = 15; Tc = 100; tj = 30;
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
const iTau = el('iTau'), iTj = el('iTj');
function synchro() { iTau.value = tau; iTj.value = tj; el('vTau').textContent = tau + ' min'; el('vTj').textContent = tj + ' min'; }
iTau.oninput = () => { tau = +iTau.value; synchro(); };
iTj.oninput = () => { tj = +iTj.value; synchro(); };

// ---------- temps du modèle selon l'étape ----------
function tVoulu(u) {
  if (etape === 0) return Math.min(75, Math.max(0, (u - 0.6) * 10));              // 75 min en 7,5 s
  if (etape === 1) return u < 3.2 ? 15 * entre(u, 0.4, 1.6) : u < 5.4 ? 15 + 30 * entre(u, 3.2, 4.2) : 45 + 30 * entre(u, 5.4, 6.4);
  if (etape === 2) return tStar() * entre(u, 0.4, 2.0);
  return tj;                                                                    // à vous de jouer : l'étudiant fait avancer le temps
}

// ---------- équation (en haut) ----------
function majEquation(u) {
  let h = '';
  const E = `e<sup style="font-size:.6em">−t/15</sup>`;
  if (etape === 0) h = `<div class="eq">T(t) = 20 + 780 ${E}</div><div class="sous">t = <b>${fmt(tm)} min</b> ⟶ T = <b style="color:${ORANGE}">${fmt(T(tm))} °C</b></div>`;
  if (etape === 1) {
    if (u < 3.2) h = `<div class="eq">t = τ = 15 min : T = 20 + 780 e<sup style="font-size:.6em">−1</sup> ≈ <span style="color:${ORANGE}">307 °C</span></div><div class="sous">il reste e<sup>−1</sup> ≈ <b>37 %</b> de l'écart initial (780 °C)</div>`;
    else if (u < 5.4) h = `<div class="eq">t = 3τ = 45 min : T ≈ <span style="color:${ORANGE}">59 °C</span></div><div class="sous">il reste e<sup>−3</sup> ≈ <b>5 %</b> de l'écart</div>`;
    else h = `<div class="eq">t = 5τ = 75 min : T ≈ <span style="color:${ORANGE}">25 °C</span></div><div class="sous">il reste e<sup>−5</sup> < <b>1 %</b> : régime permanent atteint</div>`;
  }
  if (etape === 2) h = u < 2.2 ? `<div class="eq">20 + 780 ${E} = 100</div><div class="sous">on cherche t</div>`
    : u < 3.6 ? `<div class="eq">${E} = 80 / 780</div><div class="sous">on isole l'exponentielle</div>`
    : `<div class="eq">t = 15 ln(780 / 80) ≈ <span style="color:${VERT}">34,2 min</span></div><div class="sous">on applique <b>ln</b> pour sortir t de l'exposant</div>`;
  if (etape === 3) h = `<div class="eq">T(${tj}) = 20 + 780 e<sup style="font-size:.6em">−${tj}/${tau}</sup> ≈ <span style="color:${ORANGE}">${fmt(T(tj))} °C</span></div><div class="sous">τ = ${tau} min : régime permanent après 5τ = <b>${5 * tau} min</b></div>`;
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- outils de dessin ----------
function texte(t, px, py, coul = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = coul; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function ligne(x1, y1, x2, y2, coul, l = 1, tirets = null) { ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function fleche(x1, y1, x2, y2, coul, l = 2) { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return; const t = Math.atan2(y2 - y1, x2 - x1), tl = Math.min(10, L * 0.45); ligne(x1, y1, x2 - tl * 0.7 * Math.cos(t), y2 - tl * 0.7 * Math.sin(t), coul, l); ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - tl * Math.cos(t - 0.42), y2 - tl * Math.sin(t - 0.42)); ctx.lineTo(x2 - tl * Math.cos(t + 0.42), y2 - tl * Math.sin(t + 0.42)); ctx.fill(); }
function pastille(t, px, py, coul, taille = 13, al = 'center') { ctx.font = `700 ${taille}px "Segoe UI", system-ui, sans-serif`; const w = ctx.measureText(t).width + 14, x = Math.max(4, Math.min(W - w - 4, al === 'left' ? px : al === 'right' ? px - w : px - w / 2)); ctx.fillStyle = 'rgba(11,12,16,.9)'; ctx.strokeStyle = coul; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, py - 11, w, 22, 7); ctx.fill(); ctx.stroke(); texte(t, x + w / 2, py, coul, taille, 'center', 700); }
function point(px, py, coul, r = 6) { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fillStyle = coul; ctx.fill(); ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 2; ctx.stroke(); }

// couleur d'incandescence de l'acier selon la température
const STOPS = [[20, [111, 119, 130]], [350, [118, 112, 112]], [500, [110, 40, 30]], [600, [170, 30, 12]], [700, [235, 70, 18]], [800, [255, 150, 60]]];
function couleur(Tv, k = 1) { let i = 0; while (i < STOPS.length - 2 && Tv > STOPS[i + 1][0]) i++; const [a, ca] = STOPS[i], [b, cb] = STOPS[i + 1], s = Math.max(0, Math.min(1, (Tv - a) / (b - a))); const c = ca.map((v, j) => Math.round((v + (cb[j] - v) * s) * k)); return `rgb(${c})`; }

// ---------- la pièce, le thermomètre, l'horloge ----------
function atelier(z, now) {
  const Tv = T(tm), s = Math.min(z.w / 2.3, z.h / 1.5);
  const cx = z.x + z.w * 0.42, base = z.y + z.h * 0.78;
  // support en briques réfractaires
  for (let k = 0; k < 3; k++) { ctx.fillStyle = k % 2 ? '#5a3a2c' : '#6b4533'; ctx.fillRect(cx - s * 0.62 + k * s * 0.42, base, s * 0.4, s * 0.16); }
  // halo de chaleur
  if (Tv > 450) { const a = Math.min(0.55, (Tv - 450) / 600); const gh = ctx.createRadialGradient(cx, base - s * 0.25, 4, cx, base - s * 0.25, s * 0.9); gh.addColorStop(0, `rgba(255,120,40,${a})`); gh.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = gh; ctx.fillRect(cx - s, base - s * 1.2, s * 2, s * 1.4); }
  // bloc d'acier en perspective (face, dessus, côté)
  const L = s * 0.78, Hb = s * 0.42, d = s * 0.22, x0 = cx - L / 2, y0 = base - Hb;
  ctx.fillStyle = couleur(Tv); ctx.fillRect(x0, y0, L, Hb);
  ctx.fillStyle = couleur(Tv); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + d, y0 - d * 0.7); ctx.lineTo(x0 + L + d, y0 - d * 0.7); ctx.lineTo(x0 + L, y0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
  ctx.fillStyle = couleur(Tv, 0.72); ctx.beginPath(); ctx.moveTo(x0 + L, y0); ctx.lineTo(x0 + L + d, y0 - d * 0.7); ctx.lineTo(x0 + L + d, base - d * 0.7); ctx.lineTo(x0 + L, base); ctx.closePath(); ctx.fill();
  const gf = ctx.createLinearGradient(0, y0, 0, base); gf.addColorStop(0, 'rgba(255,255,255,.10)'); gf.addColorStop(1, 'rgba(0,0,0,.25)'); ctx.fillStyle = gf; ctx.fillRect(x0, y0, L, Hb);
  // ondes de chaleur
  if (Tv > 120) { const a = Math.min(0.6, (Tv - 120) / 900); ctx.strokeStyle = `rgba(255,200,150,${a})`; ctx.lineWidth = 1.6; for (let k = 0; k < 3; k++) { const xx = x0 + L * (0.25 + 0.25 * k), ph = now * 2 + k; ctx.beginPath(); for (let j = 0; j <= 20; j++) { const yy = y0 - d - 6 - j * 2.2, sx = Math.sin(ph + j * 0.5) * 4; ctx[j ? 'lineTo' : 'moveTo'](xx + sx, yy); } ctx.stroke(); } }
  // thermomètre
  const tx = z.x + z.w * 0.88, ty = z.y + z.h * 0.14, th = z.h * 0.62;
  ctx.fillStyle = '#1b1d22'; ctx.beginPath(); ctx.roundRect(tx - 6, ty, 12, th, 6); ctx.fill();
  const niv = th * Math.min(1, (Tv - 0) / 850);
  ctx.fillStyle = ROUGE; ctx.fillRect(tx - 3, ty + th - niv, 6, niv); ctx.beginPath(); ctx.arc(tx, ty + th + 7, 10, 0, 7); ctx.fill();
  for (const v of [0, 200, 400, 600, 800]) { const yy = ty + th - th * v / 850; ligne(tx - 12, yy, tx - 7, yy, GRIS, 1); texte(String(v), tx - 15, yy, GRIS, 10, 'right', 500); }
  pastille(`${fmt(Tv)} °C`, tx, ty - 16, Tv > 450 ? ORANGE : TEXTE, 13);
  // horloge
  pastille(`t = ${fmt(tm)} min`, cx, z.y + 14, TEXTE, 13);
}

// ---------- le graphique ----------
function graphe(z) {
  const g = { x0: z.x + 50, y0: z.y + z.h - 42, w: z.w - 72, h: z.h - 64 };
  g.X = t => g.x0 + g.w * t / Tmax; g.Y = v => g.y0 - g.h * v / 850;
  ctx.fillStyle = 'rgba(15,17,22,.6)'; ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.fill();
  const pas = Tmax > 120 ? 30 : Tmax > 60 ? 15 : 10;
  for (let t = pas; t <= Tmax; t += pas) { ligne(g.X(t), g.y0, g.X(t), g.y0 - g.h, 'rgba(255,255,255,.05)', 1); texte(String(t), g.X(t), g.y0 + 13, GRIS, 11, 'center', 500); }
  for (let v = 200; v <= 800; v += 200) { ligne(g.x0, g.Y(v), g.x0 + g.w, g.Y(v), 'rgba(255,255,255,.05)', 1); texte(String(v), g.x0 - 8, g.Y(v), GRIS, 11, 'right', 500); }
  texte('0', g.x0 - 8, g.y0, GRIS, 11, 'right', 500);
  fleche(g.x0, g.y0, g.x0 + g.w + 14, g.y0, '#8a8f99', 1.5); fleche(g.x0, g.y0, g.x0, g.y0 - g.h - 14, '#8a8f99', 1.5);
  texte('t (min)', g.x0 + g.w + 4, g.y0 + 32, GRIS, 12, 'right', 700); texte('T (°C)', g.x0 + 4, g.y0 - g.h - 22, ORANGE, 12, 'left', 700);
  // asymptote T = 20 °C
  ligne(g.x0, g.Y(TA), g.x0 + g.w, g.Y(TA), 'rgba(77,155,255,.75)', 1.4, [6, 5]); texte('asymptote T = 20 °C', etape === 1 ? g.X(Tmax * 0.3) : g.x0 + 74, g.Y(TA) - 10, BLEU, 11, 'center', 700);
  return g;
}
function courbe(g, t1) { if (t1 <= 0) return; const n = 120; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = t1 * i / n, b = t1 * (i + 1) / n; ctx.strokeStyle = T(a) > 450 ? couleur(T(a)) : '#c9ced5'; ctx.beginPath(); ctx.moveTo(g.X(a), g.Y(T(a))); ctx.lineTo(g.X(b), g.Y(T(b))); ctx.stroke(); } ctx.lineCap = 'butt'; }

// ---------- mise en page ----------
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const u = (t - t0) / 1000, now = t / 1000;
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);
  document.body.classList.toggle('compact', compact);
  const eqB = equation.innerHTML ? equation.getBoundingClientRect().bottom : 40;
  const yT = eqB + 14, yB = bas - 12;
  let zA, zG;
  if (portrait) { const ha = Math.min(190, (yB - yT) * 0.36); zA = { x: 6, y: yT, w: W - 12, h: ha }; zG = { x: 8, y: yT + ha + 10, w: W - 16, h: yB - yT - ha - 10 }; }
  else { const zw = compact ? W - 24 : W - 380, wa = Math.max(230, Math.min(330, zw * 0.32)); zA = { x: 12, y: yT, w: wa, h: Math.min(yB - yT, wa * 1.05) }; zA.y = yT + (yB - yT - zA.h) / 2; zG = { x: 12 + wa + 16, y: yT, w: zw - wa - 16, h: Math.min(yB - yT, (zw - wa) * 0.78) }; }
  atelier(zA, now);
  const g = graphe(zG);
  // la courbe : jusqu'au temps courant à l'étape 1, entière ensuite
  courbe(g, etape === 0 ? tm : Tmax);
  // étape 2 : tangente à l'origine et repères τ, 3τ, 5τ
  if (etape === 1) {
    const a = entre(u, 0.4, 1.4); ligne(g.X(0), g.Y(T0), g.X(15 * a), g.Y(T0 - 780 * a), VIOLET, 2, [7, 5]);
    if (a >= 1) pastille('tangente à l\'origine', g.X(15) + 10, g.Y(95), VIOLET, 11, 'left');
    const marque = (tt, lab, pct, deb) => { if (u < deb) return; const b = entre(u, deb, deb + 0.6); ligne(g.X(tt), g.y0, g.X(tt), g.Y(T(tt)), `rgba(232,195,90,${b})`, 1.5, [4, 4]); point(g.X(tt), g.Y(T(tt)), OR, 5); pastille(lab, g.X(tt), g.y0 + 13, OR, 11); if (b >= 1) pastille(pct, g.X(tt) + (tt > 60 ? -8 : 8), g.Y(T(tt)) - (tt > 20 ? 26 : 20), OR, 11, tt > 60 ? 'right' : 'left'); };
    marque(15, 'τ', '37 % de l\'écart', 1.2); marque(45, '3τ', '5 %', 4.0); marque(75, '5τ', '< 1 %', 6.2);
  }
  // étapes 3-4 : seuil de manipulation
  if (etape === 2) {
    const ts = tStar(), a = entre(u, 0.2, 1.0), b = entre(u, 2.2, 3.0);
    ligne(g.x0, g.Y(Tc), g.x0 + (g.X(ts) - g.x0) * a, g.Y(Tc), VERT, 1.8, [6, 5]); pastille('100', g.x0 - 6, g.Y(Tc), VERT, 11, 'right');
    if (b > 0) { ligne(g.X(ts), g.Y(Tc), g.X(ts), g.Y(Tc) + (g.y0 - g.Y(Tc)) * b, VERT, 1.8, [5, 4]); point(g.X(ts), g.Y(Tc), VERT, 6); }
    if (u > 3.6) pastille('34,2 min', g.X(ts), g.y0 + 13, VERT, 12);
  }
  if (etape === 3) {                                      // courbe de référence τ = 15 min, en fantôme
    ctx.strokeStyle = 'rgba(180,140,255,.45)'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 5]); ctx.beginPath();
    for (let i = 0; i <= 100; i++) { const a = Tmax * i / 100; ctx[i ? 'lineTo' : 'moveTo'](g.X(a), g.Y(TA + 780 * Math.exp(-a / 15))); } ctx.stroke(); ctx.setLineDash([]);
    if (tau !== 15) pastille('τ = 15 min', g.X(Math.min(Tmax * 0.5, 30)), g.Y(TA + 780 * Math.exp(-Math.min(Tmax * 0.5, 30) / 15)) - 18, VIOLET, 11);
    ligne(g.X(tj), g.y0, g.X(tj), g.Y(T(tj)), 'rgba(255,138,60,.5)', 1.4, [4, 4]); ligne(g.x0, g.Y(T(tj)), g.X(tj), g.Y(T(tj)), 'rgba(255,138,60,.5)', 1.4, [4, 4]);
    pastille(`${fmt(T(tj))} °C`, g.x0 - 6, g.Y(T(tj)), ORANGE, 11, 'right');
    if (5 * tau <= Tmax) pastille('5τ', g.X(5 * tau), g.y0 + 13, OR, 11);
  }
  // le point courant
  if (tm > 0 && tm <= Tmax) { const p = 0.5 + 0.5 * Math.sin(now * 6); ctx.beginPath(); ctx.arc(g.X(tm), g.Y(T(tm)), 9 + 3 * p, 0, 7); ctx.fillStyle = 'rgba(255,138,60,.18)'; ctx.fill(); point(g.X(tm), g.Y(T(tm)), T(tm) > 450 ? couleur(T(tm)) : TEXTE, 6); }
}

// ---------- boucle ----------
let tPrec = performance.now();
function boucle(t) {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  const u = (t - t0) / 1000;
  tm = tVoulu(u);
  const cibleT = etape === 3 ? Math.max(80, Math.ceil(Math.max(5 * tau, tj) * 1.07 / 10) * 10) : 80;
  Tmax += (cibleT - Tmax) * Math.min(1, dt * 3);
  majEquation(u);
  if (W && H) dessiner(t);
  requestAnimationFrame(boucle);
}
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

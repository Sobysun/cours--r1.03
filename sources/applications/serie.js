// R1.03 · Chapitre V — Visualiser : la série de pièces (moyenne, médiane, écart-type, capabilité), version 2D
const fmt = (x, n = 0) => (n ? x.toFixed(n) : String(Math.round(x))).replace('.', ',').replace(/^-/, '−');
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

// ---------- la série : 100 axes, Ø visé 20,00 ± 0,05 mm ----------
const N = 100, TI = 19.95, TS = 20.05, IT = TS - TI;
const XMIN = 19.92, XMAX = 20.08, PAS = 0.005, NC = Math.round((XMAX - XMIN) / PAS);
// tirages gaussiens reproductibles (générateur à graine), recentrés et réduits exactement
let graine = 7; const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
// quantiles de la loi normale (approximation d'Acklam) : une série en cloche bien formée, mélangée ensuite
function invNorm(p) { const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924], b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857], c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878], d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
  const q0 = Math.min(p, 1 - p); let x;
  if (q0 < 0.02425) { const q = Math.sqrt(-2 * Math.log(q0)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); return p < 0.5 ? x : -x; }
  const q = p - 0.5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
const Z = []; for (let i = 0; i < N; i++) Z.push(invNorm((i + 0.5) / N));
for (let i = N - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [Z[i], Z[j]] = [Z[j], Z[i]]; }
{ const m = Z.reduce((a, b) => a + b) / N, s = Math.sqrt(Z.reduce((a, b) => a + (b - m) ** 2, 0) / N); for (let i = 0; i < N; i++) Z[i] = (Z[i] - m) / s; }
let mu = 20.000, sig = 0.012;
const arr = x => Math.round(x * 1000) / 1000;                      // mesures au micromètre
let D = [], st = {};
function calculer() {
  D = Z.map(z => arr(mu + sig * z));
  const t = [...D].sort((a, b) => a - b), m = D.reduce((a, b) => a + b) / N;
  const s = Math.sqrt(D.reduce((a, b) => a + (b - m) ** 2, 0) / N);
  const dans = k => D.filter(x => Math.abs(x - m) <= k * s + 1e-9).length;
  st = { m, med: (t[N / 2 - 1] + t[N / 2]) / 2, s, q1: t[Math.ceil(N / 4) - 1], q3: t[Math.ceil(3 * N / 4) - 1], min: t[0], max: t[N - 1], p1: dans(1), p2: dans(2), p3: dans(3),
    hors: D.filter(x => x < TI || x > TS).length, cp: IT / (6 * s), cpk: Math.min(TS - m, m - TI) / (3 * s) };
}
calculer();
const classe = x => Math.max(0, Math.min(NC - 1, Math.floor((x - XMIN) / PAS + 1e-9)));

// ---------- état ----------
let etape = 0, t0 = performance.now();
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);
const NOTES = [[
  "Un <b>histogramme</b> regroupe les mesures en <b>classes</b> de même largeur (ici 0,005 mm) : la hauteur d'une colonne est le nombre de pièces de la classe.",
], [
  "<b>Moyenne</b> x̄ = (somme des valeurs) / N : c'est le <b>point d'équilibre</b> de l'histogramme.",
  "<b>Médiane</b> : la valeur qui coupe la série rangée en deux moitiés de même effectif (ici 50 pièces de chaque côté).",
], [
  "<b>Écart-type</b> σ : la distance « typique » entre une pièce et la moyenne, dans l'unité des mesures (mm). Plus σ est grand, plus la production est dispersée.",
  "Pour une répartition en cloche : environ <b>68 %</b> des pièces sont à moins de σ de la moyenne, et presque toutes (99,7 %) tiennent dans une largeur de <b>6σ</b>.",
], [
  "<b>Capabilité</b> : C<sub>p</sub> = IT / 6σ compare la tolérance IT à la largeur 6σ de la production. On exige en général <b>C<sub>p</sub> ≥ 1,33</b>.",
], [
  "Si la machine est <b>décentrée</b>, on regarde la marge du côté le plus proche : C<sub>pk</sub> = min(TS − x̄ ; x̄ − TI) / 3σ.",
]];
const ETAPES = [
  { txt: "Un tour produit <b>100 axes</b> de Ø 20,00 mm. On mesure chaque pièce : elle tombe dans sa <b>classe</b> et l'histogramme se construit." },
  { txt: "La <b>moyenne</b> est le point d'équilibre de l'histogramme ; la <b>médiane</b> le coupe en deux moitiés de 50 pièces." },
  { txt: "L'<b>écart-type</b> σ mesure la dispersion : environ <b>2 pièces sur 3</b> sont à moins d'un σ de la moyenne, et presque toutes tiennent dans <b>6σ</b>." },
  { txt: "La machine est-elle <b>capable</b> ? On compare la tolérance <b>IT = 0,10 mm</b> à la largeur <b>6σ</b> de la production." },
  { txt: "<b>À vous de jouer</b> : déréglez le centre ou augmentez la dispersion de la machine." },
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
  if (etape < 4) { mu = 20.000; sig = 0.012; calculer(); }
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + NOTES.slice(0, etape + 1).map((g, k) => g.map(n => `<div class="rnote${k === etape ? ' neuve' : ''}">${n}</div>`).join('')).join('');
  el('jouer').style.display = etape === 4 ? 'flex' : 'none';
  synchro();
}
el('prec').onclick = () => aller(etape - 1);
el('suiv').onclick = () => aller(etape + 1);
el('rejouer').onclick = () => aller(0);
P.forEach((b, i) => b.onclick = () => aller(i));
retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));
const iM = el('iM'), iS = el('iS');
function synchro() { iM.value = mu; iS.value = sig; el('vM').textContent = fmt(mu, 3); el('vS').textContent = fmt(sig, 3); }
iM.oninput = () => { mu = +iM.value; calculer(); synchro(); };
iS.oninput = () => { sig = +iS.value; calculer(); synchro(); };

// ---------- équation ----------
const TC = 0.4, DT = 0.055, TFIN = TC + N * DT;
const nTombees = u => etape === 0 ? Math.max(0, Math.min(N, Math.floor((u - TC) / DT) + 1)) : N;
const f3 = x => fmt(x, 3);
function majEquation(u) {
  let h = '';
  if (etape === 0) {
    const n = nTombees(u), x = D[Math.max(0, n - 1)];
    h = u < TFIN + 0.5 ? `<div class="eq">pièce n° ${Math.max(1, n)} : Ø = <span style="color:${OR}">${f3(x)} mm</span></div><div class="sous">elle tombe dans la classe [${f3(XMIN + classe(x) * PAS)} ; ${f3(XMIN + (classe(x) + 1) * PAS)}[</div>`
      : `<div class="eq">100 pièces mesurées</div><div class="sous">les diamètres vont de ${f3(st.min)} à ${f3(st.max)} mm ; la plupart sont proches de 20,00</div>`;
  }
  if (etape === 1) h = u < 2.2 ? `<div class="eq">x̄ = (somme des 100 diamètres) / 100 = <span style="color:${OR}">${f3(st.m)} mm</span></div><div class="sous">le <b>point d'équilibre</b> de l'histogramme</div>`
    : `<div class="eq">médiane = <span style="color:${BLEU}">${f3(st.med)} mm</span></div><div class="sous">50 pièces en dessous, 50 au-dessus · ici moyenne et médiane sont presque égales : la série est <b>symétrique</b></div>`;
  if (etape === 2) h = u < 2.6 ? `<div class="eq">σ = <span style="color:${VIOLET}">${f3(st.s)} mm</span></div><div class="sous"><b>${st.p1} pièces sur 100</b> ont un diamètre entre x̄ − σ et x̄ + σ</div>`
    : `<div class="eq">6σ = 6 × ${f3(st.s)} = <span style="color:${VIOLET}">${f3(6 * st.s)} mm</span></div><div class="sous">la largeur de la production : <b>${st.p3} pièces sur 100</b> dans x̄ ± 3σ</div>`;
  if (etape === 3) h = `<div class="eq">C<sub>p</sub> = IT / 6σ = 0,10 / ${f3(6 * st.s)} = <span style="color:${st.cp >= 1.33 ? VERT : ROUGE}">${fmt(st.cp, 2)}</span></div><div class="sous">la production tient <b>${fmt(st.cp, 2)} fois</b> dans la tolérance : ${st.cp >= 1.33 ? '<b style="color:#5fd38d">machine capable</b> (≥ 1,33)' : '<b style="color:#ff4a3c">machine non capable</b> (< 1,33)'}</div>`;
  if (etape === 4) { const ok = st.cpk >= 1.33; h = `<div class="eq">C<sub>p</sub> = <span style="color:${st.cp >= 1.33 ? VERT : ROUGE}">${fmt(st.cp, 2)}</span> &nbsp;·&nbsp; C<sub>pk</sub> = <span style="color:${ok ? VERT : ROUGE}">${fmt(st.cpk, 2)}</span></div><div class="sous">${ok ? '<b style="color:#5fd38d">capable</b>' : '<b style="color:#ff4a3c">non capable</b>'} · ${st.hors} pièce${st.hors > 1 ? 's' : ''} hors tolérance${Math.abs(st.m - 20) > 0.003 ? ' · machine <b>décentrée</b> : C<sub>pk</sub> < C<sub>p</sub>' : ''}</div>`; }
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- outils de dessin ----------
function texte(t, px, py, c = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = c; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function ligne(x1, y1, x2, y2, c, l = 1, tirets = null) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function pastille(t, px, py, c, taille = 12, al = 'center') { ctx.font = `700 ${taille}px "Segoe UI", system-ui, sans-serif`; const w = ctx.measureText(t).width + 14, x = Math.max(4, Math.min(W - w - 4, al === 'left' ? px : al === 'right' ? px - w : px - w / 2)); ctx.fillStyle = 'rgba(11,12,16,.9)'; ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, py - 11, w, 22, 7); ctx.fill(); ctx.stroke(); texte(t, x + w / 2, py, c, taille, 'center', 700); }
function cote(xa, xb, y, c, lab) { ligne(xa, y, xb, y, c, 2); for (const x of [xa, xb]) ligne(x, y - 6, x, y + 6, c, 2); ctx.fillStyle = c; for (const [x, s] of [[xa, 1], [xb, -1]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8 * s, y - 4); ctx.lineTo(x + 8 * s, y + 4); ctx.fill(); } if (lab) pastille(lab, (xa + xb) / 2, y, c, 11.5); }

// ---------- dessin ----------
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const u = (t - t0) / 1000;
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);
  document.body.classList.toggle('compact', compact);
  const eqB = equation.innerHTML ? equation.getBoundingClientRect().bottom : 40;
  const zw = portrait || compact ? W - 20 : W - 380;
  const z = { x: 10, y: eqB + 12, w: zw, h: bas - eqB - 22 };
  ctx.fillStyle = 'rgba(15,17,22,.6)'; ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 10); ctx.fill();
  const bas_ = etape >= 2 ? 76 : etape === 1 ? 40 : 0;
  const gx0 = z.x + 44, gx1 = z.x + z.w - 16, gy0 = z.y + z.h - 36 - bas_, gyT = z.y + 46;
  const V0 = etape === 4 ? XMIN : 19.94, V1 = etape === 4 ? XMAX : 20.06;   // fenêtre resserrée, sauf dans le jeu
  const X = x => gx0 + (gx1 - gx0) * (x - V0) / (V1 - V0);
  const cw = (gx1 - gx0) * PAS / (V1 - V0);
  const eff = new Array(NC).fill(0); D.forEach(x => eff[classe(x)]++);
  const hp = Math.min(24, (gy0 - gyT) / Math.max(18, Math.max(...eff) + 2));
  // tolérances (étapes 4 et 5)
  if (etape >= 3) {
    ctx.fillStyle = 'rgba(255,74,60,.07)'; ctx.fillRect(gx0, gyT - 20, X(TI) - gx0, gy0 - gyT + 20); ctx.fillRect(X(TS), gyT - 20, gx1 - X(TS), gy0 - gyT + 20);
    for (const [v, n] of [[TI, 'TI = 19,95'], [TS, 'TS = 20,05']]) { ligne(X(v), gyT - 24, X(v), gy0, ROUGE, 2.2); pastille(n, X(v), gyT - 30, ROUGE, 11.5); }
  }
  // bande x̄ ± σ (étape 3)
  if (etape === 2) {
    const a = entre(u, 0.3, 1.0), xa = X(st.m - st.s), xb = X(st.m + st.s);
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(180,140,255,.2)'; ctx.fillRect(xa, gyT, xb - xa, gy0 - gyT);
    cote(xa, xb, gy0 + 40, VIOLET, 'x̄ ± σ : ≈ 2 pièces sur 3'); ctx.globalAlpha = 1;
  }
  // axe et graduations
  ligne(gx0, gy0, gx1, gy0, '#8a8f99', 1.4);
  for (let i = 0; i <= NC; i++) { const x = XMIN + i * PAS; if (x < V0 - 1e-9 || x > V1 + 1e-9) continue; ligne(X(x), gy0, X(x), gy0 + (i % 2 ? 3 : 6), '#8a8f99', 1); if (i % 4 === 0) texte(fmt(x, 2), X(x), gy0 + 16, GRIS, 10.5, 'center', 500); }
  texte('Ø (mm)', gx1, gy0 + 30, GRIS, 11.5, 'right', 700); if (etape < 3) texte('nombre de pièces', gx0 - 4, gyT - 14, GRIS, 11, 'left', 700);
  for (let k = 5; k * hp < gy0 - gyT; k += 5) { ligne(gx0 - 4, gy0 - k * hp, gx0, gy0 - k * hp, '#8a8f99', 1); texte(String(k), gx0 - 7, gy0 - k * hp, GRIS, 10, 'right', 500); }
  // pièces empilées (étape 1 : elles tombent une à une ; étape 2 : coloriées selon la médiane)
  ctx.save(); ctx.beginPath(); ctx.rect(gx0, z.y, gx1 - gx0, z.h); ctx.clip();
  const nb = nTombees(u), pile = new Array(NC).fill(0), rang = [...D.keys()].sort((a, b) => D[a] - D[b]), r = new Array(N); rang.forEach((i, k) => r[i] = k);
  const coupe = etape === 1 && u > 2.2 ? entre(u, 2.2, 2.9) : 0;
  for (let i = 0; i < nb; i++) {
    const c = classe(D[i]), k = pile[c]++;
    const yc = gy0 - (k + 0.5) * hp;
    let y = yc;
    if (etape === 0) { const age = u - (TC + i * DT); if (age < 0.45) y = gyT - 30 + (yc - gyT + 30) * lisse(age / 0.45) ** 1.6; }
    const hors = etape >= 3 && (D[i] < TI || D[i] > TS), moitie = r[i] < N / 2;
    let c1 = '#e7ecf2', c2 = '#7c8693';
    if (hors) { c1 = '#ff7a6c'; c2 = '#a3151e'; }
    else if (coupe > 0) { c1 = moitie ? '#bcd6ff' : '#e7ecf2'; c2 = moitie ? '#3c6fb8' : '#7c8693'; }
    const g = ctx.createLinearGradient(0, y - hp / 2, 0, y + hp / 2); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(X(XMIN + c * PAS) + 2, y - hp / 2 + 1, Math.max(0, cw - 4), Math.max(0, hp - 2), Math.max(0, Math.min(4, hp / 3, (cw - 4) / 2))); ctx.fill();   // dimensions jamais négatives
  }
  ctx.restore();
  if (etape === 0 && nb > 0 && u < TFIN + 0.4) { const x = D[nb - 1]; ligne(X(x), gyT - 34, X(x), gy0, 'rgba(232,195,90,.5)', 1, [3, 3]); }
  // moyenne : point d'équilibre (triangle sous l'axe) ; médiane : coupe en deux moitiés
  if (etape >= 1) {
    const a = etape === 1 ? entre(u, 0.3, 1.0) : 1, xm = X(st.m);
    ctx.globalAlpha = a; ligne(xm, gyT - 4, xm, gy0, OR, 2.2);
    if (etape === 1) { ctx.fillStyle = OR; ctx.beginPath(); ctx.moveTo(xm, gy0 + 2); ctx.lineTo(xm - 13, gy0 + 24); ctx.lineTo(xm + 13, gy0 + 24); ctx.closePath(); ctx.fill(); pastille(`x̄ = ${f3(st.m)} : point d'équilibre`, xm + 20, gy0 + 34, OR, 11.5, 'left'); }
    else pastille(`x̄ = ${f3(st.m)}`, xm + 8, gyT - 6, OR, 11, 'left');
    ctx.globalAlpha = 1;
    if (coupe > 0) { const xd = X(st.med); ctx.globalAlpha = coupe; ligne(xd, gyT + 10, xd, gy0, BLEU, 2, [6, 4]); pastille('50 pièces', xd - 12, gyT + 24, BLEU, 12, 'right'); pastille('50 pièces', xd + 12, gyT + 24, '#c9ced5', 12, 'left'); ctx.globalAlpha = 1; }
  }
  // largeur 6σ (étape 3, puis comparée à IT aux étapes 4 et 5)
  const y1 = gy0 + 40, y2 = gy0 + 64;
  if (etape === 2) { const a = entre(u, 2.6, 3.3); if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = 'rgba(180,140,255,.1)'; ctx.fillRect(X(st.m - 3 * st.s), gyT, X(st.m + 3 * st.s) - X(st.m - 3 * st.s), gy0 - gyT); cote(X(st.m - 3 * st.s), X(st.m + 3 * st.s), y2, VIOLET, `6σ = ${f3(6 * st.s)} mm`); ctx.globalAlpha = 1; } }
  if (etape >= 3) {
    cote(X(TI), X(TS), y1, ROUGE, 'IT = 0,10 mm');
    const a = etape === 3 ? entre(u, 0.8, 1.6) : 1;
    if (a > 0) { ctx.globalAlpha = a; cote(X(st.m - 3 * st.s), X(st.m + 3 * st.s), y2, VIOLET, `6σ = ${f3(6 * st.s)} mm`); ctx.globalAlpha = 1; }
  }
  // courbe en cloche (dès l'étape 3)
  if (etape >= 2) { const a = etape === 2 ? entre(u, 2.6, 3.3) : 1; if (a > 0) { ctx.save(); ctx.beginPath(); ctx.rect(gx0, z.y, gx1 - gx0, z.h); ctx.clip(); ctx.globalAlpha = a; ctx.strokeStyle = VIOLET; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 160; i++) { const x = XMIN + (XMAX - XMIN) * i / 160, d = N * PAS / (st.s * Math.sqrt(2 * Math.PI)) * Math.exp(-((x - st.m) ** 2) / (2 * st.s * st.s)); ctx[i ? 'lineTo' : 'moveTo'](X(x), gy0 - d * hp); } ctx.stroke(); ctx.globalAlpha = 1; ctx.restore(); } }
}

function boucle(t) { const u = (t - t0) / 1000; majEquation(u); if (W && H) dessiner(t); requestAnimationFrame(boucle); }
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

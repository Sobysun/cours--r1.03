// R1.03 · Chapitre II — Visualiser : programmer une découpe laser (coordonnées, changement d'origine par translation), version 2D
const fmt = x => String(Math.round(x)).replace(/^-/, '−');
const lisse = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
const OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#8a8f99', VERT = '#5fd38d', ROUGE = '#ff3b30', ROUGE_F = '#a3151e';   // repère O en rouge, repère O′ en rouge foncé

// ---------- canevas ----------
const vue = document.getElementById('vue');
const cv = document.createElement('canvas'); vue.appendChild(cv);
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function taille() { DPR = Math.min(2, devicePixelRatio || 1); W = vue.clientWidth; H = vue.clientHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; texture = null; }
addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);

// ---------- données ----------
const T = 150;                                                 // tôle de 150 × 150 mm
const HEXA = [[60, 40], [100, 40], [120, 70], [100, 100], [60, 100], [40, 70]];
let pts = HEXA.map(p => p.slice());
let etape = 0, t0 = performance.now(), maintenant = t0;
let a = 0, b = 0;                                              // translation de l'origine : O′ = (a ; b)
let tete = null;                                               // découpe : { s, L, depart }
let sillon = [];                                               // trait de coupe : points { x, y, t }
let chute = 0;                                                 // la pièce découpée tombe (0 → 1)
let particules = [];
const el = id => document.getElementById(id);
const tableau = el('tableau'), equation = el('equation'), retenir = el('retenir');
document.body.append(tableau, equation, retenir);

// ---------- étapes ----------
const NOTES = [
  "Un <b>repère (O ; x, y)</b> : une origine et deux axes gradués, ici en millimètres.",
  "Un point se repère par ses <b>coordonnées (x ; y)</b> : l'abscisse d'abord, l'ordonnée ensuite.",
  "La machine lit le programme <b>ligne par ligne</b> : l'ordre des points définit le contour.",
  "Changer d'origine, c'est une <b>translation de vecteur OO′(a ; b)</b> : selon x, seules les abscisses changent (<b>x′ = x − a</b>) ; selon y, seules les ordonnées (<b>y′ = y − b</b>).",
  "Le contour est <b>fermé</b> : après le dernier point, le laser revient au premier.",
  null,
];
const ETAPES = [
  { txt: "La <b>table de découpe</b> et sa tôle, vues de dessus : un repère <b>(O ; x, y)</b> en millimètres." },
  { txt: "D'abord le <b>programme</b> : le tableau des coordonnées (x ; y) de chaque point de la pièce." },
  { txt: "La machine <b>lit le programme</b> : chaque ligne place son point, puis le contour se trace." },
  { txt: "On change d'origine : d'abord <b>a = 30 mm selon x</b>, puis <b>b = 30 mm selon y</b>. La nouvelle origine est <b>O′(30 ; 30)</b>." },
  { txt: "La <b>découpe</b> : le laser suit les points dans l'ordre du programme ; chaque ligne exécutée disparaît." },
  { txt: "<b>À vous de jouer</b> : touchez la tôle pour placer vos points (8 au plus) ou tapez-les dans le tableau, puis <b>Découper</b>." },
];
const legende = el('legende'), nav = el('points');
nav.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...nav.children];
function aller(e) {
  etape = Math.max(0, Math.min(ETAPES.length - 1, e));
  legende.innerHTML = ETAPES[etape].txt;
  P.forEach((x, i) => x.classList.toggle('actif', i === etape));
  el('prec').disabled = etape === 0; el('suiv').disabled = etape === ETAPES.length - 1;
  t0 = performance.now(); chute = 0; sillon = []; particules = [];
  pts = etape === 5 ? [] : HEXA.map(p => p.slice());
  a = etape === 4 ? 30 : 0; b = etape === 4 ? 30 : 0;
  tete = etape === 4 ? { s: 0, L: perimetre(pts), depart: t0 + 900 } : null;
  el('jouer').style.display = etape === 5 ? 'flex' : 'none';
  tableau.style.display = etape === 0 ? 'none' : 'block';
  equation.style.display = etape >= 3 && etape <= 4 ? 'block' : 'none';
  const notes = NOTES.slice(0, etape + 1).filter(Boolean);
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + notes.map((n, i) => `<div class="rnote${i === notes.length - 1 && etape < 5 ? ' neuve' : ''}">${n}</div>`).join('');
  majTableau(true);
}
el('prec').onclick = () => aller(etape - 1);
el('suiv').onclick = () => aller(etape + 1);
el('rejouer').onclick = () => aller(0);
P.forEach((x, i) => x.onclick = () => aller(i));
retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));

// ---------- contour ----------
const perimetre = q => q.reduce((s, p, i) => s + Math.hypot(q[(i + 1) % q.length][0] - p[0], q[(i + 1) % q.length][1] - p[1]), 0);
function surContour(q, s) {
  for (let i = 0; i < q.length; i++) {
    const A = q[i], B = q[(i + 1) % q.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (s <= l) return { p: [A[0] + (B[0] - A[0]) * s / l, A[1] + (B[1] - A[1]) * s / l], i };
    s -= l;
  }
  return { p: q[0].slice(), i: q.length };
}

// ---------- tableau (écran de commande) ----------
let signature = '';
function majTableau(force) {
  const t = maintenant - t0, n = pts.length;
  const prime = etape >= 3 && etape <= 4;
  const hx = prime ? 'x′' : 'x', hy = etape === 4 || (etape === 3 && b > 0) ? 'y′' : 'y';
  const nLignes = etape === 1 ? Math.min(n, Math.floor((t - 300) / 650) + 1) : n;
  const active = etape === 2 ? Math.floor((t - 400) / 900) : -1;
  const fait = tete && tete.s > 0 ? surContour(pts, tete.s).i : -1;
  let lignes = '';
  for (let i = 0; i < Math.max(0, nLignes); i++) {
    if (etape === 4 && tete && tete.s > 0 && (i < fait || tete.s >= tete.L)) continue;           // ligne exécutée : retirée
    const p = pts[i], x = p[0] - a, y = p[1] - b;
    const cls = (etape === 2 && i === active) || (etape === 4 && i === fait && tete.s > 0) ? 'active' : etape === 1 && i === nLignes - 1 ? 'nouvelle' : '';
    const cx = etape === 3 && a > 0.2 && a < 29.8 ? ' class="change"' : '', cy = etape === 3 && b > 0.2 && b < 29.8 ? ' class="change"' : '';
    if (etape === 5) lignes += `<tr><td>P${i + 1}</td><td><input data-i="${i}" data-k="0" value="${fmt(x)}" inputmode="numeric"></td><td><input data-i="${i}" data-k="1" value="${fmt(y)}" inputmode="numeric"></td></tr>`;
    else lignes += `<tr class="${cls}"><td>P${i + 1}</td><td${cx}>${fmt(x)}</td><td${cy}>${fmt(y)}</td></tr>`;
  }
  if (etape === 5 && n === 0) lignes = '<tr><td colspan="3" class="vide">touchez la tôle pour placer P1</td></tr>';
  if (etape === 4 && tete && tete.s >= tete.L) lignes = '<tr><td colspan="3" class="fin">✔ programme exécuté</td></tr>';
  const html = `<div class="titre">PROGRAMME · origine ${prime ? 'O′' : 'O'}</div><table><tr><th>point</th><th>${hx} (mm)</th><th>${hy} (mm)</th></tr>${lignes}</table>`;
  if (force || html !== signature) {
    if (etape === 5 && !force && tableau.contains(document.activeElement)) return;
    tableau.innerHTML = html; signature = html;
  }
}
tableau.addEventListener('change', ev => {
  const e = ev.target; if (!e.dataset || e.dataset.i === undefined) return;
  const v = parseFloat(String(e.value).replace(',', '.').replace('−', '-'));
  if (Number.isFinite(v)) pts[+e.dataset.i][+e.dataset.k] = Math.max(0, Math.min(T, Math.round(v)));
  tete = null; sillon = []; chute = 0; majTableau(true);
});

// ---------- équation de la translation (en haut) ----------
function majEquation() {
  const vive = v => `<span class="vive">${fmt(v)}</span>`;
  let h;
  if (etape === 3 && b <= 0) h = `<div class="eq">x′ = x − ${vive(a)}</div><div class="eq gris">y′ = y</div><div class="sous">vecteur de translation ( ${vive(a)} ; 0 )</div>`;
  else if (etape === 3 && b < 30) h = `<div class="eq">x′ = x − 30</div><div class="eq">y′ = y − ${vive(b)}</div><div class="sous">vecteur de translation <b>OO′</b> ( 30 ; ${vive(b)} )</div>`;
  else h = `<div class="eq">x′ = x − 30</div><div class="eq">y′ = y − 30</div><div class="sous">vecteur <b>OO′</b> ( 30 ; 30 )</div>`;
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- texture de tôle brossée (calculée une fois par taille) ----------
let texture = null;
function tole(px) {
  if (texture && texture.width === Math.round(px * DPR)) return texture;
  const c = document.createElement('canvas'); c.width = c.height = Math.max(2, Math.round(px * DPR));
  const g = c.getContext('2d'), n = c.width;
  const d = g.createLinearGradient(0, 0, n, n); d.addColorStop(0, '#7d848d'); d.addColorStop(0.45, '#a9b0b8'); d.addColorStop(0.55, '#b3bac2'); d.addColorStop(1, '#858c95');
  g.fillStyle = d; g.fillRect(0, 0, n, n);
  for (let i = 0; i < n * 1.4; i++) { const y = Math.random() * n; g.strokeStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)'; g.lineWidth = 0.6 * DPR; g.beginPath(); const x0 = Math.random() * n; g.moveTo(x0, y); g.lineTo(x0 + n * (0.2 + Math.random() * 0.6), y); g.stroke(); }
  texture = c; return c;
}

// ---------- dessin ----------
let ech = 1, ox = 0, oy = 0;
const X = x => ox + x * ech, Y = y => oy - y * ech;
function texte(t, x, y, coul = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = coul; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }
function ligne(x1, y1, x2, y2, coul, l = 1, tirets = null) { ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function fleche(x1, y1, x2, y2, coul, l = 2.2) { ligne(x1, y1, x2, y2, coul, l); const t = Math.atan2(y2 - y1, x2 - x1); ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 11 * Math.cos(t - 0.38), y2 - 11 * Math.sin(t - 0.38)); ctx.lineTo(x2 - 11 * Math.cos(t + 0.38), y2 - 11 * Math.sin(t + 0.38)); ctx.fill(); }
function chemin(q) { ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath(); }
function etiquette(t, x, y, coul, fond = 'rgba(11,12,16,.82)') {
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif'; const w = ctx.measureText(t).width + 12;
  ctx.fillStyle = fond; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 10, w, 20, 6); ctx.fill();
  texte(t, x, y, coul, 13, 'center', 700);
}
const mel = (A, B, u) => A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, u))));
function mise() {
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);              // cadre large mais bas (UPdago) : « À retenir » replié en bouton
  document.body.classList.toggle('compact', compact);
  if (compact) {
    const lt = Math.max(250, tableau.offsetWidth || 0);
    const cote = Math.max(120, Math.min(bas - 205, W - lt - 140));
    ech = cote / T; ox = Math.max(56, (W - cote - lt - 60) / 2 + 30); oy = 140 + cote;
    const xd = ox + cote + 44;
    tableau.style.left = xd + 'px'; tableau.style.top = '130px';
    retenir.style.left = ''; retenir.style.top = ''; retenir.style.maxHeight = '';
    equation.style.left = (ox + cote / 2) + 'px'; equation.style.top = '40px';
  } else if (!portrait) {
    const cote = Math.min(bas - 210, W - 620);
    ech = cote / T; ox = Math.max(70, (W - cote - 560) / 2 + 50); oy = 140 + cote;
    const xd = ox + cote + 56;
    tableau.style.left = xd + 'px'; tableau.style.top = '150px';
    const hautNotes = 150 + (tableau.style.display === 'none' ? 0 : (tableau.offsetHeight || 0) + 14);
    retenir.style.left = xd + 'px'; retenir.style.top = hautNotes + 'px';
    retenir.style.maxHeight = Math.max(60, bas - hautNotes - 14) + 'px';   // jamais par-dessus la barre du bas
    equation.style.left = (ox + cote / 2) + 'px'; equation.style.top = '42px';
  } else {
    // Téléphone en portrait : la tôle au-dessus, le tableau du programme dessous. On réserve la place de
    // 3 lignes au moins (la tôle ne rapetisse qu'à partir de la 4e) et la tôle garde au moins 120 px de côté.
    const hTab = 44 + 24 * (Math.max(3, pts.length) + 1);
    const cote = Math.max(120, Math.min(W - 96, bas - 190 - hTab));   // 96 px : place des graduations à gauche
    ech = cote / T; ox = (W - cote) / 2 + 14; oy = 150 + cote;
    tableau.style.left = '50%'; tableau.style.top = (oy + 36) + 'px';
    equation.style.left = '50%'; equation.style.top = (W < 480 ? 84 : 44) + 'px';   // étroit : sous la pastille « À retenir »
    retenir.style.left = ''; retenir.style.top = ''; retenir.style.maxHeight = '';
  }
}
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  mise();
  const n = pts.length, dt = (t - t0) / 1000;
  // table de découpe : cadre et lamelles crantées
  const m = 14;
  ctx.fillStyle = '#121418'; ctx.fillRect(X(-m), Y(T + m), (T + 2 * m) * ech, (T + 2 * m) * ech);
  for (let x = -m + 4; x < T + m; x += 9) {
    ligne(X(x), Y(-m + 2), X(x), Y(T + m - 2), '#2c3037', 2);
    for (let y = -m + 4; y < T + m; y += 6) ligne(X(x) - 2.5, Y(y), X(x) + 2.5, Y(y), '#383d45', 1);
  }
  ctx.strokeStyle = '#272a31'; ctx.lineWidth = 7; ctx.strokeRect(X(-m), Y(T + m), (T + 2 * m) * ech, (T + 2 * m) * ech);
  // tôle brossée (percée si la pièce est tombée)
  const tx = tole(T * ech);
  ctx.save();
  ctx.beginPath(); ctx.rect(X(0), Y(T), T * ech, T * ech);
  if (chute > 0 && n > 2) { pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath(); }
  ctx.clip('evenodd');
  ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
  ctx.drawImage(tx, X(0), Y(T), T * ech, T * ech);
  ctx.restore();
  // graduations discrètes sur la tôle
  for (let v = 10; v < T; v += 10) { const c = v % 50 === 0 ? 'rgba(20,24,30,.3)' : 'rgba(20,24,30,.13)'; ligne(X(v), Y(0), X(v), Y(T), c, 1); ligne(X(0), Y(v), X(T), Y(v), c, 1); }
  for (let v = 50; v <= T; v += 50) { texte(String(v), X(v), Y(0) + 28, GRIS, 12, 'center', 500); texte(String(v), X(0) - 26, Y(v), GRIS, 12, 'right', 500); }
  // repère (O ; x, y)
  fleche(X(0), Y(0), X(0) + 60, Y(0), ROUGE, 2.8); fleche(X(0), Y(0), X(0), Y(0) - 60, ROUGE, 2.8);
  ctx.fillStyle = ROUGE; ctx.beginPath(); ctx.arc(X(0), Y(0), 4.5, 0, Math.PI * 2); ctx.fill();
  etiquette('O', X(0) - 16, Y(0) + 15, '#fff', ROUGE); texte('x', X(0) + 68, Y(0) + 12, ROUGE, 15, 'center', 800); texte('y', X(0) - 12, Y(0) - 66, ROUGE, 15, 'center', 800);
  // contour programmé (pointillé doré), tracé après le placement des points
  const place = etape === 1 ? 0 : etape === 2 ? Math.min(n, Math.max(0, (dt - 0.4) / 0.9 + 1)) : n;
  const tracer = etape === 1 ? 0 : etape === 2 ? Math.min(n, Math.max(0, (dt - 0.6 - n * 0.9) / 0.35)) : n;
  if (n > 1 && chute < 0.01 && tracer > 0) {
    ctx.strokeStyle = '#111317'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath();
    const kk = Math.floor(tracer), fr = tracer - kk;
    for (let i = 0; i <= Math.min(kk, n); i++) { const p = pts[i % n]; i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])); }
    if (kk < n && fr > 0) { const A = pts[kk], B = pts[(kk + 1) % n]; ctx.lineTo(X(A[0] + (B[0] - A[0]) * fr), Y(A[1] + (B[1] - A[1]) * fr)); }
    ctx.stroke(); ctx.setLineDash([]);
  }
  // trait de coupe : incandescent, puis refroidi
  ctx.lineCap = 'round';
  for (let i = 1; i < sillon.length; i++) {
    const s0 = sillon[i - 1], s1 = sillon[i], age = (t - s1.t) / 1000;
    const c = age < 0.12 ? [255, 246, 210] : age < 0.7 ? mel([255, 246, 210], [255, 122, 40], (age - 0.12) / 0.58) : age < 3 ? mel([255, 122, 40], [38, 33, 30], (age - 0.7) / 2.3) : [38, 33, 30];
    ctx.strokeStyle = `rgb(${c})`; ctx.lineWidth = 2.8;
    if (age < 1) { ctx.shadowColor = 'rgba(255,120,40,.9)'; ctx.shadowBlur = 12 * (1 - age); }
    ctx.beginPath(); ctx.moveTo(X(s0.x), Y(s0.y)); ctx.lineTo(X(s1.x), Y(s1.y)); ctx.stroke(); ctx.shadowBlur = 0;
  }
  ctx.lineCap = 'butt';
  // la pièce qui tombe dans la table
  if (chute > 0.01 && n > 2) {
    const cxm = pts.reduce((s, p) => s + p[0], 0) / n, cym = pts.reduce((s, p) => s + p[1], 0) / n, f = lisse(chute), sc = 1 - 0.07 * f;
    const place2 = (dx, dy) => { ctx.translate(X(cxm) + dx, Y(cym) + dy); ctx.scale(sc, sc); ctx.translate(-X(cxm), -Y(cym)); };
    ctx.save(); place2(10 * f, 14 * f); chemin(pts); ctx.fillStyle = `rgba(0,0,0,${0.5 * f})`; ctx.filter = 'blur(6px)'; ctx.fill(); ctx.filter = 'none'; ctx.restore();
    ctx.save(); place2(3 * f, 5 * f); chemin(pts); ctx.clip(); ctx.drawImage(tx, X(0), Y(T), T * ech, T * ech); ctx.fillStyle = `rgba(0,0,0,${0.2 * f})`; ctx.fillRect(X(0), Y(T), T * ech, T * ech); ctx.restore();
    ctx.save(); place2(3 * f, 5 * f); chemin(pts); ctx.strokeStyle = 'rgba(30,26,22,.9)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
  }
  // points, avec une onde à l'apparition
  if (chute < 0.01) for (let i = 0; i < Math.min(Math.ceil(place), n); i++) {
    const p = pts[i], age = etape === 2 ? dt - 0.4 - i * 0.9 : 9, execute = tete && tete.s > 0 && i < surContour(pts, tete.s).i;
    if (age < 0) continue;
    if (age < 0.8) { ctx.strokeStyle = `rgba(232,195,90,${1 - age / 0.8})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 6 + 26 * age, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = execute ? '#4a4f58' : '#ffffff'; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 1.5; ctx.stroke();
    if (!execute) {                                            // étiquette posée à l'extérieur de la pièce
      const gx = pts.reduce((s2, q) => s2 + q[0], 0) / n, gy = pts.reduce((s2, q) => s2 + q[1], 0) / n;
      const dx = p[0] - gx, dy = p[1] - gy, d = Math.hypot(dx, dy) || 1;
      etiquette(`P${i + 1}`, X(p[0]) + 24 * dx / d, Y(p[1]) - 18 * dy / d, OR);
    }
  }
  // repère (O′ ; x′, y′) et vecteur de translation
  if (etape >= 3 && etape <= 4) {
    if (a > 0.3 || b > 0.3) fleche(X(0), Y(0), X(a), Y(b), 'rgba(163,21,30,.85)', 2);
    const o = [X(a), Y(b)];
    const la = Math.max(20, Math.min(34, 13 * ech));            // axes de O′ courts : ils ne doivent pas toucher la pièce ni les étiquettes
    fleche(o[0], o[1], o[0] + la, o[1], ROUGE_F, 2.8); fleche(o[0], o[1], o[0], o[1] - la, ROUGE_F, 2.8);
    ctx.fillStyle = ROUGE_F; ctx.beginPath(); ctx.arc(o[0], o[1], 4.5, 0, Math.PI * 2); ctx.fill();
    etiquette('O′', o[0] - 18, o[1] + 15, '#fff', ROUGE_F); texte('x′', o[0] + la + 5, o[1] + 12, ROUGE_F, 14, 'center', 800); texte('y′', o[0] - 13, o[1] - la - 4, ROUGE_F, 14, 'center', 800);
    if (etape === 3 && a > 0.5 && b < 0.5) { ligne(X(0), Y(0) + 44, X(a), Y(0) + 44, ROUGE_F, 1.4); ligne(X(a), Y(0) + 38, X(a), Y(0) + 50, ROUGE_F, 1.4); etiquette(`a = ${fmt(a)}`, X(a / 2), Y(0) + 44, '#fff', ROUGE_F); }
    if (etape === 3 && b > 0.5) { ligne(X(0) - 48, Y(0), X(0) - 48, Y(b), ROUGE_F, 1.4); ligne(X(0) - 54, Y(b), X(0) - 42, Y(b), ROUGE_F, 1.4); etiquette(`b = ${fmt(b)}`, X(0) - 48, Y(b / 2), '#fff', ROUGE_F); }
  }
  // étincelles et fumée
  for (const q of particules) {
    if (q.f) { ctx.fillStyle = `rgba(160,165,175,${0.2 * (1 - q.v)})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.strokeStyle = `rgba(255,${(190 + 60 * (1 - q.v)) | 0},100,${1 - q.v})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.035, q.y - q.vy * 0.035); ctx.stroke(); }
  }
  // tête laser vue de dessus : buse, halo, point de coupe
  if (tete && tete.s > 0 && tete.s < tete.L) {
    const q = surContour(pts, tete.s).p, x = X(q[0]), y = Y(q[1]);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(x, y, 0, x, y, 24); halo.addColorStop(0, 'rgba(255,240,200,.95)'); halo.addColorStop(0.18, 'rgba(255,150,60,.6)'); halo.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const bague = ctx.createRadialGradient(x - 2.5, y - 2.5, 1, x, y, 9); bague.addColorStop(0, '#f2f4f7'); bague.addColorStop(0.6, '#9aa2ac'); bague.addColorStop(1, '#4b525b');
    ctx.fillStyle = bague; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.arc(x, y, 3.6, 0, Math.PI * 2, true); ctx.fill('evenodd');
    ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- étape 7 : placer ses points ----------
function versMm(ev) { const r = cv.getBoundingClientRect(); return [((ev.clientX - r.left) - ox) / ech, (oy - (ev.clientY - r.top)) / ech]; }
cv.addEventListener('pointerdown', ev => {
  if (etape !== 5 || (tete && tete.s < tete.L)) return;
  if (chute > 0) { pts = []; tete = null; sillon = []; chute = 0; }
  const q = versMm(ev).map(v => Math.round(v / 5) * 5);
  if (q[0] < 0 || q[1] < 0 || q[0] > T || q[1] > T) return;
  if (pts.length >= 8) { legende.innerHTML = '8 points au plus : appuyez sur <b>Effacer</b> pour recommencer.'; return; }
  pts.push(q); majTableau(true);
});
el('effacer').onclick = () => { pts = []; tete = null; sillon = []; chute = 0; legende.innerHTML = ETAPES[5].txt; majTableau(true); };
el('couper').onclick = () => {
  if (pts.length < 3) { legende.innerHTML = 'Placez au moins <b>3 points</b> avant de découper.'; return; }
  chute = 0; sillon = []; tete = { s: 0, L: perimetre(pts), depart: performance.now() + 300 }; legende.innerHTML = ETAPES[5].txt;
};

// ---------- boucle ----------
let tPrec = performance.now();
function boucle(t) {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t; maintenant = t;
  const u = (t - t0) / 1000;
  if (etape === 3) { a = 30 * lisse((u - 1.0) / 3.0); b = 30 * lisse((u - 4.8) / 3.0); }   // d'abord selon x, une courte pause, puis selon y
  if (tete && t > tete.depart && tete.s < tete.L) {
    tete.s = Math.min(tete.L, tete.s + 34 * dt);
    const q = surContour(pts, tete.s).p; sillon.push({ x: q[0], y: q[1], t });
    const x = X(q[0]), y = Y(q[1]);
    for (let i = 0; i < 4; i++) { const ang = Math.random() * Math.PI * 2, v = 40 + Math.random() * 90; particules.push({ x, y, vx: v * Math.cos(ang), vy: v * Math.sin(ang), v: 0, d: 0.18 + Math.random() * 0.2 }); }
    if (Math.random() < 0.6) particules.push({ f: 1, x, y, vx: 10 + Math.random() * 14, vy: -14 - Math.random() * 12, r: 4, v: 0, d: 1.6 });
  }
  if (tete && tete.s >= tete.L) chute = Math.min(1, chute + dt * 1.2);
  for (const q of particules) { q.v += dt / q.d; q.x += q.vx * dt; q.y += q.vy * dt; if (q.f) q.r += dt * 14; }
  particules = particules.filter(q => q.v < 1);
  majTableau(false);
  if (etape >= 3 && etape <= 4) majEquation();
  if (W && H) dessiner(t);
  requestAnimationFrame(boucle);
}
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;
window.__pts = q => { pts = q; majTableau(true); };

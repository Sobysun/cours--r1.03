// R1.03 · Chapitre II — Visualiser : le travail d'une force et le produit scalaire (chariot tiré par une corde), version 2D
const fmt = (x, n = 0) => { const v = Math.abs(x) < 0.05 && n === 0 ? 0 : x; return (n ? v.toFixed(n) : String(Math.round(v))).replace('.', ',').replace(/^-/, '−'); };
const lisse = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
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

// ---------- état ----------
let F = 200, ALPHA = 30, D = 5;                  // N, degrés, m
let x = 0, xCible = 0;                           // position du chariot (m) et position visée (le chariot y glisse en douceur)
let alphaCible = 30;                             // l'angle affiché tourne en douceur vers sa valeur
let marche = null;                               // { t0, de, a, duree, mode }
let vitesse = 0;                                 // pour la flèche v (m/s)
let alphaDepart = 30;                            // à l'étape 5, le balayage part de l'angle affiché (pas de saut)
let etape = 0, t0 = performance.now();
let courbe = [];                                 // points (α ; W) tracés à l'étape 5
const equation = el('equation'), retenir = el('retenir');
document.body.append(equation, retenir);

const NOTES = [
  "Le <b>travail</b> d'une force mesure ce qu'elle apporte au déplacement ; il s'exprime en <b>joules</b> (1 J = 1 N·m).",
  "Seule la <b>projection de F sur le déplacement</b> travaille : F cos α. La partie perpendiculaire ne fait pas avancer.",
  "<b>Produit scalaire</b> : W = F · d = ‖F‖ × ‖d‖ × cos α.",
  "Avec les <b>coordonnées</b> : F · d = F<sub>x</sub> d<sub>x</sub> + F<sub>y</sub> d<sub>y</sub>.",
  "Si α = 90°, F · d = 0 : les vecteurs sont <b>orthogonaux</b>. Si α < 90°, W > 0 (force <b>motrice</b>) ; si α > 90°, W < 0 (force <b>résistante</b>).",
  null,
];
const ETAPES = [
  { txt: "Un chariot d'atelier tiré par une corde inclinée : la force <b>F</b> (200 N) le déplace de <b>d</b> (5 m)." },
  { txt: "On décompose F : la partie <b>le long du déplacement</b> fait avancer le chariot, la partie <b>verticale</b> ne fait que le soulager." },
  { txt: "Le <b>travail</b> de F est le <b>produit scalaire</b> F · d : il se cumule pendant que le chariot avance." },
  { txt: "Le même calcul <b>avec les coordonnées</b> des deux vecteurs donne le même résultat." },
  { txt: "On fait varier l'angle α : le travail est <b>maximal</b> à 0°, <b>nul</b> à 90°, <b>négatif</b> au-delà." },
  { txt: "<b>À vous de jouer</b> : réglez F, α et d, puis <b>Tirer</b>." },
];
const legende = el('legende'), nav = el('points');
nav.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...nav.children];
function aller(e) {
  etape = Math.max(0, Math.min(ETAPES.length - 1, e));
  legende.innerHTML = ETAPES[etape].txt;
  P.forEach((b, i) => b.classList.toggle('actif', i === etape));
  el('prec').disabled = etape === 0; el('suiv').disabled = etape === ETAPES.length - 1;
  t0 = performance.now(); courbe = [];
  if (etape < 5) { F = 200; D = 5; }
  alphaCible = 30; marche = null; alphaDepart = ALPHA;
  if (etape === 5) setTimeout(() => { if (etape === 5 && !marche) tirer(); }, 1200);   // un premier tirage sans appuyer
  xCible = etape <= 1 || etape === 5 ? 0 : D;                  // 1-2 : au départ ; 3 : il roule ; 4-5 : à l'arrivée ; 6 : il repart de 0
  if (etape === 2) { xCible = 0; marche = { t0: t0 + 700 + (x > 0.05 ? 900 : 0), de: 0, a: D, duree: 4, mode: 'moteur' }; }
  const notes = NOTES.slice(0, etape + 1).filter(Boolean);
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + notes.map((n, i) => `<div class="rnote${i === notes.length - 1 && etape < 5 ? ' neuve' : ''}">${n}</div>`).join('');
  el('jouer').style.display = etape === 5 ? 'flex' : 'none';
  synchro();
}
el('prec').onclick = () => aller(etape - 1);
el('suiv').onclick = () => aller(etape + 1);
el('rejouer').onclick = () => aller(0);
P.forEach((b, i) => b.onclick = () => aller(i));
retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));

// ---------- réglages ----------
const iF = el('iF'), iA = el('iA'), iD = el('iD');
function synchro() { iF.value = F; iA.value = alphaCible; iD.value = D; el('vF').textContent = F + ' N'; el('vA').textContent = alphaCible + '°'; el('vD').textContent = fmt(D, 1) + ' m'; }
let relance = null;
function tirer() {                                              // le mouvement dépend du signe de cos α
  const c = Math.cos(alphaCible * Math.PI / 180), mode = c > 0.02 ? 'moteur' : c < -0.02 ? 'frein' : 'neutre';
  xCible = 0; marche = { t0: performance.now() + (x > 0.05 ? 700 : 150), de: 0, a: D, duree: 1.2 + D * 0.6, mode };
}
const regle = () => { synchro(); clearTimeout(relance); relance = setTimeout(tirer, 450); };   // chaque réglage relance le tirage
iF.oninput = () => { F = +iF.value; regle(); };
iA.oninput = () => { alphaCible = +iA.value; regle(); };
iD.oninput = () => { D = +iD.value; regle(); };
el('tirer').onclick = tirer;

// ---------- équation (en haut) ----------
function majEquation(t) {
  const a = ALPHA * Math.PI / 180, c = Math.cos(a), Wt = F * D * c, fx = F * c, fy = F * Math.sin(a);
  const Wc = F * c * x;                                         // travail déjà fourni
  const col = v => v > 0.5 ? VERT : v < -0.5 ? ROUGE : '#b9bcc4';
  let h = '';
  if (etape === 0) h = `<div class="eq">F = 200 N &nbsp; α = 30° &nbsp; d = 5 m</div>`;
  if (etape === 1) h = `<div class="eq"><span style="color:${VERT}">F cos α</span> = 200 × cos 30° ≈ ${fmt(fx, 1)} N</div><div class="eq gris">F sin α = 200 × sin 30° = ${fmt(fy, 0)} N</div>`;
  if (etape === 2) h = `<div class="eq">W = F · d = ‖F‖ × ‖d‖ × cos α</div><div class="eq">= 200 × 5 × cos 30° ≈ <span class="vive" style="color:${col(Wc)}">${fmt(Wc)} J</span></div>`;
  if (etape === 3) h = `<div class="eq">F = ( ${fmt(fx, 1)} ; ${fmt(fy, 0)} ) &nbsp; d = ( 5 ; 0 )</div><div class="eq">F · d = ${fmt(fx, 1)} × 5 + ${fmt(fy, 0)} × 0 ≈ <span class="vive" style="color:${VERT}">${fmt(Wt)} J</span></div>`;
  if (etape === 4) h = `<div class="eq">W = 200 × 5 × cos ${Math.round(ALPHA)}° = <span class="vive" style="color:${col(Wt)}">${fmt(Wt)} J</span></div><div class="sous">${Math.abs(ALPHA - 90) < 1 ? 'F ⊥ d : produit scalaire <b>nul</b> — F ne fait ni avancer ni freiner' : ALPHA < 90 ? 'force <b>motrice</b> (W > 0) : elle fait avancer' : 'force <b>résistante</b> (W < 0) : elle <b>freine</b> un chariot déjà lancé'}</div>`;
  if (etape === 5) h = `<div class="eq">W = ${F} × ${fmt(D, 1)} × cos ${Math.round(ALPHA)}° = <span class="vive" style="color:${col(Wt)}">${fmt(Wt)} J</span></div><div class="sous">${Math.cos(a) < -0.02 ? 'le chariot est <b>lancé</b> à la main : F le <b>freine</b> jusqu\'à l\'arrêt' : Math.abs(Math.cos(a)) <= 0.02 ? 'chariot lancé : F ne le freine pas et ne l\'accélère pas' : 'F fait <b>avancer</b> le chariot, parti de l\'arrêt'}</div>`;
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- dessin ----------
let ech = 100, x0 = 0, ysol = 0;                 // pixels par mètre, abscisse du point de départ, hauteur du sol
const X = m => x0 + m * ech;
function texte(t, px, py, coul = TEXTE, taille = 14, al = 'center', gras = 600) { ctx.fillStyle = coul; ctx.font = `${gras} ${taille}px "Segoe UI", system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, px, py); }
function ligne(x1, y1, x2, y2, coul, l = 1, tirets = null) { ctx.strokeStyle = coul; ctx.lineWidth = l; ctx.setLineDash(tirets || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function fleche(x1, y1, x2, y2, coul, l = 3) { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return; const t = Math.atan2(y2 - y1, x2 - x1), tl = Math.min(14, L * 0.45); ligne(x1, y1, x2 - tl * 0.7 * Math.cos(t), y2 - tl * 0.7 * Math.sin(t), coul, l); ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - tl * Math.cos(t - 0.4), y2 - tl * Math.sin(t - 0.4)); ctx.lineTo(x2 - tl * Math.cos(t + 0.4), y2 - tl * Math.sin(t + 0.4)); ctx.fill(); }
function pastille(t, px, py, coul, fond = 'rgba(11,12,16,.85)') { ctx.font = '700 14px "Segoe UI", system-ui, sans-serif'; const w = ctx.measureText(t).width + 14; ctx.fillStyle = fond; ctx.beginPath(); ctx.roundRect(px - w / 2, py - 11, w, 22, 7); ctx.fill(); texte(t, px, py, coul, 14, 'center', 700); }
function chariot(px, py, s) {                    // servante d'atelier vue de côté ; px : avant du chariot, py : sol
  const l = 1.0 * s, h = 0.78 * s, r = 0.09 * s, bx = px - l;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(px - l / 2, py + 3, l * 0.55, 6, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(0, py - h, 0, py - 2 * r); g.addColorStop(0, '#d8382c'); g.addColorStop(1, '#9e2219');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, py - h - 2 * r, l, h, 6); ctx.fill();
  for (let i = 1; i < 4; i++) { const yy = py - 2 * r - h + i * h / 4; ligne(bx + 6, yy, px - 6, yy, 'rgba(0,0,0,.35)', 1.5); ctx.fillStyle = '#c9ced5'; ctx.fillRect(px - l / 2 - 14, yy - h / 8 - 2, 28, 4); }
  ctx.fillStyle = '#c9ced5'; ctx.fillRect(bx, py - h - 2 * r - 6, l, 6);
  ligne(bx - 4, py - h - 2 * r - 2, bx - 16, py - h - 2 * r - 30, '#9aa2ac', 4); ligne(bx - 16, py - h - 2 * r - 30, bx + 10, py - h - 2 * r - 30, '#9aa2ac', 4);
  for (const cx of [bx + r * 1.6, px - r * 1.6]) {                         // roues qui tournent
    ctx.fillStyle = '#20232a'; ctx.beginPath(); ctx.arc(cx, py - r, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8f969f'; ctx.beginPath(); ctx.arc(cx, py - r, r * 0.45, 0, Math.PI * 2); ctx.fill();
    const rot = x / (0.09) ; for (let k = 0; k < 3; k++) { const a = rot + k * 2.094; ligne(cx, py - r, cx + r * 0.8 * Math.cos(a), py - r + r * 0.8 * Math.sin(a), '#555b63', 2); }
  }
  ctx.fillStyle = '#c9ced5'; ctx.beginPath(); ctx.arc(px + 2, py - 2 * r - h * 0.5, 5, 0, Math.PI * 2); ctx.fill();   // anneau d'accroche
  return [px + 2, py - 2 * r - h * 0.5];
}
function dessiner(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  const bas = el('bas').getBoundingClientRect().top, portrait = W < H;
  const compact = !portrait && (W < 1100 || H < 700);              // cadre large mais bas (UPdago) : « À retenir » replié, la scène prend toute la largeur
  document.body.classList.toggle('compact', compact);
  const eqB = equation.style.display === 'none' ? 40 : equation.getBoundingClientRect().bottom;
  if (compact) {
    ysol = bas - 88;
    ech = Math.min((W - 20) / 8.45, (ysol - eqB - 14) / 3.3);
    x0 = (W - 8.45 * ech) / 2 + ech * 1.4;
  } else {
    const larg = portrait ? W - 20 : Math.min(W * 0.62, W - 460);
    ech = portrait ? larg / 8.45 : larg / 7.2;                       // téléphone : marge à droite pour F et l'angle quand le chariot est à 5 m
    x0 = portrait ? 10 + ech * 1.4 : Math.max(40, (W - 420 - larg) / 2) + ech * 1.55;
    ysol = portrait ? Math.min(bas - 110, H * 0.6) : Math.min(bas - 70, 140 + ech * 3.4);
  }
  const a = ALPHA * Math.PI / 180, kF = ech * 1.25 / 200;        // 200 N ↦ 1,25 m à l'écran
  // sol d'atelier et règle graduée
  const gs = ctx.createLinearGradient(0, ysol, 0, ysol + 60); gs.addColorStop(0, '#2a2d33'); gs.addColorStop(1, '#16181c');
  ctx.fillStyle = gs; ctx.fillRect(0, ysol, W, 60);
  ligne(0, ysol, W, ysol, '#4a4f58', 2);
  for (let m = 0; m <= 7; m++) { ligne(X(m), ysol + 4, X(m), ysol + 14, '#6e737d', 1.5); texte(`${m} m`, X(m), ysol + 26, GRIS, 12, 'center', 500); }
  // silhouette du chariot à l'arrivée (étapes 1-2) : on voit d avant le mouvement
  const s = ech * 0.95;
  if (etape <= 1) { ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(X(D) - s, ysol - 0.78 * s - 0.18 * s, s, 0.78 * s, 6); ctx.stroke(); ctx.setLineDash([]); texte('arrivée', X(D) - s / 2, ysol - 0.96 * s - 12, 'rgba(255,255,255,.5)', 12, 'center', 500); }
  // chariot
  const [ax, ay] = chariot(X(x), ysol, s);
  // flèche vitesse au-dessus du chariot pendant le mouvement
  if (Math.abs(vitesse) > 0.05) { const vy = ysol - s * 1.25, L = Math.min(ech * 1.4, Math.abs(vitesse) * ech * 0.55); fleche(X(x) - s / 2 - L / 2, vy, X(x) - s / 2 + L / 2, vy, '#c79bff', 3); texte('v', X(x) - s / 2, vy - 14, '#c79bff', 14, 'center', 800); }
  // corde et vecteur F
  const ux = Math.cos(a), uy = -Math.sin(a);
  ligne(ax, ay, ax + ux * ech * 2.2, ay + uy * ech * 2.2, '#c9b48a', 3);
  for (let k = 0; k < 14; k++) { const u = k / 14; ligne(ax + ux * ech * 2.2 * u, ay + uy * ech * 2.2 * u, ax + ux * ech * 2.2 * (u + 0.035), ay + uy * ech * 2.2 * (u + 0.035) + 2, '#8a7a58', 1); }
  const fx = F * Math.cos(a) * kF, fy = F * Math.sin(a) * kF;
  // projection de F (étapes 2 à 6)
  if (etape >= 1) {
    ligne(ax + fx, ay - fy, ax + fx, ay, 'rgba(255,255,255,.55)', 1.4, [5, 4]);
    fleche(ax, ay, ax + fx, ay, VERT, 4);
    if (etape === 1) { fleche(ax, ay, ax, ay - fy, '#9aa0aa', 3); pastille('F cos α', ax + fx / 2, ay + 18, VERT); pastille('F sin α', ax, ay - fy - 16, '#b9bcc4'); }
  }
  fleche(ax, ay, ax + fx, ay - fy, ORANGE, 4);
  pastille('F', ax + fx + 14 * ux + 6, ay - fy + 14 * uy - 6, ORANGE);
  // angle α
  ctx.strokeStyle = OR; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ax, ay, 34, -a, 0, a < 0); ctx.stroke();
  texte(`α = ${Math.round(ALPHA)}°`, ax + 46 * Math.cos(a / 2) + 22, ay - 46 * Math.sin(a / 2) - 4, OR, 14, 'center', 700);
  ligne(ax, ay, ax + ech * 1.5, ay, 'rgba(232,195,90,.35)', 1, [3, 4]);
  // vecteur déplacement d
  const yd = ysol + 46;
  fleche(X(0), yd, X(D), yd, BLEU, 4); pastille(`d = ${fmt(D, 1)} m`, X(D / 2), yd + 20, BLEU);
  ligne(X(0), ysol, X(0), yd + 6, 'rgba(77,155,255,.5)', 1, [3, 3]);
  // repère (étape 4) : axes x et y au point d'accroche
  if (etape === 3) { fleche(ax, ay, ax + ech * 1.6, ay, '#ff3b30', 2.4); fleche(ax, ay, ax, ay - ech * 1.0, '#ff3b30', 2.4); texte('x', ax + ech * 1.6 + 10, ay + 10, '#ff3b30', 15, 'center', 800); texte('y', ax - 10, ay - ech * 1.0, '#ff3b30', 15, 'center', 800);
    pastille(`Fx = ${fmt(F * Math.cos(a), 1)}`, ax + fx / 2, ay + 18, VERT); pastille(`Fy = ${fmt(F * Math.sin(a), 0)}`, W < H ? ax - 34 : ax + fx + 44, ay - fy / 2, '#b9bcc4'); }
  // compteur de travail
  const Wc = F * Math.cos(a) * x, col = Wc > 0.5 ? VERT : Wc < -0.5 ? ROUGE : '#b9bcc4';
  if (etape === 2 || etape === 5) {
    const bx = portrait ? W / 2 : compact ? Math.max(90, x0 - ech * 0.5) : 150, by = portrait ? ysol - ech * 3.4 : compact ? Math.max(eqB + 42, Math.min(eqB + 80, ysol - ech * 1.35 - 46)) : 190;   // en haut à gauche : jamais sous l'encadré « À retenir »
    ctx.fillStyle = 'rgba(11,12,16,.88)'; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(bx - 78, by - 34, 156, 68, 12); ctx.fill(); ctx.stroke();
    texte('TRAVAIL W', bx, by - 16, GRIS, 12, 'center', 600); texte(`${fmt(Wc)} J`, bx, by + 10, col, 28, 'center', 700);
  }
  // courbe W(α) (étape 5)
  if (etape === 4) {
    const gw = portrait ? W - 70 : compact ? Math.min(260, W * 0.3) : Math.min(300, W * 0.24), gh = portrait || compact ? 100 : 130, gx = portrait ? 40 : 56, gy = portrait ? ysol - ech * 2.4 - gh / 2 - 34 : compact ? eqB + 36 + gh / 2 : 200;
    ctx.fillStyle = 'rgba(11,12,16,.88)'; ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(gx - 16, gy - gh / 2 - 26, gw + 34, gh + 52, 10); ctx.fill(); ctx.stroke();
    const GX = al => gx + gw * al / 180, GY = w => gy - (gh / 2) * w / 1000;
    ligne(gx, gy, gx + gw, gy, '#4a4f58', 1.2); ligne(gx, gy - gh / 2, gx, gy + gh / 2, '#4a4f58', 1.2);
    for (const al of [0, 90, 180]) texte(`${al}°`, GX(al), gy + gh / 2 + 12, GRIS, 11, 'center', 500);
    texte('W (J)', gx + 4, gy - gh / 2 - 12, GRIS, 11, 'left', 600); texte('1000', gx - 6, GY(1000), GRIS, 10, 'right', 500); texte('−1000', gx - 6, GY(-1000), GRIS, 10, 'right', 500);
    ligne(GX(90), gy - gh / 2, GX(90), gy + gh / 2, 'rgba(255,255,255,.12)', 1, [3, 3]);
    ctx.strokeStyle = OR; ctx.lineWidth = 2.4; ctx.beginPath(); courbe.forEach((q, i) => i ? ctx.lineTo(GX(q[0]), GY(q[1])) : ctx.moveTo(GX(q[0]), GY(q[1]))); ctx.stroke();
    const Wt = 1000 * Math.cos(a); ctx.fillStyle = Wt > 0.5 ? VERT : Wt < -0.5 ? ROUGE : TEXTE; ctx.beginPath(); ctx.arc(GX(ALPHA), GY(Wt), 6, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- boucle ----------
let tPrec = performance.now();
function boucle(t) {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  vitesse = 0;
  if (marche && t > marche.t0) {
    // force constante : départ arrêté et accélération uniforme (x ∝ u²), ou chariot lancé freiné jusqu'à l'arrêt (x ∝ 1 − (1 − u)²)
    const u = Math.min(1, (t - marche.t0) / 1000 / marche.duree), L = marche.a - marche.de;
    const f = marche.mode === 'frein' ? 1 - (1 - u) ** 2 : marche.mode === 'neutre' ? u : u * u;
    const df = marche.mode === 'frein' ? 2 * (1 - u) : marche.mode === 'neutre' ? 1 : 2 * u;
    x = marche.de + L * f; vitesse = u < 1 ? L * df / marche.duree : 0; xCible = x;
    if (u >= 1) marche = null;
  } else x += (xCible - x) * Math.min(1, dt * 3);
  if (etape !== 4) ALPHA += (alphaCible - ALPHA) * Math.min(1, dt * 4);
  if (etape === 4) {                                            // α : 0° → 150°, avec des arrêts à 0°, 90° et 150°
    const u = (t - t0) / 1000, seq = [[alphaDepart, 0, 1.2], [0, 90, 3.2], [90, 90, 1.8], [90, 150, 2.0], [150, 150, 2.0]];
    let s = u, al = 150; for (const [a1, a2, d] of seq) { if (s <= d) { al = a1 + (a2 - a1) * lisse(s / d); break; } s -= d; }
    ALPHA = al; if (!courbe.length || Math.abs(courbe[courbe.length - 1][0] - al) > 0.5) courbe.push([al, 1000 * Math.cos(al * Math.PI / 180)]);
  }
  majEquation(t);
  if (W && H) dessiner(t);
  requestAnimationFrame(boucle);
}
taille();
aller(0);
requestAnimationFrame(boucle);
window.__aller = aller;

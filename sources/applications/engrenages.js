// R1.03 · Chapitre IV — Visualiser : les engrenages de la composée, (f∘g)′(x) = f′(g(x)) · g′(x)
// Organisation du fichier : textes des étapes (NOTES = « À retenir », ETAPES = légendes et sous-titres seq)
// → commandes « À vous de jouer » → calculs → dessin image par image (demarrer). Mise en page et outils : cadre2d.js.
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';

const NOTES = [
  ["Deux roues qui engrènent : si la menante a <b>nA</b> dents et la menée <b>nB</b>, la menée tourne <b>nA/nB</b> fois plus vite.", "Ici : u = 3x (36/12) puis y = 2u (24/12)."],
  ["Le rapport global d'un train d'engrenages est le <b>produit</b> des rapports : y = 2 × 3 x = 6x.", "C'est la règle de la composée : <b>(f∘g)′(x) = f′(g(x)) × g′(x)</b>, les « vitesses » se multiplient."],
  ["Quand les fonctions ne sont pas affines, le rapport change avec x : un petit intervalle Δx est multiplié par <b>g′(x)</b>, puis par <b>f′(u)</b>, avec u = g(x).", "Pour y = sin(x²) : y′ = cos(x²) × 2x. On dérive « de l'extérieur vers l'intérieur » et on multiplie."],
  ["Si un facteur est <b>négatif</b>, l'intervalle est retourné : la fonction décroît à cet endroit."],
];
const ETAPES = [
  { txt: "Un <b>train d'engrenages</b> : la roue x entraîne la roue u, solidaire de la roue qui entraîne y. Comptez les tours de chaque roue." },
  { txt: "Les rapports se <b>multiplient</b> : 3 tours de u par tour de x, 2 tours de y par tour de u, donc <b>6</b> tours de y par tour de x." },
  { txt: "Pour y = sin(x²), le « rapport » varie : regardez comment un petit intervalle <b>Δx</b> est étiré par g′(x) = 2x puis par f′(u) = cos u." },
  { txt: "<b>À vous de jouer</b> : choisissez la fonction composée, déplacez x et comparez Δy/Δx au produit g′(x) × f′(u)." },
];
ETAPES[0].seq = [[0, "La grande roue <b style=\"color:#4d9bff\">bleue x</b> (36 dents) tourne lentement. Elle entraîne la petite roue <b style=\"color:#ffa45e\">orange</b> (12 dents)."], [3, "La roue orange est fixée sur le même axe que la roue <b style=\"color:#5fd38d\">verte</b> : elles tournent ensemble et forment la roue <b>u</b>. La verte entraîne la roue <b style=\"color:#ff4a3c\">rouge y</b>."], [6.5, "Suivez les rayons blancs et le compteur en bas : quand x fait 1 tour, u en fait 3 et y en fait 6."]];
ETAPES[1].seq = [[0, "Pourquoi 3 ? À chaque tour de x, ses 36 dents poussent la roue de 12 dents : elle fait 36/12 = <b>3 tours</b>."], [4, "De même, la roue verte (24 dents) fait tourner la rouge (12 dents) : 24/12 = <b>2 fois</b> plus vite."], [7.5, "Au total y tourne 3 × 2 = <b style=\"color:#e8c35a\">6 fois</b> plus vite que x. Les vitesses <b>se multiplient</b> : c'est exactement la règle de dérivation d'une composée."]];
ETAPES[2].seq = [[0, "Chaque ligne horizontale est une <b>règle graduée</b> : x en haut, u = x² au milieu, y = sin u en bas."], [3, "Le petit rectangle <b style=\"color:#4d9bff\">bleu</b> est un intervalle Δx autour de x. La bande dorée montre où la fonction u = x² l'envoie : sur le rectangle <b style=\"color:#ffa45e\">orange</b>."], [7, "Sa longueur a été multipliée par g′(x) = 2x (pastille orange). Puis sin l'envoie sur le rectangle <b style=\"color:#5fd38d\">vert</b> : longueur multipliée par f′(u) = cos u."], [12, "Au total, Δy ≈ cos(u) × 2x × Δx : on <b>multiplie</b> les deux facteurs. Si un facteur est négatif, le rectangle devient <b style=\"color:#ff4a3c\">rouge</b> : l'intervalle est retourné."]];
const aller = etapes(ETAPES, NOTES, e => { if (e === 3) synchro(); });

// ---------- les compositions proposées ----------
const COMPO = {
  sinx2: { nom: 'sin(x²)', g: x => x * x, gp: x => 2 * x, gn: 'x²', gpn: '2x', f: Math.sin, fp: Math.cos, fn: 'sin u', fpn: 'cos u', xr: [-0.3, 2.6], ur: [-0.3, 6.8], yr: [-1.3, 1.3] },
  carre: { nom: '(3x − 1)²', g: x => 3 * x - 1, gp: () => 3, gn: '3x − 1', gpn: '3', f: u => u * u, fp: u => 2 * u, fn: 'u²', fpn: '2u', xr: [-0.3, 1.2], ur: [-2, 2.8], yr: [-0.3, 7.5] },
  racine: { nom: '√(4x + 1)', g: x => 4 * x + 1, gp: () => 4, gn: '4x + 1', gpn: '4', f: u => Math.sqrt(Math.max(0, u)), fp: u => 0.5 / Math.sqrt(Math.max(1e-6, u)), fn: '√u', fpn: '1/(2√u)', xr: [-0.2, 2.2], ur: [0, 9.2], yr: [0, 3.2] },
  ln: { nom: 'ln(3x + 1)', g: x => 3 * x + 1, gp: () => 3, gn: '3x + 1', gpn: '3', f: u => Math.log(Math.max(1e-6, u)), fp: u => 1 / u, fn: 'ln u', fpn: '1/u', xr: [-0.2, 2.2], ur: [0, 7.8], yr: [-0.5, 2.2] },
};
let J = { c: 'sinx2', x: 1.2, h: 0.1 };
const sX = el('sX'), sH = el('sH');
function synchro() { const K = COMPO[J.c]; sX.min = K.xr[0] + 0.1; sX.max = K.xr[1] - 0.3; J.x = Math.min(+sX.max, Math.max(+sX.min, J.x)); sX.value = J.x; sH.value = J.h; el('vX').textContent = fmt(J.x, 2); el('vH').textContent = fmt(J.h, 2); el('compo').value = J.c; }
sX.oninput = () => { J.x = +sX.value; synchro(); };
sH.oninput = () => { J.h = +sH.value; synchro(); };
el('compo').onchange = () => { J.c = el('compo').value; J.x = (COMPO[J.c].xr[0] + COMPO[J.c].xr[1]) / 2; synchro(); };

// ---------- une roue dentée ----------
function roue(cx, cy, m, n, th, couleur, bord) {
  const ctx = C.ctx, r = m * n / 2, ra = r + m, rd = r - 1.25 * m, p = 2 * Math.PI / n;
  ctx.beginPath();
  for (let k = 0; k < n; k++) {
    const a = th + k * p;
    const pts = [[rd, a - p * 0.5], [rd, a - p * 0.28], [ra, a - p * 0.14], [ra, a + p * 0.14], [rd, a + p * 0.28]];
    pts.forEach(([R, A], i) => ctx[k === 0 && i === 0 ? 'moveTo' : 'lineTo'](cx + R * Math.cos(A), cy + R * Math.sin(A)));
  }
  ctx.closePath(); ctx.fillStyle = couleur; ctx.fill(); ctx.strokeStyle = bord; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, rd * 0.7), 0, 2 * Math.PI); ctx.fillStyle = 'rgba(11,12,16,.35)'; ctx.fill();
  // rayon repère, pour voir la rotation
  ctx.strokeStyle = TEXTE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + rd * 0.85 * Math.cos(th), cy + rd * 0.85 * Math.sin(th)); ctx.stroke();
  point(cx + rd * 0.85 * Math.cos(th), cy + rd * 0.85 * Math.sin(th), TEXTE, 4);
  ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, m * 0.9), 0, 2 * Math.PI); ctx.fillStyle = '#2c3039'; ctx.fill();
}

function trainEngrenages(z, u) {
  const nA = 36, nB = 12, nC = 24, nD = 12;
  const m = Math.min(z.w / 72, (z.h - 70) / 42), rA = m * nA / 2, rB = m * nB / 2, rC = m * nC / 2, rD = m * nD / 2;
  const larg = rA + (rA + rB) + (rC + rD) + rD + 2 * m, x0 = z.x + (z.w - larg) / 2 + rA + m, cy = z.y + 18 + rA + m;
  const xA = x0, xB = xA + rA + rB, xD = xB + rC + rD;
  const tours = Math.max(0, u - 0.6) * 0.12;                         // tours de la roue x
  const thA = -2 * Math.PI * tours;
  const thB = Math.PI + Math.PI / nB - (nA / nB) * thA, thD = Math.PI + Math.PI / nD - (nC / nD) * thB;
  roue(xA, cy, m, nA, thA, '#3a6fd0', '#9cc0ff');
  roue(xB, cy, m, nC, thB, '#2f8f5b', '#9be3b9');                    // roue C (24 dents) solidaire de B, derrière
  roue(xB, cy, m, nB, thB, '#c07a2a', '#ffd29b');                    // roue B (12 dents), devant
  roue(xD, cy, m, nD, thD, '#9b3b3b', '#ffb0a8');
  const yL = cy + rA + m + 22;
  const pt = z.w < 500 ? 11.5 : 13;
  texte('x · 36 dents', xA, yL, '#9cc0ff', pt, 'center', 700);
  texte('u · 12 + 24 dents', xB, cy + rC + m + 22, '#ffd29b', pt, 'center', 700);
  texte('y · 12 dents', xD, cy - rD - m - 14, '#ffb0a8', pt, 'center', 700);
  const yC = Math.min(z.y + z.h - 16, yL + 28);
  pastille(`x : ${fmt(tours, 2)} tour   →   u : ${fmt(3 * tours, 2)} tours   →   y : ${fmt(6 * tours, 2)} tours`, z.x + z.w / 2, yC, OR, 13);
  if (S.etape === 1) {
    const k = entre(u, 0.5, 1.5), ctx = C.ctx; ctx.globalAlpha = k;
    pastille('× 36/12 = × 3', (xA + xB) / 2, cy - rA - 4, ORANGE, 13);
    pastille('× 24/12 = × 2', (xB + xD) / 2 + rD * 0.3, cy - rC - 34, VERT, 13);
    ctx.globalAlpha = 1;
  }
  return tours;
}

// ---------- les trois règles : x, u = g(x), y = f(u) ----------
function regles(z, K, x, h, u) {
  const ctx = C.ctx;
  const plage = Math.max(K.xr[1] - K.xr[0], K.ur[1] - K.ur[0], K.yr[1] - K.yr[0]);
  const gauche = z.x + 60, s = (z.w - 90) / plage;
  const lignes = [{ nom: 'x', r: K.xr, c: '#9cc0ff' }, { nom: 'u = ' + K.gn, r: K.ur, c: '#ffd29b' }, { nom: 'y = ' + K.fn, r: K.yr, c: '#ffb0a8' }];
  const pasV = Math.min(150, (z.h - 60) / 2.6), y0 = z.y + Math.max(34, (z.h - 2 * pasV) / 2 - 10);
  const X = (k, v) => gauche + s * (v - lignes[k].r[0]);
  lignes.forEach((L, k) => {
    const yy = y0 + k * pasV;
    fleche(X(k, L.r[0]) - 6, yy, X(k, L.r[1]) + 10, yy, GRIS, 1.4);
    texte(['règle des x', 'règle des u', 'règle des y'][k] + ' : ' + L.nom, z.x + 6, yy - 30, L.c, 12.5, 'left', 700);
    for (let v = Math.ceil(L.r[0]); v <= L.r[1]; v++) { ligne(X(k, v), yy - 4, X(k, v), yy + 4, GRIS, 1); texte(String(v).replace('-', '−'), X(k, v), yy + 14, GRIS, 10.5, 'center', 500); }
  });
  const x1 = x - h / 2, x2 = x + h / 2, u1 = K.g(x1), u2 = K.g(x2), y1 = K.f(u1), y2 = K.f(u2);
  const seg = (k, a, b, c) => { const yy = y0 + k * pasV; ctx.fillStyle = c; ctx.globalAlpha = 0.85; ctx.fillRect(Math.min(X(k, a), X(k, b)), yy - 6, Math.max(2, Math.abs(X(k, b) - X(k, a))), 12); ctx.globalAlpha = 1; };
  const lien = (k, a1, a2, b1, b2) => { const ya = y0 + k * pasV + 7, yb = y0 + (k + 1) * pasV - 7; ctx.fillStyle = 'rgba(232,195,90,.13)'; ctx.beginPath(); ctx.moveTo(X(k, a1), ya); ctx.lineTo(X(k, a2), ya); ctx.lineTo(X(k + 1, b2), yb); ctx.lineTo(X(k + 1, b1), yb); ctx.closePath(); ctx.fill(); ligne(X(k, a1), ya, X(k + 1, b1), yb, 'rgba(232,195,90,.55)', 1); ligne(X(k, a2), ya, X(k + 1, b2), yb, 'rgba(232,195,90,.55)', 1); };
  lien(0, x1, x2, u1, u2); lien(1, u1, u2, y1, y2);
  seg(0, x1, x2, '#4d9bff'); seg(1, u1, u2, u2 >= u1 ? ORANGE : ROUGE); seg(2, y1, y2, (y2 - y1) * (x2 - x1) >= 0 ? VERT : ROUGE);
  texte('Δx', (X(0, x1) + X(0, x2)) / 2, y0 - 16, '#9cc0ff', 13, 'center', 700);
  texte('Δu', (X(1, u1) + X(1, u2)) / 2, y0 + pasV - 16, ORANGE, 13, 'center', 700);
  texte('Δy', (X(2, y1) + X(2, y2)) / 2, y0 + 2 * pasV - 16, (y2 - y1) >= 0 ? VERT : ROUGE, 13, 'center', 700);
  const gp = K.gp(x), fp = K.fp(K.g(x));
  const xl = z.x + z.w - 8;
  pastille(`Δx = ${fmt(h, 2)}`, xl, y0 - 16, '#9cc0ff', 12, 'right');
  pastille(`× g′(x) = ${K.gpn} = ${fmt(gp, 2)}`, xl, y0 + pasV / 2, ORANGE, 12, 'right');
  pastille(`× f′(u) = ${K.fpn} = ${fmt(fp, 2)}`, xl, y0 + 1.5 * pasV, fp >= 0 ? VERT : ROUGE, 12, 'right');
  pastille(`Δy = ${fmt(y2 - y1, 3)}`, xl, y0 + 2 * pasV + 22, '#ffb0a8', 12, 'right');
  return { gp, fp, mes: (y2 - y1) / h, u1: K.g(x) };
}

demarrer(u => {
  const e = S.etape, z = zoneLibre();
  panneau(z);
  if (e <= 1) {
    trainEngrenages(z, u);
    majEquation(e === 0
      ? `<div class="eq">u = 3x &nbsp;·&nbsp; y = 2u</div><div class="sous">chaque engrènement multiplie la vitesse de rotation par le rapport des nombres de dents</div>`
      : `<div class="eq">y = 2 × (3x) = 6x &nbsp;⟹&nbsp; dy/dx = <span style="color:${VERT}">2</span> × <span style="color:${ORANGE}">3</span> = 6</div><div class="sous">(f∘g)′(x) = f′(g(x)) × g′(x) : les rapports se multiplient</div>`);
    return;
  }
  let K, x, h;
  if (e === 2) { K = COMPO.sinx2; x = 0.35 + 1.75 * (0.5 - 0.5 * Math.cos(Math.max(0, u - 0.8) * 0.35)); h = 0.1; }
  else { K = COMPO[J.c]; x = J.x; h = J.h; }
  const r = regles(z, K, x, h, u);
  majEquation(`<div class="eq">y = ${K.nom} : y′(x) = f′(u) × g′(x) = ${K.fpn} × ${K.gpn}</div><div class="sous">en x = ${fmt(x, 2)} : u = ${fmt(r.u1, 2)} · f′(u) × g′(x) = ${fmt(r.fp, 2)} × ${fmt(r.gp, 2)} = <b style="color:${OR}">${fmt(r.fp * r.gp, 3)}</b> · mesuré : Δy/Δx = ${fmt(r.mes, 3)} <i>(les deux se rejoignent quand Δx → 0)</i></div>`);
});
aller(0);

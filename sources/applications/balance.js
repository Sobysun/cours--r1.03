// R1.03 · Chapitre I — Visualiser : la balance de l'équation (et le changement de sens des inéquations)
// Organisation du fichier : textes des étapes (NOTES = « À retenir », ETAPES = légendes et sous-titres seq)
// → commandes « À vous de jouer » → calculs → dessin image par image (demarrer). Mise en page et outils : cadre2d.js.
import { fmt, entre, lisse, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';

const NOTES = [
  ["Une équation est une <b>balance en équilibre</b> : les deux membres « pèsent » la même chose.", "Toucher à un seul plateau rompt l'équilibre : l'égalité devient fausse."],
  ["On peut <b>ajouter ou retirer</b> la même quantité <b>des deux côtés</b> : 3x + 5 = 20 ⟺ 3x = 15."],
  ["On peut <b>multiplier ou diviser</b> les deux membres par le même nombre <b>non nul</b> : 3x = 15 ⟺ x = 5.", "Vérification : 3 × 5 + 5 = 20 ✔"],
  ["Pour une <b>inéquation</b>, multiplier ou diviser par un nombre <b>négatif</b> retourne l'ordre : 2 < 5 mais −2 > −5.", "Exemple : −2x < 6 ⟺ x <b>></b> −3 (division par −2, le sens change)."],
  ["Méthode : <b>1)</b> regrouper les x d'un côté, les nombres de l'autre ; <b>2)</b> diviser par le coefficient ; <b>3)</b> vérifier en remplaçant."],
];
const ETAPES = [
  { txt: "La balance est <b>en équilibre</b> : 3 boîtes de masse x et 5 poids de 1 d'un côté, 20 poids de 1 de l'autre. Que se passe-t-il si on retire des poids d'un seul côté ?" },
  { txt: "On retire <b>5 poids de chaque côté</b> : la balance reste en équilibre. Il reste 3x = 15." },
  { txt: "On partage chaque plateau en <b>3 parts égales</b> et on en garde une : la balance reste en équilibre, et x = 5." },
  { txt: "Avec une <b>inégalité</b>, multiplier par −1 fait passer chaque nombre de l'autre côté de zéro : l'ordre se <b>retourne</b>." },
  { txt: "<b>À vous de jouer</b> : résolvez l'équation en gardant la balance en équilibre. Essayez aussi de tricher… pour voir." },
];

// ---------- état de la balance ----------
// G : boîtes x à gauche, g : poids libres à gauche, d : poids à droite ; X : masse cachée d'une boîte
let B = { a: 3, X: 5, b: 5, G: 3, g: 5, d: 20, partage: 0, msg: '' };
let anim = null;                        // { type, t0 } pour les petites animations du mode « à vous »
function nouvelle() {
  const a = 2 + Math.floor(Math.random() * 4), X = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 9);
  B = { a, X, b, G: a, g: b, d: a * X + b, partage: 0, msg: '' }; anim = null; majBoutons();
}
ETAPES[0].seq = [[0, "La balance est en <b>équilibre</b> : à gauche 3 boîtes <b style=\"color:#4d9bff\">x</b> et 5 poids de 1, à droite 20 poids de 1. Les deux plateaux ont la même masse : <b>3x + 5 = 20</b>."], [3.5, "Retirons <b>5 poids du plateau de gauche seulement</b>… (regardez les poids s'effacer)"], [5.2, "… la balance <b style=\"color:#ff4a3c\">penche</b> : le plateau de gauche est devenu plus léger. L'égalité est fausse : 3x ≠ 20."], [8.4, "On remet les poids : l'équilibre revient. <b>Règle</b> : une opération doit toujours être faite <b>des deux côtés</b>."]];
ETAPES[1].seq = [[0, "Cette fois, on retire <b>5 poids de chaque côté</b> en même temps."], [2.4, "La balance reste <b style=\"color:#5fd38d\">en équilibre</b>. Il reste 3 boîtes x à gauche et 15 poids à droite : <b>3x = 15</b>."]];
ETAPES[2].seq = [[0, "Il reste <b>3 boîtes x</b> à gauche et <b>15 poids</b> à droite : 3x = 15."], [1.5, "On range les 15 poids en <b>3 groupes de couleur</b> égaux : un groupe pour chaque boîte."], [3.4, "On garde <b>une boîte</b> et <b>un groupe</b> : on a divisé les deux côtés par 3. La balance reste en équilibre, donc <b style=\"color:#e8c35a\">x = 5</b>."]];
ETAPES[3].seq = [[0, "Sur la droite graduée, <b style=\"color:#5fd38d\">2</b> est à gauche de <b style=\"color:#ffa45e\">5</b> : on écrit 2 < 5."], [1.2, "On multiplie les deux nombres par <b>−1</b> : chacun passe de l'autre côté de 0, comme dans un miroir."], [3.4, "Maintenant <b style=\"color:#ffa45e\">−5</b> est à gauche de <b style=\"color:#5fd38d\">−2</b> : <b>−2 > −5</b>. L'ordre s'est inversé : multiplier ou diviser une inéquation par un nombre <b>négatif</b> <b style=\"color:#ff4a3c\">change le sens</b>."]];
const aller = etapes(ETAPES, NOTES, e => { if (e === 4) nouvelle(); else B = { a: 3, X: 5, b: 5, G: 3, g: 5, d: 20, partage: 0, msg: '' }; });
function majBoutons() {
  el('bMoins').textContent = `− ${B.g || B.b} des deux côtés`; el('bMoins').disabled = B.g === 0;
  el('bTriche').textContent = `− ${B.g || B.b} à gauche seulement`; el('bTriche').disabled = B.g === 0;
  el('bDiv').textContent = `÷ ${B.G} des deux côtés`; el('bDiv').disabled = B.G <= 1;
}
el('bMoins').onclick = () => { if (!B.g) return; anim = { type: 'moins', n: B.g, t0: performance.now() }; B.d -= B.g; B.g = 0; B.msg = '✔ Toujours en équilibre.'; majBoutons(); };
el('bTriche').onclick = () => { if (!B.g) return; anim = { type: 'triche', n: B.g, t0: performance.now() }; B.g = 0; B.msg = '✘ Déséquilibre : l\'égalité est devenue fausse !'; majBoutons(); };
el('bDiv').onclick = () => {
  if (B.G <= 1) return;
  if (B.g > 0) { B.msg = 'Retirez d\'abord les poids libres du plateau de gauche.'; return; }
  if (Math.abs(masse('d') - masse('g')) > 0.01) { B.msg = 'La balance n\'est plus en équilibre : recommencez (↺).'; return; }
  B.d = B.d / B.G; B.G = 1; anim = { type: 'div', t0: performance.now() }; B.msg = `✔ x = ${B.d} — vérifiez : ${B.a} × ${B.d} + ${B.b} = ${B.a * B.d + B.b}`; majBoutons();
};
el('bNouv').onclick = () => nouvelle();
el('bRaz').onclick = () => { B = { ...B, G: B.a, g: B.b, d: B.a * B.X + B.b, msg: '' }; anim = null; majBoutons(); };
const masse = cote => cote === 'g' ? B.G * B.X + B.g : B.d;

// ---------- dessin de la balance ----------
let angleLisse = 0;
function objets(cx, base, liste, s, alpha = []) {
  // liste : suite de 'x' (boîte) ou 1 (poids) ; empilés en rangées de 6 au-dessus du plateau
  const parRang = 6, ctx = C.ctx;
  liste.forEach((o, i) => {
    const rg = Math.floor(i / parRang), col = i % parRang, n = Math.min(parRang, liste.length - rg * parRang);
    const x = cx + (col - (n - 1) / 2) * (s + 3), y = base - s / 2 - 2 - rg * (s + 3);
    ctx.globalAlpha = alpha[i] ?? 1;
    if (o === 'x') { ctx.fillStyle = '#3a6fd0'; ctx.strokeStyle = '#9cc0ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x - s / 2, y - s / 2, s, s, 4); ctx.fill(); ctx.stroke(); texte('x', x, y + 1, TEXTE, s * 0.55, 'center', 700, 'Georgia, serif'); }
    else { ctx.fillStyle = o.c || '#c9a23c'; ctx.strokeStyle = '#ffe199'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x - s * 0.36, y - s * 0.36, s * 0.72, s * 0.72, 3); ctx.fill(); ctx.stroke(); texte('1', x, y + 1, '#2a1e05', s * 0.4, 'center', 800); }
    ctx.globalAlpha = 1;
  });
}
function balance(z, gauche, droite, angleCible, opts = {}) {
  const ctx = C.ctx;
  angleLisse += (angleCible - angleLisse) * 0.08;
  const s = Math.max(12, Math.min(28, z.w / 34)), lp = 6 * (s + 3) + 16;
  const a = angleLisse, cx = z.x + z.w / 2, L = Math.min(z.w / 2 - lp / 2 - 10, 380), py = z.y + z.h * 0.30;
  // pied
  ctx.fillStyle = '#3a3f4a'; ctx.beginPath(); ctx.moveTo(cx - 10, py); ctx.lineTo(cx + 10, py); ctx.lineTo(cx + 34, z.y + z.h - 12); ctx.lineTo(cx - 34, z.y + z.h - 12); ctx.fill();
  ctx.fillRect(cx - 70, z.y + z.h - 14, 140, 8);
  // fléau
  const xg = cx - L * Math.cos(a), yg = py - L * Math.sin(a), xd = cx + L * Math.cos(a), yd = py + L * Math.sin(a);
  ctx.strokeStyle = '#c9ced5'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(xg, yg); ctx.lineTo(xd, yd); ctx.stroke(); ctx.lineCap = 'butt';
  // aiguille
  ligne(cx, py, cx + 60 * Math.sin(a), py - 60 * Math.cos(a), Math.abs(angleCible) < 0.003 ? VERT : ROUGE, 3);
  point(cx, py, OR, 7);
  // plateaux
  const hFil = Math.min(z.h * 0.42, 150);
  for (const [xp, yp, liste, al, nom] of [[xg, yg, gauche, opts.alphaG, 'gauche'], [xd, yd, droite, opts.alphaD, 'droite']]) {
    const yb = yp + hFil;
    ligne(xp, yp, xp - lp / 2, yb, 'rgba(200,205,215,.5)', 1.2); ligne(xp, yp, xp + lp / 2, yb, 'rgba(200,205,215,.5)', 1.2);
    ctx.fillStyle = '#8a8f99'; ctx.beginPath(); ctx.ellipse(xp, yb, lp / 2, 7, 0, 0, Math.PI * 2); ctx.fill();
    objets(xp, yb - 4, liste, s, al || []);
    if (opts.etiq) {   // étiquette sous le plateau, gardée entièrement à l'écran sur les téléphones étroits
      const lib = `${nom === 'gauche' ? 'membre de gauche' : 'membre de droite'} : ${opts.etiq[nom === 'gauche' ? 0 : 1]}`;
      C.ctx.font = '700 13px "Segoe UI", system-ui, sans-serif'; const demi = C.ctx.measureText(lib).width / 2 + 6;
      texte(lib, Math.max(demi, Math.min(C.W - demi, xp)), yb + 22, nom === 'gauche' ? '#9cc0ff' : '#ffe199', 13, 'center', 700);
    }
  }
  return { cx, py, s, yBas: py + hFil };
}
const liste = (G, g, coulG = null) => [...Array(G).fill('x'), ...Array(Math.round(g)).fill(coulG ? { c: coulG } : 1)];

// ---------- droite graduée (inéquations) ----------
function droiteNombres(z, u) {
  const k = entre(u, 1.2, 3.2), ctx = C.ctx, y = z.y + z.h * 0.5, x0 = z.x + z.w / 2, s = Math.min(z.w / 16, 60);
  fleche(z.x + 20, y, z.x + z.w - 20, y, GRIS, 1.6);
  for (let v = -7; v <= 7; v++) { const xx = x0 + v * s; if (xx < z.x + 24 || xx > z.x + z.w - 26) continue; ligne(xx, y - 6, xx, y + 6, GRIS, 1.2); texte(String(v).replace('-', '−'), xx, y + 20, v ? GRIS : TEXTE, 12, 'center', v ? 500 : 700); }
  const pos = v => x0 + v * (1 - 2 * k) * s;
  const a = 2, b = 5;
  // trajectoires en arc (symétrie par rapport à 0)
  for (const [v, c, h] of [[a, VERT, -1], [b, ORANGE, 1]]) {
    const xx = pos(v), arc = Math.sin(Math.PI * k) * 40 * h;
    point(xx, y + arc, c, 8);
    pastille(fmt(v * (1 - 2 * k), k > 0 && k < 1 ? 1 : 0), xx, y + arc + (h > 0 ? 26 : -26), c, 13);
  }
  const ordre = k < 0.5 ? '2 < 5' : '−2 > −5';
  pastille(k < 0.02 ? 'a = 2 < b = 5' : k > 0.98 ? 'après × (−1) :  −2 > −5  l\'ordre est retourné' : '× (−1) …', x0, z.y + z.h * 0.22, k > 0.98 ? ROUGE : OR, 15);
  return ordre;
}

demarrer(u => {
  const e = S.etape, z = zoneLibre();
  panneau(z);
  if (e === 3) {
    droiteNombres(z, u);
    majEquation(`<div class="eq">2 < 5 &nbsp;⟹&nbsp; −2 <span style="color:${ROUGE}">></span> −5</div><div class="sous">−2x < 6 ⟺ x <b style="color:${ROUGE}">></b> −3 : on divise par −2, le sens de l'inégalité change</div>`);
    return;
  }
  if (e === 0) {
    // équilibre, puis la « triche » (5 poids retirés à gauche seulement), puis retour
    const k = entre(u, 4, 5) * (1 - entre(u, 8.5, 9.5));
    const restants = 5 * (1 - k);
    const al = [...Array(3).fill(1), ...Array(5).fill(0).map((_, i) => i < Math.round(restants) ? 1 : 0.15)];
    const dif = 3 * 5 + restants - 20;
    balance(z, liste(3, 5), liste(0, 20), Math.max(-0.25, Math.min(0.25, -dif * 0.04)), { alphaG: al, etiq: [`3x + ${Math.round(restants)}`.replace(' + 0', ''), '20'] });
    majEquation(k > 0.5 ? `<div class="eq" style="color:${ROUGE}">3x ≠ 20 &nbsp;✘</div><div class="sous">5 poids retirés à gauche seulement : la balance penche</div>`
                        : `<div class="eq">3x + 5 = 20</div><div class="sous">les deux plateaux ont la même masse</div>`);
    return;
  }
  if (e === 1) {
    const k = entre(u, 1, 2.2);
    const al = n => [...Array(n).fill(0)].map((_, i) => i < 5 ? 1 - k * 0.92 : 1);
    balance(z, liste(3, 5), liste(0, 20, null), 0, { alphaG: [1, 1, 1, ...al(5)], alphaD: al(20), etiq: k > 0.5 ? ['3x', '15'] : ['3x + 5', '20'] });
    majEquation(`<div class="eq">3x + 5 <span style="color:${ROUGE}">− 5</span> = 20 <span style="color:${ROUGE}">− 5</span> &nbsp;⟺&nbsp; 3x = 15</div><div class="sous">même opération sur les deux membres : l'équilibre est conservé</div>`);
    return;
  }
  if (e === 2) {
    const k = entre(u, 1, 2), k2 = entre(u, 2.6, 3.6);
    const cG = ['#c9a23c', '#4fa36e', '#b85a8e'];
    const gauche = ['x', 'x', 'x'], droite = Array(15).fill(0).map((_, i) => ({ c: k > 0.5 ? cG[Math.floor(i / 5)] : '#c9a23c' }));
    const alG = [1, 1 - k2 * 0.9, 1 - k2 * 0.9], alD = droite.map((_, i) => i < 5 ? 1 : 1 - k2 * 0.9);
    balance(z, gauche, droite, 0, { alphaG: alG, alphaD: alD, etiq: k2 > 0.5 ? ['x', '5'] : ['3x', '15'] });
    majEquation(`<div class="eq">3x = 15 &nbsp;⟺&nbsp; <span style="color:${ROUGE}">3x ÷ 3</span> = <span style="color:${ROUGE}">15 ÷ 3</span> &nbsp;⟺&nbsp; x = 5</div><div class="sous">on garde une part sur trois de chaque plateau</div>`);
    return;
  }
  // à vous
  let alG = [], alD = [], g = B.g, d = B.d, G = B.G;
  if (anim && anim.type !== 'div') {
    const k = entre((performance.now() - anim.t0) / 1000, 0, 0.8);
    g = anim.n * (1 - k) > 0.5 ? anim.n : 0;
    alG = [...Array(G).fill(1), ...Array(anim.n).fill(1 - k)];
    if (anim.type === 'moins') { d = B.d + anim.n; alD = Array(d).fill(1).map((_, i) => i >= B.d ? 1 - k : 1); }
    if (k >= 1) { anim = null; g = B.g; d = B.d; alG = []; alD = []; }
  }
  const dif = (G * B.X + (anim ? (anim.type === 'triche' ? 0 : 0) : 0) + B.g) - B.d;
  balance(z, liste(G, g), liste(0, d), Math.max(-0.25, Math.min(0.25, -dif * 0.03)), { alphaG: alG, alphaD: alD, etiq: [`${G > 1 ? G : ''}x${B.g ? ' + ' + B.g : ''}`, String(B.d)] });
  const gaucheTxt = `${G > 1 ? G : ''}x${B.g ? ' + ' + B.g : ''}`;
  const eqOK = Math.abs(dif) < 0.01;
  majEquation(`<div class="eq" style="color:${eqOK ? TEXTE : ROUGE}">${gaucheTxt} ${eqOK ? '=' : '≠'} ${B.d}</div><div class="sous">${B.msg || `équation de départ : ${B.a}x + ${B.b} = ${B.a * B.X + B.b}`}</div>`);
});
aller(0);

// R1.03 · Chapitre III — Visualiser : transformer une courbe, y = a·f(b(x − c)) + d
// Organisation du fichier : textes des étapes (NOTES = « À retenir », ETAPES = légendes et sous-titres seq)
// → commandes « À vous de jouer » → calculs → dessin image par image (demarrer). Mise en page et outils : cadre2d.js.
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, repere, courbe, clip, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';

const BASES = {
  carre: { f: x => x * x, nom: 'x²', pt: 0, fen: [-6, 6, -4, 7], ecrire: (u) => `(${u})²`, pas: [1, 1] },
  racine: { f: x => x >= 0 ? Math.sqrt(x) : NaN, nom: '√x', pt: 4, fen: [-6, 8, -4, 5], ecrire: u => `√(${u})`, pas: [1, 1] },
  sinus: { f: Math.sin, nom: 'sin x', pt: Math.PI / 2, fen: [-7, 7, -3.6, 3.6], ecrire: u => `sin(${u})`, pas: [1, 1] },
  abs: { f: Math.abs, nom: '|x|', pt: 0, fen: [-6, 6, -4, 6], ecrire: u => `|${u}|`, pas: [1, 1] },
};
let P = { a: 1, b: 1, c: 0, d: 0 }, J = { a: 1, b: 1, c: 0, d: 0, base: 'carre' }, cible = null, reussi = false;

const NOTES = [
  ["<b>y = f(x) + d</b> : translation <b>verticale</b> de d (vers le haut si d > 0, vers le bas si d < 0)."],
  ["<b>y = f(x − c)</b> : translation <b>horizontale</b> de c, vers la <b>droite</b> si c > 0.", "Piège : f(x − 2) est décalée de <b>+2</b> ; le sommet est atteint quand x − 2 = 0, donc en x = 2."],
  ["<b>y = a·f(x)</b> : étirement <b>vertical</b> de facteur a (les hauteurs sont multipliées par a).", "Si <b>a < 0</b>, la courbe est retournée : symétrie par rapport à l'axe des abscisses."],
  ["<b>y = f(bx)</b> : compression <b>horizontale</b> de facteur b ; pour sin(bx), la période devient <b>2π/b</b>.", "Si <b>b < 0</b> : symétrie par rapport à l'axe des ordonnées."],
  ["Dans <b>y = a·f(b(x − c)) + d</b> : c et b agissent sur les abscisses (« dans » f), a et d sur les ordonnées (« hors » de f).", "En usinage, décaler l'origine programme de c revient à remplacer x par x − c."],
];
const ETAPES = [
  { txt: "On <b>ajoute d</b> à la fonction : chaque point de la courbe monte (ou descend) de d. La courbe grise est f(x) = x²." },
  { txt: "On remplace x par <b>x − c</b> : la courbe glisse <b>horizontalement</b>… dans le sens contraire de ce que le signe suggère." },
  { txt: "On <b>multiplie</b> la fonction par a : les hauteurs sont étirées ; avec a négatif, la courbe se retourne." },
  { txt: "On remplace x par <b>bx</b> : la courbe est comprimée horizontalement (la vague de sin x se resserre)." },
  { txt: "<b>À vous de jouer</b> : réglez a, b, c, d et choisissez la fonction. 🎯 <b>Défi</b> : superposez votre courbe sur la courbe cible violette." },
];
ETAPES[0].seq = [[0, "La courbe <b>grise en pointillés</b> est la courbe de départ y = x². La courbe <b style=\"color:#e8c35a\">dorée</b> est la courbe transformée."], [2, "On ajoute d à la fonction : chaque point monte (ou descend) de d. Les <b style=\"color:#4d9bff\">flèches bleues</b> montrent ce déplacement <b>vertical</b>."], [7, "Dans l'équation en haut, le « + d » est <b>à l'extérieur</b> du carré : il agit sur les hauteurs, donc verticalement."]];
ETAPES[1].seq = [[0, "On remplace x par <b>x − c</b> : la parabole glisse <b>horizontalement</b> (flèche verte)."], [3, "Quand c est positif, la courbe va vers la <b style=\"color:#5fd38d\">droite</b>… alors que l'équation contient un « moins » !"], [7, "Pourquoi ? Le sommet est atteint quand le contenu du carré vaut 0 : x − c = 0, donc <b>x = c</b> (pastille verte)."]];
ETAPES[2].seq = [[0, "On passe à la fonction <b>sin x</b> (pointillés gris). On multiplie maintenant la fonction par un nombre <b>a</b>."], [2, "Les <b style=\"color:#ffa45e\">flèches orange</b> montrent que chaque hauteur est multipliée par a : la vague devient plus haute ou plus plate."], [4.5, "Quand a devient <b>négatif</b>, la courbe se <b style=\"color:#ff4a3c\">retourne</b> : les sommets deviennent des creux (symétrie par rapport à l'axe horizontal)."]];
ETAPES[3].seq = [[0, "On remplace x par <b>bx</b> : cette fois, c'est la <b>largeur</b> de la vague qui change."], [2.5, "Quand b augmente, la vague se <b>resserre</b>. La double flèche <b style=\"color:#b18cff\">violette</b> mesure une période : elle vaut 2π/b."], [7, "Quand b diminue, la vague s'<b>étire</b>. b est à l'intérieur de f : il agit sur les abscisses, donc horizontalement."]];
const aller = etapes(ETAPES, NOTES, e => { if (e === ETAPES.length - 1) synchro(); });

// ---------- commandes ----------
const sl = { a: el('sA'), b: el('sB'), c: el('sC'), d: el('sD') };
function synchro() { for (const k in sl) { sl[k].value = J[k]; el('v' + k.toUpperCase()).textContent = fmt(J[k], k === 'a' || k === 'b' ? 1 : 1); } el('base').value = J.base; }
for (const k in sl) sl[k].oninput = () => { J[k] = +sl[k].value; if (k === 'b' && Math.abs(J.b) < 0.05) J.b = J.b < 0 ? -0.1 : 0.1; synchro(); };
el('base').onchange = () => { J.base = el('base').value; cible = null; reussi = false; el('bravo').textContent = ''; };
el('defi').onclick = () => {
  const pick = t => t[Math.floor(Math.random() * t.length)];
  const base = J.base;
  do { cible = { a: pick([-2, -1, -0.5, 0.5, 2, 1.5]), b: pick(base === 'carre' || base === 'abs' ? [1] : [-1, 0.5, 2, 1]), c: pick([-3, -2, -1, 1, 2, 3]), d: pick([-2, -1, 0, 1, 2]) }; } while (dist(cible) < 0.3);
  reussi = false; el('bravo').textContent = '';
};
el('raz').onclick = () => { J = { ...J, a: 1, b: 1, c: 0, d: 0 }; synchro(); };
function dist(p) { const B = BASES[J.base]; let s = 0, n = 0; for (let x = B.fen[0]; x <= B.fen[1]; x += 0.25) { const y1 = trans(B.f, p)(x), y2 = trans(B.f, J)(x); if (isFinite(y1) && isFinite(y2)) { s += Math.min(25, (y1 - y2) ** 2); n++; } else if (isFinite(y1) !== isFinite(y2)) { s += 4; n++; } } return n ? Math.sqrt(s / n) : 9; }
const trans = (f, p) => x => p.a * f(p.b * (x - p.c)) + p.d;

// ---------- paramètres selon l'étape ----------
function parametres(u) {
  const e = S.etape;
  if (e === 0) return [{ a: 1, b: 1, c: 0, d: 2.5 * Math.sin(entre(u, 0.3, 1.6) * Math.PI / 2 + Math.max(0, u - 1.6) * 0.8) }, 'carre'];
  if (e === 1) return [{ a: 1, b: 1, c: 2 * Math.sin(entre(u, 0.3, 1.6) * Math.PI / 2 + Math.max(0, u - 1.6) * 0.7), d: 0 }, 'carre'];
  if (e === 2) return [{ a: 2 * Math.cos(Math.max(0, u - 1) * 0.6) * entre(u, 0, 1) + (1 - entre(u, 0, 1)), b: 1, c: 0, d: 0 }, 'sinus'];
  if (e === 3) { const k = Math.max(0, u - 0.8) * 0.55; return [{ a: 1, b: 1 + 0.9 * Math.sin(k), c: 0, d: 0 }, 'sinus']; }
  return [J, J.base];
}

// ---------- écriture de l'expression ----------
function signe(v, n = 1) { return v < 0 ? `− ${fmt(-v, n)}` : `+ ${fmt(v, n)}`; }
function interieur(p) {
  const xc = Math.abs(p.c) < 0.05 ? 'x' : `x ${p.c > 0 ? '−' : '+'} ${fmt(Math.abs(p.c), 1)}`;
  if (Math.abs(p.b - 1) < 0.05) return xc;
  if (Math.abs(p.b + 1) < 0.05) return Math.abs(p.c) < 0.05 ? '−x' : `−(${xc})`;
  return Math.abs(p.c) < 0.05 ? `${fmt(p.b, 2)}x` : `${fmt(p.b, 2)}(${xc})`;
}
function expression(p, base) {
  const B = BASES[base], ins = interieur(p);
  let corps = B.ecrire(ins);
  if (base === 'carre' && ins === 'x') corps = 'x²'; if (base === 'racine' && ins === 'x') corps = '√x'; if (base === 'abs' && ins === 'x') corps = '|x|';
  const a = Math.abs(p.a - 1) < 0.05 ? '' : Math.abs(p.a + 1) < 0.05 ? '−' : fmt(p.a, 2) + ' ';
  const d = Math.abs(p.d) < 0.05 ? '' : ' ' + signe(p.d, 2);
  return `y = ${a}${corps}${d}`;
}

// ---------- dessin ----------
demarrer(u => {
  const [p, base] = parametres(u); P = p;
  const B = BASES[base], e = S.etape;
  const coul = k => ({ a: ORANGE, b: VIOLET, c: VERT, d: BLEU })[k];
  const gen = `<span style="color:${coul('a')}">a</span>·f(<span style="color:${coul('b')}">b</span>(x − <span style="color:${coul('c')}">c</span>)) + <span style="color:${coul('d')}">d</span>`;
  const vals = ['a', 'b', 'c', 'd'].map(k => `<b style="color:${coul(k)}">${k} = ${fmt(p[k], 2)}</b>`).join(' · ');
  majEquation(`<div class="eq">${expression(p, base)}</div><div class="sous">y = ${gen} avec f(x) = ${B.nom} &nbsp;·&nbsp; ${vals}</div>`);
  const z = zoneLibre();
  const [x1, x2, y1, y2] = B.fen;
  const g = repere(z, x1, x2, y1, y2, { pasX: 1, pasY: 1 });
  const fT = trans(B.f, p);
  clip(z, () => {
    courbe(g, B.f, g.x1, g.x2, 'rgba(200,205,215,.55)', 2, [6, 5], 600);
    if (e === ETAPES.length - 1 && cible) courbe(g, trans(B.f, cible), g.x1, g.x2, VIOLET, 3.2, [10, 6], 600);
    courbe(g, fT, g.x1, g.x2, OR, 3, null, 600);
    // le point repère et son image
    const x0 = B.pt, y0 = B.f(x0), xi = p.c + x0 / p.b, yi = p.a * y0 + p.d;
    point(g.X(x0), g.Y(y0), GRIS, 5);
    if (e === 0) { for (const xx of [-2, 0, 2]) fleche(g.X(xx), g.Y(B.f(xx)), g.X(xx), g.Y(B.f(xx) + p.d), BLEU, 2); }
    if (e === 1) { fleche(g.X(0), g.Y(0) + 14, g.X(p.c), g.Y(0) + 14, VERT, 2.4); ligne(g.X(p.c), g.Y(0), g.X(p.c), g.Y(g.y2), 'rgba(95,211,141,.35)', 1, [4, 4]); pastille(`x − ${fmt(p.c, 1)} = 0  ⟺  x = ${fmt(p.c, 1)}`.replace('− −', '+ '), g.X(p.c), g.Y(0) + 38, VERT, 12); }
    if (e === 2) { for (const xx of [Math.PI / 2, -Math.PI / 2, 3 * Math.PI / 2]) fleche(g.X(xx), g.Y(B.f(xx)), g.X(xx), g.Y(p.a * B.f(xx)), ORANGE, 2); }
    if (e === 3) { const T = 2 * Math.PI / Math.abs(p.b); const ya = g.Y(-1.6); fleche(g.X(0), ya, g.X(T), ya, VIOLET, 2); fleche(g.X(T), ya, g.X(0), ya, VIOLET, 2); pastille(`période 2π/b = ${fmt(T, 2)}`, g.X(T / 2), ya + 22, VIOLET, 12); }
    if (isFinite(yi)) { if (e >= 4 || e === 1 || e === 0) ligne(g.X(x0), g.Y(y0), g.X(xi), g.Y(yi), 'rgba(255,255,255,.25)', 1.2, [4, 4]); point(g.X(xi), g.Y(yi), OR, 6); }
  });
  ligne(z.x + 14, z.y + 16, z.x + 40, z.y + 16, 'rgba(200,205,215,.8)', 2, [5, 4]); texte(`courbe de départ : y = ${B.nom}`, z.x + 48, z.y + 16, GRIS, 13, 'left', 700);
  ligne(z.x + 14, z.y + 38, z.x + 40, z.y + 38, OR, 3); texte(`courbe transformée : ${expression(p, base)}`, z.x + 48, z.y + 38, OR, 13, 'left', 700);
  if (S.etape === ETAPES.length - 1 && cible) { ligne(z.x + 14, z.y + 60, z.x + 40, z.y + 60, VIOLET, 3, [8, 5]); texte('courbe cible du défi', z.x + 48, z.y + 60, VIOLET, 13, 'left', 700); }
  if (e === ETAPES.length - 1 && cible) {
    const dd = dist(cible);
    if (dd < 0.12 && !reussi) { reussi = true; el('bravo').textContent = '✅ Bravo, les courbes se superposent !'; }
    texte(reussi ? '✅ Défi réussi' : `écart moyen : ${fmt(dd, 2)}`, z.x + z.w - 14, z.y + 16, reussi ? VERT : VIOLET, 13, 'right', 700);
  }
});
aller(0);

// R1.03 · Chapitre V — Visualiser : la capabilité d'une machine (Cp, Cpk, pièces hors tolérance)
// Organisation du fichier : textes des étapes (NOTES = « À retenir », ETAPES = légendes et sous-titres seq)
// → commandes « À vous de jouer » → calculs → dessin image par image (demarrer). Mise en page et outils : cadre2d.js.
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, panneau, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';

const TI = 19.85, TS = 20.15, IT = TS - TI, XMIN = 19.6, XMAX = 20.4, PAS = 0.02;
const erf = x => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); };
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const densite = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
// 600 tirages gaussiens centrés réduits (fixes : les pièces « bougent » avec μ et σ)
let Z = [];
function tirer() { Z = []; let graine = 7 + Math.floor(Math.random() * 1000); const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }; for (let i = 0; i < 300; i++) { const u1 = Math.max(1e-9, alea()), u2 = alea(), r = Math.sqrt(-2 * Math.log(u1)); Z.push(r * Math.cos(2 * Math.PI * u2), r * Math.sin(2 * Math.PI * u2)); } }
tirer();

const NOTES = [
  ["Les cotes d'une production en série se répartissent en « <b>cloche</b> » (loi normale) autour de la moyenne μ, avec un écart-type σ."],
  ["<b>Cp = IT / (6σ)</b> compare la tolérance IT à la dispersion de la machine (6σ contient 99,7 % des pièces).", "Ici IT = 20,15 − 19,85 = 0,3 mm et σ = 0,04 mm : Cp = 0,3 / 0,24 = 1,25."],
  ["Si σ augmente (machine usée, vibrations…), la cloche s'élargit : Cp baisse et des pièces sortent de la tolérance."],
  ["Cp ne voit pas le <b>décentrage</b>. <b>Cpk = min(TS − μ ; μ − TI) / (3σ)</b> en tient compte : Cpk ≤ Cp, égalité si la production est centrée.", "Usuellement, on exige <b>Cpk ≥ 1,33</b> pour déclarer un procédé capable."],
  ["Deux leviers : <b>centrer</b> le réglage (μ au milieu de la tolérance) et <b>réduire la dispersion</b> σ."],
];
const ETAPES = [
  { txt: "Un tour usine des arbres de diamètre nominal <b>20 mm</b>. On mesure chaque pièce : l'histogramme prend la forme d'une <b>cloche</b>." },
  { txt: "La cote est tolérancée <b>20 ± 0,15 mm</b>. On compare la largeur de la tolérance <b>IT</b> à la largeur <b>6σ</b> de la cloche : c'est le <b>Cp</b>." },
  { txt: "La machine s'use : la <b>dispersion σ augmente</b>, la cloche déborde de la tolérance, les rebuts apparaissent." },
  { txt: "La dispersion est revenue à 0,04 mm, mais le réglage <b>dérive</b> : Cp ne change pas… et pourtant les rebuts augmentent. D'où le <b>Cpk</b>." },
  { txt: "<b>À vous de jouer</b> : réglez μ et σ. Objectif : un procédé <b>capable</b>, Cpk ≥ 1,33." },
];
let J = { m: 20.05, s: 0.06 };
ETAPES[0].seq = [[0, "Chaque arbre usiné est mesuré. Chaque <b>barre</b> compte les pièces dont le diamètre tombe dans une tranche de 0,02 mm."], [3.5, "Plus on mesure de pièces, plus l'histogramme prend une forme de <b>cloche</b>, centrée sur la moyenne 20,00 mm."], [6, "La courbe <b style=\"color:#e8c35a\">dorée</b> est le modèle de cette cloche (loi normale). Sa largeur dépend de l'écart-type σ = 0,04 mm."]];
ETAPES[1].seq = [[0, "La cote doit rester entre <b>TI = 19,85</b> et <b>TS = 20,15</b> : c'est la <b style=\"color:#5fd38d\">zone verte</b>. En dehors (zones rouges), les pièces sont rebutées."], [3.5, "En bas, on compare deux longueurs : la tolérance <b style=\"color:#5fd38d\">IT = 0,3 mm</b> et la largeur de la cloche <b style=\"color:#e8c35a\">6σ = 0,24 mm</b>."], [7, "Cp = IT / 6σ = 1,25 : la cloche tient dans la tolérance avec de la marge. Presque aucune pièce n'est rebutée."]];
ETAPES[2].seq = [[0, "La machine s'use : l'écart-type σ <b>augmente</b>…"], [2.5, "… la cloche s'élargit : le segment 6σ devient plus long que IT, les bords de la cloche sortent de la zone verte."], [4.5, "Les pièces hors tolérance apparaissent en <b style=\"color:#ff4a3c\">rouge</b>. Cp passe sous 1 : la machine n'est plus capable."]];
ETAPES[3].seq = [[0, "σ est revenu à 0,04 mm, mais le réglage <b>dérive</b> : la moyenne se décale vers la droite."], [3, "La largeur de la cloche n'a pas changé, donc <b>Cp reste 1,25</b>… et pourtant des pièces sortent du côté de TS."], [6, "<b style=\"color:#e8c35a\">Cpk</b> mesure la distance de la moyenne à la limite <b>la plus proche</b>, comptée en 3σ : Cpk = 0,58. Il faut <b>recentrer</b> la machine."]];
const aller = etapes(ETAPES, NOTES, e => { if (e === 4) synchro(); });
const iM = el('iM'), iS = el('iS');
function synchro() { iM.value = J.m; iS.value = J.s; el('vM').textContent = fmt(J.m, 3) + ' mm'; el('vS').textContent = fmt(J.s, 3) + ' mm'; }
iM.oninput = () => { J.m = +iM.value; synchro(); };
iS.oninput = () => { J.s = +iS.value; synchro(); };
el('prod').onclick = () => tirer();

function etat(u) {
  const e = S.etape;
  if (e === 0) return { m: 20, s: 0.04, n: Math.min(600, Math.floor(u * 90)), tol: false, cloche: entre(u, 5, 7) };
  if (e === 1) return { m: 20, s: 0.04, n: 600, tol: true, cloche: 1, crochets: true };
  if (e === 2) return { m: 20, s: 0.04 + 0.035 * entre(u, 1, 4), n: 600, tol: true, cloche: 1, crochets: true };
  if (e === 3) return { m: 20 + 0.08 * entre(u, 1, 4), s: 0.04, n: 600, tol: true, cloche: 1, crochets: true, cpk: true };
  return { m: J.m, s: J.s, n: 600, tol: true, cloche: 1, crochets: true, cpk: true };
}
let ymaxLisse = 12;

demarrer(u => {
  const e = S.etape, z = zoneLibre(), st = etat(u), { m, s } = st, ctx = C.ctx;
  panneau(z);
  const hautG = e === 4 ? 66 : 40, g = { x: z.x + 46, y: z.y + hautG, w: z.w - 66, h: z.h - 70 - hautG };
  const X = x => g.x + (x - XMIN) / (XMAX - XMIN) * g.w;
  // histogramme
  const nb = Math.round((XMAX - XMIN) / PAS), comptes = new Array(nb).fill(0);
  for (let i = 0; i < st.n; i++) { const v = m + s * Z[i], k = Math.floor((v - XMIN) / PAS); if (k >= 0 && k < nb) comptes[k]++; }
  const densMax = Math.max(densite(m, m, s) * st.cloche, Math.max(...comptes) / (st.n || 1) / PAS);
  ymaxLisse += (Math.max(4, densMax * 1.15) - ymaxLisse) * 0.08;
  const Y = d => g.y + g.h - d / ymaxLisse * g.h;
  // tolérance
  if (st.tol) {
    ctx.fillStyle = 'rgba(95,211,141,.08)'; ctx.fillRect(X(TI), g.y, X(TS) - X(TI), g.h);
    ctx.fillStyle = 'rgba(255,74,60,.06)'; ctx.fillRect(g.x, g.y, X(TI) - g.x, g.h); ctx.fillRect(X(TS), g.y, g.x + g.w - X(TS), g.h);
    ligne(X(TI), g.y, X(TI), g.y + g.h, VERT, 2); ligne(X(TS), g.y, X(TS), g.y + g.h, VERT, 2);
    texte('TI = 19,85', X(TI), g.y - 12, VERT, 12, 'center', 700); texte('TS = 20,15', X(TS), g.y - 12, VERT, 12, 'center', 700);
    texte('zone tolérée', (X(TI) + X(TS)) / 2, g.y + 14, VERT, 12.5, 'center', 700);
    texte('rebuts', (g.x + X(TI)) / 2, g.y + 14, ROUGE, 12.5, 'center', 700); texte('rebuts', (X(TS) + g.x + g.w) / 2, g.y + 14, ROUGE, 12.5, 'center', 700);
  }
  for (let k = 0; k < nb; k++) {
    if (!comptes[k]) continue;
    const x0 = XMIN + k * PAS, d = comptes[k] / (st.n || 1) / PAS, hors = st.tol && (x0 + PAS / 2 < TI || x0 + PAS / 2 > TS);
    ctx.fillStyle = hors ? 'rgba(255,74,60,.75)' : 'rgba(77,155,255,.55)'; ctx.fillRect(X(x0) + 1, Y(d), X(x0 + PAS) - X(x0) - 2, g.y + g.h - Y(d));
  }
  // la cloche, avec les zones hors tolérance
  if (st.cloche > 0) {
    ctx.globalAlpha = st.cloche;
    if (st.tol) for (const [a, b] of [[XMIN, TI], [TS, XMAX]]) { ctx.fillStyle = 'rgba(255,74,60,.35)'; ctx.beginPath(); ctx.moveTo(X(a), Y(0)); for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; ctx.lineTo(X(x), Y(densite(x, m, s))); } ctx.lineTo(X(b), Y(0)); ctx.fill(); }
    ctx.strokeStyle = OR; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i <= 400; i++) { const x = XMIN + (XMAX - XMIN) * i / 400; ctx[i ? 'lineTo' : 'moveTo'](X(x), Y(densite(x, m, s))); } ctx.stroke();
    ligne(X(m), Y(densite(m, m, s)), X(m), g.y + g.h, 'rgba(232,195,90,.6)', 1.2, [4, 4]);
    ctx.globalAlpha = 1;
  }
  // axe
  fleche(g.x - 6, g.y + g.h, g.x + g.w + 8, g.y + g.h, GRIS, 1.4);
  for (let x = XMIN; x <= XMAX + 1e-9; x += 0.1) { ligne(X(x), g.y + g.h - 4, X(x), g.y + g.h + 4, GRIS, 1); texte(fmt(x, 1), X(x), g.y + g.h + 15, GRIS, 11, 'center', 500); }
  texte('diamètre (mm)', g.x + g.w, g.y + g.h + 30, GRIS, 12, 'right', 600);
  // crochets IT et 6σ
  const yc = g.y + g.h + 44, yc2 = yc + 20;
  if (st.crochets && yc2 < z.y + z.h - 4) {
    const crochet = (a, b, yy, c, t) => { ligne(X(a), yy, X(b), yy, c, 2.5); ligne(X(a), yy - 6, X(a), yy + 6, c, 2.5); ligne(X(b), yy - 6, X(b), yy + 6, c, 2.5); pastille(t, X(b) + 8, yy, c, 11.5, 'left'); };
    crochet(TI, TS, yc, VERT, 'IT = 0,3 mm');
    crochet(m - 3 * s, m + 3 * s, yc2, OR, `6σ = ${fmt(6 * s, 2)} mm`);
  }
  // indicateurs
  const Cp = IT / (6 * s), Cpk = Math.min(TS - m, m - TI) / (3 * s), hors = 100 * (Phi((TI - m) / s) + 1 - Phi((TS - m) / s));
  const coul = v => v >= 1.33 ? VERT : v >= 1 ? ORANGE : ROUGE;
  if (e === 0) { majEquation(`<div class="eq">${st.n} pièces mesurées</div><div class="sous">moyenne μ = 20,00 mm · écart-type σ = 0,04 mm</div>`); return; }
  const rebut = hors < 0.01 ? '< 0,01 %' : fmt(hors, hors < 1 ? 2 : 1) + ' %';
  majEquation(`<div class="eq">Cp = IT / 6σ = <span style="color:${coul(Cp)}">${fmt(Cp, 2)}</span>${st.cpk ? ` &nbsp;·&nbsp; Cpk = <span style="color:${coul(Cpk)}">${fmt(Cpk, 2)}</span>` : ''} &nbsp;·&nbsp; hors tolérance : <span style="color:${hors > 0.27 ? ROUGE : VERT}">${rebut}</span></div><div class="sous">μ = ${fmt(m, 3)} mm · σ = ${fmt(s, 3)} mm · soit ${fmt(hors * 1e4, 0)} pièces par million</div>`);
  if (e === 4) pastille(Cpk >= 1.33 ? '✔ procédé capable (Cpk ≥ 1,33)' : Cpk >= 1 ? '≈ procédé limite (1 ≤ Cpk < 1,33)' : '✘ procédé non capable', g.x + g.w / 2, z.y + 14, coul(Cpk), 13);
});
aller(0);

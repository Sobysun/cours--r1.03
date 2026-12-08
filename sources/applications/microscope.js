// R1.03 · Chapitre IV — Visualiser : le microscope (une courbe dérivable, vue de très près, est une droite : sa tangente)
// Organisation du fichier : textes des étapes (NOTES = « À retenir », ETAPES = légendes et sous-titres seq)
// → commandes « À vous de jouer » → calculs → dessin image par image (demarrer). Mise en page et outils : cadre2d.js.
import { fmt, entre, OR, TEXTE, GRIS, BLEU, VERT, ROUGE, VIOLET, ORANGE, el, C, S, etapes, majEquation, zoneLibre, repere, courbe, clip, fleche, point, pastille, ligne, texte, demarrer } from './cadre2d.js';

const f = x => x ** 3 - 6 * x * x + 9 * x + 1, fp = x => 3 * x * x - 12 * x + 9;
const g = x => 1.5 + Math.abs(x - 2) - 0.25 * (x - 2) ** 2;              // courbe avec un point anguleux en x = 2
const NOTES = [
  ["Vue au <b>microscope</b>, une courbe « lisse » ressemble de plus en plus à une <b>droite</b>."],
  ["Cette droite est la <b>tangente</b> ; sa pente est le nombre dérivé <b>f′(a)</b>.", "La pente mesurée dans la fenêtre, (f(a + h) − f(a − h)) / 2h, tend vers f′(a) quand on zoome."],
  ["<b>Approximation affine</b> : pour h petit, f(a + h) ≈ f(a) + f′(a)·h.", "C'est ainsi qu'on calcule une petite variation : Δf ≈ f′(a)·Δx (dilatation, erreur de mesure…)."],
  ["Si la courbe garde un <b>angle</b> même au plus fort zoom, il n'y a pas de tangente unique : la fonction n'est <b>pas dérivable</b> en ce point."],
  ["Dérivable en a ⟺ la courbe, vue de très près autour de a, se confond avec une droite non verticale."],
];
const ETAPES = [
  { txt: "On place un <b>microscope</b> sur la courbe et on zoome de plus en plus fort : que devient la courbe dans l'oculaire ?" },
  { txt: "La droite qu'on voit au microscope est la <b>tangente</b> (en pointillés) : sa pente est <b>f′(a)</b>." },
  { txt: "Puisque la courbe et sa tangente se confondent de près, on peut <b>remplacer f par sa tangente</b> pour un petit déplacement h." },
  { txt: "Contre-exemple : une courbe avec un <b>angle</b>. On a beau zoomer, le coin reste un coin : pas de tangente, pas de dérivée." },
  { txt: "<b>À vous de jouer</b> : déplacez le microscope, réglez le zoom, comparez les deux courbes." },
];
let J = { a: 1.6, z: 1.6, fn: 'f', tan: true };                 // z : log10 du grossissement
ETAPES[0].seq = [[0, "À gauche, la courbe de f. Le <b style=\"color:#4d9bff\">cercle bleu</b> autour du point indique la petite zone que l'on regarde au microscope."], [1.6, "À droite, l'<b>oculaire</b> montre cette zone <b>agrandie</b>. Le grossissement augmente petit à petit…"], [4.5, "Plus on zoome, plus la courbe paraît <b>droite</b> dans l'oculaire, et la pente mesurée (en bas) ne bouge presque plus."]];
ETAPES[1].seq = [[0, "On ajoute en <b style=\"color:#4d9bff\">pointillés bleus</b> la <b>tangente</b> à la courbe au point étudié."], [3, "Dans l'oculaire, la courbe et la tangente se <b>confondent</b> : la tangente, c'est la droite que l'on voit quand on zoome."], [6.5, "Sa pente est le <b>nombre dérivé</b> : f′(0,6) = 2,88. La pente mesurée dans l'oculaire donne presque la même valeur."]];
ETAPES[2].seq = [[0, "On part de a = 1,5 et on avance de <b>h = 0,3</b> (<b style=\"color:#5fd38d\">segment vert</b> dans l'oculaire)."], [2.5, "Le point <b style=\"color:#e8c35a\">doré</b> est sur la vraie courbe, le point <b style=\"color:#4d9bff\">bleu</b> est sur la tangente. On remplace la vraie valeur f(1,8) par la valeur lue sur la tangente."], [6, "L'erreur commise est le <b style=\"color:#ff4a3c\">trait rouge</b>. Elle est petite : l'approximation est bonne, et d'autant meilleure que h est petit."]];
ETAPES[3].seq = [[0, "Voici une courbe avec un <b>coin</b> en x = 2 (comme la valeur absolue)."], [2, "On zoome de plus en plus sur le coin…"], [5, "… mais le coin <b>ne disparaît pas</b> : à gauche la pente vaut −1, à droite +1. Il n'y a pas <b>une</b> tangente : f n'est <b style=\"color:#ff4a3c\">pas dérivable</b> en 2."]];
const aller = etapes(ETAPES, NOTES, e => { if (e === 4) synchro(); });
const iA = el('iA'), iZ = el('iZ');
function synchro() { iA.value = J.a; iZ.value = J.z; el('vA').textContent = fmt(J.a, 2); el('vZ').textContent = '× ' + fmt(10 ** J.z, 0); el('fn').value = J.fn; el('tan').checked = J.tan; }
iA.oninput = () => { J.a = +iA.value; synchro(); };
iZ.oninput = () => { J.z = +iZ.value; synchro(); };
el('fn').onchange = () => { J.fn = el('fn').value; if (J.fn === 'g') J.a = 2; synchro(); };
el('tan').onchange = () => { J.tan = el('tan').checked; };

function etat(u) {
  const e = S.etape;
  if (e === 0) return { F: f, a: 0.6, Z: 10 ** (2.4 * entre(u, 1, 7)), tan: false };
  if (e === 1) return { F: f, a: 0.6, Z: 10 ** (1.6 + 0.4 * Math.sin(u * 0.6)), tan: true };
  if (e === 2) return { F: f, a: 1.5, Z: 10 ** 0.4, tan: true, h: 0.3 };
  if (e === 3) return { F: g, a: 2, Z: 10 ** (2.6 * entre(u, 1, 7)), tan: false, coin: true };
  return { F: J.fn === 'f' ? f : g, a: J.a, Z: 10 ** J.z, tan: J.tan, coin: J.fn === 'g' };
}

demarrer(u => {
  const e = S.etape, z = zoneLibre(), st = etat(u), { F, a, Z } = st, ctx = C.ctx;
  // mise en page : graphe principal + oculaire
  let zG, zO;
  if (z.portrait) { const h1 = z.h * 0.5; zG = { x: z.x, y: z.y, w: z.w, h: h1 - 6 }; zO = { x: z.x, y: z.y + h1, w: z.w, h: z.h - h1 }; }
  else { const w1 = z.w * 0.55; zG = { x: z.x, y: z.y, w: w1 - 8, h: z.h }; zO = { x: z.x + w1, y: z.y, w: z.w - w1, h: z.h }; }
  const gr = repere(zG, -0.3, 4.3, -0.5, 6.5, { pasX: 1, pasY: 1 });
  const R = Math.min(zO.w, zO.h) / 2 - 18, ox = zO.x + zO.w / 2, oy = zO.y + zO.h / 2;
  const ya = F(a), pente = st.coin && Math.abs(a - 2) < 1e-9 ? NaN : (F(a + 1e-5) - F(a - 1e-5)) / 2e-5;
  const kx = gr.sx * Z, ky = gr.sy * Z, w = R / kx;
  // graphe principal
  clip(zG, () => {
    courbe(gr, F, -0.3, 4.3, OR, 2.6);
    if (st.tan && isFinite(pente)) courbe(gr, x => ya + pente * (x - a), a - 1.2, a + 1.2, 'rgba(77,155,255,.7)', 1.6, [6, 5]);
    point(gr.X(a), gr.Y(ya), TEXTE, 4);
    const r = Math.max(5, R / Z);
    ctx.strokeStyle = BLEU; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(gr.X(a), gr.Y(ya), r, 0, 2 * Math.PI); ctx.stroke();
    pastille('zone observée', gr.X(a), gr.Y(ya) + r + 18, BLEU, 11.5);
  });
  // lignes de visée vers l'oculaire
  const r0 = Math.max(5, R / Z);
  if (z.portrait) { ligne(gr.X(a) - r0, gr.Y(ya), ox - R, oy, 'rgba(77,155,255,.3)', 1); ligne(gr.X(a) + r0, gr.Y(ya), ox + R, oy, 'rgba(77,155,255,.3)', 1); }
  else { ligne(gr.X(a), gr.Y(ya) - r0, ox, oy - R, 'rgba(77,155,255,.3)', 1); ligne(gr.X(a), gr.Y(ya) + r0, ox, oy + R, 'rgba(77,155,255,.3)', 1); }
  // oculaire
  ctx.save(); ctx.beginPath(); ctx.arc(ox, oy, R, 0, 2 * Math.PI); ctx.fillStyle = '#10131a'; ctx.fill(); ctx.clip();
  const PX = x => ox + (x - a) * kx, PY = y => oy - (y - ya) * ky;
  // quadrillage de l'oculaire
  for (let i = -4; i <= 4; i++) { ligne(ox + i * R / 4, oy - R, ox + i * R / 4, oy + R, 'rgba(255,255,255,.05)', 1); ligne(ox - R, oy + i * R / 4, ox + R, oy + i * R / 4, 'rgba(255,255,255,.05)', 1); }
  ctx.strokeStyle = OR; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i <= 300; i++) { const x = a - w + 2 * w * i / 300; ctx[i ? 'lineTo' : 'moveTo'](PX(x), PY(F(x))); } ctx.stroke();
  if (st.tan && isFinite(pente)) { ctx.setLineDash([8, 6]); ctx.strokeStyle = BLEU; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PX(a - w), PY(ya - pente * w)); ctx.lineTo(PX(a + w), PY(ya + pente * w)); ctx.stroke(); ctx.setLineDash([]); }
  if (st.h) { const h = st.h, xh = a + h; ligne(PX(xh), PY(F(xh)), PX(xh), PY(ya + pente * h), ROUGE, 2.5); point(PX(xh), PY(F(xh)), OR, 5); point(PX(xh), PY(ya + pente * h), BLEU, 5); ligne(PX(a), PY(ya) + 30, PX(xh), PY(ya) + 30, VERT, 1.5); texte('h', (PX(a) + PX(xh)) / 2, PY(ya) + 42, VERT, 13, 'center', 700); }
  point(ox, oy, TEXTE, 5);
  ctx.restore();
  ctx.strokeStyle = '#5f6773'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(ox, oy, R + 3, 0, 2 * Math.PI); ctx.stroke();
  pastille(`oculaire : zone agrandie × ${fmt(Z, Z < 10 ? 1 : 0)}`, ox, oy - R - 4, BLEU, 12);
  // mesures
  const mes = (F(a + w) - F(a - w)) / (2 * w);
  if (st.coin && Math.abs(a - 2) < 0.02) {
    const pg = (F(a) - F(a - w)) / w, pd = (F(a + w) - F(a)) / w;
    pastille(`pente à gauche ≈ ${fmt(pg, 2)} · à droite ≈ ${fmt(pd, 2)}`, ox, oy + R + 6, ROUGE, 12);
    majEquation(`<div class="eq" style="color:${ROUGE}">pas de tangente en x = 2</div><div class="sous">même au grossissement × ${fmt(Z, 0)}, deux pentes différentes : ${fmt(pg, 2)} et ${fmt(pd, 2)}</div>`);
    return;
  }
  if (e !== 2) pastille(`pente mesurée dans l'oculaire : ${fmt(mes, 3)}`, ox, oy + R + 6, OR, 12);
  if (e === 2) {
    const h = st.h, ex = f(a + h), ap = ya + pente * h;
    majEquation(`<div class="eq">f(a + h) ≈ f(a) + f′(a)·h &nbsp;:&nbsp; f(1,8) ≈ ${fmt(ya, 3)} + (${fmt(pente, 2)}) × 0,3 = ${fmt(ap, 3)}</div><div class="sous">valeur exacte f(1,8) = ${fmt(ex, 3)} · écart <b style="color:${ROUGE}">${fmt(Math.abs(ex - ap), 3)}</b> (trait rouge) : il diminue quand h diminue</div>`);
    return;
  }
  majEquation(`<div class="eq">a = ${fmt(a, 2)} &nbsp;·&nbsp; pente mesurée = ${fmt(mes, 3)}${st.tan && isFinite(pente) ? ` &nbsp;⟶&nbsp; <span style="color:${BLEU}">f′(a) = ${fmt(pente, 3)}</span>` : ''}</div><div class="sous">${e === 0 ? `grossissement × ${fmt(Z, 0)} : la courbe se redresse` : 'f(x) = x³ − 6x² + 9x + 1 · f′(x) = 3x² − 12x + 9'}</div>`);
});
aller(0);

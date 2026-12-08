// R1.03 · Chapitre I — Visualiser : (a + b)³ = a³ + 3a²b + 3ab² + b³
import { THREE, creerScene, demarrer, etiquette, lisse } from './socle.js';

const S0 = creerScene();
const { scene } = S0;
let a = 0.6, b = 0.4;
const S = () => a + b;
const fmt = (x, n = 3) => x.toFixed(n).replace('.', ',');

// ---------- couleurs et matériaux ----------
const COUL = [0x2b6fd6, 0x2fae6a, 0xe8823a, 0xf0b429];        // a³, a²b, ab², b³
const NOMS = ['a<sup>3</sup>', 'a<sup>2</sup>b', 'ab<sup>2</sup>', 'b<sup>3</sup>'];
const CLS = ['c-a3', 'c-a2b', 'c-ab2', 'c-b3'];
const geo = new THREE.BoxGeometry(1, 1, 1);
const geoArete = new THREE.EdgesGeometry(geo);

// ---------- les 8 blocs ----------
const blocs = [];
for (let ix = 0; ix < 2; ix++) for (let iy = 0; iy < 2; iy++) for (let iz = 0; iz < 2; iz++) {
  const t = ix + iy + iz;
  const mat = new THREE.MeshStandardMaterial({ color: COUL[t], roughness: 0.5, metalness: 0.1, transparent: true });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  const ar = new THREE.LineSegments(geoArete, new THREE.LineBasicMaterial({ color: 0x0b0c10, transparent: true, opacity: 0.55 }));
  m.add(ar);
  const lab = etiquette(NOMS[t], 'nom ' + CLS[t]);
  scene.add(lab);
  scene.add(m);
  blocs.push({ ix, iy, iz, t, m, mat, ar, lab });
}
const parType = t => blocs.filter(B => B.t === t);

// géométrie de chaque bloc selon a et b
const taille = B => new THREE.Vector3(B.ix ? b : a, B.iy ? b : a, B.iz ? b : a);
function posAssemble(B) {
  const s = S();
  // partie a vers l'avant-droite et en bas, partie b vers l'arrière-gauche et en haut
  return new THREE.Vector3(B.ix ? -s / 2 + b / 2 : -s / 2 + b + a / 2, B.iy ? a + b / 2 : a / 2, B.iz ? -s / 2 + b / 2 : -s / 2 + b + a / 2);
}
function posEclate(B) {
  const e = 0.24 * S();
  return posAssemble(B).add(new THREE.Vector3((B.ix ? -1 : 1) * e / 2, B.iy ? e : 0, (B.iz ? -1 : 1) * e / 2));
}
const Q0 = new THREE.Quaternion();
const qAxe = (axe, ang) => new THREE.Quaternion().setFromAxisAngle(axe, ang);
const X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
// orientation « rangée » : les blocs a²b posés avec b vertical, les blocs ab² avec a vertical
function quatRangee(B) {
  const special = B.t === 1 ? [B.ix, B.iy, B.iz].indexOf(1) : [B.ix, B.iy, B.iz].indexOf(0);
  if (special === 0) return qAxe(Z, Math.PI / 2);   // axe x -> vertical
  if (special === 2) return qAxe(X, Math.PI / 2);   // axe z -> vertical
  return Q0.clone();
}
const zRangee = () => S() / 2 + 0.55 * S();
function posRangee(B) {
  const groupe = parType(B.t), i = groupe.indexOf(B);
  const larg = B.t === 1 ? a : b, haut = B.t === 1 ? b : a;
  const pas = larg + 0.18 * S();
  return new THREE.Vector3((i - 1) * pas, haut / 2, zRangee());
}

// ---------- états des étapes ----------
// chaque état donne, pour chaque bloc : position, orientation, opacité
function etat(k) {
  return blocs.map(B => {
    let pos = posEclate(B), q = Q0.clone(), op = 1;
    if (k === 0 || k === 5) pos = posAssemble(B);
    if (k === 2) op = (B.t === 0 || B.t === 3) ? 1 : 0.14;
    if (k === 3) { if (B.t === 1) { pos = posRangee(B); q = quatRangee(B); } else op = 0.14; }
    if (k === 4) { if (B.t === 2) { pos = posRangee(B); q = quatRangee(B); } else op = 0.14; }
    return { pos, q, op };
  });
}

// ---------- cotes a et b (étape 1) ----------
const cotes = new THREE.Group();
scene.add(cotes);
const matCote = new THREE.LineBasicMaterial({ color: 0xe8e8e8 });
function segmentCote(p1, p2, decal, texte) {
  const A = p1.clone().add(decal), B = p2.clone().add(decal);
  const pts = [p1.clone().addScaledVector(decal, 0.35), A, A, B, B, p2.clone().addScaledVector(decal, 0.35)];
  cotes.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), matCote));
  const l = etiquette(texte); l.position.copy(A.clone().add(B).multiplyScalar(0.5).addScaledVector(decal, 0.9)); cotes.add(l);
}
function refaireCotes() {
  cotes.children.slice().forEach(o => { cotes.remove(o); if (o.element) o.element.remove(); });
  const s = S(), h = s / 2, d = 0.13 * s;
  // arête avant (axe x), arête droite (axe z), arête verticale gauche-avant
  segmentCote(new THREE.Vector3(-h, 0.002, h), new THREE.Vector3(-h + b, 0.002, h), new THREE.Vector3(0, 0, d), 'b');
  segmentCote(new THREE.Vector3(-h + b, 0.002, h), new THREE.Vector3(h, 0.002, h), new THREE.Vector3(0, 0, d), 'a');
  segmentCote(new THREE.Vector3(h, 0.002, h), new THREE.Vector3(h, 0.002, h - a), new THREE.Vector3(d, 0, 0), 'a');
  segmentCote(new THREE.Vector3(h, 0.002, h - a), new THREE.Vector3(h, 0.002, -h), new THREE.Vector3(d, 0, 0), 'b');
  segmentCote(new THREE.Vector3(-h, 0, h), new THREE.Vector3(-h, a, h), new THREE.Vector3(-d, 0, 0), 'a');
  segmentCote(new THREE.Vector3(-h, a, h), new THREE.Vector3(-h, s, h), new THREE.Vector3(-d, 0, 0), 'b');
}

// ---------- modes « erreur fréquente » et « version plane » ----------
const fantome = new THREE.LineSegments(geoArete, new THREE.LineDashedMaterial({ color: 0xe8e8e8, dashSize: 0.04, gapSize: 0.03 }));
scene.add(fantome);
const plan = new THREE.Group();
scene.add(plan);
const tuiles = [];
for (let ix = 0; ix < 2; ix++) for (let iz = 0; iz < 2; iz++) {
  const t = ix + iz;                 // 0 : a², 1 : ab, 2 : b²
  const c = [COUL[0], COUL[1], COUL[3]][t];
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));
  m.add(new THREE.LineSegments(geoArete, new THREE.LineBasicMaterial({ color: 0x0b0c10 })));
  m.castShadow = m.receiveShadow = true;
  const lab = etiquette(['a<sup>2</sup>', 'ab', 'b<sup>2</sup>'][t], 'nom ' + ['c-a3', 'c-a2b', 'c-b3'][t]);
  plan.add(m, lab);
  tuiles.push({ ix, iz, m, lab });
}
let mode = 'normal';

// ---------- application de l'état continu p ----------
let pCourant = 0;
function appliquer(p) {
  pCourant = p;
  const k0 = Math.floor(p), k1 = Math.min(5, k0 + 1), f = lisse(p - k0);
  const E0 = etat(k0), E1 = etat(k1);
  blocs.forEach((B, i) => {
    const d = taille(B);
    B.m.scale.copy(d);
    B.m.position.lerpVectors(E0[i].pos, E1[i].pos, f);
    B.m.quaternion.slerpQuaternions(E0[i].q, E1[i].q, f);
    let op = E0[i].op + (E1[i].op - E0[i].op) * f;
    if (mode === 'erreur') { op = (B.t === 0 || B.t === 3) ? 1 : 0; B.m.position.copy(posAssemble(B)); B.m.quaternion.copy(Q0); }
    B.mat.opacity = op;
    B.mat.depthWrite = op > 0.99;
    B.m.visible = mode !== 'plan' && op > 0.01;
    B.ar.material.opacity = 0.55 * op;
    B.lab.position.copy(B.m.position).y += 0.02;
    B.lab.visible = B.m.visible && op > 0.5 && ((p > 0.6 && p < 4.4) || mode === 'erreur');
  });
  cotes.visible = mode === 'normal' && p < 0.12;
  const s = S();
  fantome.visible = mode === 'erreur';
  fantome.scale.set(s, s, s); fantome.position.set(0, s / 2, 0); fantome.computeLineDistances();
  plan.visible = mode === 'plan';
  if (mode === 'plan') {
    const ep = 0.03, g = 0.06 * s;
    tuiles.forEach(T => {
      const sx = T.ix ? b : a, sz = T.iz ? b : a;
      T.m.scale.set(sx, ep, sz);
      T.m.position.set(T.ix ? -s / 2 + b / 2 - g : -s / 2 + b + a / 2, ep / 2, T.iz ? -s / 2 + b / 2 - g : -s / 2 + b + a / 2);
      T.lab.position.copy(T.m.position).y += 0.03;
    });
  }
  verification();
}

// ---------- étapes ----------
const C = t => `<span class="${CLS[t]}">${t === 0 ? 'a<sup>3</sup>' : t === 1 ? '3a<sup>2</sup>b' : t === 2 ? '3ab<sup>2</sup>' : 'b<sup>3</sup>'}</span>`;
const vueCube = (f = 1) => () => [2.5 * S() * f, 1.9 * S() * f, 3.3 * S() * f];
const viseCube = () => [0, 0.2 * S(), 0];
const vueRangee = () => [1.3 * S(), 1.6 * S(), zRangee() + 3.0 * S()];
const viseRangee = () => [0, 0.05 * S(), zRangee()];
const ETAPES = [
  { txt: "Un cube d'arête <b>a + b</b> : son volume vaut <b>(a + b)<sup>3</sup></b>", cam: vueCube(), vise: viseCube },
  { txt: "Les plans qui séparent a et b le partagent en <b>8 blocs</b>", cam: vueCube(1.2), vise: viseCube },
  { txt: `Un cube a × a × a et un cube b × b × b : ${C(0)} + ${C(3)}`, cam: vueCube(1.2), vise: viseCube },
  { txt: `Trois blocs a × a × b, identiques : ${C(1)}`, cam: vueRangee, vise: viseRangee },
  { txt: `Trois blocs a × b × b, identiques : ${C(2)}`, cam: vueRangee, vise: viseRangee },
  { txt: `Donc <b>(a + b)<sup>3</sup></b> = ${C(0)} + ${C(1)} + ${C(2)} + ${C(3)}`, cam: vueCube(), vise: viseCube },
];
const API = demarrer(S0, { etapes: ETAPES, appliquer });

// ---------- vérification numérique ----------
function verification() {
  const v = document.getElementById('verif');
  if (mode === 'plan') {
    v.innerHTML = `(a + b)<sup>2</sup> = ${fmt(S() ** 2)} &nbsp;et&nbsp; a<sup>2</sup> + 2ab + b<sup>2</sup> = ${fmt(a * a)} + ${fmt(2 * a * b)} + ${fmt(b * b)} = ${fmt(a * a + 2 * a * b + b * b)}`;
    return;
  }
  v.innerHTML = `(a + b)<sup>3</sup> = ${fmt(S() ** 3)} &nbsp;et&nbsp; <span class="c-a3">${fmt(a ** 3)}</span> + <span class="c-a2b">${fmt(3 * a * a * b)}</span> + <span class="c-ab2">${fmt(3 * a * b * b)}</span> + <span class="c-b3">${fmt(b ** 3)}</span> = ${fmt(a ** 3 + 3 * a * a * b + 3 * a * b * b + b ** 3)}`
    + (mode === 'erreur' ? `<br>mais a<sup>3</sup> + b<sup>3</sup> = ${fmt(a ** 3 + b ** 3)} seulement` : '');
}

// ---------- curseurs et boutons ----------
const ca = document.getElementById('a'), cb = document.getElementById('b');
function lireCurseurs() {
  a = +ca.value; b = +cb.value;
  document.getElementById('va').textContent = fmt(a, 2);
  document.getElementById('vb').textContent = fmt(b, 2);
  refaireCotes();
  appliquer(pCourant);
}
ca.oninput = cb.oninput = lireCurseurs;
ca.onchange = cb.onchange = () => API.recadrer();

const bErr = document.getElementById('erreur'), bPlan = document.getElementById('plane');
function changerMode(m) {
  mode = mode === m ? 'normal' : m;
  document.body.classList.toggle('mode-special', mode !== 'normal');
  bErr.textContent = mode === 'erreur' ? '↩ Revenir au modèle' : 'Erreur fréquente : (a + b)³ = a³ + b³ ?';
  bPlan.textContent = mode === 'plan' ? '↩ Revenir au cube' : 'Version plane : (a + b)²';
  if (mode === 'erreur') API.legende("<b>(a + b)<sup>3</sup> ≠ a<sup>3</sup> + b<sup>3</sup></b> : il manque les 6 blocs du milieu, soit 3a<sup>2</sup>b + 3ab<sup>2</sup>");
  else if (mode === 'plan') API.legende("Un carré d'arête a + b : <b>(a + b)<sup>2</sup></b> = <span class='c-a3'>a<sup>2</sup></span> + <span class='c-a2b'>2ab</span> + <span class='c-b3'>b<sup>2</sup></span>");
  else API.legende(API.texteEtape());
  if (mode === 'plan') {
    S0.camera.position.set(0.3 * S(), 2.6 * S(), 1.9 * S()); S0.controls.target.set(0, 0, 0.25 * S());
  } else API.recadrer();
  appliquer(pCourant);
}
bErr.onclick = () => changerMode('erreur');
bPlan.onclick = () => changerMode('plan');
lireCurseurs();

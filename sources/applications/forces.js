// R1.03 · Chapitre II — Visualiser : les forces sont des vecteurs (levage d'une plaque par une élingue à trois brins), en 3D
// Repère mathématique (O ; x, y, z) avec z vertical ; dans three.js : monde = (x, z, −y).
import { THREE, creerScene, demarrer, etiquette, lisse, entre } from './socle.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import CROCHET from './crochet.glb';

const S0 = creerScene();
const { scene } = S0;
const par = x => x < 0 ? `(${fmt(x)})` : fmt(x);
const fmt = (x, n = 0) => { const v = Math.abs(x) < 0.05 ? 0 : x; return (n ? v.toFixed(n) : String(Math.round(v))).replace('.', ',').replace(/^-/, '−'); };
const el = id => document.getElementById(id);

// ---------- données ----------
const OY = 2.0;                                   // hauteur du point O (m)
const K = 0.0025;                                 // échelle des forces : 1 N ↦ 2,5 mm
const P = 600;                                    // poids de la plaque (N)
let H = 1.2, R = 0.9, PHI = [216.8699, 336.8699, 96.8699];   // brin 1 : T1 = (−120 ; −90 ; −200) N, norme 250 N
const W = v => new THREE.Vector3(v[0], v[2] + OY, -v[1]);   // point mathématique → monde
const Wv = v => new THREE.Vector3(v[0], v[2], -v[1]);       // vecteur mathématique → monde
const ancrage = i => [R * Math.cos(PHI[i] * Math.PI / 180), R * Math.sin(PHI[i] * Math.PI / 180), -H];
function tensions() {                             // résout t1 u1 + t2 u2 + t3 u3 = (0 ; 0 ; −P)
  const u = [0, 1, 2].map(i => { const a = ancrage(i), l = Math.hypot(...a); return a.map(c => c / l); });
  const M = [[u[0][0], u[1][0], u[2][0]], [u[0][1], u[1][1], u[2][1]], [u[0][2], u[1][2], u[2][2]]], b = [0, 0, -P];
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(M), t = [0, 1, 2].map(j => det(M.map((ligne, i) => ligne.map((v, k) => k === j ? b[i] : v))) / D);
  return t.map((ti, i) => u[i].map(c => c * ti));
}
let T = tensions();

// ---------- atelier : pont roulant, câble, crochet, maille, élingue, plaque ----------
const ACIER = new THREE.MeshStandardMaterial({ color: 0xb9c0c8, metalness: 0.85, roughness: 0.32 });
const JAUNE = new THREE.MeshStandardMaterial({ color: 0xe0a91e, metalness: 0.3, roughness: 0.55 });
const PLAQUE = new THREE.MeshStandardMaterial({ color: 0x5d6b7a, metalness: 0.55, roughness: 0.45, transparent: true });
const CHAINE = new THREE.MeshStandardMaterial({ color: 0xb9c0c8, metalness: 0.85, roughness: 0.32, transparent: true });
const ombre = o => { o.castShadow = o.receiveShadow = true; return o; };
{ // poutre du pont roulant (profilé en I) et chariot
  const g = new THREE.Group(); g.position.set(0, 3.9, 0); scene.add(g);
  for (const [w, h, y] of [[0.22, 0.03, 0.2], [0.22, 0.03, -0.2], [0.03, 0.4, 0]]) { const m = ombre(new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), JAUNE)); m.position.y = y; g.add(m); }
  const ch = ombre(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.6), new THREE.MeshStandardMaterial({ color: 0x3a3f48, metalness: 0.5, roughness: 0.5 }))); ch.position.y = -0.33; g.add(ch);
}
const cable = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 10), new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.7, roughness: 0.5 })));
scene.add(cable);
const MAILLE = 0.12;                              // maille de tête : posée dans le crochet, les brins s'y accrochent en O
const maille = ombre(new THREE.Mesh(new THREE.TorusGeometry(MAILLE / 2, 0.009, 12, 40), ACIER)); maille.scale.set(0.6, 1, 1);
maille.position.copy(W([0, 0, MAILLE / 2])); scene.add(maille);
const crochet = new THREE.Group(); crochet.position.copy(W([0, 0, MAILLE])); scene.add(crochet);
new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(CROCHET, gl => {
  gl.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.envMapIntensity = 1; } });
  gl.scene.rotation.y = Math.PI / 2; crochet.add(gl.scene);
});
cable.position.set(0, (OY + MAILLE + 0.27 + 3.57) / 2, 0); cable.scale.y = 3.57 - (OY + MAILLE + 0.27);
// élingue : trois brins de chaîne (maillons alternés)
const geoMaillon = new THREE.TorusGeometry(0.016, 0.0045, 6, 14);
const NB = 60;
const brins = [0, 1, 2].map(() => { const m = ombre(new THREE.InstancedMesh(geoMaillon, CHAINE, NB)); scene.add(m); return m; });
const plaque = ombre(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.18, R + 0.18, 0.03, 64), PLAQUE)); scene.add(plaque);
const anneaux = [0, 1, 2].map(() => { const a = ombre(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 10, 24), ACIER)); scene.add(a); return a; });
const etPlaque = etiquette('plaque : P = 600 N', 'note'); scene.add(etPlaque);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qr = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
function geometrie() {
  plaque.position.copy(W([0, 0, -H - 0.03])); etPlaque.position.copy(W([R + 0.25, 0, -H]));
  for (let i = 0; i < 3; i++) {
    const A = W(ancrage(i)), O = W([0, 0, 0]), d = A.clone().sub(O), L = d.length(), n = Math.min(NB, Math.floor(L / 0.026));
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    for (let k = 0; k < NB; k++) {
      if (k >= n) { m4.makeScale(0, 0, 0); brins[i].setMatrixAt(k, m4); continue; }
      const p = O.clone().addScaledVector(d, (k + 0.5) / n);
      const qq = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)); if (k % 2) qq.multiply(qr);
      m4.compose(p, qq, new THREE.Vector3(1, 1.45, 1)); brins[i].setMatrixAt(k, m4);
    }
    brins[i].instanceMatrix.needsUpdate = true;
    anneaux[i].position.copy(A).add(new THREE.Vector3(0, -0.01, 0)); anneaux[i].lookAt(O.x, anneaux[i].position.y, O.z);
  }
}

// ---------- repère (O ; x, y, z) en rouge ----------
function fleche(couleur, rayon = 0.012) {
  const mat = new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.4, metalness: 0.1, emissive: couleur, emissiveIntensity: 0.25, transparent: true });
  const corps = new THREE.Mesh(new THREE.CylinderGeometry(rayon, rayon, 1, 14), mat), tete = new THREE.Mesh(new THREE.ConeGeometry(rayon * 2.6, rayon * 7, 18), mat);
  const g = new THREE.Group(); g.add(corps, tete); scene.add(g);
  g.userData = { mat, poser(de, v) {                // de : point monde, v : vecteur monde
    const L = v.length(); g.visible = L > 1e-3; if (!g.visible) return;
    const lt = Math.min(rayon * 7, L * 0.4);
    g.position.copy(de); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
    corps.scale.y = L - lt; corps.position.y = (L - lt) / 2; tete.position.y = L - lt / 2; tete.scale.setScalar(lt / (rayon * 7));
  } };
  return g;
}
const ROUGE = 0xff3b30;
const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => { const f = fleche(ROUGE, 0.008); f.userData.poser(W([0, 0, 0]), Wv(e).multiplyScalar(0.45)); return f; });
const etAxes = ['x', 'y', 'z'].map((n, i) => { const l = etiquette(n, 'nom'); l.element.style.color = '#ff3b30'; l.position.copy(W([0, 0, 0]).add(Wv([[1, 0, 0], [0, 1, 0], [0, 0, 1]][i]).multiplyScalar(0.52))); scene.add(l); return l; });
const etO = etiquette('O', 'nom'); etO.element.style.color = '#ff3b30'; etO.position.copy(W([-0.06, 0.06, 0.02])); scene.add(etO);

// ---------- vecteurs forces ----------
const COUL = [0xe8b923, 0x4d9bff, 0x5fd38d];
const FT = [0, 1, 2].map(i => fleche(COUL[i], 0.011));
const FC = fleche(0xff7a50, 0.013);               // force du crochet sur la maille
const FR = fleche(0xffffff, 0.008);               // somme T1 + T2 + T3
const etT = [0, 1, 2].map(i => { const l = etiquette(`T<sub>${i + 1}</sub>`, 'nom'); l.element.style.color = ['#e8b923', '#4d9bff', '#5fd38d'][i]; scene.add(l); return l; });
const etF = etiquette('F (crochet)', 'note'); scene.add(etF);
// boîte des composantes de T1 (pointillés) et projections sur les axes
const matBoite = new THREE.LineDashedMaterial({ color: 0xe8e8e8, dashSize: 0.025, gapSize: 0.02, transparent: true });
const boite = new THREE.LineSegments(new THREE.BufferGeometry(), matBoite); scene.add(boite);
const matProj = new THREE.LineBasicMaterial({ color: 0xff3b30, transparent: true });
const proj = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd36b, linewidth: 2, transparent: true })); scene.add(proj);
const diagBase = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xff9a3c, transparent: true })); scene.add(diagBase);
const etC = [0, 1, 2].map(() => { const l = etiquette('', 'note'); scene.add(l); return l; });
const etBase = etiquette('', 'note'); scene.add(etBase);

// ---------- panneaux : équation, tableau, à retenir ----------
const equation = el('equation'), tableau = el('tableau'), retenir = el('retenir');
document.body.append(equation, tableau, retenir, el('credits'));
tableau.addEventListener('click', () => tableau.classList.toggle('ouvert'));
const NOTES = [
  "Un <b>repère de l'espace (O ; x, y, z)</b> : trois axes perpendiculaires deux à deux.",
  "Une force se modélise par un <b>vecteur</b> : une <b>direction</b>, un <b>sens</b> et une <b>norme</b> (en newtons).",
  "Dans l'espace, un vecteur a <b>trois coordonnées</b> : T = (T<sub>x</sub> ; T<sub>y</sub> ; T<sub>z</sub>).",
  "<b>Norme</b> : ‖T‖ = √(T<sub>x</sub>² + T<sub>y</sub>² + T<sub>z</sub>²) — c'est Pythagore appliqué deux fois.",
  "Pour <b>additionner</b> des vecteurs, on additionne leurs coordonnées. À l'équilibre, la <b>somme des forces est nulle</b>.",
  "Plus les brins sont <b>écartés</b> (ou courts), plus leur tension est grande pour la même charge.",
];
const ETAPES = [
  { txt: "Levage d'une plaque de <b>600 N</b> par une élingue à trois brins. Le point <b>O</b> où les brins se rejoignent est l'origine du repère <b>(O ; x, y, z)</b>.", cam: [3.3, 2.9, 3.9], vise: [0, 1.6, 0] },
  { txt: "Le brin 1 tire sur O : sa tension <b>T<sub>1</sub></b> est un <b>vecteur</b>, dirigé le long du brin, vers la plaque, de norme 250 N.", cam: [2.0, 2.45, 2.45], vise: [-0.08, 1.62, 0.1] },
  { txt: "Ses <b>coordonnées</b> : on projette T<sub>1</sub> sur les trois axes, la « boîte » donne T<sub>1</sub> = (−120 ; −90 ; −200) N.", cam: [1.9, 2.4, 2.3], vise: [-0.08, 1.62, 0.12] },
  { txt: "Sa <b>norme</b> : Pythagore dans le plan horizontal, puis Pythagore dans le plan vertical.", cam: [1.9, 2.4, 2.3], vise: [-0.08, 1.62, 0.12] },
  { txt: "Les trois tensions mises <b>bout à bout</b> : leur somme est exactement l'opposée de la force du crochet.", cam: () => decale([2.8, 2.3, 3.0], [0, 1.2, 0]).cam, vise: () => decale([2.8, 2.3, 3.0], [0, 1.2, 0]).vise },
  { txt: "<b>À vous de jouer</b> : déplacez le point d'accroche du brin 1 ou changez la hauteur, et suivez les tensions.", cam: () => decale([3.0, 2.4, 3.4], [0, 1.2, 0]).cam, vise: () => decale([3.0, 2.4, 3.4], [0, 1.2, 0]).vise },
];
let etapeAff = -1;
function decale(cam, vise) {                      // grand écran : on vise un peu à droite pour que la scène passe à gauche du tableau
  if (innerWidth <= 900) return { cam, vise };
  const c = new THREE.Vector3(...cam), v = new THREE.Vector3(...vise), d = v.clone().sub(c).setY(0).normalize();
  const droite = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(0.55);
  return { cam: c.add(droite).toArray(), vise: v.add(droite).toArray() };
}
function panneaux(e) {
  const notes = NOTES.slice(0, e + 1);
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + notes.map((n, i) => `<div class="rnote${i === notes.length - 1 ? ' neuve' : ''}">${n}</div>`).join('');
  el('jouer').style.display = e === 5 ? 'flex' : 'none';
}
function majTextes(e, p) {
  const t = T[0], h = Math.hypot(t[0], t[1]), n = Math.hypot(...t);
  let eq = '';
  if (e === 1) eq = `<div class="eq">‖T<sub>1</sub>‖ = ${fmt(n)} N</div>`;
  if (e === 2) eq = `<div class="eq">T<sub>1</sub> = ( ${fmt(t[0])} ; ${fmt(t[1])} ; ${fmt(t[2])} ) N</div>`;
  if (e === 3) {
    const u = p - 3;
    eq = `<div class="eq">√(${par(t[0])}² + ${par(t[1])}²) = <span class="vive">${fmt(h)}</span></div>` +
      (u > 0.45 ? `<div class="eq">‖T<sub>1</sub>‖ = √(${fmt(h)}² + ${par(t[2])}²) = <span class="vive">${fmt(n)} N</span></div>` : '') +
      `<div class="sous">‖T<sub>1</sub>‖ = √(T<sub>x</sub>² + T<sub>y</sub>² + T<sub>z</sub>²) = √(${fmt(t[0] * t[0])} + ${fmt(t[1] * t[1])} + ${fmt(t[2] * t[2])})</div>`;
  }
  if (e >= 4) { const s = [0, 1, 2].map(k => T[0][k] + T[1][k] + T[2][k]); eq = `<div class="eq">T<sub>1</sub> + T<sub>2</sub> + T<sub>3</sub> = ( ${fmt(s[0])} ; ${fmt(s[1])} ; ${fmt(s[2])} ) N = −F</div>`; }
  equation.style.display = eq ? 'block' : 'none';
  if (equation.innerHTML !== eq) equation.innerHTML = eq;
  let tb = '';
  if (e >= 4) {
    const ligne = (nom, v, cls = '') => `<tr class="${cls}"><td>${nom}</td><td>${fmt(v[0])}</td><td>${fmt(v[1])}</td><td>${fmt(v[2])}</td><td>${fmt(Math.hypot(...v))}</td></tr>`;
    const s = [0, 1, 2].map(k => T[0][k] + T[1][k] + T[2][k]);
    const mou = T.some(v => v[2] > 0.5);
    tb = `<div class="titre">FORCES SUR O (en N)<span class="repli"> ▾</span></div><table><tr><th></th><th>x</th><th>y</th><th>z</th><th>norme</th></tr>${ligne('T₁', T[0])}${ligne('T₂', T[1])}${ligne('T₃', T[2])}${ligne('somme', s, 'somme')}${ligne('F', [0, 0, P], 'crochet')}</table>` +
      (mou ? '<div class="alerte">⚠ une tension serait négative : ce brin se détend, la plaque bascule</div>' : '');
  }
  tableau.style.display = tb ? 'block' : 'none';
  if (tableau.innerHTML !== tb) tableau.innerHTML = tb;
}

// ---------- application de l'étape (p continu) ----------
const O = () => W([0, 0, 0]);
function appliquer(p) {
  const e = Math.round(p);
  if (e !== etapeAff) { etapeAff = e; panneaux(e); if (e !== 5) { PHI = [216.8699, 336.8699, 96.8699]; H = 1.2; T = tensions(); geometrie(); synchro(); } }
  const vis1 = entre(p, 0.5, 1.0), boiteA = entre(p, 1.5, 2.0) * (1 - entre(p, 3.05, 3.3)), tous = entre(p, 3.2, 3.5), bout = entre(p, 3.5, 3.95);
  const v = T.map(t => Wv(t).multiplyScalar(K));
  // T1 toujours en O ; T2 et T3 se placent bout à bout à l'étape 5
  FT[0].userData.poser(O(), v[0]); FT[0].userData.mat.opacity = vis1; FT[0].visible = vis1 > 0.02;
  const de2 = O().add(v[0].clone().multiplyScalar(bout)), de3 = de2.clone().add(v[1].clone().multiplyScalar(bout));
  FT[1].userData.poser(de2, v[1]); FT[2].userData.poser(de3, v[2]);
  for (const i of [1, 2]) { FT[i].userData.mat.opacity = tous; FT[i].visible = tous > 0.02; }
  const somme = v[0].clone().add(v[1]).add(v[2]);
  FR.userData.poser(O(), somme); FR.userData.mat.opacity = entre(p, 3.85, 4.0) * 0.9; FR.visible = p > 3.85;
  FC.userData.poser(O(), Wv([0, 0, P]).multiplyScalar(K)); FC.userData.mat.opacity = entre(p, 3.3, 3.6); FC.visible = p > 3.3;
  etF.position.copy(O().add(Wv([0.07, 0, P * K * 0.75]))); etF.visible = p > 3.5;
  [0, 1, 2].forEach(i => { const de = i === 0 ? O() : i === 1 ? de2 : de3; etT[i].position.copy(de.clone().addScaledVector(v[i], 0.62).add(new THREE.Vector3(0.05, 0, 0.05))); etT[i].visible = i === 0 ? vis1 > 0.5 : tous > 0.5; });
  // boîte des composantes de T1, projections, diagonale du plan horizontal
  const t = T[0], o = O(), X = Wv([t[0] * K, 0, 0]), Y = Wv([0, t[1] * K, 0]), Z = Wv([0, 0, t[2] * K]);
  const c = (a, b2, d) => o.clone().add(a ? X : new THREE.Vector3()).add(b2 ? Y : new THREE.Vector3()).add(d ? Z : new THREE.Vector3());
  const ar = [[0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1], [0, 0, 0, 0, 0, 1]];
  boite.geometry.setFromPoints(ar.flatMap(a => [c(a[0], a[1], a[2]), c(a[3], a[4], a[5])])); boite.computeLineDistances();
  matBoite.opacity = boiteA; boite.visible = boiteA > 0.02;
  proj.geometry.setFromPoints([o, c(1, 0, 0), o, c(0, 1, 0), o, c(0, 0, 1)]); proj.material.opacity = boiteA; proj.visible = boiteA > 0.02;
  const pyth = entre(p, 2.6, 3.0) * (1 - entre(p, 3.05, 3.3));
  diagBase.geometry.setFromPoints([o, c(1, 1, 0), c(1, 1, 1)]); diagBase.material.opacity = pyth; diagBase.visible = pyth > 0.02;
  const vals = [t[0], t[1], t[2]];
  etC.forEach((l, i) => { l.element.innerHTML = `${['T<sub>x</sub>', 'T<sub>y</sub>', 'T<sub>z</sub>'][i]} = ${fmt(vals[i])}`; l.position.copy(c(i === 0, i === 1, i === 2)).add(new THREE.Vector3(i === 2 ? 0.12 : 0, i === 2 ? 0 : -0.04, 0)); l.visible = boiteA > 0.5 && p < 2.9; });
  etBase.element.innerHTML = `√(${par(t[0])}² + ${par(t[1])}²) = ${fmt(Math.hypot(t[0], t[1]))}`; etBase.position.copy(o.clone().lerp(c(1, 1, 0), 0.5).add(new THREE.Vector3(0, 0.04, 0))); etBase.visible = pyth > 0.5;
  const voile = 1 - 0.72 * entre(p, 0.4, 1.0);                     // chaînes et plaque estompées : les vecteurs passent devant
  CHAINE.opacity = voile; CHAINE.depthWrite = voile > 0.99; PLAQUE.opacity = 0.25 + 0.75 * voile; PLAQUE.depthWrite = voile > 0.99;
  const repere = 1 - 0.65 * entre(p, 3.2, 3.6);
  axes.forEach(a => a.userData.mat.opacity = repere);
  majTextes(e, p);
}

// ---------- à vous de jouer ----------
const iP = el('iPhi'), iH = el('iH');
function synchro() { iP.value = PHI[0]; iH.value = H; el('vPhi').textContent = Math.round(PHI[0]) + '°'; el('vH').textContent = fmt(H, 2) + ' m'; }
iP.oninput = () => { PHI[0] = +iP.value; T = tensions(); geometrie(); synchro(); appliquer(API.p()); };
iH.oninput = () => { H = +iH.value; T = tensions(); geometrie(); synchro(); appliquer(API.p()); };

geometrie(); synchro();
const API = demarrer(S0, { etapes: ETAPES, appliquer });

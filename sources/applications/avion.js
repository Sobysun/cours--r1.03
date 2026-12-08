// R1.03 · Chapitre IV — Visualiser : le décollage puis le virage (position, vitesse, accélération, accélération angulaire), en 3D
import { THREE, creerScene, etiquette, lisse, entre } from './socle.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import AVION from './avion.glb';

const fmt = (x, n = 0) => (n ? x.toFixed(n) : String(Math.round(x))).replace('.', ',').replace(/^-/, '−');
const el = id => document.getElementById(id);
document.querySelector('.aide').textContent = 'Suivez les étapes avec les boutons du bas';
const OR = '#e8c35a', TEXTE = '#f3f1ea', GRIS = '#8a8f99', ORANGE = '#ff8a3c', BLEU = '#4d9bff', VERT = '#5fd38d', VIOLET = '#b48cff';

// ---------- modèle physique : départ arrêté, accélération constante ----------
let A = 2;                                   // accélération (m/s²)
const VR = 30;                               // vitesse de décollage (m/s) = 108 km/h
const xf = t => 0.5 * A * t * t, vf = t => A * t;
const tR = () => VR / A, dR = () => VR * VR / (2 * A);
const DEC = e => e === 3 || e === 5;         // étapes où l'avion décolle

// virage (étape 5) : vitesse constante, la rotation s'accélère puis devient uniforme
const ALT = 40, OMF = 0.2, ALPHA = 0.1, TV0 = 3;           // altitude (m), ω final (rad/s), α (rad/s²), début du virage (s)
const RV = VR / OMF;                                        // rayon 150 m ; accélération normale v²/R = 6 m/s²
const XV0 = 500;                                            // abscisse de départ du virage
const omega = t => t < TV0 ? 0 : Math.min(OMF, ALPHA * (t - TV0));
const CHEMIN = [];                                          // trajectoire précalculée (pas 0,02 s)
{ let x = XV0, z = 0, psi = 0; const h = 0.02;
  for (let i = 0; i <= 3000; i++) { const t = i * h; CHEMIN.push({ x, z, psi }); psi += omega(t) * h; x += VR * Math.cos(psi) * h; z -= VR * Math.sin(psi) * h; } }
const pv = t => { const k = Math.max(0, Math.min(CHEMIN.length - 1.001, t / 0.02)), i = Math.floor(k), f = k - i, a = CHEMIN[i], b = CHEMIN[i + 1]; return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, psi: a.psi + (b.psi - a.psi) * f }; };
const CENTRE = (() => { const p = pv(TV0 + OMF / ALPHA + 1); return new THREE.Vector3(p.x - RV * Math.sin(p.psi), ALT, p.z - RV * Math.cos(p.psi)); })();

// ---------- scène : ciel, herbe, piste ----------
const S = creerScene({ sol: false });
const { scene, camera, controls, renderer, etiquettes, vue, soleil } = S;
renderer.toneMappingExposure = 0.55;
camera.far = 3000; camera.near = 0.3; camera.updateProjectionMatrix();
controls.maxDistance = 900; controls.minDistance = 6; controls.maxPolarAngle = Math.PI * 0.49;
const SOL = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 22), THREE.MathUtils.degToRad(200));
function faireCiel() { const c = new Sky(); c.scale.setScalar(4000); const U = c.material.uniforms; U.turbidity.value = 6; U.rayleigh.value = 1.6; U.mieCoefficient.value = 0.004; U.mieDirectionalG.value = 0.8; U.sunPosition.value.copy(SOL); return c; }
scene.add(faireCiel());
{ const pm = new THREE.PMREMGenerator(renderer), sc = new THREE.Scene(); sc.add(faireCiel()); scene.environment = pm.fromScene(sc).texture; }
scene.background = null;
scene.fog = new THREE.Fog(0x9fb3c8, 400, 2400);
scene.traverse(o => { if (o.isHemisphereLight) o.intensity = 0.35; });
soleil.intensity = 2.4; soleil.color.set(0xfff1dc);
Object.assign(soleil.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 300 }); soleil.shadow.camera.updateProjectionMatrix();
scene.add(soleil.target);
// textures procédurales (bruit) pour l'herbe et l'asphalte
function bruit(c1, c2, n, taille = 256) { const cv = document.createElement('canvas'); cv.width = cv.height = taille; const g = cv.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, taille, taille); for (let i = 0; i < n; i++) { g.fillStyle = c2[i % c2.length]; g.globalAlpha = 0.25 + Math.random() * 0.35; const r = Math.random() * 2.2 + 0.4; g.fillRect(Math.random() * taille, Math.random() * taille, r, r); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const tH = bruit('#3c5a2c', ['#4b6d35', '#2f4a22', '#5a7a3a'], 9000); tH.repeat.set(220, 90);
const herbe = new THREE.Mesh(new THREE.PlaneGeometry(4000, 1600), new THREE.MeshStandardMaterial({ map: tH, roughness: 1 }));
herbe.rotation.x = -Math.PI / 2; herbe.position.set(400, -0.03, 0); herbe.receiveShadow = true; scene.add(herbe);
const LP = 30, XP0 = -40, XP1 = 900;
const tP = bruit('#3a3d42', ['#2e3135', '#45484d', '#34373b'], 12000); tP.repeat.set((XP1 - XP0) / 12, LP / 12);
const piste = new THREE.Mesh(new THREE.PlaneGeometry(XP1 - XP0, LP), new THREE.MeshStandardMaterial({ map: tP, roughness: 0.92 }));
piste.rotation.x = -Math.PI / 2; piste.position.set((XP0 + XP1) / 2, 0, 0); piste.receiveShadow = true; scene.add(piste);
const BLANC = new THREE.MeshStandardMaterial({ color: 0xe6e9ed, roughness: 0.7 });
const bande = (x, z, lx, lz) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(lx, lz), BLANC); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.01, z); m.receiveShadow = true; scene.add(m); };
for (let x = 20; x < XP1 - 20; x += 30) bande(x + 7.5, 0, 15, 0.6);
bande((XP0 + XP1) / 2, LP / 2 - 0.6, XP1 - XP0, 0.4); bande((XP0 + XP1) / 2, -LP / 2 + 0.6, XP1 - XP0, 0.4);
for (let k = -5; k <= 5; k++) if (k) bande(-12, k * 2.4, 14, 1.1);
const bornes = [];
for (let d = 0; d <= 500; d += 25) {
  const e = etiquette(`${d} m`, 'borne'); e.position.set(d, 0.2, LP / 2 + 3); scene.add(e); bornes.push(e);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.2, 0.25), new THREE.MeshStandardMaterial({ color: d % 100 ? 0x8a8f99 : 0xe8c35a })); b.position.set(d, 0.6, LP / 2 + 1.5); scene.add(b);
}
// collines et arbres au loin
{ const mc = new THREE.MeshStandardMaterial({ color: 0x40593a, roughness: 1 }), ma = new THREE.MeshStandardMaterial({ color: 0x2f4a27, roughness: 1 }), mt = new THREE.MeshStandardMaterial({ color: 0x4a3626 });
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), mc); c.scale.set(260 + i * 30, 40 + (i % 3) * 25, 200); c.position.set(-300 + i * 260, -10, -900 - (i % 2) * 150); scene.add(c); }
  for (let i = 0; i < 70; i++) { const g = new THREE.Group(), h = 5 + (i * 37 % 7); const f = new THREE.Mesh(new THREE.ConeGeometry(2.2, h, 8), ma); f.position.y = h / 2 + 1.5; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.6), mt); tr.position.y = 0.8; g.add(f, tr); g.position.set(-60 + (i * 53) % 1000, 0, (i % 2 ? 1 : -1) * (70 + (i * 29) % 120)); g.traverse(o => o.castShadow = true); scene.add(g); } }
// balises (étape 1), fanion de décollage (étape 4)
const balises = [];
for (let k = 1; k <= 10; k++) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4, 10), new THREE.MeshStandardMaterial({ color: 0xe8c35a, emissive: 0x6b5410 })); m.position.y = 2; g.add(m);
  const e = etiquette(`${k} s`, 'borne t'); e.position.set(0, 4.8, 0); g.add(e);
  g.position.set(xf(k), 0, -LP / 2 + 3); g.visible = false; scene.add(g); balises.push(g);
}
const fanion = new THREE.Group();
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 6, 10), new THREE.MeshStandardMaterial({ color: 0x5fd38d, emissive: 0x0f3a22 })); m.position.y = 3; fanion.add(m);
  const e = etiquette('', 'borne v'); e.position.set(0, 7, 0); fanion.add(e); fanion.userData.e = e; }
fanion.position.z = -LP / 2 + 3; scene.add(fanion);

// ---------- l'avion : peinture vernie, métal, caoutchouc, feux ----------
const avion = new THREE.Group(); scene.add(avion);         // lacet (cap)
const rouli = new THREE.Group(); avion.add(rouli);          // roulis (inclinaison en virage)
const corps = new THREE.Group(); rouli.add(corps);          // tangage autour du train principal
const helice = [];
const ECH = 20;                                             // maquette (0,44 m) → avion léger (≈ 8,8 m de long, 13 m d'envergure)
let disque = null;
new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(AVION, gl => {
  const m = gl.scene; m.rotation.x = -Math.PI / 2; m.scale.setScalar(ECH); m.position.set(0.6, 0, 0);
  corps.add(m); m.updateMatrixWorld(true);
  const peinture = c => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.05, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide, envMapIntensity: 1.1 });
  const M = {
    blanc: peinture(0xf2f4f7), bleu: peinture(0x1f4f9c),
    alu: new THREE.MeshStandardMaterial({ color: 0xc9ced5, metalness: 0.9, roughness: 0.28, side: THREE.DoubleSide }),
    capot: new THREE.MeshStandardMaterial({ color: 0x8e969f, metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide }),
    pneu: new THREE.MeshStandardMaterial({ color: 0x141518, metalness: 0, roughness: 0.85, side: THREE.DoubleSide }),
    pale: new THREE.MeshStandardMaterial({ color: 0x1c1e22, metalness: 0.4, roughness: 0.4, side: THREE.DoubleSide }),
    optique: new THREE.MeshPhysicalMaterial({ color: 0x0d1520, metalness: 0.2, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide }),
    rouge: new THREE.MeshStandardMaterial({ color: 0xff2a20, emissive: 0xff2a20, emissiveIntensity: 2 }),
    vert: new THREE.MeshStandardMaterial({ color: 0x20ff6a, emissive: 0x20ff6a, emissiveIntensity: 2 }),
  };
  const bb = new THREE.Box3(), c = new THREE.Vector3();
  m.traverse(o => {
    if (!o.isMesh) return; o.castShadow = o.receiveShadow = true;
    let n = ''; for (let p = o; p && p !== m; p = p.parent) n += ' ' + (p.name || '');
    bb.setFromObject(o).getCenter(c);
    o.material = /wheel/i.test(n) ? M.pneu : /Landing gear/i.test(n) ? M.alu : /camera/i.test(n) ? M.optique : /Communications/i.test(n) ? M.capot
      : /lamp/i.test(n) ? (c.z < 0 ? M.vert : M.rouge) : /Access/i.test(n) ? M.capot : /Nose/i.test(n) ? (c.x > 3.5 ? M.pale : M.alu)
      : /Vertical tail/i.test(n) ? M.bleu : M.blanc;
    if (/Nose/i.test(n) && c.x > 3.5) helice.push(o);
  });
  const piv = new THREE.Group(); piv.position.set(0, 0.084 * ECH, 0); corps.add(piv);
  let xh = 0; for (const o of helice) { piv.attach(o); bb.setFromObject(o).getCenter(c); xh = Math.max(xh, c.x); }
  avion.userData.piv = piv;
  // disque flou de l'hélice à haut régime
  disque = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), new THREE.MeshBasicMaterial({ color: 0x9aa0a8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  disque.rotation.y = Math.PI / 2; disque.position.set(xh + 0.05, 0.084 * ECH, 0); corps.add(disque);
});

// ---------- flèches épaisses, lignes, étiquettes ----------
function fleche(c, r = 0.16, rp = 0.45, lp = 1.1) {             // le long de +x local ; orienter avec rotation.y
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45 });
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), m); tige.rotation.z = -Math.PI / 2; g.add(tige);
  const pointe = new THREE.Mesh(new THREE.ConeGeometry(rp, lp, 16), m); pointe.rotation.z = -Math.PI / 2; g.add(pointe);
  g.setLength = L => { const lt = Math.max(0.05, L - lp); tige.scale.y = lt; tige.position.x = lt / 2; pointe.position.x = lt + lp / 2; };
  g.visible = false; scene.add(g); return g;
}
const flV = fleche(0x4d9bff), flA = fleche(0xff8a3c);
const etV = etiquette('', 'cote v'), etA = etiquette('', 'cote a'), compteur = etiquette('', 'compteur');
scene.add(etV, etA, compteur);
// virage : grandes flèches (vues de haut), rayon, centre, trajectoire, déplacement
const gV = fleche(0x4d9bff, 1.1, 3.2, 8), gA = fleche(0xff8a3c, 1.1, 3.2, 8), gD = fleche(0xb48cff, 0.8, 2.6, 7);
const etGV = etiquette('', 'cote v'), etGA = etiquette('', 'cote a'), etGD = etiquette('', 'cote d'), etR = etiquette('', 'cote r'), etC = etiquette('C', 'cote r');
scene.add(etGV, etGA, etGD, etR, etC);
const rayon = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]), new THREE.LineDashedMaterial({ color: 0xe8c35a, dashSize: 6, gapSize: 4 }));
rayon.frustumCulled = false; rayon.visible = false; scene.add(rayon);
const cercle = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([...Array(128)].map((_, i) => new THREE.Vector3(CENTRE.x + RV * Math.cos(i / 128 * 2 * Math.PI), ALT, CENTRE.z + RV * Math.sin(i / 128 * 2 * Math.PI)))), new THREE.LineDashedMaterial({ color: 0xe8c35a, dashSize: 5, gapSize: 5, transparent: true, opacity: 0.55 }));
cercle.computeLineDistances(); cercle.visible = false; scene.add(cercle);
const centre = new THREE.Mesh(new THREE.SphereGeometry(2.5, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe8c35a })); centre.position.copy(CENTRE); centre.visible = false; scene.add(centre);
etC.position.copy(CENTRE).add(new THREE.Vector3(0, 0, 9));
const NTR = 1500, trace = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
trace.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NTR * 3), 3)); trace.frustumCulled = false; trace.visible = false; scene.add(trace);

// ---------- panneaux ----------
const equation = el('equation'), retenir = el('retenir'), graphe = el('graphe'), fondu = el('fondu');
document.body.append(equation, retenir, graphe, fondu);
const gctx = el('gcv').getContext('2d');

const NOTES = [[
  "Un mobile qui part de l'arrêt avec une accélération constante a parcourt x(t) = ½ a t². Ici a = 2 m/s², donc <b>x(t) = t²</b> (x en m, t en s).",
  "Les écarts entre deux balises grandissent : chaque seconde, l'avion parcourt plus de chemin que la précédente.",
], [
  "<b>Vitesse moyenne</b> entre t₁ et t₂ : pente de la sécante, (x(t₂) − x(t₁)) / (t₂ − t₁).",
  "<b>Vitesse instantanée</b> : la limite quand t₂ → t₁, c'est-à-dire le <b>nombre dérivé</b>, pente de la tangente. v(t) = x′(t) = 2t.",
], [
  "<b>Accélération</b> : dérivée de la vitesse, a(t) = v′(t) = x″(t). Ici v = 2t, donc a = 2 m/s², constante.",
  "Unités : x en m ⟶ v = dx/dt en m/s ⟶ a = dv/dt en m/s².",
], [
  "Départ arrêté : v = a t et x = ½ a t². La vitesse de décollage v<sub>r</sub> est atteinte à t = v<sub>r</sub> / a, après d = v<sub>r</sub>² / (2a) de piste.",
], [
  "En rotation, on dérive l'<b>angle</b> θ(t) : <b>vitesse angulaire</b> ω = θ′(t) en rad/s, puis <b>accélération angulaire</b> α = ω′(t) en rad/s².",
  "Le <b>vecteur déplacement</b> Δr⃗ relie deux positions ; v⃗ = lim Δr⃗ / Δt est <b>tangent</b> à la trajectoire.",
  "À vitesse constante sur un cercle de rayon R : v = Rω et a⃗ est dirigée <b>vers le centre</b>, a = v² / R = Rω².",
], [
  "Plus l'accélération est grande, plus le décollage est court : t = v<sub>r</sub> / a et d = v<sub>r</sub>² / (2a).",
]];
const ETAPES = [
  { txt: "L'avion part de l'arrêt et accélère. Une balise est posée sous son nez <b>chaque seconde</b> : la courbe de <b>position</b> x(t) se trace." },
  { txt: "<b>Vitesse</b> à t = 4 s : la pente de la sécante tend vers celle de la <b>tangente</b>. La vitesse est la <b>dérivée</b> de la position." },
  { txt: "<b>Accélération</b> : la vitesse augmente de 2 m/s chaque seconde. L'accélération est la <b>dérivée</b> de la vitesse." },
  { txt: "<b>Décollage</b> à v = 30 m/s (108 km/h), atteinte après 15 s et 225 m de piste." },
  { txt: "<b>Le virage</b> : la rotation s'accélère (α), puis l'avion décrit un cercle. Vue de dessus : rayon, <b>déplacement</b>, <b>vitesse</b> et <b>accélération</b>." },
  { txt: "<b>À vous de jouer</b> : changez l'accélération et relancez le décollage." },
];
const legende = el('legende'), nav = el('points');
nav.innerHTML = ETAPES.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
const P = [...nav.children];
let etape = 0, t0 = performance.now(), ts = 0, user = false, tFondu = -1, cible = 0;
// transition uniforme : fondu court vers le sombre, changement d'étape, fondu retour
function aller(e) { cible = Math.max(0, Math.min(ETAPES.length - 1, e)); if (tFondu < 0) tFondu = performance.now(); }
function appliquerEtape() {
  etape = cible;
  legende.innerHTML = ETAPES[etape].txt;
  P.forEach((b, i) => b.classList.toggle('actif', i === etape));
  el('prec').disabled = etape === 0; el('suiv').disabled = etape === ETAPES.length - 1;
  t0 = performance.now(); user = false;
  if (etape < 5) A = 2;
  retenir.innerHTML = `<div class="titre">📌 À retenir</div>` + NOTES.slice(0, etape + 1).map((g, k) => g.map(n => `<div class="rnote${k === etape ? ' neuve' : ''}">${n}</div>`).join('')).join('');
  el('jouer').style.display = etape === 5 ? 'flex' : 'none';
  synchro(); majEquation(0); placerCamera();
}
el('prec').onclick = () => aller(etape - 1);
el('suiv').onclick = () => aller(etape + 1);
el('rejouer').onclick = () => aller(0);
P.forEach((b, i) => b.onclick = () => aller(i));
retenir.addEventListener('click', () => retenir.classList.toggle('ouvert'));
controls.addEventListener('start', () => { user = true; });
const iA = el('iA');
function synchro() { iA.value = A; el('vA').textContent = fmt(A, 1) + ' m/s²'; }
iA.oninput = () => { A = +iA.value; synchro(); t0 = performance.now(); };
el('decoller').onclick = () => { t0 = performance.now(); };

// ---------- le temps du modèle selon l'étape ----------
const H1 = u => 4 * (1 - entre(u, 3.0, 7.0)) + 0.02;
function temps(u) {
  if (etape === 0) return Math.min(10, Math.max(0, (u - 0.8) * 1.6));
  if (etape === 1) return u < 7.6 ? Math.min(4, Math.max(0, (u - 0.5) * 2)) : 4 + Math.min(6, (u - 7.6) * 1.6);
  if (etape === 2) return Math.min(10, Math.max(0, (u - 0.6) * 1.6));
  if (etape === 4) return u < 3.4 ? u * 0.9 : 3.06 + (u - 3.4) * 2;       // virage : la caméra monte, puis le temps s'accélère (×2)
  return Math.max(0, (u - 0.6) * 1.8);
}
function etat(t) {                                                         // position, vitesse, altitude, cap, tangage, roulis
  if (etape === 4) { const p = pv(t), w = omega(t); return { x: p.x, z: p.z, v: VR, y: ALT, psi: p.psi, tg: 0.03, rl: -Math.atan(VR * w / 9.81) }; }
  if (!DEC(etape) || t <= tR()) return { x: xf(t), z: 0, v: vf(t), y: 0, psi: 0, tg: DEC(etape) ? 0.21 * entre(t, tR() - 0.9, tR()) : 0, rl: 0 };
  const s = t - tR(), y = ALT * (1 - Math.exp(-Math.max(0, VR * Math.sin(0.16) * (s - 1.25 * (1 - Math.exp(-s / 1.25)))) / ALT));
  return { x: dR() + VR * s, z: 0, v: VR, y, psi: 0, tg: 0.21 - 0.17 * entre(s, 1, 6), rl: 0 };
}

// ---------- équation ----------
function majEquation(u) {
  let h = '';
  const t = ts;
  if (etape === 0) h = `<div class="eq">x(t) = ½ × 2 × t² = <b>t²</b></div><div class="sous">t = <b>${fmt(t, 1)} s</b> ⟶ x = <b style="color:${OR}">${fmt(xf(t), 1)} m</b></div>`;
  if (etape === 1) {
    if (u < 2.8) h = `<div class="eq">x(t) = t² : quelle vitesse à t = 4 s ?</div><div class="sous">l'avion a parcouru 16 m</div>`;
    else if (u < 7.6) { const hh = H1(u); h = `<div class="eq">v<sub>moy</sub> = (x(4 + h) − x(4)) / h = <span style="color:${VIOLET}">${fmt(8 + hh, 2)} m/s</span></div><div class="sous">h = <b>${fmt(hh, 2)} s</b> ⟶ 0 : la sécante tend vers la <b>tangente</b></div>`; }
    else h = `<div class="eq">v(t) = x′(t) = 2t = <span style="color:${BLEU}">${fmt(vf(t), 1)} m/s</span></div><div class="sous">à t = 4 s : v(4) = <b>8 m/s</b> · ici t = ${fmt(t, 1)} s</div>`;
  }
  if (etape === 2) h = `<div class="eq">a(t) = v′(t) = (2t)′ = <span style="color:${ORANGE}">2 m/s²</span></div><div class="sous">v = <b style="color:${BLEU}">${fmt(vf(t), 1)} m/s</b> : +2 m/s chaque seconde</div>`;
  if (DEC(etape)) h = `<div class="eq">t = ${VR} / ${fmt(A, 1)} = <span style="color:${VERT}">${fmt(tR(), 1)} s</span> &nbsp;·&nbsp; d = ${VR}² / (2 × ${fmt(A, 1)}) = <span style="color:${VERT}">${fmt(dR())} m</span></div><div class="sous">${t < tR() ? `roulage : v = <b style="color:${BLEU}">${fmt(vf(t), 1)} m/s</b>` : '<b>décollage</b> à 30 m/s (108 km/h)'}</div>`;
  if (etape === 4) {
    const w = omega(t), tv = t - TV0;
    if (tv < 0) h = `<div class="eq">θ(t) : angle de cap &nbsp;·&nbsp; ω = θ′(t) &nbsp;·&nbsp; α = ω′(t)</div><div class="sous">l'avion vole tout droit à 30 m/s : ω = 0</div>`;
    else if (w < OMF - 1e-6) h = `<div class="eq">α = ω′(t) = <span style="color:${VIOLET}">0,1 rad/s²</span> &nbsp;⟹&nbsp; ω = <b>${fmt(w, 2)} rad/s</b></div><div class="sous"><b>accélération angulaire</b> : la rotation s'accélère, le virage se resserre</div>`;
    else h = `<div class="eq">R = v / ω = 30 / 0,2 = <span style="color:${OR}">150 m</span> &nbsp;·&nbsp; a = v² / R = <span style="color:${ORANGE}">6 m/s²</span></div><div class="sous">ω constante (α = 0) : la vitesse reste <b>tangente</b>, l'accélération pointe <b>vers le centre C</b></div>`;
  }
  if (equation.innerHTML !== h) equation.innerHTML = h;
}

// ---------- les courbes (panneau 2D) ----------
function txt(c, s, x, y, coul = TEXTE, t = 12, al = 'center', w = 600) { c.fillStyle = coul; c.font = `${w} ${t}px "Segoe UI", system-ui, sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function seg(c, x1, y1, x2, y2, coul, l = 1, d = null) { c.strokeStyle = coul; c.lineWidth = l; c.setLineDash(d || []); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); }
function pt(c, x, y, coul, r = 4.5) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = coul; c.fill(); c.strokeStyle = '#0b0c10'; c.lineWidth = 1.5; c.stroke(); }
function cadre(c, b, tmax, ymax, nomY, coulY, pasY, pasT) {
  const g = { X: t => b.x + 36 + (b.w - 50) * t / tmax, Y: v => b.y + b.h - 22 - (b.h - 38) * v / ymax };
  const pt_ = pasT || (tmax > 20 ? 5 : 2);
  for (let t = 0; t <= tmax + 1e-6; t += pt_) { seg(c, g.X(t), g.Y(0), g.X(t), g.Y(ymax), 'rgba(255,255,255,.05)'); txt(c, String(t), g.X(t), g.Y(0) + 11, GRIS, 10, 'center', 500); }
  for (let v = pasY; v <= ymax + 1e-6; v += pasY) { seg(c, g.X(0), g.Y(v), g.X(tmax), g.Y(v), 'rgba(255,255,255,.05)'); txt(c, String(Math.round(v * 100) / 100).replace('.', ','), g.X(0) - 5, g.Y(v), GRIS, 10, 'right', 500); }
  seg(c, g.X(0), g.Y(0), g.X(tmax) + 6, g.Y(0), '#8a8f99', 1.3); seg(c, g.X(0), g.Y(0), g.X(0), g.Y(ymax) - 6, '#8a8f99', 1.3);
  txt(c, nomY, g.X(0) + 4, b.y + 8, coulY, 11.5, 'left', 700); txt(c, 't (s)', g.X(tmax) + 4, g.Y(0) - 9, GRIS, 10.5, 'right', 600);
  return g;
}
function courbe(c, g, f, t1, coul, l = 2.4, t0_ = 0) { if (t1 <= t0_) return; c.strokeStyle = coul; c.lineWidth = l; c.beginPath(); for (let i = 0; i <= 80; i++) { const t = t0_ + (t1 - t0_) * i / 80; c[i ? 'lineTo' : 'moveTo'](g.X(t), g.Y(f(t))); } c.stroke(); }
function dessinerGraphe(u) {
  const cv = el('gcv'), DPR = Math.min(2, devicePixelRatio || 1), Wg = graphe.clientWidth, Hg = graphe.clientHeight;
  if (cv.width !== Math.round(Wg * DPR) || cv.height !== Math.round(Hg * DPR)) { cv.width = Math.round(Wg * DPR); cv.height = Math.round(Hg * DPR); }
  const c = gctx; c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, Wg, Hg);
  const deux = etape >= 1, h1 = deux ? Hg / 2 : Hg, b1 = { x: 0, y: 0, w: Wg, h: h1 - 2 }, b2 = { x: 0, y: h1 + 2, w: Wg, h: h1 - 2 };
  const t = ts;
  if (etape === 0) {
    const g = cadre(c, b1, 10, 100, 'x (m)', OR, 20);
    courbe(c, g, xf, t, OR, 2.6);
    for (let k = 1; k <= Math.floor(t + 1e-6); k++) pt(c, g.X(k), g.Y(xf(k)), OR, 3.5);
    pt(c, g.X(t), g.Y(xf(t)), TEXTE, 5);
  }
  if (etape === 1) {
    const g = cadre(c, b1, 10, 100, 'x (m)', OR, 20);
    courbe(c, g, xf, 10, 'rgba(232,195,90,.35)', 1.6); courbe(c, g, xf, t, OR, 2.6);
    if (u > 2.8) {
      const hh = u < 7.6 ? H1(u) : 0.02, p = u < 7.6 ? (xf(4 + hh) - 16) / hh : 8;
      seg(c, g.X(1), g.Y(16 - p * 3), g.X(8.5), g.Y(16 + p * 4.5), u < 7.6 ? VIOLET : BLEU, 2, u < 7.6 ? [6, 4] : null);
      if (u < 7.6) pt(c, g.X(4 + hh), g.Y(xf(4 + hh)), VIOLET, 4.5);
      pt(c, g.X(4), g.Y(16), OR, 5); txt(c, 'A', g.X(4) - 9, g.Y(16) - 9, OR, 11, 'center', 700);
    }
    if (u >= 7.6) { const p = vf(t); seg(c, g.X(t - 2), g.Y(xf(t) - 2 * p), g.X(Math.min(10, t + 2)), g.Y(xf(t) + (Math.min(10, t + 2) - t) * p), BLEU, 2); pt(c, g.X(t), g.Y(xf(t)), TEXTE, 5); }
    const g2 = cadre(c, b2, 10, 20, 'v (m/s)', BLEU, 5);
    if (u >= 7.6) { courbe(c, g2, vf, t, BLEU, 2.6); pt(c, g2.X(4), g2.Y(8), BLEU, 4); pt(c, g2.X(t), g2.Y(vf(t)), TEXTE, 5); }
  }
  if (etape === 2) {
    const g = cadre(c, b1, 10, 20, 'v (m/s)', BLEU, 5);
    courbe(c, g, vf, t, BLEU, 2.6); pt(c, g.X(t), g.Y(vf(t)), TEXTE, 5);
    if (t >= 6) { seg(c, g.X(5), g.Y(10), g.X(6), g.Y(10), ORANGE, 2, [4, 3]); seg(c, g.X(6), g.Y(10), g.X(6), g.Y(12), ORANGE, 2); txt(c, '+1 s', g.X(5.5), g.Y(10) + 10, ORANGE, 10.5, 'center', 700); txt(c, '+2 m/s', g.X(6) + 5, g.Y(11), ORANGE, 10.5, 'left', 700); }
    const g2 = cadre(c, b2, 10, 4, 'a (m/s²)', ORANGE, 1);
    courbe(c, g2, () => 2, t, ORANGE, 2.6); pt(c, g2.X(t), g2.Y(2), TEXTE, 5);
  }
  if (DEC(etape)) {
    const tm = Math.max(10, Math.ceil(tR() / 5) * 5), xm = Math.max(100, Math.ceil(dR() / 100) * 100), tt = Math.min(t, tR());
    const g = cadre(c, b1, tm, xm, 'x (m)', OR, xm / 4);
    courbe(c, g, xf, tt, OR, 2.6); pt(c, g.X(tt), g.Y(xf(tt)), TEXTE, 5);
    if (t >= tR()) { seg(c, g.X(tR()), g.Y(0), g.X(tR()), g.Y(dR()), VERT, 1.4, [4, 3]); seg(c, g.X(0), g.Y(dR()), g.X(tR()), g.Y(dR()), VERT, 1.4, [4, 3]); txt(c, `${fmt(dR())} m`, g.X(0) + 4, g.Y(dR()) - 8, VERT, 10.5, 'left', 700); }
    const g2 = cadre(c, b2, tm, 35, 'v (m/s)', BLEU, 10);
    seg(c, g2.X(0), g2.Y(VR), g2.X(tm), g2.Y(VR), 'rgba(95,211,141,.6)', 1.2, [5, 4]); txt(c, 'v = 30', g2.X(tm), g2.Y(VR) - 8, VERT, 10.5, 'right', 700);
    courbe(c, g2, vf, tt, BLEU, 2.6); pt(c, g2.X(tt), g2.Y(vf(tt)), TEXTE, 5);
    if (t >= tR()) { seg(c, g2.X(tR()), g2.Y(0), g2.X(tR()), g2.Y(VR), VERT, 1.4, [4, 3]); txt(c, `${fmt(tR(), 1)} s`, g2.X(tR()), g2.Y(0) - 9, VERT, 10.5, 'center', 700); }
  }
  if (etape === 4) {                                            // ω(t) et α(t), le temps compté depuis le début du virage
    const tv = Math.max(0, t - TV0), tm = 10, tc = Math.min(tv, tm);
    const W_ = s => Math.min(OMF, ALPHA * s);
    const g = cadre(c, b1, tm, 0.25, 'ω (rad/s)', VIOLET, 0.05);
    courbe(c, g, W_, tc, VIOLET, 2.6); pt(c, g.X(tc), g.Y(W_(tc)), TEXTE, 5);
    if (tv > 2.2) txt(c, 'pente α = 0,1 rad/s²', g.X(2.2), g.Y(0.1), VIOLET, 10.5, 'left', 700);
    const g2 = cadre(c, b2, tm, 0.15, 'α (rad/s²)', VIOLET, 0.05);
    courbe(c, g2, s => s < 2 ? ALPHA : 0, tc, VIOLET, 2.6);
    if (tv > 2) seg(c, g2.X(2), g2.Y(0), g2.X(2), g2.Y(ALPHA), VIOLET, 1.2, [3, 3]);
    pt(c, g2.X(tc), g2.Y(tv < 2 ? ALPHA : 0), TEXTE, 5);
  }
}

// ---------- caméra ----------
function zoneLibre() {
  const W = innerWidth, H = innerHeight, r = e => e.getBoundingClientRect();
  const portrait = W < H, compact = document.body.classList.contains('compact');
  const rg = r(graphe), re = r(equation), rb = r(el('bas')), rr = r(retenir);
  let x0 = 0, x1 = W, y0 = re.bottom + 6, y1 = rb.top - 6;
  if (portrait) y0 = Math.max(y0, rg.bottom + 6); else x0 = rg.right + 8;
  if (!portrait && !compact) x1 = rr.left - 8;
  return { W, H, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(120, x1 - x0), h: Math.max(120, y1 - y0) };
}
const DIR0 = new THREE.Vector3(-0.05, 0.3, 1).normalize(), DIR = new THREE.Vector3(-0.42, 0.24, 0.88).normalize(), HAUT = new THREE.Vector3(0, 1, 0.18).normalize();
function cameraVoulue(e, s, u, z) {
  const tf = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const D = (lx, ly) => Math.max(lx * z.W / z.w / (tf * camera.aspect), ly * z.H / z.h / tf);
  if (e === 0) return { v: new THREE.Vector3(54, 2, 0), o: DIR0.clone().multiplyScalar(D(camera.aspect < 1 ? 125 : 112, 50)) };
  const suivi = { v: new THREE.Vector3(s.x, s.y + 1.5, s.z), o: DIR.clone().multiplyScalar(D(26, 16)) };
  if (e !== 4) return suivi;
  // virage : la caméra s'élève au-dessus du centre du cercle
  const k = entre(u, 0.4, 3.2), haut = { v: CENTRE.clone(), o: HAUT.clone().multiplyScalar(D(2 * RV + 110, 2 * RV + 110)) };
  return { v: suivi.v.clone().lerp(haut.v, k), o: suivi.o.clone().lerp(haut.o, k) };
}
const viseC = new THREE.Vector3(), offC = new THREE.Vector3();
function placerCamera() { ts = temps(0); const s = etat(ts), c = cameraVoulue(etape, s, 0, zoneLibre()); viseC.copy(c.v); offC.copy(c.o); }

// ---------- boucle ----------
function taille() { const w = vue.clientWidth, h = vue.clientHeight; if (!w || !h) return; renderer.setSize(w, h); etiquettes.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', taille); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);
taille();
cible = 0; appliquerEtape();
let tPrec = performance.now();
renderer.setAnimationLoop(t => {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  // fondu : 0,3 s vers le sombre, changement d'étape, 0,35 s retour
  if (tFondu >= 0) { const f = (t - tFondu) / 1000; if (f >= 0.3 && etape !== cible) appliquerEtape(); fondu.style.opacity = f < 0.3 ? f / 0.3 : Math.max(0, 1 - (f - 0.3) / 0.35); if (f > 0.65) { tFondu = -1; fondu.style.opacity = 0; } }
  const u = (t - t0) / 1000;
  { const w = innerWidth, h = innerHeight; document.body.classList.toggle('compact', w >= h && (w < 1100 || h < 700)); }
  ts = temps(u);
  const s = etat(ts);
  const kh = etape === 4 ? entre(u, 0.4, 3.2) : 0;
  avion.position.set(s.x, s.y, s.z); avion.rotation.y = s.psi; avion.scale.setScalar(1 + 2.5 * kh);   // vue de dessus : avion agrandi pour rester lisible
  bornes.forEach(b => b.visible = kh < 0.3); rouli.rotation.x = s.rl; corps.rotation.z = s.tg;
  const rpm = 12 + s.v * 2.5;
  if (avion.userData.piv) avion.userData.piv.rotation.x += dt * rpm;
  if (disque) disque.material.opacity = Math.min(0.28, Math.max(0, (rpm - 30) / 200));
  // balises, fanion
  balises.forEach((b, k) => b.visible = etape === 0 && ts >= k + 1 - 1e-6);
  fanion.visible = DEC(etape) && ts >= tR(); fanion.position.x = dR(); fanion.userData.e.element.innerHTML = `décollage : ${fmt(dR())} m`;
  // petites flèches (au sol et au décollage)
  const nez = s.x + 4.8, lv = Math.max(1.6, s.v * 0.22);
  const montrerV = etape >= 1 && etape !== 4 && !(etape === 1 && u < 7.6) && s.v > 0.3;
  flV.visible = montrerV; flV.position.set(nez, s.y + 2.2, 0); flV.setLength(lv); etV.position.set(nez + lv + 2.6, s.y + 2.2, 0); etV.visible = montrerV; etV.element.innerHTML = `v = ${fmt(s.v, 1)} m/s`;
  const montrerA = etape === 2 || (DEC(etape) && ts < tR());
  flA.visible = montrerA; flA.position.set(nez, s.y + 3.9, 0); flA.setLength(A * 1.4); etA.position.set(nez + A * 1.4 + 2.6, s.y + 3.9, 0); etA.visible = montrerA; etA.element.innerHTML = `a = ${fmt(A, 1)} m/s²`;
  compteur.visible = s.v > 0.2 && etape !== 4; compteur.position.set(s.x - 2, s.y + 4.6, s.z); compteur.element.innerHTML = `${fmt(s.v * 3.6)} km/h`;
  // virage : trajectoire, rayon, vecteurs
  [gV, gA, gD, rayon, cercle, centre, trace, etGV, etGA, etGD, etR, etC].forEach(o => o.visible = false);
  if (etape === 4) {
    const k = entre(u, 2.6, 3.4), y = ALT + 0.5;
    const pos = trace.geometry.attributes.position, n = Math.min(NTR, Math.floor(ts / 0.05));
    for (let i = 0; i < n; i++) { const p = pv(i * 0.05); pos.setXYZ(i, p.x, ALT, p.z); }
    pos.needsUpdate = true; trace.geometry.setDrawRange(0, n); trace.visible = n > 1 && k > 0;
    const ps = new THREE.Vector3(s.x, y, s.z), d = new THREE.Vector3(Math.cos(s.psi), 0, -Math.sin(s.psi)), nrm = new THREE.Vector3(-Math.sin(s.psi), 0, -Math.cos(s.psi));
    if (k > 0) {
      gV.visible = etGV.visible = true; gV.position.copy(ps); gV.rotation.y = s.psi; gV.setLength(VR * 2.2);
      etGV.position.copy(ps).addScaledVector(d, VR * 2.2 + 14); etGV.element.innerHTML = 'vitesse v : 30 m/s';
      const tw = ts - 2;                                              // déplacement sur les 2 dernières secondes
      if (tw > 0) { const p1 = pv(tw), a1 = new THREE.Vector3(p1.x, y + 0.3, p1.z), dd = ps.clone().sub(a1); gD.visible = etGD.visible = true; gD.position.copy(a1); gD.rotation.y = Math.atan2(-dd.z, dd.x); gD.setLength(dd.length()); etGD.position.copy(a1).addScaledVector(dd, 0.5).addScaledVector(nrm, -16); etGD.element.innerHTML = 'déplacement Δr (en 2 s)'; }
    }
    const w = omega(ts);
    if (w > 0.002) {                                                  // accélération vers le centre de courbure, rayon ρ = v / ω
      const an = VR * w, rho = VR / w;
      gA.visible = etGA.visible = true; gA.position.copy(ps); gA.rotation.y = Math.atan2(-nrm.z, nrm.x); gA.setLength(an * 9);
      etGA.position.copy(ps).addScaledVector(nrm, an * 9 * 0.55).addScaledVector(d, -30); etGA.element.innerHTML = `accélération a : ${fmt(an, 1)} m/s²`;
      if (w >= OMF - 1e-6) {
        cercle.visible = centre.visible = etC.visible = true;
        const g = rayon.geometry.attributes.position; g.setXYZ(0, CENTRE.x, y, CENTRE.z); g.setXYZ(1, ps.x, y, ps.z); g.needsUpdate = true; rayon.computeLineDistances(); rayon.visible = true;
        etR.visible = true; etR.position.copy(CENTRE).lerp(ps, 0.22).addScaledVector(d, 12); etR.element.innerHTML = 'R = 150 m';
      } else { etR.visible = true; etR.position.copy(ps).addScaledVector(nrm, -22); etR.element.innerHTML = `rayon de courbure ρ = v / ω ≈ ${fmt(Math.min(rho, 9999))} m`; }
    }
  }
  // soleil et ombre qui suivent l'avion
  soleil.position.set(s.x + SOL.x * 120, s.y + SOL.y * 120, s.z + SOL.z * 120); soleil.target.position.set(s.x, s.y, s.z);
  // caméra : suit l'avion ; l'étudiant peut tourner autour
  const z = zoneLibre(), c = cameraVoulue(etape, s, u, z);
  viseC.copy(c.v);
  if (user) offC.copy(camera.position).sub(controls.target); else offC.lerp(c.o, Math.min(1, dt * 6));
  controls.target.copy(viseC); camera.position.copy(viseC).add(offC);
  camera.setViewOffset(z.W, z.H, z.W / 2 - z.cx, z.H / 2 - z.cy, z.W, z.H);
  majEquation(u);
  { const W = innerWidth, H = innerHeight; graphe.style.top = (W < H || document.body.classList.contains('compact')) ? (equation.getBoundingClientRect().bottom + 8) + 'px' : ''; }
  dessinerGraphe(u);
  controls.update();
  renderer.render(scene, camera);
  etiquettes.render(scene, camera);
});
window.__aller = e => { cible = e; appliquerEtape(); };

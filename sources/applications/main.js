// R1.03 · Chapitre I — Le mètre cube : 1 m³ = 1000 dm³ = 1 000 000 cm³ (modèle 3D interactif)
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const N = 10, PAS = 0.1, PAS2 = 0.01;
const vue = document.getElementById('vue');

// ---------- scène ----------
function message(txt) {
  let m = document.getElementById('message');
  if (!m) { m = document.createElement('div'); m.id = 'message'; document.body.appendChild(m); }
  m.innerHTML = txt; m.style.display = txt ? 'flex' : 'none';
}
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
} catch (e) {
  message("Ce navigateur ne peut pas afficher la 3D (WebGL indisponible).<br>Essayez avec Chrome, Firefox ou Edge à jour.");
  throw e;
}
const mobile = Math.min(screen.width, screen.height) < 700;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
renderer.domElement.addEventListener('webglcontextlost', ev => { ev.preventDefault(); message("L'affichage 3D a été interrompu par le navigateur.<br><u>Touchez ici pour recharger.</u>"); });
document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('#message')) location.reload(); });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
vue.appendChild(renderer.domElement);
const etiquettes = new CSS2DRenderer();
etiquettes.domElement.className = 'etiquettes';
vue.appendChild(etiquettes.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0c10);
scene.fog = new THREE.Fog(0x0b0c10, 7, 16);

const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 60);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 0.25;
controls.maxDistance = 9;

scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x202024, 0.55));
const soleil = new THREE.DirectionalLight(0xffffff, 1.6);
soleil.position.set(3, 5, 4);
soleil.castShadow = true;
soleil.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
Object.assign(soleil.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 15 });
soleil.shadow.bias = -0.0004;
scene.add(soleil);
const contre = new THREE.DirectionalLight(0x8fb0ff, 0.9);
contre.position.set(-3, 2.5, -4);
scene.add(contre);

// sol d'atelier
const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.75 }));
sol.rotation.x = -Math.PI / 2;
sol.receiveShadow = true;
scene.add(sol);
const grille = new THREE.GridHelper(40, 40, 0x2c3039, 0x2c3039);
grille.position.y = 0.0005;
scene.add(grille);

// ---------- matériaux ----------
const bleu = new THREE.MeshStandardMaterial({ color: 0x2b5fb8, roughness: 0.35, metalness: 0.3, transparent: true });
const jaune = new THREE.MeshStandardMaterial({ color: 0x2b5fb8, roughness: 0.55, metalness: 0.05 });
const JAUNE = new THREE.Color(0xf0b429), BLEU = new THREE.Color(0x2b5fb8);
const ambre = new THREE.MeshStandardMaterial({ color: 0xf0b429, roughness: 0.55, metalness: 0.05 });

// ---------- 1000 litres ----------
const geoL = new RoundedBoxGeometry(PAS * 0.985, PAS * 0.985, PAS * 0.985, 2, 0.006);
const autres = new THREE.InstancedMesh(geoL, bleu, N * N * N - 1);
autres.castShadow = autres.receiveShadow = true;
scene.add(autres);
const litre = new THREE.Mesh(geoL, jaune);
litre.castShadow = litre.receiveShadow = true;
scene.add(litre);
const indices = [];
for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) indices.push([i, k, j]);
const CIBLE = [N - 1, N - 1, N - 1];           // coin avant-droit-haut
const posLitre = (i, k, j, g) => new THREE.Vector3((i - 4.5) * PAS * g, PAS / 2 + k * PAS * g, (j - 4.5) * PAS * g);
const AU_SOL = new THREE.Vector3(0.25, PAS * 0.985 / 2, 1.45);

// cube plein du début (le quadrillage n'apparaît qu'au découpage)
const plein = new THREE.Mesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.012), bleu);
plein.position.set(0, 0.5, 0);
plein.castShadow = plein.receiveShadow = true;
scene.add(plein);

// ---------- 1000 cm³ ----------
const geoC = new RoundedBoxGeometry(PAS2 * 0.97, PAS2 * 0.97, PAS2 * 0.97, 1, 0.0008);
const cms = new THREE.InstancedMesh(geoC, ambre, N * N * N);
cms.castShadow = cms.receiveShadow = true;
scene.add(cms);

// ---------- le cm³ isolé et la pile finale ----------
const or = new THREE.MeshStandardMaterial({ color: 0xffc94a, roughness: 0.4, metalness: 0.1, emissive: 0x3a2a00 });
const ROUGE = new THREE.Color(0xff4a2e), ROUGE_E = new THREE.Color(0x5a0e00);
const unCm = new THREE.Mesh(new RoundedBoxGeometry(PAS2, PAS2, PAS2, 2, 0.0008), or);
unCm.castShadow = unCm.receiveShadow = true; scene.add(unCm);
const matM = new THREE.MeshStandardMaterial({ color: 0x2b5fb8, roughness: 0.35, metalness: 0.3, transparent: true, opacity: 0 });
const finalM = new THREE.Mesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.012), matM);
finalM.position.set(0, 0.5, 0); finalM.castShadow = finalM.receiveShadow = true; scene.add(finalM);
const matDm = new THREE.MeshStandardMaterial({ color: 0xf0b429, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 1 });
const finalDm = new THREE.Mesh(geoL, matDm); finalDm.castShadow = true; scene.add(finalDm);
const POS_CM_DEPART = new THREE.Vector3(AU_SOL.x + 4.5 * PAS2 * 1.6, PAS2 / 2 + 9 * PAS2 * 1.6, AU_SOL.z + 4.5 * PAS2 * 1.6);   // le petit cube du coin
const POS_CM_ZOOM = new THREE.Vector3(AU_SOL.x + 0.16, PAS2 / 2, AU_SOL.z + 0.16);                                                 // posé devant, seul
const POS_DM_PILE = new THREE.Vector3(0, 1 + PAS / 2, 0), POS_CM_PILE = new THREE.Vector3(0, 1 + PAS + PAS2 / 2, 0);

// ---------- cotes et étiquettes ----------
const matCote = new THREE.LineBasicMaterial({ color: 0xe8e8e8 });
function cote(a, b, decal) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = new THREE.Vector3(...decal);
  const pts = [A.clone().addScaledVector(D, 0.3), A.clone().add(D), A.clone().add(D), B.clone().add(D), B.clone().add(D), B.clone().addScaledVector(D, 0.3)];
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), matCote);
}
function etiquette(texte, pos) {
  const d = document.createElement('div');
  d.className = 'cote'; d.textContent = texte;
  const o = new CSS2DObject(d); o.position.set(...pos);
  return o;
}
const groupeM = new THREE.Group();
groupeM.add(cote([-0.5, 0.001, 0.5], [0.5, 0.001, 0.5], [0, 0, 0.16]), etiquette('1 m', [0, 0.02, 0.78]));
groupeM.add(cote([0.5, 0.001, 0.5], [0.5, 0.001, -0.5], [0.16, 0, 0]), etiquette('1 m', [0.78, 0.02, 0]));
groupeM.add(cote([-0.5, 0, 0.5], [-0.5, 1, 0.5], [-0.16, 0, 0]), etiquette('1 m', [-0.78, 0.5, 0.5]));
scene.add(groupeM);
const groupeDm = new THREE.Group();
const h = PAS * 0.985 / 2;
groupeDm.add(cote([AU_SOL.x - h, 0.001, AU_SOL.z + h], [AU_SOL.x + h, 0.001, AU_SOL.z + h], [0, 0, 0.05]), etiquette('1 dm = 10 cm', [AU_SOL.x, 0.01, AU_SOL.z + h + 0.11]));
scene.add(groupeDm);
const groupeCm = new THREE.Group();          // les trois cotes du cm³ isolé
{
  const c = POS_CM_ZOOM, e = PAS2 / 2, d = 0.006;
  groupeCm.add(cote([c.x - e, 0.0002, c.z + e], [c.x + e, 0.0002, c.z + e], [0, 0, d]), etiquette('1 cm', [c.x, 0.001, c.z + e + 0.011]));
  groupeCm.add(cote([c.x + e, 0.0002, c.z + e], [c.x + e, 0.0002, c.z - e], [d, 0, 0]), etiquette('1 cm', [c.x + e + 0.011, 0.001, c.z]));
  groupeCm.add(cote([c.x - e, 0, c.z + e], [c.x - e, PAS2, c.z + e], [-d, 0, 0]), etiquette('1 cm', [c.x - e - 0.012, PAS2 / 2, c.z + e]));
}
scene.add(groupeCm);
const groupePile = new THREE.Group();        // étiquettes de la pile finale, reliées par un trait
function repere(texte, point, decal) {
  const P = new THREE.Vector3(...point), Q = P.clone().add(new THREE.Vector3(...decal));
  groupePile.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([P, Q]), matCote));
  const l = etiquette('', Q.toArray()); l.element.innerHTML = texte; groupePile.add(l);
}
repere('1 m<sup>3</sup> = 1 000 000 cm<sup>3</sup>', [0.5, 0.5, 0.5], [0.45, -0.05, 0.25]);
repere('1 dm<sup>3</sup> = 1 000 cm<sup>3</sup>', [PAS / 2, 1 + PAS * 0.3, PAS / 2], [0.62, 0.02, 0.45]);
repere('1 cm<sup>3</sup>', [0, 1 + PAS + PAS2, 0], [-0.4, 0.38, 0.1]);
scene.add(groupePile);

// ---------- étapes ----------
const ETAPES = [
  { txt: "Un cube d'un mètre de côté : son volume vaut <b>1 m<sup>3</sup></b>", cam: [2.7, 1.9, 3.5], vise: [0, 0.45, 0] },
  { txt: "On le découpe en cubes de 1 dm de côté : 10 × 10 × 10 = <b>1 000 dm<sup>3</sup></b>", cam: [3.2, 2.3, 4.2], vise: [0, 0.6, 0] },
  { txt: "Un seul de ces petits cubes : <b>1 dm<sup>3</sup> = 1 litre</b>", cam: [AU_SOL.x + 0.45, 0.36, AU_SOL.z + 0.62], vise: [AU_SOL.x, 0.04, AU_SOL.z] },
  { txt: "Découpé à son tour en cubes de 1 cm : 10 × 10 × 10 = <b>1 000 cm<sup>3</sup></b>", cam: [AU_SOL.x + 0.5, 0.4, AU_SOL.z + 0.68], vise: [AU_SOL.x, 0.06, AU_SOL.z] },
  { txt: "Zoom sur un seul de ces cubes : 1 cm × 1 cm × 1 cm = <b>1 cm<sup>3</sup></b>", cam: [POS_CM_ZOOM.x + 0.045, 0.035, POS_CM_ZOOM.z + 0.065], vise: [POS_CM_ZOOM.x, 0.004, POS_CM_ZOOM.z] },
  { txt: "Comparons : <b>1 m<sup>3</sup> = 1 000 dm<sup>3</sup> = 1 000 000 cm<sup>3</sup> = 10<sup>6</sup> cm<sup>3</sup></b>", cam: [2.0, 1.75, 2.7], vise: [0, 0.62, 0] },
];
const lisse = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const entre = (p, a, b) => lisse((p - a) / (b - a));
const m4 = new THREE.Matrix4(), v = new THREE.Vector3();

function appliquer(p) {           // p continu de 0 à 5
  const g = 1 + 0.55 * entre(p, 0.05, 0.95);
  let n = 0;
  for (const [i, k, j] of indices) {
    v.copy(posLitre(i, k, j, g));
    if (i === CIBLE[0] && k === CIBLE[1] && j === CIBLE[2]) {
      litre.position.copy(v).lerp(AU_SOL, entre(p, 1.3, 2.0));
      continue;
    }
    m4.makeTranslation(v.x, v.y, v.z);
    autres.setMatrixAt(n++, m4);
  }
  autres.instanceMatrix.needsUpdate = true;
  jaune.color.copy(BLEU).lerp(JAUNE, entre(p, 1.0, 1.3));
  bleu.opacity = 1 - entre(p, 1.3, 1.8);
  const debut = p < 0.03;
  plein.visible = debut;
  autres.visible = !debut && bleu.opacity > 0.01;
  litre.visible = !debut;
  bleu.depthWrite = bleu.opacity > 0.99;
  // centimètres cubes : remplacent le litre à p = 2
  const decoupe = p > 2.02;
  if (decoupe) litre.visible = false;
  cms.visible = decoupe;
  if (decoupe) {
    const g2 = 1 + 0.6 * entre(p, 2.1, 2.9);
    let c = 0;
    for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) {
      m4.makeTranslation(AU_SOL.x + (i - 4.5) * PAS2 * g2, PAS2 / 2 + k * PAS2 * g2, AU_SOL.z + (j - 4.5) * PAS2 * g2);
      cms.setMatrixAt(c++, m4);
    }
    cms.instanceMatrix.needsUpdate = true;
  }
  // étape 4 : le cube du coin sort et se pose devant ; les autres cm³ s'estompent
  const sortie = entre(p, 3.0, 3.7), pile = entre(p, 4.05, 4.85);
  unCm.visible = p > 3.0;
  or.color.setHex(0xffc94a).lerp(ROUGE, pile); or.emissive.setHex(0x3a2a00).lerp(ROUGE_E, pile);   // rouge dans la pile, pour le distinguer du dm³
  unCm.position.copy(POS_CM_DEPART).lerp(POS_CM_ZOOM, sortie);
  if (pile > 0) { unCm.position.copy(POS_CM_ZOOM).lerp(POS_CM_PILE, pile); unCm.position.y += Math.sin(Math.PI * pile) * 0.4; }
  ambre.transparent = true; ambre.opacity = 1 - 0.88 * entre(p, 3.0, 3.5) - 0.12 * entre(p, 4.0, 4.3);
  ambre.depthWrite = ambre.opacity > 0.99;
  if (p > 3.0) { cms.visible = ambre.opacity > 0.01; }
  // étape 5 : la pile m³ / dm³ / cm³
  matM.opacity = entre(p, 4.0, 4.6); finalM.visible = matM.opacity > 0.01; matM.depthWrite = matM.opacity > 0.99;
  finalDm.visible = p > 4.0;
  finalDm.position.copy(AU_SOL).lerp(POS_DM_PILE, pile); finalDm.position.y += Math.sin(Math.PI * pile) * 0.5;
  groupeM.visible = p < 0.08;
  groupeDm.visible = p > 1.95 && p < 2.1;
  groupeCm.visible = p > 3.9 && p < 4.1;
  groupePile.visible = p > 4.95;
}

// ---------- interface ----------
const legende = document.getElementById('legende');
const points = [...document.querySelectorAll('.point')];
let p = 0, pCible = 0, etape = 0, tCam = null;
function allerA(e, instant) {
  etape = Math.max(0, Math.min(ETAPES.length - 1, e));
  pCible = etape;
  legende.innerHTML = ETAPES[etape].txt;
  points.forEach((x, i) => x.classList.toggle('actif', i === etape));
  document.getElementById('prec').disabled = etape === 0;
  document.getElementById('suiv').disabled = etape === ETAPES.length - 1;
  const vise = new THREE.Vector3(...ETAPES[etape].vise);
  const k = camera.aspect < 1 ? Math.min(2.3, 0.9 / camera.aspect) : 1;   // écran en hauteur : on recule
  const fin = { cam: new THREE.Vector3(...ETAPES[etape].cam).sub(vise).multiplyScalar(k).add(vise), vise };
  if (instant) { camera.position.copy(fin.cam); controls.target.copy(fin.vise); p = pCible; tCam = null; }
  else tCam = { t0: performance.now(), dep: camera.position.clone(), depV: controls.target.clone(), ...fin };
}
document.getElementById('prec').onclick = () => allerA(etape - 1);
document.getElementById('suiv').onclick = () => allerA(etape + 1);
document.getElementById('rejouer').onclick = () => { allerA(0, true); setTimeout(() => allerA(1), 600); };
points.forEach((x, i) => x.onclick = () => allerA(i));
controls.addEventListener('start', () => { tCam = null; });

function taille() {
  const w = vue.clientWidth, hh = vue.clientHeight;
  if (!w || !hh) return;               // cadre encore masqué : on attend
  renderer.setSize(w, hh); etiquettes.setSize(w, hh);
  camera.aspect = w / hh; camera.updateProjectionMatrix();
}
window.addEventListener('resize', taille);
if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);
taille();
allerA(0, true);
appliquer(0);

let tPrec = performance.now();
renderer.setAnimationLoop(t => {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  // p avance vers l'étape demandée à vitesse constante (une étape en ~2,6 s)
  const vit = 1 / 2.6;
  if (Math.abs(pCible - p) > 1e-4) { p += Math.sign(pCible - p) * Math.min(Math.abs(pCible - p), vit * dt); appliquer(p); }
  if (tCam) {
    const u = lisse(Math.min(1, (t - tCam.t0) / 2600));
    camera.position.lerpVectors(tCam.dep, tCam.cam, u);
    controls.target.lerpVectors(tCam.depV, tCam.vise, u);
    if (u >= 1) tCam = null;
  }
  if (!Number.isFinite(camera.position.x + controls.target.x)) allerA(etape, true);
  if (renderer.domElement.width === 0 && vue.clientWidth) taille();
  controls.update();
  renderer.render(scene, camera);
  etiquettes.render(scene, camera);
});
window.__etat = () => ({ p, etape });
window.__forcer = (e, x) => { allerA(e, true); p = pCible = x; appliquer(x); };

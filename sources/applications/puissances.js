// R1.03 · Chapitre I — Visualiser : les puissances de dix (de 1 km à 1 µm, de l'usine à la perlite)
// Chaque niveau k est construit dans sa propre unité (1 unité = 10^k m) autour d'une origine commune :
// le point de l'arbre où le copeau se forme. Le zoom z (log10 du champ, en m) affiche le niveau k à l'échelle 10^(k - z).
import { THREE, creerScene, demarrer, etiquette } from './socle.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import TOUR from './tour.glb';
import TOUR_LOD from './tour_lod.glb';
import HDRI from './hdri_workshop.js';
import PORTE from './porte_outil.glb';
import CNMG from './plaquette_cnmg.glb';
import BATIMENT from './batiment.glb';
import MICRO_OPT from './micro_212.jpg';
import MICRO_MEB from './micro_20.jpg';

const S0 = creerScene({ sol: false });
let pCourant = 0;
const chargeur = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const { scene, camera, controls } = S0;
controls.enableZoom = false;
controls.enablePan = false;
S0.soleil.castShadow = false;
S0.renderer.shadowMap.enabled = false;
{
  const pm = new THREE.PMREMGenerator(S0.renderer);
  new EXRLoader().load(HDRI, tex => { scene.environment = pm.fromEquirectangular(tex).texture; scene.environmentIntensity = 0.55; tex.dispose(); });
}

// ---------- outils ----------
let alea = 7;
const hasard = () => (alea = (alea * 16807) % 2147483647) / 2147483647;
function boite(g, dims, pos, couleur, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...dims), new THREE.MeshStandardMaterial({ color: couleur, roughness: opts.r ?? 0.7, metalness: opts.m ?? 0.05 }));
  m.position.set(...pos);
  if (opts.rot) m.rotation.set(...opts.rot);
  g.add(m); return m;
}
function cylindre(g, r, l, pos, couleur, opts = {}) {      // axe selon x par défaut
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, opts.r2 ?? r, l, opts.seg ?? 48), new THREE.MeshStandardMaterial({ color: couleur, roughness: opts.ro ?? 0.35, metalness: opts.me ?? 0.6 }));
  m.position.set(...pos);
  if (opts.axe !== 'y') m.rotation.z = Math.PI / 2;
  g.add(m); return m;
}
function sol(g, rayon, y, couleur) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(rayon, 64), new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.9 }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); return m;
}
const ACIER = 0xb8c0cc, BETON = 0x3a3d44, MACHINE = 0x2b5fb8, JAUNE = 0xe8b923;

// ---------- les niveaux ----------
const niveaux = {};
const Q_MM = 2;   // le point visé par le zoom : sur la surface usinée, 2 mm à droite de la pointe de l'outil
function niveau(k, decaleQ = false) {
  const g = new THREE.Group(); g.userData.k = k; scene.add(g); niveaux[k] = g;
  const c = new THREE.Group(); g.add(c); g.userData.contenu = c;
  if (decaleQ) c.position.x = -Q_MM * 10 ** (-3 - k);
  return c;
}

// k = 3 : le site (1 unité = 1 km) ; sol à -1,1 m = -0,0011 km
{
  const g = niveau(3), y = -0.0011;
  sol(g, 1.6, y, 0x1c2a20);
  boite(g, [2.4, 0.0004, 0.012], [0, y + 0.0002, 0.06], 0x2d2f33);          // route
  boite(g, [0.012, 0.0004, 1.6], [0.12, y + 0.0002, 0], 0x2d2f33);
  boite(g, [0.1, 0.008, 0.06], [-0.01, y + 0.004, -0.005], 0x8d949e);       // l'atelier (100 m × 60 m)
  charger(g, BATIMENT, t => { t.scale.setScalar(0.001); t.position.set(0.062, y, -0.02); });   // bâtiment de bureaux (20 m)
  boite(g, [0.08, 0.01, 0.05], [-0.2, y + 0.005, 0.16], 0x7d8590);          // magasin
  boite(g, [0.06, 0.012, 0.04], [0.28, y + 0.006, 0.2], 0x858c96);
  boite(g, [0.07, 0.0003, 0.04], [0.04, y + 0.00015, 0.13], 0x45484e);     // parking
  for (let i = 0; i < 40; i++) {                                           // arbres
    const a = hasard() * Math.PI * 2, r = 0.32 + hasard() * 0.5;
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.02, 8), new THREE.MeshStandardMaterial({ color: 0x2e5d36, roughness: 0.9 }));
    t.position.set(Math.cos(a) * r, y + 0.01, Math.sin(a) * r); g.add(t);
  }
}
// k = 2 : le bâtiment de l'atelier (1 unité = 100 m), sans toit
{
  const g = niveau(2), y = -0.011;
  sol(g, 1.4, y - 0.0005, 0x1c2a20);
  boite(g, [1.0, 0.002, 0.6], [-0.1, y, -0.05], BETON);
  const mur = 0x8d949e;
  boite(g, [1.0, 0.08, 0.008], [-0.1, y + 0.04, -0.35], mur); boite(g, [1.0, 0.08, 0.008], [-0.1, y + 0.04, 0.25], mur);
  boite(g, [0.008, 0.08, 0.6], [-0.6, y + 0.04, -0.05], mur); boite(g, [0.008, 0.08, 0.6], [0.4, y + 0.04, -0.05], mur);
  for (const z of [-0.2, 0, 0.15]) {
    boite(g, [0.9, 0.0008, 0.004], [-0.1, y + 0.0012, z + 0.022], JAUNE);  // allées
    for (let x = -0.52; x <= 0.32; x += 0.06) {
      if (z === 0 && Math.abs(x) < 0.08) continue;                        // la ligne centrale est donnée par le niveau 1
      boite(g, [0.022, 0.018, 0.016], [x, y + 0.01, z], MACHINE);
    }
  }
  boite(g, [1.0, 0.004, 0.006], [-0.1, y + 0.07, -0.08], JAUNE);           // pont roulant
  boite(g, [1.0, 0.004, 0.006], [-0.1, y + 0.07, 0.08], JAUNE);
  charger(g, BATIMENT, t => { t.scale.setScalar(0.01); t.position.set(0.62, y, -0.2); });   // bâtiment de bureaux (20 m × 19 m, 3 niveaux)
}
// k = 1 : une ligne de machines (1 unité = 10 m)
{
  const g = niveau(1), y = -0.11;
  sol(g, 1.3, y, BETON);
  boite(g, [2.2, 0.002, 0.03], [0, y + 0.001, 0.22], JAUNE);
  for (const x of [-0.6, -0.3, 0.3, 0.6]) { etabli(g, 0.1, x - 0.014); placerTour(g, TOUR_LOD, 0.1, x - 0.0542, 0); }
  boite(g, [0.06, 0.12, 0.03], [0.15, y + 0.06, 0.12], 0x5a6070);           // armoire
}
// k = 0 : le tour (modèle CAO GrabCAD allégé) posé sur un établi ; axe de broche à 1,1 m du sol
function charger(g, url, regler) {
  chargeur.load(url, gl => {
    const t = gl.scene;
    t.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.userData.opaciteMax = 1; } });
    regler(t); g.add(t); appliquer(pCourant);
  });
}
function placerTour(g, url, echelle, x, z) {
  chargeur.load(url, gl => {
    const t = gl.scene;
    t.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.userData.opaciteMax = 1; o.material.envMapIntensity = 1.0; } });
    t.rotation.y = -Math.PI / 2;
    t.scale.setScalar(echelle);
    t.position.set(x, -0.3725 * echelle, z);
    g.add(t); appliquer(pCourant);
  });
}
function etabli(g, echelle, x) {
  const e = echelle, h = 1.1 - 0.3725;
  boite(g, [1.3 * e, 0.04 * e, 0.8 * e], [x, (-0.3725 - 0.02) * e, -0.02 * e], 0x5b4632, { r: 0.8 });
  for (const [dx, dz] of [[-0.6, -0.36], [0.6, -0.36], [-0.6, 0.32], [0.6, 0.32]]) boite(g, [0.06 * e, (h - 0.04) * e, 0.06 * e], [x + dx * e, (-1.1 + (h - 0.04) / 2) * e, (-0.02 + dz) * e], 0x2d3036, { m: 0.5 });
}
{
  const g = niveau(0), y = -1.1;
  sol(g, 1.6, y, BETON);
  etabli(g, 1, -0.14);
  placerTour(g, TOUR, 1, -0.542, 0);
}
// k = -1 : l'arbre (1 unité = 1 dm), rayon 15 mm, axe à 1,6 mm sous l'origine
{
  // l'outil attaque à hauteur d'axe : la pointe de la plaquette est à l'origine, l'arbre est derrière (z < 0)
  const g = niveau(-1, true), ya = 0, za = -0.15;
  cylindre(g, 0.15, 1.2, [0.6, ya, za], ACIER, { ro: 0.18, me: 1 });       // partie usinée, Ø 30 mm
  cylindre(g, 0.18, 1.6, [-0.8, ya, za], 0x8f969f, { ro: 0.6 });            // brut pas encore usiné, Ø 36 mm
  charger(g, PORTE, t => { t.scale.setScalar(10); t.rotation.y = -Math.PI / 2; });   // porte-outil réel (GrabCAD), section 15 × 15 mm
}
// k = -2 : la zone de coupe (1 unité = 1 cm), gardée visible jusqu'au niveau du millimètre (même géométrie, pas de doublon)
function copeau(rIn, rOut, tours, ep, larg) {     // copeau qui glisse sur la face de coupe (+z) puis s'enroule vers le haut ; unités : mm
  const ext = [], n = 260;
  for (let i = 0; i <= n; i++) {
    const t = i / n, th = -Math.PI / 2 + t * tours * 2 * Math.PI, r = rOut - (rOut - rIn) * t;
    ext.push(new THREE.Vector2(Math.cos(th) * r, rOut + Math.sin(th) * r));
  }
  const int = ext.map((p, i) => { const t = i / n, th = -Math.PI / 2 + t * tours * 2 * Math.PI; return new THREE.Vector2(p.x - Math.cos(th) * ep, p.y - Math.sin(th) * ep); }).reverse();
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape([...ext, ...int]), { depth: larg, bevelEnabled: false, curveSegments: 4 });
  geo.rotateY(-Math.PI / 2);                     // forme (u, v) → (z, y), largeur selon -x
  return geo;
}
{
  const g = niveau(-2, true), ya = 0, za = -1.5;
  cylindre(g, 1.5, 3, [1.5, ya, za], ACIER, { seg: 360, ro: 0.18, me: 1 });  // surface usinée, Ø 30 mm
  cylindre(g, 1.5, 0.34, [-0.17, ya, za], ACIER, { seg: 360, ro: 0.18, me: 1 });
  cylindre(g, 1.8, 2.66, [-1.67, ya, za], 0x8f969f, { seg: 360, ro: 0.6 });  // brut, Ø 36 mm : l'épaulement est juste à côté du copeau (3 mm de passe)
  charger(g, CNMG, t => { t.scale.setScalar(100); t.rotation.y = -Math.PI / 2; });
  charger(g, PORTE, t => {
    t.scale.setScalar(100); t.rotation.y = -Math.PI / 2; t.position.y = -0.236;
    t.traverse(o => { if (o.isMesh && /^(plaquette|pointe|bride|vis)/.test(o.name + (o.parent?.name || ''))) o.visible = false; });
  });
  const cop = new THREE.Mesh(copeau(1.0, 3.0, 2.2, 0.2, 3.0), new THREE.MeshStandardMaterial({ color: 0x6b6aa6, roughness: 0.3, metalness: 0.7, side: THREE.DoubleSide }));
  cop.scale.setScalar(0.1); g.add(cop);           // le copeau naît sur l'arête de coupe (x de -3 à 0 mm) : 3 mm de large = profondeur de passe
}
// k = -3 : mêmes objets que le niveau -2 (affichés par lui) ; ce niveau ne porte que ses annotations
niveau(-3, true);
// k = -4 : la tranche du copeau (1 unité = 0,1 mm) et un cheveu
{
  // micrographie optique réelle (DoITPoMS n° 212, acier à 0,2 % C, attaque nital) : 800 px = 552 µm = 5,52 unités
  const g = niveau(-4);
  const im = planImage(MICRO_OPT, 5.52, 5.52 * 537 / 800); im.position.z = 0.012; g.add(im);   // dans le plan de la surface usinée
  const ch = cylindre(g, 0.35, 4.6, [0.2, -1.3, 0.38], 0x3a2a1c, { ro: 0.6, me: 0 }); ch.rotation.z = Math.PI / 2 + 0.18; ch.userData.cheveu = true;   // cheveu Ø 70 µm posé dessus
}
// k = -5 : une colonie de perlite au MEB (DoITPoMS n° 20) : 500 px = 17,2 µm = 1,72 unité
function planImage(url, l, h, cu = 0.5, cv = 0.5) {
  const tex = new THREE.TextureLoader().load(url, () => appliquer(pCourant));
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true });
  const u = { uR: { value: 2 }, uC: { value: new THREE.Vector2(cu, cv) }, uA: { value: l / h } };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = 'uniform float uR; uniform vec2 uC; uniform float uA;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 dq = (vMapUv - uC) * vec2(uA, 1.0);
      float r = length(dq) / uA;
      float bord = smoothstep(uR - 0.012, uR, r);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.91, 0.73, 0.14), smoothstep(uR - 0.02, uR - 0.006, r) * (1.0 - bord) * step(uR, 1.5));
      diffuseColor.a *= 1.0 - bord;`);
  };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), mat);
  m.userData.lentille = u;
  return m;
}
{
  const g = niveau(-5);
  const im = planImage(MICRO_MEB, 1.724, 1.724, 300 / 500, 1 - 230 / 500); im.position.set(-0.172, -0.069, 0.002); g.add(im);   // la colonie lamellaire (px 300, 230) est à l'origine
}
// k = -6 : les lamelles de perlite (1 unité = 1 µm) : ferrite grise, cémentite claire (comme au MEB), espacement ≈ 0,5 µm
{
  const g = niveau(-6);
  const plan = new THREE.Group(); plan.rotation.x = Math.PI / 2; g.add(plan);   // y local → +z : le plan de la surface usinée
  boite(plan, [7, 0.4, 7], [0, -0.2, 0], 0x4b4e57, { m: 0.3, r: 0.55 });          // ferrite (grise au MEB)
  const lam = new THREE.Group(); lam.rotation.y = Math.PI / 2 + 0.12; plan.add(lam);   // même orientation que la colonie du MEB
  for (let i = -7; i <= 7; i++) {
    const m = boite(lam, [0.12, 0.08, 7.0], [i * 0.5 + 0.25, 0.04, 0], 0xd9dce2, { m: 0.3, r: 0.4 });   // cémentite (claire au MEB)
    m.rotation.y = 0.04 * Math.sin(i);
  }
}

// ---------- annotations reliées à l'objet par un trait ----------
const notes = [];
function note(k, texte, point, decal) {
  const g = niveaux[k].userData.contenu, P = new THREE.Vector3(...point), Q = P.clone().add(new THREE.Vector3(...decal));
  const trait = new THREE.Line(new THREE.BufferGeometry().setFromPoints([P, Q]), new THREE.LineBasicMaterial({ color: 0xe8e8e8, transparent: true }));
  const l = etiquette(texte, 'note'); l.position.copy(Q);
  g.add(trait, l); notes.push({ k, trait, l });
}
note(3, "l'atelier (100 m × 60 m)", [-0.01, 0.008, -0.005], [0, 0.09, 0.05]);
note(3, 'bureaux', [0.062, 0.008, -0.02], [0.08, 0.07, -0.03]);
note(3, 'route', [0.45, -0.001, 0.06], [0, 0.06, 0.06]);
note(2, 'machines-outils', [-0.34, 0.0, 0], [0, 0.12, 0.12]);
note(2, 'pont roulant', [-0.45, 0.06, -0.08], [0, 0.08, 0]);
note(2, 'murs de 8 m', [0.4, 0.04, 0.1], [0.08, 0.06, 0.05]);
note(2, 'bureaux : 20 m, 3 niveaux', [0.62, 0.075, -0.2], [0.1, 0.1, 0.05]);
note(1, "tour sur son établi", [-0.3, -0.07, 0], [0, 0.18, 0.1]);
note(1, 'allée de circulation', [-0.85, -0.11, 0.22], [0, 0.2, 0]);
note(0, 'mandrin', [-0.28, 0.06, 0], [0, 0.22, 0.06]);
note(0, 'poupée : moteur et broche', [-0.53, 0.0, 0.06], [-0.1, 0.25, 0.1]);
note(0, 'tourelle porte-outil', [0.04, 0.05, 0.06], [0.08, 0.2, 0.12]);
note(0, 'contre-poupée', [0.25, -0.04, 0], [0.12, 0.2, 0.05]);
note(0, 'établi', [0.4, -0.39, 0.32], [0.15, -0.05, 0.12]);

note(-1, 'arbre usiné : Ø 30 mm', [0.7, 0.15, -0.15], [0.1, 0.3, 0.2]);
note(-1, 'brut : Ø 36 mm', [-0.9, 0.18, -0.15], [0, 0.3, 0.2]);
note(-1, 'porte-outil', [0, 0.0, 0.9], [0.3, 0.25, 0.1]);
note(-2, 'plaquette de coupe en carbure', [0.25, 0, 1.1], [0.5, 0.6, 0.2]);
note(-2, 'copeau', [-0.15, 0.45, 0.1], [-0.4, 0.5, 0.2]);
note(-2, 'surface usinée Ø 30', [1.6, 1.5, -1.5], [0, 0.4, 0.3]);
note(-2, 'brut Ø 36', [-1.6, 1.8, -1.5], [0, 0.4, 0.3]);
note(-3, 'copeau : 3 mm de large', [-1.5, 5.5, 0], [0.2, 1.2, 0.4]);
note(-3, 'épaisseur ≈ 0,2 mm', [-3, 0.1, 1.2], [-1.0, 1.0, 0.6]);
note(-3, 'arête de coupe', [-0.6, 0, 0.6], [-1.6, 1.0, 1.5]);
note(-3, 'surface usinée', [Q_MM + 0.8, 0.8, 0], [0.6, 0.9, 0.4]);
note(-4, 'grain de ferrite (clair)', [0, 0.47, 0], [-0.5, 0.8, 0.3]);
note(-4, 'perlite (sombre)', [0.48, -0.18, 0], [0.6, 0.6, 0.4]);
note(-4, 'cheveu ≈ 70 µm', [1.6, -1.05, 0.38], [0.4, -0.5, 0.4]);
note(-5, 'colonie de perlite : lamelles de cémentite', [0, 0, 0], [0.3, 0.45, 0.3]);
note(-5, 'ferrite (fond gris)', [-0.62, 0.34, 0], [-0.2, 0.4, 0.2]);
note(-6, 'lamelle de cémentite Fe₃C', [0, 0.25, 0.08], [0.5, 0.6, 0.4]);
note(-6, 'ferrite', [0, 0.5, 0], [-0.4, 0.6, 0.4]);

// ---------- matériaux de chaque niveau (fondu enchaîné) ----------
for (const g of Object.values(niveaux)) g.traverse(o => { if (o.material) { o.material.transparent = true; o.userData.opaciteMax ??= o.material.opacity ?? 1; } });
const opacite = d => d > 0.85 ? 0 : d > 0.45 ? 1 - (d - 0.45) / 0.4 : d < -1.7 ? 0 : d < -1.3 ? (d + 1.7) / 0.4 : 1;

// ---------- étapes ----------
const EXP = ['³', '²', '¹', '⁰', '⁻¹', '⁻²', '⁻³', '⁻⁴', '⁻⁵', '⁻⁶'];
const NIVEAUX = [
  ['1 km', "le site industriel"],
  ['100 m', "l'atelier (100 m × 60 m) et le bâtiment de bureaux"],
  ['10 m', "une ligne de machines-outils"],
  ['1 m', "un tour d'établi : l'axe de la broche est à environ 1,1 m du sol"],
  ['1 dm = 10 cm', "l'outil attaque l'arbre : Ø 36 mm → Ø 30 mm"],
  ['1 cm', "la plaquette de coupe entre de 3 mm dans le brut et détache le copeau"],
  ['1 mm', "le copeau glisse sur la plaquette et s'enroule : 3 mm de large, 0,2 mm d'épaisseur"],
  ['0,1 mm = 100 µm', "la surface de l'arbre, polie et attaquée, au microscope : ferrite et perlite, et un cheveu (≈ 70 µm)"],
  ['10 µm', "on grossit une colonie de perlite au microscope électronique (MEB)"],
  ['1 µm', "les lamelles de cémentite de la perlite, espacées d'environ 0,5 µm"],
];
const vue = [2.0, 1.55, 2.6];
const ETAPES = NIVEAUX.map(([u, t], i) => ({ txt: `<b>10${EXP[i]} m = ${u}</b> : ${t}`, cam: vue, vise: [0, 0, 0] }));
const echelle = document.getElementById('echelle'), lecture = document.getElementById('lecture');
const curseur = document.getElementById('zoom');
const PREF = [[3, 'km'], [0, 'm'], [-3, 'mm'], [-6, 'µm']];
function lireChamp(z) {
  const e = Math.floor(z + 1e-9), m = 10 ** (z - e);
  const [pe, pn] = PREF.find(([pp]) => e >= pp) || PREF.at(-1);
  const val = (10 ** (z - pe));
  const txt = val >= 100 ? Math.round(val) : val >= 10 ? val.toFixed(0) : val.toFixed(1);
  return `champ ≈ ${m.toFixed(1).replace('.', ',')} × 10<sup>${e}</sup> m = ${String(txt).replace('.', ',')} ${pn} · ordre de grandeur 10<sup>${m < Math.sqrt(10) ? e : e + 1}</sup> m`;
}
function appliquer(p) {
  pCourant = p;
  const z = 3 - p;
  for (const [k, g] of Object.entries(niveaux)) {
    const d = +k - z, s = 10 ** d;
    let a = opacite(d);
    if (+k === -2) a = d > 2.05 ? 0 : d > 1.7 ? 1 - (d - 1.7) / 0.35 : d < -1.7 ? 0 : 1;               // la zone de coupe reste jusqu'au dixième de mm : la lentille s'ouvre sur sa surface
    if (+k === -4 || +k === -5) {                                                                          // la lentille grandit sur la surface
      a = d > 0.85 ? 0 : d > 0.45 ? 1 - (d - 0.45) / 0.4 : d < -1 ? 0 : 1;
      const R = d < 0 ? 0.04 + 0.75 * Math.pow(d + 1, 2) : 0.79 + 3 * d;   // rayon de la lentille (en largeurs d'image), continu
      g.traverse(o => { if (o.userData.lentille) o.userData.lentille.uR.value = R; if (o.userData.cheveu) o.visible = d > -0.35; });
    }
    if (+k === -6 && d < -0.3) a *= Math.max(0, (d + 0.8) / 0.5);
    g.scale.setScalar(s);
    g.visible = a > 0.01;
    if (g.visible) g.traverse(o => { if (o.material) { o.material.opacity = a * o.userData.opaciteMax; o.material.depthWrite = a > 0.98; } });
  }
  for (const n of notes) { const v = Math.abs(n.k - z) < 0.3; n.l.visible = v; n.trait.visible = v; }
  lecture.innerHTML = lireChamp(z);
  curseur.value = p;
  [...echelle.children].forEach((li, i) => li.classList.toggle('ici', Math.abs(i - p) < 0.5));
}
camera.near = 0.002; camera.far = 200; camera.updateProjectionMatrix();
// distance de la caméra adaptée à chaque niveau (en unités du niveau affiché à l'échelle 1)
const DIST = [1.9, 2.1, 2.1, 2.2, 2.3, 5.6, 9.0, 3.0, 1.5, 3.6];
const dist = p => { const i = Math.min(8, Math.floor(p)), f = p - i; return DIST[i] + (DIST[i + 1] - DIST[i]) * f; };
const dir = new THREE.Vector3(), VUE0 = new THREE.Vector3(...vue).normalize(), HAUT = new THREE.Vector3(0.5, 0.75, 2.6).normalize();
const VUE_PREF = { 7: 1, 8: 1, 9: 1 };
const DECAL = { 3: [-0.12, -0.16, 0], 6: [-2.6, 2.2, 0] };
const cibleNiveau = p => { const i = Math.round(p), f = Math.max(0, 1 - Math.abs(p - i) * 2); const d = DECAL[i] || [0, 0, 0]; return new THREE.Vector3(...d).multiplyScalar(f); };
const barre = document.getElementById('barre');
function barreEchelle(p) {
  const z = 3 - p, D = camera.position.distanceTo(controls.target);
  const pxParUnite = S0.vue.clientHeight / (2 * D * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const pxParMetre = pxParUnite * 10 ** (-z);
  const cible = 110 / pxParMetre, e = Math.floor(Math.log10(cible)), base = cible / 10 ** e;
  const m = (base >= 5 ? 5 : base >= 2 ? 2 : 1) * 10 ** e;
  const [div, u] = m >= 1000 ? [1000, 'km'] : m >= 1 ? [1, 'm'] : m >= 0.01 ? [0.01, 'cm'] : m >= 0.001 ? [0.001, 'mm'] : [1e-6, 'µm'];
  barre.querySelector('i').style.width = Math.round(m * pxParMetre) + 'px';
  barre.querySelector('span').textContent = String(+(m / div).toPrecision(3)).replace('.', ',') + ' ' + u;
}
function apresImage(p) {
  controls.target.lerp(cibleNiveau(p), 0.12);
  dir.copy(camera.position).sub(controls.target);
  if (dir.lengthSq() < 1e-12) dir.set(...vue);
  const pref = VUE_PREF[Math.round(p)];
  if (Math.abs(p - Math.round(p)) > 0.01) dir.normalize().lerp(pref ? HAUT : VUE0, 0.06);
  const kPortrait = camera.aspect < 1 ? Math.min(2.3, 0.9 / camera.aspect) : 1;
  camera.position.copy(controls.target).addScaledVector(dir.normalize(), dist(p) * kPortrait);
  barreEchelle(p);
}
const API = demarrer(S0, { etapes: ETAPES, appliquer, apresImage });
document.body.appendChild(echelle);
document.body.appendChild(document.getElementById('credits'));

// échelle des décades (cliquable), curseur et molette
echelle.innerHTML = NIVEAUX.map(([u], i) => `<li>10<sup>${String(3 - i).replace('-', '−')}</sup> m <span>${u.split(' = ')[0]}</span></li>`).join('');
[...echelle.children].forEach((li, i) => li.onclick = () => API.allerA(i));
curseur.oninput = () => API.poser(+curseur.value);
S0.renderer.domElement.addEventListener('wheel', ev => { ev.preventDefault(); API.poser(API.p() + ev.deltaY * 0.0025); }, { passive: false });
appliquer(0);

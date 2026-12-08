// ════════════════════════════════════════════════════════════════════════════════════════════════
// socle.js — socle commun des applications 3D « Visualiser » de R1.03 (three.js)
// ────────────────────────────────────────────────────────────────────────────────────────────────
//   const S = creerScene({ sol });                 // rendu WebGL, étiquettes HTML, scène d'atelier, caméra
//   const A = demarrer(S, { etapes, appliquer });  // navigation : chaque étape a un texte, une vue caméra
//                                                  // (cam, vise) ; appliquer(p) pose la scène au temps p
// p varie de façon continue d'une étape à l'autre (p = 1,5 : à mi-chemin entre les étapes 1 et 2) :
// les objets s'animent en fonction de p, la caméra glisse en 2,4 s vers la vue de la nouvelle étape.
// Robustesse : message clair si WebGL manque ou si le navigateur coupe le contexte 3D (fréquent dans
// UPdago sur téléphone), puissance de calcul réduite sur téléphone (pixels, ombres).
// ════════════════════════════════════════════════════════════════════════════════════════════════
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
export { THREE };

// Message plein écran (erreur 3D) ; un toucher recharge la page
export function message(txt) {
  let m = document.getElementById('message');
  if (!m) { m = document.createElement('div'); m.id = 'message'; document.body.appendChild(m); }
  m.innerHTML = txt; m.style.display = txt ? 'flex' : 'none';
}

export const lisse = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export const entre = (p, a, b) => lisse((p - a) / (b - a));

// Étiquette HTML attachée à un objet 3D (suit l'objet à l'écran)
export function etiquette(texte, classe = 'cote') {
  const d = document.createElement('div');
  d.className = classe; d.innerHTML = texte;
  return new CSS2DObject(d);
}

export function creerScene(opts = {}) {
  const vue = document.getElementById('vue');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
  catch (e) { message("Ce navigateur ne peut pas afficher la 3D (WebGL indisponible).<br>Essayez avec Chrome, Firefox ou Edge à jour."); throw e; }
  const mobile = Math.min(screen.width, screen.height) < 700;      // téléphone : moins de pixels et d'ombres à calculer
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  vue.appendChild(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', ev => { ev.preventDefault(); message("L'affichage 3D a été interrompu par le navigateur.<br><u>Touchez ici pour recharger.</u>"); });
  document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('#message')) location.reload(); });
  const etiquettes = new CSS2DRenderer();
  etiquettes.domElement.className = 'etiquettes';
  vue.appendChild(etiquettes.domElement);

  // ── scène d'atelier : fond sombre, brouillard, caméra orbitale, trois lumières, sol quadrillé ──
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0c10);
  if (opts.sol !== false) scene.fog = new THREE.Fog(0x0b0c10, 7, 16);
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
  Object.assign(soleil.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 1, far: 15 });
  soleil.shadow.bias = -0.0004;
  scene.add(soleil);
  const contre = new THREE.DirectionalLight(0x8fb0ff, 0.9);
  contre.position.set(-3, 2.5, -4);
  scene.add(contre);
  if (opts.sol === false) return { vue, renderer, etiquettes, scene, camera, controls, mobile, soleil };
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.75 }));
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  scene.add(sol);
  const grille = new THREE.GridHelper(40, 40, 0x2c3039, 0x2c3039);
  grille.position.y = 0.0005;
  scene.add(grille);

  return { vue, renderer, etiquettes, scene, camera, controls, mobile, soleil };
}

// Navigation par étapes : p avance vers l'étape demandée ; la caméra glisse vers la vue de l'étape.
export function demarrer(S, { etapes, appliquer, apresImage }) {
  const { vue, renderer, etiquettes, scene, camera, controls } = S;
  const legende = document.getElementById('legende');
  const nav = document.getElementById('points');
  nav.innerHTML = etapes.map((_, i) => `<button class="point" aria-label="Étape ${i + 1}"></button>`).join('');
  const points = [...nav.querySelectorAll('.point')];
  document.body.classList.toggle('longue', etapes.length > 7);
  let p = 0, pCible = 0, etape = 0, tCam = null, force = false;

  // Vue caméra d'une étape ; en portrait, la caméra recule (jusqu'à ×2,3) pour que tout reste dans le cadre
  function vueEtape(e) {
    const E = etapes[e];
    const vise = new THREE.Vector3(...(typeof E.vise === 'function' ? E.vise() : E.vise));
    const k = (camera.aspect < 1 ? Math.min(2.3, 0.9 / camera.aspect) : 1) * recul;
    const cam = new THREE.Vector3(...(typeof E.cam === 'function' ? E.cam() : E.cam)).sub(vise).multiplyScalar(k).add(vise);
    return { cam, vise };
  }
  // Aller à l'étape e : texte, points, boutons ; instant = sans animation (début, « Rejouer »)
  function allerA(e, instant) {
    etape = Math.max(0, Math.min(etapes.length - 1, e));
    pCible = etape;
    legende.innerHTML = etapes[etape].txt;
    points.forEach((x, i) => x.classList.toggle('actif', i === etape));
    document.getElementById('prec').disabled = etape === 0;
    document.getElementById('suiv').disabled = etape === etapes.length - 1;
    const fin = vueEtape(etape);
    if (instant) { camera.position.copy(fin.cam); controls.target.copy(fin.vise); p = pCible; tCam = null; appliquer(p); }
    else tCam = { t0: performance.now(), dep: camera.position.clone(), depV: controls.target.clone(), ...fin };
  }
  document.getElementById('prec').onclick = () => allerA(etape - 1);
  document.getElementById('suiv').onclick = () => allerA(etape + 1);
  document.getElementById('rejouer').onclick = () => { allerA(0, true); setTimeout(() => allerA(1), 600); };
  points.forEach((x, i) => x.onclick = () => allerA(i));
  controls.addEventListener('start', () => { tCam = null; });

  // Taille et cadrage. La scène est centrée dans la ZONE LIBRE (entre le bandeau du haut et la pile du bas),
  // pas au centre de l'écran : le décalage de vue remonte l'image (au plus 15 % de la hauteur), et la caméra
  // recule quand cette zone est basse (téléphone en paysage), pour que rien ne passe sous la légende.
  let recul = 1;
  function taille() {
    const w = vue.clientWidth, h = vue.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h); etiquettes.setSize(w, h);
    camera.aspect = w / h;
    const bas = document.getElementById('bas'), haut = 36;
    const hLibre = Math.max(h * 0.35, (bas ? bas.getBoundingClientRect().top : h) - haut);
    const dy = Math.max(0, Math.min(h * 0.15, Math.round(h / 2 - (haut + hLibre / 2))));
    camera.setViewOffset(w, h, 0, dy, w, h);
    camera.updateProjectionMatrix();
    recul = Math.min(1.7, Math.max(1, 0.62 * h / hLibre));
  }
  window.addEventListener('resize', taille);
  if ('ResizeObserver' in window) {
    new ResizeObserver(taille).observe(vue);
    const pile = document.getElementById('bas'); if (pile) new ResizeObserver(taille).observe(pile);   // la légende change de hauteur à chaque étape
  }
  taille();
  allerA(0, true);

  // ── boucle d'animation : p avance vers l'étape visée, la caméra glisse, puis rendu 3D + étiquettes ──
  let tPrec = performance.now();
  renderer.setAnimationLoop(t => {
    const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
    if (Math.abs(pCible - p) > 1e-4) { p += Math.sign(pCible - p) * Math.min(Math.abs(pCible - p), dt / 2.4); appliquer(p); }
    else if (force) appliquer(p);
    force = false;
    if (tCam) {
      const u = lisse(Math.min(1, (t - tCam.t0) / 2400));
      camera.position.lerpVectors(tCam.dep, tCam.cam, u);
      controls.target.lerpVectors(tCam.depV, tCam.vise, u);
      if (u >= 1) tCam = null;
    }
    if (!Number.isFinite(camera.position.x + controls.target.x)) allerA(etape, true);
    if (renderer.domElement.width === 0 && vue.clientWidth) taille();
    if (apresImage) apresImage(p);
    controls.update();
    renderer.render(scene, camera);
    etiquettes.render(scene, camera);
    garderEtiquettesALEcran();
  });

  // Une étiquette proche du bord gauche ou droit serait coupée : on la décale horizontalement juste assez
  // pour qu'elle reste lisible. La propriété CSS « translate » s'ajoute au « transform » posé par
  // CSS2DRenderer, sans le remplacer.
  function garderEtiquettesALEcran() {
    const L = innerWidth, marge = 4;
    for (const el of etiquettes.domElement.children) {
      if (el.style.display === 'none') continue;
      const avant = parseFloat(el.style.translate) || 0;            // décalage appliqué à l'image précédente
      const r = el.getBoundingClientRect();
      const g = r.left - avant, d = r.right - avant;                 // position sans décalage
      let dx = 0;
      if (r.width < L - 2 * marge) {
        if (g < marge) dx = marge - g; else if (d > L - marge) dx = L - marge - d;
      }
      if (dx !== avant) el.style.translate = dx ? dx.toFixed(1) + 'px 0' : '';
    }
  }
  const API = {
    allerA, etape: () => etape, p: () => p,
    rafraichir: () => { force = true; },
    recadrer: () => { const f = vueEtape(etape); tCam = { t0: performance.now(), dep: camera.position.clone(), depV: controls.target.clone(), ...f }; },
    legende: html => { legende.innerHTML = html; },
    poser: x => {                       // position continue (curseur, molette) sans animation
      p = pCible = Math.max(0, Math.min(etapes.length - 1, x));
      const e = Math.round(p);
      if (e !== etape) { etape = e; legende.innerHTML = etapes[e].txt; points.forEach((y, i) => y.classList.toggle('actif', i === e));
        document.getElementById('prec').disabled = e === 0; document.getElementById('suiv').disabled = e === etapes.length - 1; }
      appliquer(p);
    },
    texteEtape: () => etapes[etape].txt,
  };
  // accès pour les tests automatiques
  window.__forcer = (e, x) => { allerA(e, true); p = pCible = x; appliquer(x); };
  window.__etat = () => ({ p, etape });
  return API;
}

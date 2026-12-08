# R1.03 — sources du tableau de bord et des applications « Visualiser »

Le site publié (GitHub Pages) est le dossier `modeles3d/`. Les pages qu'il contient sont **générées** à
partir de ce dossier `sources/` : on modifie les sources, puis on reconstruit.

## Ce qui compose le site

| Page publiée | Rôle | Source |
|---|---|---|
| `modeles3d/tableau.html` | Tableau de bord affiché dans UPdago (onglets des chapitres, tuiles, vidéo, annexes, évaluations) | écrit à la main, commenté section par section |
| `modeles3d/chN_visualiser.html` | Menu « Visualiser » d'un chapitre (liste des applications) | `sources/hubs/` |
| `modeles3d/chN_<nom>.html` | Une application interactive (2D ou 3D), fichier autonome | `sources/applications/` |
| `modeles3d/version.json` | Numéros de version : un téléphone qui a une copie périmée recharge la nouvelle | à augmenter à chaque publication |

## Reconstruire

```bash
# Menus Visualiser (après modification de gabarit_hub.html ou applications.json)
python3 sources/hubs/construire_hubs.py

# Applications (après modification d'un .js, d'un *_extra.html ou de gabarit.html)
cd sources/applications
npm install                         # une seule fois : esbuild et three.js
python3 construire_tout.py          # toutes
python3 construire_tout.py balance  # seulement celles dont le nom contient « balance »
```

Puis augmenter dans `modeles3d/version.json` :
- `tableau` (et la constante `TB` dans `tableau.html`) si le tableau a changé ;
- `hub` si les menus ont changé ;
- `ch1` … `ch5` si des applications de ce chapitre ont changé.

## Les applications

`applications/applications.json` décrit chaque application : fichier publié, module JavaScript principal,
fichier « extra » (contrôles propres : curseurs, boutons, et leur CSS), titre et sous-titre.

- `gabarit.html` : mise en page commune à toutes les applications — dessin plein écran, bandeau du haut,
  pile du bas (légende, contrôles, navigation ◀ ▶ ↺), encadrés « équation » et « À retenir ».
  C'est ici que se règle l'affichage sur téléphone (portrait, paysage), tablette et ordinateur.
- `cadre2d.js` : socle des applications 2D (canevas, étapes, sous-titres, zone de dessin, outils de dessin).
- `socle.js` : socle des applications 3D (scène three.js, caméra, étapes).
- Les autres `.js` : une application chacun (en-tête de chaque fichier : ce qu'elle montre).
- `.glb`, `.jpg`, `hdri_workshop.js` : modèles 3D, images et éclairage, intégrés dans le fichier publié.

Formats d'écran pris en charge (vérifiés automatiquement) : petit téléphone 360 × 640, iPhone SE,
grand téléphone, téléphone en paysage, tablette, ordinateur portable, grand écran.

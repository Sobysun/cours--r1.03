"""Construit les applications « Visualiser » de R1.03 (un fichier HTML autonome par application).

Usage :
    python3 construire_tout.py                 → toutes les applications, dans le site (modeles3d/)
    python3 construire_tout.py balance trigo   → seulement celles dont la sortie contient ces mots
    python3 construire_tout.py --sortie /tmp/x → ailleurs (pour comparer avant / après)

Chaque application est décrite dans applications.json :
    sortie  nom du fichier publié            source  module JavaScript principal (compilé par esbuild)
    extra   contrôles propres (HTML + CSS)    titre / sous : titre de l'onglet et sous-titre du bandeau
Le gabarit commun (gabarit.html) fournit la mise en page ; esbuild regroupe le code et ses dépendances
(three.js, modèles .glb, images) dans un seul script minifié, inséré dans la page.
"""
import json, subprocess, sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
SITE = ICI.parent.parent / 'modeles3d'      # le site publié (dossier modeles3d du dépôt)

args = sys.argv[1:]
sortie = SITE
if '--sortie' in args:
    i = args.index('--sortie'); sortie = Path(args[i + 1]); del args[i:i + 2]
gabarit_nom = 'gabarit.html'
if '--gabarit' in args:
    i = args.index('--gabarit'); gabarit_nom = args[i + 1]; del args[i:i + 2]
sortie.mkdir(parents=True, exist_ok=True)
gabarit = (ICI / gabarit_nom).read_text(encoding='utf-8')

for app in json.loads((ICI / 'applications.json').read_text(encoding='utf-8')):
    if args and not any(a in app['sortie'] for a in args):
        continue
    tmp = ICI / '_construction.js'
    subprocess.run(['npx', 'esbuild', app['source'], '--bundle', '--minify', '--format=iife',
                    '--loader:.glb=dataurl', '--loader:.jpg=dataurl', f'--outfile={tmp}'],
                   cwd=ICI, check=True, capture_output=True)
    code = tmp.read_text(encoding='utf-8').replace('</script', '<\\/script')   # le code ne doit pas fermer la balise
    extra = (ICI / app['extra']).read_text(encoding='utf-8') if app['extra'] else ''
    page = (gabarit.replace('__TITRE__', app['titre']).replace('__SOUS__', app['sous'])
                   .replace('__EXTRA__', extra).replace('/*__CODE__*/', code))
    (sortie / app['sortie']).write_text(page, encoding='utf-8')
    print(f"{app['sortie']:28} {len(page) // 1024:6d} Ko")
tmp.unlink(missing_ok=True)

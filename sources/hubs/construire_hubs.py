"""Génère les cinq menus « Visualiser » (modeles3d/chN_visualiser.html) à partir d'un seul gabarit.

Usage : python3 construire_hubs.py
  • gabarit_hub.html    : la page commune (mise en page, comportement) ;
  • applications.json   : pour chaque chapitre, son libellé et la liste de ses applications
                          (nom, section du cours, fichier, dégradé de l'icône, dessin SVG de l'icône).
La version du menu (HUB) est lue dans modeles3d/version.json (clé "hub") : pensez à l'augmenter
quand le gabarit change, pour que les téléphones rechargent la nouvelle page.
"""
import json
from pathlib import Path

ICI = Path(__file__).resolve().parent
SITE = ICI.parent.parent / 'modeles3d'
ROMAINS = ['I', 'II', 'III', 'IV', 'V']

gabarit = (ICI / 'gabarit_hub.html').read_text(encoding='utf-8')
donnees = json.loads((ICI / 'applications.json').read_text(encoding='utf-8'))
hub = json.loads((SITE / 'version.json').read_text(encoding='utf-8'))['hub']

for n in range(1, 6):
    cle = f'ch{n}'
    chap = donnees[cle]
    page = (gabarit.replace('@@CHAPITRE@@', f'Chapitre {ROMAINS[n - 1]}')
                   .replace('@@LIBELLE@@', chap['libelle'])
                   .replace('@@CLE@@', cle)
                   .replace('@@HUB@@', hub)
                   .replace('@@APPS@@', json.dumps(chap['apps'], ensure_ascii=False, indent=1)))
    (SITE / f'{cle}_visualiser.html').write_text(page, encoding='utf-8')
    print(f'{cle}_visualiser.html : {len(chap["apps"])} applications')

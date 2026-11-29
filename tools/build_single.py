"""Construit une version « un seul fichier » du jeu (CSS et JS intégrés) dans le dossier donné,
avec manifest.json, sw.js et icons/ pour l'installation sur mobile.
Usage : python3 tools/build_single.py <dossier_sortie>"""
import os, re, shutil, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
h = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
def css(m):
    return '<style>\n' + open(os.path.join(root, m.group(1)), encoding='utf-8').read() + '\n</style>'
def js(m):
    code = open(os.path.join(root, m.group(1)), encoding='utf-8').read().replace('</script', '<\\/script')
    return '<script>\n' + code + '\n</script>'
h = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', css, h)
h = re.sub(r'<script src="(js/[^"]+)"></script>', js, h)
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(h)
shutil.copy(os.path.join(root, 'manifest.json'), out)
shutil.copytree(os.path.join(root, 'icons'), os.path.join(out, 'icons'), dirs_exist_ok=True)
sw = open(os.path.join(root, 'sw.js'), encoding='utf-8').read()
sw = re.sub(r"const APP = \[.*?\];", "const APP = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];", sw, flags=re.S)
open(os.path.join(out, 'sw.js'), 'w', encoding='utf-8').write(sw)
print('ok', len(h), 'octets')

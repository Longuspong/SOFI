"""Baut die ARC-Vorschauseiten aus den Quellen in diesem Ordner.

Aufruf (aus dem Repo-Wurzelordner):
    python3 design/arc-modelle/build.py            # Three.js vom CDN (jsDelivr, 0.160.0)
    python3 design/arc-modelle/build.py --three URL  # eigene Three.js-Modul-URL, z. B. für Offline-Tests

Ausgabe in design/arc-modelle/dist/ (nicht eingecheckt):
    arc-galerie.html          alle zehn ARCs auf einer Szene, Schalter Stil Alt/Neu, Frame, Detail, Größe
    <name>.html               interaktive Einzelseite je ARC (Stil 1)
    molok.html, zenith.html   die beiden Referenzmodelle
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js'
THREE = sys.argv[sys.argv.index('--three') + 1] if '--three' in sys.argv else CDN
OUT = os.path.join(HERE, 'dist')

# Reihenfolge der Galerie: Stil 1, dann Stil 2 (v2-Defs ersetzen bei „Neu“ die gleichnamigen)
ARCS = 'kingx kaliber hysterio trombus rotor baobab tendril flare chlora bloom'.split()

def rd(*p): return open(os.path.join(HERE, *p), encoding='utf-8').read()

def tokens_css():
    t = json.load(open(os.path.join(ROOT, 'src', 'design', 'tokens.json'), encoding='utf-8'))
    v = {x['name']: x['value'] for x in t['color']['tokens']}
    def res(x):
        while isinstance(x, str) and x.startswith('{'): x = v[x[1:-1]]
        return x
    L = [f'--{k}:{res(x)};' for k, x in v.items()] + [f'--font-{f}:{n};' for f, n in t['type']['families'].items()]
    for fam in ('spacing', 'radius', 'cut', 'shadow', 'stroke'):
        for x in t[fam]['tokens']: L.append(f'--{x["name"]}:{x["value"]};')
    return ''.join(L)

TOK = tokens_css()
CSS = re.sub(r'@import[^;]*;', '', rd('ds-bundle.css'))
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Chakra+Petch:wght@500;600;700&display=swap" rel="stylesheet">'

def meta(src): return dict(re.findall(r"^// @(\w+) (.*)$", src, re.M))

def weapons(names): return ''.join(rd('weapons', w + '.js') for w in sorted(names))

def page(html):
    """Einzelseite: DS-Kartenkopf entfernen, Tokens + Komponenten-CSS einbetten, Three.js-URL setzen."""
    html = re.sub(r'^<!-- @dsCard[^>]*-->\n', '', html).replace(CDN, THREE)
    return html.replace('<head>', '<head>' + FONTS + '<style>:root{' + TOK + '}</style><style>' + CSS + '</style>', 1)

def write(name, html):
    assert html.count('</script') == html.count('<script'), name
    open(os.path.join(OUT, name), 'w', encoding='utf-8').write(html)
    print(f'{name:22s} {len(html) // 1024:4d} KB')

os.makedirs(OUT, exist_ok=True)
kit, eng = rd('kit.js'), rd('engine.js')

# Galerie
defs, ws = '', set()
for n in ARCS + [a + '-neu' for a in ARCS]:
    d = rd('defs', n + '.js'); ws |= {w.strip() for w in meta(d)['weapons'].split(',')}; defs += d
js = kit + eng + '\nconst DEFS = []; startArc = d => DEFS.push(d);\n' + weapons(ws) + defs + rd('gallery.js')
assert '</script' not in js
gal = rd('galerie-shell.html').replace('%TOKENS%', TOK).replace('%BUNDLE%', CSS).replace('/*ARC*/', js).replace(CDN, THREE)
write('arc-galerie.html', '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + gal + '</body></html>')

# Einzelseiten je ARC
for n in ARCS:
    d = rd('defs', n + '.js'); m = meta(d)
    js = kit + eng + weapons(w.strip() for w in m['weapons'].split(',')) + d
    assert '</script' not in js
    write(n + '.html', page(rd('arc-shell.html').replace('/*ARC*/', js).replace('%NAME%', m['name']).replace('%SUB%', m['sub'])))

# Referenzmodelle
write('molok.html', page(rd('molok', 'shell.html').replace('/*MOLOK*/', rd('molok', 'molok.js'))))
write('zenith.html', page(rd('zenith', 'shell.html').replace('/*ZENITH*/', rd('zenith', 'kit.js') + rd('zenith', 'main.js'))))

"""Baut die Balancing-Tabelle (Excel) aus den Spieldaten.

Aufruf (aus dem Repo-Wurzelordner):
    npx vite-node tools/werte-export.ts > /tmp/werte.json
    python3 tools/werte-xlsx.py /tmp/werte.json docs/balancing/arc-werte.xlsx

Einheiten in der Tabelle: Felder (statt Milli-Felder), Prozent (statt Promille), Sekunden (statt ms).
Schaden: "Werteblatt" ist die Zahl aus den Werteblättern (die man ändert), "im Spiel" ist sie mal
Schadensfaktor (zurzeit ×1,2). Gelb hinterlegte Spalten sind die Werte zum Bearbeiten.
"""
import json, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

src, out = sys.argv[1], sys.argv[2]
D = json.load(open(src, encoding='utf-8'))
SCALE = D['damageScalePm'] / 1000
ARCS = D['arcs']

F = lambda m: round(m / 1000, 2)      # Milli-Felder → Felder
P = lambda pm: round(pm / 10, 1)      # Promille → Prozent
S = lambda ms: round(ms / 1000, 2)    # ms → s
WB = lambda d: round(d / SCALE)       # Schaden im Spiel → Werteblatt

FACTION = {'factory10': 'Factory 10', 'solaris': 'Solaris'}
CLASS = {'frontliner': 'Frontliner', 'dps': 'DPS', 'support': 'Support', 'specialist': 'Specialist'}
FRAME = {'heavy': 'Heavy', 'balanced': 'Balanced', 'assault': 'Assault'}
DMGTYPE = {'kinetic': 'kinetisch', 'energy': 'Energie'}
DELIVERY = {'melee': 'Nahkampf', 'bullet': 'Geschoss', 'bolt': 'Projektil', 'laser': 'Laser (Linie)', 'beam': 'Strahl'}
ELEMENT = {'fire': 'Feuer (Burnout)', 'frost': 'Frost', 'electro': 'Elektro', 'earth': 'Terra', 'poison': 'Virus', 'water': 'Wasser'}
TARGET = {'nearest': 'nächster Gegner', 'classPriority': 'nach Klasse', 'dangerousMelee': 'gefährlichster Nahkämpfer',
          'mostIntegrity': 'meiste Integrität', 'mostClustered': 'dichteste Gruppe'}
MOVE = {'holdNoYield': 'hält die Stellung, weicht nicht', 'advance': 'rückt vor', 'maxRange': 'bleibt auf max. Reichweite',
        'behindFront': 'hinter der Frontlinie', 'nearAllies': 'bei Verbündeten'}


def passive_text(p):
    k = p['kind']
    if k == 'hardening': return 'Verhärtung', f"+{P(p['perHitPm'])} % Schadensreduktion je erlittenem Treffer, max. {P(p['maxPm'])} %, zerfällt nach {S(p['decayMs'])} s ohne Treffer"
    if k == 'bloodrush': return 'Blutrausch', f"bis +{P(p['maxDamagePm'])} % Schaden und +{P(p['maxAttackSpeedPm'])} % Attackspeed, linear mit fehlendem Leben"
    if k == 'firstShotPerfect': return 'Zielerfassung', 'erster Schuss auf ein neues Ziel ist ein Volltreffer'
    if k == 'focusing': return 'Bündelung', f"+{P(p['perExtraPm'])} % je weiterem getroffenen Gegner, max. +{P(p['maxPm'])} %"
    if k == 'periodicShield': return 'Schildgabe', f"alle {S(p['intervalMs'])} s {p['amount']} Schildgabe an den Frontliner mit dem geringsten Schild (× Power)"
    if k == 'attackSpeedAura': return 'Tempo-Aura', f"Radius {F(p['radius'])} Felder: +{P(p['valuePm'])} % Attackspeed für Verbündete und sich (× Power)"
    if k == 'shieldWall': return 'Schutzwall', f"{P(p['sharePm'])} % des Schadens an Verbündeten im Radius {F(p['radius'])} Felder gehen auf ihn"
    if k == 'binding': return 'Bindung', f"nächster ARC der Aufstellung: +{P(p['boostPm'])} % Schaden auf Ziele, die den Warden angreifen"
    if k == 'heatUp': return 'Aufheizen', f"+{P(p['perSecondPm'])} % Schaden je Sekunde auf demselben Ziel, max. +{P(p['maxPm'])} %; verfällt bei Zielwechsel"
    if k == 'conduction': return 'Leitung', f"Fähigkeit springt +{p['perStatus']} je Gegner mit Statuseffekt, max. +{p['maxExtra']}"
    if k == 'periodicRepair': return 'Reparatur', f"alle {S(p['intervalMs'])} s {p['amount']} Reparatur am Verbündeten mit dem niedrigsten Leben (× Power, Überschuss wird Schild)"
    if k == 'pulseCharge': return 'Puls-Ladung', f"alle {S(p['intervalMs'])} s im Radius {F(p['radius'])}: Attackpuls +{p['attack']}, Timepuls −{S(p['timeMs'])} s, Combatpuls +{p['combat']}"
    return k, json.dumps(p)


def ability_text(a):
    k = a['kind']
    if k == 'slam': return 'Stanzschlag', f"Fläche Radius {F(a['radius'])} Felder, {WB(a['damage'])} Schaden je Gegner, Provokation {S(a['tauntMs'])} s", WB(a['damage'])
    if k == 'overdrive': return 'Überdrehen', f"{S(a['durationMs'])} s +{P(a['attackSpeedPm'])} % Attackspeed, kostet {P(a['hpCostPm'])} % des aktuellen Lebens", None
    if k == 'nextAttackPerfect': return 'Präzisionsschuss', 'nächster normaler Angriff ist ein Volltreffer', None
    if k == 'beam': return 'Dauerschnitt', f"{S(a['durationMs'])} s Strahl, alle {S(a['tickMs'])} s {WB(a['damage'])} Schaden je Gegner in der Linie (Breite {F(a['width'])})", WB(a['damage'])
    if k == 'sealShield': return 'Abdichten', f"{a['amount']} Schildgabe an den Verbündeten mit dem geringsten Schild, {S(a['durationMs'])} s +{a['shieldgate']} Shieldgate", None
    if k == 'turbo': return 'Turbo', f"{S(a['durationMs'])} s im Radius {F(a['radius'])}: +{P(a['attackSpeedPm'])} % Attackspeed, +{P(a['moveSpeedPm'])} % Bewegungstempo", None
    if k == 'rootDown': return 'Wurzeln schlagen', f"{S(a['durationMs'])} s unverschiebbar, Schutzwall {P(a['sharePm'])} %, +{P(a['damageReductionPm'])} % Schadensreduktion", None
    if k == 'reelIn': return 'Einholen', f"zieht den gefährlichsten Nahkämpfer bis {F(a['pullDistance'])} Felder heran, Provokation {S(a['tauntMs'])} s", None
    if k == 'focalPoint': return 'Brennpunkt', f"sofort voll aufgeheizt, {S(a['durationMs'])} s +{P(a['attackSpeedPm'])} % Attackspeed", None
    if k == 'chain': return 'Sonnenkette', f"Blitz {WB(a['damage'])} Schaden, springt {a['jumps']}× (Sprungweite {F(a['jumpRange'])} Felder), jedes Ziel einmal", WB(a['damage'])
    if k == 'photosynthesis': return 'Photosynthese', f"löst die Passive sofort mit {a['multiplierPm'] / 1000:g}-facher Menge aus", None
    if k == 'bloom': return 'Erblühen', 'löst die Passive sofort aus', None
    return k, json.dumps(a), None


def pulse_text(w):
    p = w['pulse']
    aps = w['attackSpeed'] / 100
    if p['kind'] == 'attack': return 'Attackpuls', f"{p['n']} Angriffe", round(p['n'] / aps, 1)
    if p['kind'] == 'time': return 'Timepuls', f"{S(p['ms'])} s", S(p['ms'])
    if p['kind'] == 'combat':
        per_s = p['perHitDealt'] * aps
        return 'Combatpuls', f"{p['trigger']} Ladung (+{p['perHitDealt']} je Treffer, +{p['perHitTaken']} je erlittenem Treffer)", round(p['trigger'] / per_s, 1)
    return p['kind'], '', None


def trait_text(t):
    if not t: return ''
    if t['kind'] == 'pounce': return f"Anspringen: verschobener Gegner im Umkreis {F(t['range'])} Felder → springt hin (Tempo ×{t['speedPm'] / 1000:g}, max. {S(t['durationMs'])} s)"
    if t['kind'] == 'shieldByNeed': return f"Schild nach Bedarf: Ziel mit geringster Integrität, bis +{P(t['maxBonusPm'])} % Menge"
    return json.dumps(t)


wb = Workbook()
HEAD = Font(bold=True, color='FFFFFF')
HEAD_FILL = PatternFill('solid', fgColor='1F2A44')
EDIT_FILL = PatternFill('solid', fgColor='FFF4C2')


def sheet(ws, title, cols, rows, edit=()):
    ws.title = title
    ws.append([c for c in cols])
    for i, c in enumerate(cols, 1):
        cell = ws.cell(row=1, column=i)
        cell.font, cell.fill = HEAD, HEAD_FILL
        cell.alignment = Alignment(wrap_text=True, vertical='top')
    for r in rows: ws.append(r)
    for i, c in enumerate(cols, 1):
        width = max(len(str(c)), *(len(str(r[i - 1])) for r in rows)) if rows else len(c)
        ws.column_dimensions[get_column_letter(i)].width = min(60, max(9, width + 2))
        if c in edit:
            for rr in range(2, len(rows) + 2): ws.cell(row=rr, column=i).fill = EDIT_FILL
    for rr in range(2, len(rows) + 2):
        for i in range(1, len(cols) + 1): ws.cell(row=rr, column=i).alignment = Alignment(wrap_text=True, vertical='top')
    ws.freeze_panes = 'C2'


# 1) ARCs × Battleframe
cols = ['ARC', 'Battleframe', 'Fraktion', 'Klasse', 'Typ', 'Integrität', 'Leben (HP)', 'Schild (SP)', 'Schild-Anteil %', 'Rüstung', 'Tempo',
        'Power %', 'Recovery', 'Waffe', 'Schaden/s im Spiel (× Power)', 'Kollisionsradius (Felder)']
rows = []
for a in ARCS:
    w = a['weapon']
    for fk in ('heavy', 'balanced', 'assault'):
        f = a['frames'][fk]
        sp = f['integrity'] * f['spShare'] // 1000
        dps = w['damage'] * (w.get('hitsPerAttack') or 1) * w['attackSpeed'] / 100 * f['power'] / 1000
        rows.append([a['name'], FRAME[fk], FACTION[a['faction']], CLASS[a['type']['arcClass']], a['type']['name'], f['integrity'], f['integrity'] - sp, sp,
                     P(f['spShare']), f['armor'], f['speed'], P(f['power']), f['recovery'], w['name'], round(dps, 1), F(a['type']['radius'])])
sheet(wb.active, 'ARCs', cols, rows, edit={'Integrität', 'Rüstung', 'Tempo', 'Power %'})

# 2) Typen / Passiven
cols = ['Typ', 'Klasse', 'ARC', 'Passive', 'Wirkung', 'Zielwahl', 'Bewegung']
rows = []
for a in ARCS:
    t = a['type']
    name, txt = passive_text(t['passive'])
    rows.append([t['name'], CLASS[t['arcClass']], a['name'], name, txt, TARGET.get(t['targeting']['kind'], t['targeting']['kind']), MOVE.get(t['movement']['kind'], t['movement']['kind'])])
sheet(wb.create_sheet(), 'Passiven', cols, rows, edit={'Wirkung'})

# 3) Waffen
cols = ['Waffe', 'ARC', 'Schadensart', 'Zustellung', 'Reichweite (Felder)', 'Attackspeed', 'Angriffe/s', 'Schaden (Werteblatt)', f'Schaden im Spiel (×{SCALE:g})',
        'Schaden/s im Spiel (Power 100 %)', 'Durchschlag', 'Element', 'Element-Stärke', 'Vorlauf (s)', 'Aufbau (s)', 'Projektiltempo (Felder/s)', 'Form', 'Waffenmerkmal']
rows = []
for a in ARCS:
    w = a['weapon']
    aps = w['attackSpeed'] / 100
    el = w.get('element')
    shape = w['shape']['kind'] + (f" (Breite {F(w['shape']['width'])})" if w['shape'].get('width') else '')
    rows.append([w['name'], a['name'], DMGTYPE[w['damageType']], DELIVERY.get(w['delivery'], w['delivery']), F(w['range']), w['attackSpeed'], round(aps, 2),
                 WB(w['damage']), w['damage'], round(w['damage'] * (w.get('hitsPerAttack') or 1) * aps, 1), w.get('penetration', 0),
                 ELEMENT.get(el['element'], el['element']) if el else '', el['power'] if el else '', S(w.get('windupMs', 0)), S(w.get('buildupMs', 0)),
                 F(w['projectileSpeed']) if w.get('projectileSpeed') else '', shape, trait_text(w.get('trait'))])
sheet(wb.create_sheet(), 'Waffen', cols, rows, edit={'Reichweite (Felder)', 'Attackspeed', 'Schaden (Werteblatt)', 'Durchschlag', 'Element-Stärke'})

# 4) Aktive Fähigkeiten
cols = ['Waffe', 'ARC', 'Fähigkeit', 'Wirkung', 'Schaden (Werteblatt)', 'Puls', 'Puls-Wert', 'Auslösung ca. alle (s)', 'Animation (s)']
rows = []
for a in ARCS:
    w = a['weapon']
    name, txt, dmg = ability_text(w['ability'])
    pk, pv, every = pulse_text(w)
    rows.append([w['name'], a['name'], name, txt, dmg if dmg is not None else '', pk, pv, every if every is not None else '', S(w['ability'].get('animMs', 0))])
sheet(wb.create_sheet(), 'Fähigkeiten', cols, rows, edit={'Wirkung', 'Schaden (Werteblatt)', 'Puls-Wert'})

# 5) Erklärung
ws = wb.create_sheet('Lesehilfe')
for line in [
    'Gelbe Spalten sind die Werte zum Bearbeiten. Ändere direkt in der Tabelle; Claude baut die Änderungen in die Spieldaten und Werteblätter um.',
    f'Schaden: Werteblatt-Zahl × Schadensfaktor {SCALE:g} = Schaden im Spiel. Bearbeite die Werteblatt-Zahl.',
    'Attackspeed: 100 = 1 Angriff je Sekunde (Angriffe/s = Attackspeed ÷ 100).',
    'Integrität = Leben + Schild. Der Schild-Anteil hängt am Battleframe (Heavy 20 %, Balanced 40 %, Assault 60 %), Recovery ebenso (65 / 100 / 200).',
    'Rüstung: kinetischer Schaden aufs Leben −1 % je Punkt (nach Durchschlag). Energie trifft Leben mit 80 %, kinetisch trifft Schild mit 80 %.',
    'Power: skaliert Schaden, Schildgabe, Reparatur und Auren (100 % = normal).',
    'Auslösung ca. alle: grobe Schätzung ohne Auren, Puls-Ladung und Blutrausch (Combatpuls nur aus eigenen Treffern).',
    'Reichweite, Radien und Tempo in Feldern (1 Feld = Breite eines Hexfelds der Aufstellung).',
]:
    ws.append([line])
ws.column_dimensions['A'].width = 120

wb.save(out)
print('geschrieben:', out)

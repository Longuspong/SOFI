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
DMGTYPE = {'kinetic': 'kinetisch', 'energy': 'Energie'}
DELIVERY = {'melee': 'Nahkampf', 'bullet': 'Geschoss', 'bolt': 'Projektil', 'laser': 'Laser (Linie)', 'beam': 'Strahl'}
ELEMENT = {'fire': 'Feuer (Burnout)', 'frost': 'Frost', 'electro': 'Elektro', 'terra': 'Terra (Beben)', 'poison': 'Virus', 'water': 'Wasser'}
TARGET = {'nearest': 'nächster Gegner', 'classPriority': 'nach Klasse', 'dangerousMelee': 'gefährlichster Nahkämpfer',
          'mostIntegrity': 'meiste Integrität', 'mostClustered': 'dichteste Gruppe'}
MOVE = {'holdNoYield': 'hält die Stellung, weicht nicht', 'advance': 'rückt vor', 'maxRange': 'bleibt auf max. Reichweite',
        'behindFront': 'hinter der Frontlinie', 'nearAllies': 'bei Verbündeten'}


PASSIVE = {'hardening': 'Verhärtung', 'bloodrush': 'Blutrausch', 'firstShotPerfect': 'Zielerfassung', 'focusing': 'Bündelung',
           'shieldWall': 'Schutzwall', 'binding': 'Bindung', 'heatUp': 'Aufheizen', 'conduction': 'Leitung',
           'fieldCare': 'Feldversorgung', 'teamSpirit': 'Teamgeist', 'aftermath': 'Nachwirkung'}
ARC_PASSIVE = {'loadSharing': 'Lastverteilung', 'pounce': 'Anspringen', 'hedgeSniper': 'Heckenschütze', 'cutOpen': 'Aufschneiden',
               'shieldByNeed': 'Schild nach Bedarf', 'attackSpeedAura': 'Taktgeber', 'shortCircuit': 'Kurzschluss', 'rootNet': 'Wurzelnetz',
               'holdFast': 'Festhalten', 'emberCore': 'Glutkern', 'charging': 'Aufladung', 'trefoil': 'Dreiblatt',
               'pulseCharge': 'Pulsladung', 'thistleBud': 'Distelknospe'}
ABILITY = {'punchPush': 'Stanzschlag', 'wreckingSpin': 'Rundumschwung', 'spinAttack': 'Drehangriff', 'spinVulnerable': 'Rundumschlag',
           'nextAttackPerfect': 'Präzisionsschuss', 'scatterFire': 'Streufeuer', 'beam': 'Dauerschnitt', 'fanBeam': 'Brennfächer',
           'sealShield': 'Abdichten', 'sparkScreen': 'Funkenschirm', 'strikeVulnerable': 'Zentrifugalschlag', 'bladeSpin': 'Verwundumschlag',
           'lockout': 'Lockout', 'radioSilence': 'Funkstille', 'rootDown': 'Wurzeln schlagen', 'reelIn': 'Einholen',
           'thornWhip': 'Dornenpeitsche', 'focalPoint': 'Brennpunkt', 'sunStrike': 'Sonnenschlag', 'chain': 'Sonnenkette',
           'sowing': 'Aussaat', 'burstHeal': 'Aufplatzen', 'wither': 'Verwelken', 'pulsate': 'Pulsieren', 'infest': 'Befall', 'mildew': 'Mehltau'}
SLOT = {'signature': 'Signatur', 'variant': 'Variante'}


def params_text(d, skip=('kind',)):
    """Parameter in lesbaren Einheiten: …Ms → s, …Pm → %, Längen → Felder, Schaden → Werteblatt-Zahl."""
    out = []
    for k, v in d.items():
        if k in skip: continue
        if isinstance(v, dict):
            out.append(f"{k}: {v.get('element', '')} {v.get('power', '')}".strip() if 'element' in v else f"{k}: {json.dumps(v)}")
            continue
        if not isinstance(v, (int, float)) or isinstance(v, bool):
            out.append(f"{k}: {v}")
            continue
        kl = k.lower()
        if kl.endswith('ms'): out.append(f"{k}: {S(v)} s")
        elif kl.endswith('pm'): out.append(f"{k}: {P(v)} %")
        elif kl in ('damage',) or kl.endswith('damage'): out.append(f"{k}: {WB(v)} (Werteblatt)")
        elif any(x in kl for x in ('radius', 'range', 'distance', 'width')): out.append(f"{k}: {F(v)} Felder")
        else: out.append(f"{k}: {v}")
    return '; '.join(out)


def passive_text(p):
    return PASSIVE.get(p['kind'], p['kind']), params_text(p)


def ability_text(a, w):
    name = ABILITY.get(a['kind'], a['kind'])
    if a['kind'] == 'rootDown' and a.get('mode') == 'reflect': name = 'Dornenschild'
    dmg = WB(a['damage']) if isinstance(a.get('damage'), (int, float)) else None
    return name, params_text(a), dmg


def pulse_text(w):
    p = w['pulse']
    aps = w['attackSpeed'] / 100
    if p['kind'] == 'attack': return 'Attackpuls', f"{p['n']} Angriffe", round(p['n'] / aps, 1) if aps else None
    if p['kind'] == 'time': return 'Timepuls', f"{S(p['ms'])} s", S(p['ms'])
    if p['kind'] == 'combat':
        per_s = p['perHitDealt'] * aps
        return 'Combatpuls', f"{p['trigger']} Ladung (+{p['perHitDealt']} je Treffer, +{p['perHitTaken']} je erlittenem Treffer)", round(p['trigger'] / per_s, 1) if per_s else None
    return p['kind'], '', None


def weapons(a):
    return [(SLOT[k], a['weapons'][k]) for k in ('signature', 'variant')]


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


# 1) ARCs (Grundwerte je ARC, Battleframes verworfen 10.12.2026)
cols = ['ARC', 'Fraktion', 'Klasse', 'Typ', 'Integrität', 'Leben (HP)', 'Schild (SP)', 'Schild-Anteil %', 'Rüstung', 'Tempo',
        'Power %', 'Recovery', 'Signaturwaffe', 'Variante', 'Kollisionsradius (Felder)']
rows = []
for a in ARCS:
    f = a['stats']
    sp = f['integrity'] * f['spShare'] // 1000
    rows.append([a['name'], FACTION[a['faction']], CLASS[a['type']['arcClass']], a['type']['name'], f['integrity'], f['integrity'] - sp, sp,
                 P(f['spShare']), f['armor'], f['speed'], P(f['power']), f['recovery'], a['weapons']['signature']['name'],
                 a['weapons']['variant']['name'], F(a['type']['radius'])])
sheet(wb.active, 'ARCs', cols, rows, edit={'Integrität', 'Schild-Anteil %', 'Rüstung', 'Tempo', 'Power %', 'Recovery'})

# 2) Passiven: Typ-Passive + ARC-Passive
cols = ['ARC', 'Typ', 'Klasse', 'Typ-Passive', 'Wirkung (Typ)', 'ARC-Passive', 'Wirkung (ARC)', 'Zielwahl', 'Bewegung']
rows = []
for a in ARCS:
    t = a['type']
    name, txt = passive_text(t['passive'])
    ap = a['arcPassive']
    mv = (a.get('movement') or t['movement'])['kind']
    rows.append([a['name'], t['name'], CLASS[t['arcClass']], name, txt, ARC_PASSIVE.get(ap['kind'], ap['kind']), params_text(ap),
                 TARGET.get(t['targeting']['kind'], t['targeting']['kind']), MOVE.get(mv, mv)])
sheet(wb.create_sheet(), 'Passiven', cols, rows, edit={'Wirkung (Typ)', 'Wirkung (ARC)'})

# 3) Waffen (Signatur und Variante)
cols = ['Waffe', 'ARC', 'Slot', 'Schadensart', 'Zustellung', 'Reichweite (Felder)', 'Attackspeed', 'Angriffe/s', 'Schaden (Werteblatt)', f'Schaden im Spiel (×{SCALE:g})',
        'Schaden/s im Spiel (Power 100 %)', 'Durchschlag', 'Element', 'Element-Stärke', 'Vorlauf (s)', 'Aufbau (s)', 'Projektiltempo (Felder/s)', 'Form']
rows = []
for a in ARCS:
    for slot, w in weapons(a):
        aps = w['attackSpeed'] / 100
        el = w.get('element')
        sh = w['shape']
        shape = sh['kind'] + ''.join(f" ({k} {F(sh[k]) if k != 'angleDeg' else sh[k]})" for k in ('width', 'radius', 'angleDeg') if sh.get(k))
        rows.append([w['name'], a['name'], slot, DMGTYPE[w['damageType']], DELIVERY.get(w['delivery'], w['delivery']), F(w['range']), w['attackSpeed'], round(aps, 2),
                     WB(w['damage']), w['damage'], round(w['damage'] * (w.get('hitsPerAttack') or 1) * aps, 1), w.get('penetration', 0),
                     ELEMENT.get(el['element'], el['element']) if el else '', el['power'] if el else '', S(w.get('windupMs', 0)), S(w.get('buildupMs', 0)),
                     F(w['projectileSpeed']) if w.get('projectileSpeed') else '', shape])
sheet(wb.create_sheet(), 'Waffen', cols, rows, edit={'Reichweite (Felder)', 'Attackspeed', 'Schaden (Werteblatt)', 'Durchschlag', 'Element-Stärke'})

# 4) Aktive Fähigkeiten (je Waffe eine)
cols = ['Waffe', 'ARC', 'Slot', 'Fähigkeit', 'Parameter (PH, wo nicht im Werteblatt)', 'Schaden (Werteblatt)', 'Puls', 'Puls-Wert', 'Auslösung ca. alle (s)', 'Animation (s)']
rows = []
for a in ARCS:
    for slot, w in weapons(a):
        name, txt, dmg = ability_text(w['ability'], w)
        pk, pv, every = pulse_text(w)
        rows.append([w['name'], a['name'], slot, name, txt, dmg if dmg is not None else '', pk, pv, every if every is not None else '', S(w['ability'].get('animMs', 0))])
sheet(wb.create_sheet(), 'Fähigkeiten', cols, rows, edit={'Parameter (PH, wo nicht im Werteblatt)', 'Schaden (Werteblatt)', 'Puls-Wert'})

# 5) Elemente: Status- und Schadenstabelle
ST = D['status']
burn_dps = ST['burnoutTickDamage'] * 1000 / ST['burnoutTickMs']
decay_s = ST['buildupDecayPerTick'] * 1000 / ST['tickMs']
cols = ['Status', 'Element', 'Stand', 'Im Spiel', 'Rolle', 'Wirkung', 'Schaden', 'Stapel / Schwelle', 'Dauer', 'Immunität / Abklingzeit', 'Konter']
rows = [
    ['Burnout (Kabelbrand)', 'Feuer', 'Einordnung FEST, Werte ENTWURF', 'ja', 'verhindert Regeneration',
     f"Ticks alle {S(ST['burnoutTickMs'])} s; jeder Tick setzt die Verzögerung der Schildregeneration zurück. Feuer-Treffer auf brennende Ziele +{P(ST['burnoutFireBoostPm'])} % Schaden (nicht die Ticks)",
     f"{ST['burnoutTickDamage']} je Tick = {burn_dps:g}/s, max. {round(burn_dps * ST['burnoutMaxMs'] / 1000)} je volle Dauer; geht auf Schild, dann Leben",
     'stapelt nicht im Schaden; jede Auslösung verlängert nur',
     f"+{S(ST['burnoutAddMs'])} s je Auslösung, Rest höchstens {S(ST['burnoutMaxMs'])} s", '–', 'Burst-Reparatur, Schildgabe, Cleanse'],
    ['Beben + Erschütterung', 'Terra', 'FEST (7.12.2026), Werte Platzhalter', 'ja', 'Burst + Pseudo-Kontrolle',
     'Jede Auslösung = 1 Terra-Stapel (jeder neue erneuert). Bei der Schwelle: Beben (Statusschaden) + Erschütterung: bricht Ausholen, Strahl, Fähigkeits-Animation und Sprung ab; Stapel werden verbraucht',
     f"{P(ST['terraQuakePm'])} % des max. Lebens, immer direkt aufs Leben (am Schild vorbei)",
     f"{ST['terraStacksForQuake']} Stapel → Beben", f"Stapel halten {S(ST['terraStackMs'])} s",
     f"{S(ST['terraImmuneMs'])} s nach dem Beben: keine Terra-Belastung, kein Beben", 'Stapel verfallen lassen (Abstand), hohes Leben schützt nicht'],
    ['Frost', 'Kälte', 'ENTWURF (Werte)', 'nein', 'Kontrolle',
     'je Stapel −5 % Bewegung und Attackspeed, bremst auch den Timepuls; beim 6. Stapel eingefroren 1 s (wie Betäubung, alle Pulse pausieren), danach alle Stapel weg',
     'kein Schaden', '6 Stapel → Einfrieren', 'Stapel je 4 s, neue Auslösung erneuert alle', '5 s immun gegen Einfrieren (Stapel bauen sich weiter auf)', '–'],
    ['Overload', 'Elektro', 'ENTWURF (Werte)', 'nein', 'Schaden in die Breite (Kette)',
     'Kettenblitz verbraucht die Stapel am Ziel (max. 5); 3 Sprünge je 2 Felder, Startziel mitgetroffen; legt bei jedem Ziel feste 20 Elektro-Belastung an (außer beim Ausgangs-ARC)',
     'je Stapel 3 % des max. Lebens des jeweiligen Ziels (additiv)', 'max. 5 Stapel je Blitz', 'sofort', 'je Ziel höchstens 1 Blitz pro Sekunde', 'Abstand halten (Sprungweite)'],
    ['Virus', 'Gift', 'ENTWURF', 'nein', 'Schaden über Zeit',
     'Stapel sammeln sich; fester Timer (alle 3 s ab dem ersten Stapel) lässt sie platzen und verbraucht sie; wer schneller stapelt, macht mehr Schaden',
     'fester Wert je Stapel (offen)', 'max. 5 Stapel je Platzen, Rest wartet', 'Timer 3 s', '–', '–'],
    ['Flooded', 'Wasser', 'ENTWURF', 'nein', 'Support gegen Gegner',
     'je Stapel −5 % Waffenschaden des Ziels (Summe nie unter −50 %); bei 5 Stapeln 5 s lang +20 % Elementarbelastung für alle anderen Elemente',
     'kein Schaden', 'max. 5 Stapel; Schwelle bei 5', 'Stapel je 4 s', '–', '–'],
]
sheet(wb.create_sheet(), 'Elemente', cols, rows)
ws = wb['Elemente']
ws.column_dimensions['F'].width = 60
r0 = len(rows) + 3
for i, line in enumerate([
    'Elementarbelastung (für alle Elemente): Jeder Treffer legt den Elementarwert der Waffe an. Bei 100 löst der Status einmal aus, der Überschuss bleibt stehen.',
    f"Ein Konto je Element und Ziel, gemeinsam für alle Angreifer. Nach {S(ST['buildupDecayDelayMs'])} s ohne neue Belastung zerfällt sie mit {decay_s:g} je Sekunde. Volltreffer und Verstärkungen erhöhen sie nicht.",
    'Statusschaden skaliert nicht mit Power oder dem Treffer (feste innere Skalierung) und ist kein Treffer (löst keine Treffereffekte aus). Ausnahme: Leakage.',
    'Fähigkeiten tragen ein Element nur, wenn sie es selbst angeben (Kombo, z. B. Terra 300 = Beben sofort).',
]):
    ws.cell(row=r0 + i, column=1, value=line)

cols = ['Träger', 'ARC', 'Quelle', 'Element', 'Elementarwert je Treffer', 'Treffer bis Auslösung', 'Treffer/s', 'ca. s bis 1. Auslösung', 'ca. s bis Schwelle (Beben)']
rows = []
for a in ARCS:
  for _, w in weapons(a):
    srcs = []
    if w.get('element') and w['element']['power'] > 0: srcs.append((w['name'], 'Waffe', w['element'], (w.get('hitsPerAttack') or 1) * w['attackSpeed'] / 100))
    if w['ability'].get('element'): srcs.append((w['name'], 'Fähigkeit', w['ability']['element'], None))
    for name, q, el, hps in srcs:
        need = -(-100 // el['power'])
        quake = ST['terraStacksForQuake'] * need if el['element'] == 'terra' else None
        rows.append([name, a['name'], q, ELEMENT.get(el['element'], el['element']), el['power'], need, round(hps, 2) if hps else '',
                     round(need / hps, 1) if hps else 'sofort' if need <= 1 else '', (round(quake / hps, 1) if hps else ('sofort' if quake <= 1 else '')) if quake else ''])
ws2 = wb.create_sheet()
sheet(ws2, 'Elementar-Träger', cols, rows, edit={'Elementarwert je Treffer'})
ws2.append([])
ws2.append(['Treffer/s = Angriffe/s × Treffer je Angriff (ohne Auren, Volltreffer zählen nicht extra). Flächenangriffe belasten jeden getroffenen Gegner.'])

# 6) Erklärung
ws = wb.create_sheet('Lesehilfe')
for line in [
    'Gelbe Spalten sind die Werte zum Bearbeiten. Ändere direkt in der Tabelle; Claude baut die Änderungen in die Spieldaten und Werteblätter um.',
    f'Schaden: Werteblatt-Zahl × Schadensfaktor {SCALE:g} = Schaden im Spiel. Bearbeite die Werteblatt-Zahl.',
    'Attackspeed: 100 = 1 Angriff je Sekunde (Angriffe/s = Attackspeed ÷ 100).',
    'Integrität = Leben + Schild. Schild-Anteil, Rüstung, Tempo, Recovery und Power sind Grundwerte je ARC (Battleframes verworfen, 10.12.2026).',
    'Werte mit PH sind Platzhalter aus der Umsetzung (12.12.2026), wo die Werteblätter „Werte offen“ sagen.',
    'Rüstung: kinetischer Schaden aufs Leben −1 % je Punkt (nach Durchschlag). Energie trifft Leben mit 80 %, kinetisch trifft Schild mit 80 %.',
    'Power: skaliert Schaden, Schildgabe, Reparatur und Auren (100 % = normal).',
    'Auslösung ca. alle: grobe Schätzung ohne Auren, Puls-Ladung und Blutrausch (Combatpuls nur aus eigenen Treffern).',
    'Reichweite, Radien und Tempo in Feldern (1 Feld = Breite eines Hexfelds der Aufstellung).',
]:
    ws.append([line])
ws.column_dimensions['A'].width = 120

wb.save(out)
print('geschrieben:', out)

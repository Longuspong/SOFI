# -*- coding: utf-8 -*-
"""Baut docs/balancing/arc-werte-2026-12-11.xlsx aus dem Konzeptstand 11.12.2026."""
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.comments import Comment
from openpyxl.formatting.rule import CellIsRule, FormulaRule

OUT = sys.argv[1]

FONT = "Arial"
F_IN = Font(name=FONT, color="0000FF", size=10)          # Eingabe (abgenommen)
F_FX = Font(name=FONT, color="000000", size=10)          # Formel
F_LK = Font(name=FONT, color="008000", size=10)          # Verweis auf anderes Blatt
F_TX = Font(name=FONT, color="000000", size=10)
F_HD = Font(name=FONT, bold=True, color="FFFFFF", size=10)
F_GR = Font(name=FONT, bold=True, color="000000", size=10)
F_TI = Font(name=FONT, bold=True, size=14)
FILL_IN = PatternFill("solid", fgColor="FFF9C4")         # gelb: abgenommener Wert, editierbar
FILL_VS = PatternFill("solid", fgColor="FFCC80")         # orange: Vorschlag Claude, nicht abgenommen
FILL_FX = PatternFill("solid", fgColor="F2F2F2")         # grau: Formel
FILL_HD = PatternFill("solid", fgColor="37474F")
FILL_GRP = {"Grundwerte": "CFD8DC", "Angriff": "BBDEFB", "Puls": "D1C4E9", "Fähigkeit": "C8E6C9",
            "Berechnet": "E0E0E0", "Text": "ECEFF1", "Passiven Ø": "FFE0B2", "Passiven max": "FFCCBC",
            "Werte": "CFD8DC", "Index": "B2DFDB", "Ergebnis": "FFF59D", "Potenzial": "F8BBD0",
            "Max-Wirkung (Potenzial)": "FFCCBC", "Ø Wirkung (für Kampfwert)": "FFE0B2"}
CLASS_FILL = {"Frontliner": "E3F2FD", "DPS": "FFEBEE", "Support": "E8F5E9"}
THIN = Side(style="thin", color="BDBDBD")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical="top")
CENTER = Alignment(horizontal="center", vertical="center", wrap_text=True)

wb = Workbook()
offene = []   # (Blatt, Zelle, Was, Vorschlag)


def style(c, font=F_TX, fill=None, fmt=None, align=None):
    c.font = font
    c.border = BORDER
    if fill:
        c.fill = fill
    if fmt:
        c.number_format = fmt
    c.alignment = align or Alignment(vertical="top", wrap_text=isinstance(c.value, str) and len(str(c.value)) > 25)


def header(ws, groups, cols, row_g=1, row_h=2):
    """groups: list of (name, n_cols); cols: list of (titel, breite)."""
    c0 = 1
    for name, n in groups:
        ws.merge_cells(start_row=row_g, start_column=c0, end_row=row_g, end_column=c0 + n - 1)
        cell = ws.cell(row=row_g, column=c0, value=name)
        cell.font = F_GR
        cell.fill = PatternFill("solid", fgColor=FILL_GRP.get(name, "E0E0E0"))
        cell.alignment = CENTER
        for k in range(c0, c0 + n):
            ws.cell(row=row_g, column=k).border = BORDER
        c0 += n
    for i, (t, w) in enumerate(cols, start=1):
        cell = ws.cell(row=row_h, column=i, value=t)
        cell.font = F_HD
        cell.fill = FILL_HD
        cell.alignment = CENTER
        cell.border = BORDER
        ws.column_dimensions[L(i)].width = w
    ws.row_dimensions[row_h].height = 42


# ---------------------------------------------------------------- Parameter
gw = wb.active
gw.title = "Gewichtung"
gw["A1"] = "Gewichtung und Annahmen für den Kampfwert"
gw["A1"].font = F_TI
gw["A2"] = "Gelbe Zellen dürfen frei geändert werden; alle Kampfwerte rechnen sofort neu."
gw["A2"].font = Font(name=FONT, italic=True, size=10)
params = [
    # (Zeile, Name, Wert, Format, Erklärung)
    (4, "Schadensfaktor (Werteblatt → Spiel)", 1.8, "0.00", "12.12.2026 (Nutzer): Schadensniveau +50 %, Faktor ×1,8 statt ×1,2 (5.12.2026; zwischenzeitlich ×2,4 getestet). Gilt für Waffen und Fähigkeiten, nicht für Reparatur/Schildgabe und Statusschaden."),
    (5, "Anteil kinetischer Schaden, den ein ARC einsteckt", 0.5, "0%", "Annahme für die effektive Integrität: 50 % kinetisch / 50 % Energie."),
    (6, "Referenz-Kampfdauer (s)", 60, "0", "Wie lange ein ARC im Schnitt im Kampf ist; zählt Selbst-Erhalt aus Fähigkeiten hoch."),
    (7, "Wirksame Schild-Regenerationszeit je Kampf (s)", 15, "0", "Sekunden, in denen der Schild im Schnitt tatsächlich regeneriert (ohne Treffer nach der Verzögerung)."),
    (8, "Feldversorgung: Anteil Angriffe als Heilschuss", 0.4, "0%", "Sustainer (Trombus, Chlora): so viele Angriffe gehen im Schnitt an Verbündete statt an Gegner."),
    (9, "Feldversorgung: Heilung je Rohschaden", 0.5, "0%", "FEST: halber Rohschaden (Werteblatt × Power, ohne Verstärkungen und ohne Schadensfaktor; Photonenpistole 30 → 15)."),
    (10, "Toleranz Abweichung vom Klassenmittel", 0.15, "0%", "Ab dieser Abweichung markiert das Blatt Kampfwert die Zeile mit „prüfen“."),
    (11, "Rüstungs- und Shieldgate-Deckel", 50, "0", "FEST: Rüstung und Shieldgate höchstens 50 (%)."),
]
for r, n, v, f, e in params:
    gw.cell(row=r, column=1, value=n)
    style(gw.cell(row=r, column=1))
    c = gw.cell(row=r, column=2, value=v)
    style(c, F_IN, FILL_IN, f)
    gw.cell(row=r, column=3, value=e)
    style(gw.cell(row=r, column=3), align=WRAP)
P_FAKTOR, P_KIN, P_DAUER, P_REGEN, P_FELD, P_FELDH, P_TOL, P_DECKEL = (
    "Gewichtung!$B$4", "Gewichtung!$B$5", "Gewichtung!$B$6", "Gewichtung!$B$7",
    "Gewichtung!$B$8", "Gewichtung!$B$9", "Gewichtung!$B$10", "Gewichtung!$B$11")

gw["A13"] = "Erlittene Treffer je Sekunde (für den Combatpuls)"
gw["A13"].font = F_GR
for i, (k, v) in enumerate([("Frontliner", 2.0), ("DPS", 0.6), ("Support", 1.0)]):
    r = 14 + i
    style(gw.cell(row=r, column=1, value=k))
    style(gw.cell(row=r, column=2, value=v), F_IN, FILL_IN, "0.0")
gw["C14"] = "Annahme: wie oft ein ARC dieser Klasse im Schnitt getroffen wird. Betrifft nur Combatpuls-Waffen (Molok)."
gw["C14"].alignment = WRAP
RECV_KEYS, RECV_VALS = "Gewichtung!$A$14:$A$16", "Gewichtung!$B$14:$B$16"

gw["A19"] = "Gewichte der Teilwerte im Kampfwert"
gw["A19"].font = F_GR
weights = [("Zähigkeit (effektive Integrität)", 30, "Wie viel Schaden der ARC aushält: Leben, Schild, Rüstung, Regeneration, Selbst-Erhalt, defensive Passiven."),
           ("Schaden je Sekunde", 30, "Normalangriff + Fähigkeit + schadenswirksame Passiven, mit durchschnittlicher Auslastung."),
           ("Team-Wirkung je Sekunde", 20, "Reparatur, Schildgabe, Buffs und Debuffs für das Team, als Schadens-/Heilungsäquivalent je Sekunde."),
           ("Kontrolle und Taktik", 10, "Provokation, Ziehen/Stoßen, Puls-Effekte, EMP, Reparaturblockade usw. als Punkte (0–10 je Quelle)."),
           ("Reichweite und Tempo", 10, "Halb Bewegungstempo, halb Reichweite der Waffe, je im Verhältnis zum Durchschnitt.")]
for i, (k, v, e) in enumerate(weights):
    r = 20 + i
    style(gw.cell(row=r, column=1, value=k))
    style(gw.cell(row=r, column=2, value=v), F_IN, FILL_IN, "0")
    style(gw.cell(row=r, column=3, value=e), align=WRAP)
style(gw.cell(row=25, column=1, value="Summe"), F_GR)
style(gw.cell(row=25, column=2, value="=SUM(B20:B24)"), F_FX, FILL_FX, "0")
W = ["Gewichtung!$B$20", "Gewichtung!$B$21", "Gewichtung!$B$22", "Gewichtung!$B$23", "Gewichtung!$B$24"]

gw["A27"] = "So entsteht der Kampfwert"
gw["A27"].font = F_GR
expl = [
    "1. Für jede Kombination ARC + Waffe (28 Zeilen) werden fünf Rohwerte berechnet (Blatt Kampfwert, graue Spalten).",
    "2. Jeder Rohwert wird durch den Durchschnitt aller 28 Zeilen geteilt und ×100 genommen (Index 100 = durchschnittlich).",
    "3. Kampfwert = gewichteter Mittelwert der fünf Indizes mit den Gewichten oben. 100 = durchschnittlicher ARC.",
    "4. Passiven gehen mit ihrer Ø-Wirkung ein (Max-Wirkung × Ø Auslastung, Blatt Passiven). Der Kampfwert (Potenzial) rechnet mit voller Auslastung.",
    "5. Potenzial ÷ Kampfwert zeigt, wie stark ein ARC von Bedingungen abhängt (hoch = braucht Setup oder günstige Lage).",
    "6. Der Vergleich mit dem Klassenmittel zeigt Ausreißer innerhalb der Klasse (Frontliner, DPS, Support).",
    "Der Kampfwert ist eine Schätzung für den Überblick, kein Simulationsergebnis. Die endgültige Prüfung macht der Kampfsimulator.",
]
for i, t in enumerate(expl):
    gw.cell(row=28 + i, column=1, value=t).font = Font(name=FONT, size=10)
gw.column_dimensions["A"].width = 48
gw.column_dimensions["B"].width = 12
gw.column_dimensions["C"].width = 95

# ---------------------------------------------------------------- ARC-Daten
ARCS = [
    # name, fraktion, klasse, typ, integ, anteil, ruest, recov, tempo, power, schadensart, sig, var, verhalten, koerper, staerke, schwaeche, herkunft
    ("Molok", "Factory 10", "Frontliner", "Bulwark", 2800, .20, 45, 65, 90, 1.00, "kinetisch", "Stanzhammer", "Abrissbirne",
     "Hält Position, weicht nie. Ziel: nächster Gegner.",
     "Breiter, kastiger Rumpf, kurze stämmige Beine; Schulterpanzer schließt sich mit der Verhärtung. Anbaupunkt rechter Arm. Kollisionskreis groß.",
     "Viele kleine Treffer.", "Große Einzeltreffer, Korrosion, Statusschaden.",
     "Wahl: Stoßen (Stanzhammer, Kombi mit Kingx) oder Provozieren (Abrissbirne, klassischer Tank)."),
    ("Kingx", "Factory 10", "Frontliner", "Berserker", 2200, .25, 30, 75, 110, 1.00, "kinetisch", "Trennschleifer", "Poliermaschine",
     "Nächstes Ziel, weicht nie. Springt verschobene Gegner an (nicht unter Provokation).",
     "Humanoid, vorgebeugt, lange Arme; Abluftschlitze glühen mit sinkendem Leben. Anbaupunkt beide Unterarme (paariges Modul).",
     "Lange Kämpfe, Synergie mit Schild und Reparatur.", "Burst, Betäubung, Abstand.",
     "Follow-up-Frontliner: Schaden (Trennschleifer) oder Verwundbar + Sustain (Poliermaschine). Selbstschaden je Anspringen (nie tödlich), Sustain bei Kill-Beteiligung."),
    ("Kaliber", "Factory 10", "DPS", "Sniper", 950, .30, 15, 80, 110, 1.00, "kinetisch", "Bolzengewehr", "Repetiergewehr",
     "Bleibt auf max. Reichweite, weicht nur bei Gefahr. Ziel: Support > Specialist > DPS.",
     "Humanoid, schlank, kniet beim Schießen; Zielsensor am Kopf. Anbaupunkt beide Hände (langes Zweihandmodul).",
     "Schaltet Supports aus.", "Langsam; Schilde schlucken den Volltreffer; Dives.",
     "Heckenschütze belohnt Stillstand; jede Bewegung (auch Verschieben) löscht alle Stapel."),
    ("Hysterio", "Factory 10", "DPS", "Lancer", 1000, .35, 15, 90, 115, 1.00, "Energie", "Schneidlaser", "Plasmabrenner",
     "Sucht eine Position mit möglichst vielen Gegnern in einer Linie.",
     "Humanoid, hoch und schmal; Kühlrippen am Rücken. Anbaupunkt Schulter (Schultermodul).",
     "Gruppen und Linien; Burnout blockiert die Schildregeneration.", "Verteilte Aufstellungen, runde Arenen, Dives.",
     "Energie-Ausnahme bei Factory 10; Korrosion öffnet Ziele für das kinetische Squad."),
    ("Trombus", "Factory 10", "Support", "Sustainer", 1800, .50, 20, 150, 110, 1.00, "Energie", "Photonenpistole", "Phasenschweißer",
     "Bleibt hinter der Frontlinie in Reichweite der Frontliner.",
     "Humanoid, kompakt; Schildprojektor als Rückentank. Anbaupunkt rechte Hand (Einhandmodul).",
     "Rettet stark angeschlagene Ziele (unter 50 % Integrität), hält Assault-Frontliner oben.", "Schildbrecher, EMP, Schaden direkt aufs Leben; repariert kein Leben.",
     "Energiewaffe → Heilschüsse geben Schild statt Leben. Wahl: ein Ziel retten (Abdichten) oder Gruppe schützen (Funkenschirm)."),
    ("Rotor", "Factory 10", "Support", "Enhancer", 1900, .35, 25, 90, 130, 1.00, "kinetisch", "Schwungrad", "Klingenrad",
     "Frontliner-Support: kämpft im Nahkampf vorn bei der Frontlinie; Aura wirkt dort auf Frontliner und Nahkämpfer.",
     "Humanoid, schlank, Läufer; Schwungrad auf dem Rücken dreht im Takt. Anbaupunkt rechte Hand.",
     "Beschleunigt das Squad, bereitet Ziele vor (Verwundbar bzw. Leakage).", "Verbündete stehen dicht → Flächenschaden; als Nahkämpfer exponiert.",
     "Referenzmodell hat noch den alten Schnellnagler."),
    ("Saboto", "Factory 10", "Support", "Suppressor", 1600, .30, 25, 90, 110, 1.00, "kinetisch", "Sperrnieter", "Störsender",
     "Hintere Reihe (Reichweite 3). Lockout bevorzugt den zuletzt reparierten Gegner, sonst den nächsten.",
     "Schlanker Fabrik-Techniker-Bot, Antenne auf dem Rücken, Absperrband-Streifen (Modell ENTWURF).",
     "Kontert Reparatur (Sustainer).", "Offen (Werte im Simulator prüfen).",
     "Neu 11.12.2026. Fangbar im Exploration-Areal Absturzstelle."),
    ("Baobab", "Solaris", "Frontliner", "Bastion", 2700, .50, 30, 150, 90, 1.00, "Energie", "Blattschild", "Dornenschild",
     "Stellt sich zwischen Gegner und Backline.",
     "Sehr breit, Stammrumpf, Wurzelfüße; Blätterkrone als Schulterschirm. Anbaupunkt linker Arm. Kollisionskreis groß.",
     "Schützt die Backline gegen Fokusfeuer und Burst.", "Flächenschaden trifft ihn doppelt; Status und Leakage laufen weiter.",
     "Der ultimative Backline-Schützer. Blockhaltung: unverschiebbar, greift währenddessen nicht an."),
    ("Tendril", "Solaris", "Frontliner", "Warden", 2300, .40, 25, 100, 115, 1.00, "kinetisch", "Rankenhaken", "Dornenpeitsche",
     "Sucht bevorzugt den gefährlichsten Nahkämpfer, sonst den gefährlichsten Gegner.",
     "Schlank und lang, gebogene Haltung; Rankenbündel am Rücken. Anbaupunkt rechter Arm. Kollisionskreis mittel.",
     "Fängt Dives und Berserker ab, Kombo mit Partner; holt Backliner nach vorn.", "Fernkampf-Squads; Pull ohne Partner bringt wenig.",
     "Wahl: Heranholen und Binden (Rankenhaken) oder Flächen-Markieren (Dornenpeitsche)."),
    ("Zenith", "Solaris", "DPS", "Heliostat", 1000, .50, 10, 150, 120, 1.00, "Energie", "Sonnenstrahl", "Brennglas",
     "Ziel mit der meisten max. Integrität; wechselt nur bei Neubewertung.",
     "Humanoid, aufrecht; Kollektorscheibe hinter dem Kopf glüht mit dem Aufheizen. Anbaupunkt beide Hände.",
     "Frontliner und lange Duelle; Feuer liefert Status für Flare.", "Erzwungener Zielwechsel (Provokation, Bastion, sterbende Ziele).",
     "Brennglas: Aufheizen bleibt beim Zielwechsel, Sonnenschlag entlädt es auf die Backline."),
    ("Flare", "Solaris", "DPS", "Conduit", 850, .55, 5, 175, 125, 1.05, "Energie", "Lichtbogenwerfer", "Erdungsstab",
     "Ziel mit den meisten Gegnern in Sprungweite.",
     "Humanoid, leicht; Spulenkranz auf den Schultern. Anbaupunkt rechte Hand (Einhandmodul).",
     "Viele Gegner, mit Zeniths Feuer zusammen.", "Wenige starke Einheiten, Bulwark; ohne Status nur kurze Ketten.",
     "Einziger ARC mit Power über 1,00. Erdungsstab trägt Terra (Quelle für Kingx' Anspringen über Erschütterung)."),
    ("Chlora", "Solaris", "Support", "Sustainer", 1750, .50, 15, 150, 115, 1.00, "kinetisch", "Samenschleuder", "Kapselwerfer",
     "Bleibt hinter der Frontlinie, in Reichweite der meisten Verbündeten.",
     "Humanoid, kompakt; Blattfächer am Rücken. Anbaupunkt rechte Hand.",
     "Lange Kämpfe, verteilter Schaden, Gruppen.", "Burst, Reparaturblockade, Flächenschaden (steht mit Reichweite 2 näher an der Front).",
     "Kinetische Waffen → Heilschüsse geben Leben. Referenzmodell hat noch die alte Photonenpistole."),
    ("Bloom", "Solaris", "Support", "Enhancer", 1700, .55, 15, 175, 115, 1.00, "kinetisch", "Pollenwerfer", "Knollenmörser",
     "Hält sich in der Mitte des eigenen Squads.",
     "Rundlich, Blütenform; Blütenkelch auf dem Rücken öffnet sich beim Laden. Anbaupunkt rechte Hand.",
     "Squads mit starken Fähigkeiten (Flare, Zenith, Baobab).", "Disruptor, Squads mit wenigen Fähigkeiten, Flächenschaden (Squad muss dicht stehen).",
     "Verwelken legt zusätzlich 4 s Reparaturblockade an. Pulsieren wirkt nicht auf Bloom selbst (nur Teamgeist-Anteil)."),
    ("Distolio", "Solaris", "Support", "Suppressor", 1550, .50, 15, 150, 115, 1.00, "Energie", "Saugdorn", "Sporenwolke",
     "Hintere Reihe (Reichweite 3). Befall bevorzugt den Gegner mit dem meisten Schild.",
     "Distel-Bot mit stacheligem Kopf und Sporensäcken, chlorophyllgrün mit violetten Distelblüten (Modell ENTWURF).",
     "Kontert Schilde (Trombus, Solaris allgemein).", "Offen (Werte im Simulator prüfen).",
     "Neu 11.12.2026. Fangbar in den Solaris-Arealen. Distelknospe ist ein neues Objekt im Kampf."),
]

TYP_PASS = {  # typ: (name, wirkung)
    "Bulwark": ("Verhärtung", "+3 % Schadensreduktion je erlittenem Treffer, max. 45 % (15 Stapel), zerfällt nach 2 s ohne Treffer."),
    "Berserker": ("Blutrausch", "Bis +60 % Schaden und Angriffstempo bei sinkendem Leben (Auslegung beim Balancing)."),
    "Sniper": ("Zielerfassung", "Der erste Schuss auf ein neues Ziel ist ein Volltreffer (+100 %)."),
    "Lancer": ("Bündelung", "Trifft ein Angriff mehrere Gegner: +10 % je weiterem getroffenen Gegner, max. +40 %."),
    "Sustainer": ("Feldversorgung", "Angriffe können statt Gegnern Verbündete versorgen, um den halben Rohschaden. Kinetisch → Reparatur (Leben), Energie → Schildgabe."),
    "Enhancer": ("Teamgeist", "Buffs an andere erhält er zu 50 % auch selbst (einmal, nicht je Verbündetem); stapelt auf eigene Buffs."),
    "Suppressor": ("Nachwirkung", "Stirbt ein Gegner mit einem Suppressor-Debuff, springen alle Suppressor-Debuffs mit halber Restdauer auf den nächsten Gegner."),
    "Bastion": ("Schutzwall", "25 % des Schadens an Verbündeten im Radius gehen auf ihn."),
    "Warden": ("Bindung", "Der nächste ARC bei der Aufstellung erhält +20 % Schaden auf Ziele, die den Warden angreifen."),
    "Heliostat": ("Aufheizen", "Je Sekunde ununterbrochen auf demselben Ziel +5 % Schaden, max. +40 % nach 8 s; verfällt bei Zielwechsel."),
    "Conduit": ("Leitung", "Fähigkeit springt über, +1 Sprung je Gegner mit Statuseffekt (max. +3)."),
}
ARC_PASS = {  # arc: (name, wirkung)
    "Molok": ("Lastverteilung", "Je Stapel Verhärtung erhalten Molok und der nächste Verbündete in bis zu 3 Feldern zusätzlichen kinetischen Schaden; volle Stapel = +25 % (≈ +1,67 % je Stapel)."),
    "Kingx": ("Anspringen", "Wird ein Gegner im Umkreis von 5 Feldern gezogen oder gestoßen, springt Kingx auf ihn (Tempo ×4, max. 1,2 s; nicht unter Provokation). Selbstschaden je Sprung (Anteil des aktuellen Lebens, nie tödlich). Sustain bei Kill-Beteiligung."),
    "Kaliber": ("Heckenschütze", "Je 2 s ohne Bewegung ein Stapel, max. 3. Je Stapel +10 % kinetischer Schaden und +10 Attackspeed (fest). Jede Bewegung löscht alle Stapel."),
    "Hysterio": ("Aufschneiden", "Jeder Tick seiner Fähigkeit legt 1 Stapel Korrosion an (−5 Rüstung je Stapel, für alle Angreifer)."),
    "Trombus": ("Schild nach Bedarf", "Alle Schildgaben werden stärker, wenn die Integrität des Ziels unter 50 % liegt: linear bis +50 % bei 0 %."),
    "Rotor": ("Tempo-Aura (Name offen)", "Aura Radius 2,5 Felder: +15 % Attackspeed für Verbündete und sich selbst (mit Teamgeist selbst +22,5 %)."),
    "Saboto": ("Kurzschluss", "Gegner mit Reparaturblockade laden ihren Puls 30 % langsamer."),
    "Baobab": ("Wurzelnetz", "Während seiner Waffenfähigkeit werden alle normalen Angriffe auf Verbündete im Radius 3 auf Baobab umgeleitet (gegen seine Abwehr)."),
    "Tendril": ("Festhalten", "Jeder Gegner, den Tendril mit einer Fähigkeit trifft, sammelt 3 s keinen Puls (Stillstand)."),
    "Zenith": ("Glutkern", "Solange voll aufgeheizt (+40 %), legen seine Treffer doppelte Feuer-Belastung an."),
    "Flare": ("Aufladung", "Jeder Treffer seiner Fähigkeit legt zusätzlich 40 Elementarbelastung (Element der Waffe) an."),
    "Chlora": ("Dreiblatt", "Jeder dritte Einsatz ihrer Fähigkeit wirkt doppelt (bei Flächen auf alle Getroffenen). Heilschüsse zählen nicht."),
    "Bloom": ("Puls-Ladung (Name offen)", "Alle 6 s Puls-Ladung für Verbündete im Radius 3, Bloom eingeschlossen: Attackpuls +1, Timepuls −1 s, Combatpuls +10."),
    "Distolio": ("Distelknospe", "Läuft einer seiner Debuffs aus oder springt er weiter, bleibt eine Knospe am Boden; nach 1,5 s platzt sie in Radius 1: Schaden + 40 Terra-Belastung."),
}

CLASS_ORDER = {"Frontliner": 0, "DPS": 1, "Support": 2}
ARCS_SORTED = sorted(ARCS, key=lambda a: (CLASS_ORDER[a[2]], a[1] != "Factory 10"))

# ---------------------------------------------------------------- Blatt ARCs
wa = wb.create_sheet("ARCs", 0)
acols = [("ARC", 11), ("Fraktion", 11), ("Klasse", 11), ("Typ", 11),
         ("Integrität", 10), ("Schild-Anteil", 9), ("Leben (HP)", 9), ("Schild (SP)", 9), ("Rüstung", 8), ("Shieldgate", 9),
         ("Recovery", 9), ("Tempo", 8), ("Power", 8),
         ("Schild wieder da nach (s ohne Schaden)", 12), ("Schild-Regeneration (SP/s)", 12), ("Schild aus leer voll (s)", 11),
         ("Kampfwert Signaturwaffe", 11), ("Kampfwert Variante", 11), ("Kampfwert Potenzial (max.)", 11), ("Abweichung vom Klassenmittel (Signatur)", 12),
         ("Schadensart", 10), ("Signaturwaffe", 15), ("Waffenvariante", 15),
         ("Typ-Passive", 14), ("Typ-Passive: Wirkung", 40), ("ARC-Passive", 16), ("ARC-Passive: Wirkung", 45),
         ("Verhalten / Zielwahl", 36), ("Körper / Anbaupunkt", 40), ("Stärke", 30), ("Schwäche", 30), ("Besonderheiten", 40)]
header(wa, [("Text", 4), ("Grundwerte", 9), ("Berechnet", 3), ("Ergebnis", 4), ("Text", 16)], acols)
ARC_ROW = {}
for i, a in enumerate(ARCS_SORTED):
    r = 3 + i
    (name, fr, kl, typ, integ, ant, ru, rec, tem, pw, art, sig, var, verh, koerp, st, sw, bes) = a
    ARC_ROW[name] = r
    vals = [name, fr, kl, typ]
    for k, v in enumerate(vals, start=1):
        style(wa.cell(row=r, column=k, value=v), F_GR if k == 1 else F_TX, PatternFill("solid", fgColor=CLASS_FILL[kl]))
    style(wa.cell(row=r, column=5, value=integ), F_IN, FILL_IN, "#,##0")
    style(wa.cell(row=r, column=6, value=ant), F_IN, FILL_IN, "0%")
    style(wa.cell(row=r, column=7, value=f"=ROUNDDOWN(E{r}*(1-F{r}),0)"), F_FX, FILL_FX, "#,##0")
    style(wa.cell(row=r, column=8, value=f"=E{r}-G{r}"), F_FX, FILL_FX, "#,##0")
    style(wa.cell(row=r, column=9, value=ru), F_IN, FILL_IN, "0")
    style(wa.cell(row=r, column=10, value=0), F_IN, FILL_IN, "0")
    style(wa.cell(row=r, column=11, value=rec), F_IN, FILL_IN, "0")
    style(wa.cell(row=r, column=12, value=tem), F_IN, FILL_IN, "0")
    style(wa.cell(row=r, column=13, value=pw), F_IN, FILL_IN, "0.00")
    style(wa.cell(row=r, column=14, value=f"=800/K{r}"), F_FX, FILL_FX, "0.0")
    style(wa.cell(row=r, column=15, value=f"=H{r}*0.03*K{r}/100"), F_FX, FILL_FX, "0.0")
    style(wa.cell(row=r, column=16, value=f"=N{r}+H{r}/O{r}"), F_FX, FILL_FX, "0")
    style(wa.cell(row=r, column=17, value=f'=AVERAGEIFS(Kampfwert!$AF:$AF,Kampfwert!$B:$B,A{r},Kampfwert!$E:$E,"Signaturwaffe")'), F_LK, FILL_FX, "0")
    style(wa.cell(row=r, column=18, value=f'=AVERAGEIFS(Kampfwert!$AF:$AF,Kampfwert!$B:$B,A{r},Kampfwert!$E:$E,"Variante")'), F_LK, FILL_FX, "0")
    style(wa.cell(row=r, column=19, value=f'=_xlfn.MAXIFS(Kampfwert!$AN:$AN,Kampfwert!$B:$B,A{r})'), F_LK, FILL_FX, "0")
    style(wa.cell(row=r, column=20, value=f'=AVERAGEIFS(Kampfwert!$AH:$AH,Kampfwert!$B:$B,A{r},Kampfwert!$E:$E,"Signaturwaffe")'), F_LK, FILL_FX, "+0%;-0%;0%")
    tp = TYP_PASS[typ]
    ap = ARC_PASS[name]
    texts = [art, sig, var, tp[0], tp[1], ap[0], ap[1], verh, koerp, st, sw, bes]
    for k, v in enumerate(texts, start=21):
        style(wa.cell(row=r, column=k, value=v), F_TX, None, None, WRAP)
    wa.row_dimensions[r].height = 64
wa.freeze_panes = "B3"
last_arc_row = 2 + len(ARCS)
r = last_arc_row + 2
notes = [
    "Leben = Integrität × (1 − Schild-Anteil), abgerundet; Schild = Rest. Rüstung wirkt nur aufs Leben (gegen kinetisch), Shieldgate nur auf den Schild (gegen Energie); beide Deckel 50.",
    "Recovery: Verzögerung = 800 ÷ Recovery (s), Rate = 3 % der max. SP × Recovery ÷ 100 je s. Richtwert: Schild-Anteil 20 % → 65, 40 % → 100, 60 % → 200.",
    "Shieldgate hat derzeit kein ARC als Grundwert (0); es kommt nur aus Fähigkeiten (z. B. Abdichten +20).",
    "Kampfwert-Spalten kommen aus dem Blatt Kampfwert (100 = Durchschnitt aller 28 ARC-Waffen-Kombinationen).",
]
for t in notes:
    wa.cell(row=r, column=1, value=t).font = Font(name=FONT, italic=True, size=9)
    r += 1

# ---------------------------------------------------------------- Waffen-Daten
# Felder: waffe, arc, rolle, art, zustellung, form, reichweite, as, schaden, ziele, durchdr, element, elementwert,
#         puls, pulswert, cx, cy, cz, faeh, wirkung, f_schaden, f_treffer, team, selbst, kontrolle, sperr, wirk, notiz, status
#         V = Menge der Feldnamen, die Vorschlag (nicht abgenommen) sind
def wpn(**k):
    k.setdefault("V", set())
    k.setdefault("durchdr", 0)
    k.setdefault("element", "–")
    k.setdefault("elementwert", 0)
    k.setdefault("cx", None)
    k.setdefault("cy", None)
    k.setdefault("cz", None)
    k.setdefault("ziele", 1)
    k.setdefault("f_schaden", 0)
    k.setdefault("f_treffer", 1)
    k.setdefault("team", 0)
    k.setdefault("selbst", 0)
    k.setdefault("kontrolle", 0)
    k.setdefault("wirk", None)
    return k


WEAPONS = [
    # ---- Molok
    wpn(waffe="Stanzhammer", arc="Molok", rolle="Signaturwaffe", art="kinetisch", zustellung="Schlag", form="Einzelziel",
        reichweite=1, as_=40, schaden=25, puls="Combatpuls", pulswert=None, cx=10, cy=5, cz=100,
        faeh="Stanzschlag", wirkung="Einzelschlag aufs Ziel, kein Flächenschaden, keine Provokation; stößt das Ziel 1–1,5 Felder weg (Quelle für Kingx' Anspringen).",
        f_schaden=80, kontrolle=4, sperr=1.5,
        notiz="Schaden „für einen Tank genug“ und Stoßweite sind Platzhalter. Kontrolle 4 = Stoß auf ein Ziel.",
        V={"f_schaden"}),
    wpn(waffe="Abrissbirne", arc="Molok", rolle="Variante", art="kinetisch", zustellung="Schlag (Kugel an Kette)", form="Einzelziel",
        reichweite=1, as_=40, schaden=25, puls="Combatpuls", pulswert=None, cx=10, cy=5, cz=100,
        faeh="Rundumschwung (Name offen)", wirkung="Schaden rundum + Provokation (der frühere Stanzschlag).",
        f_schaden=40, f_treffer=2.5, kontrolle=6, sperr=1.5,
        notiz="Alter Stanzschlag: Radius 1,5, 40 Schaden je Gegner, Provokation 2 s. Normalangriff wie Stanzhammer angenommen; Puls wie Stanzhammer angenommen.",
        V={"as_", "schaden", "puls", "f_treffer"}),
    # ---- Kingx
    wpn(waffe="Trennschleifer", arc="Kingx", rolle="Signaturwaffe", art="kinetisch", zustellung="Schlag", form="Einzelziel",
        reichweite=1, as_=75, schaden=25, puls="Attackpuls", pulswert=3,
        faeh="Drehangriff", wirkung="Rundumschlag; wird stärker, je öfter er dasselbe Ziel hintereinander trifft (Serie je Ziel, nur Drehangriffe bauen sie auf).",
        f_schaden=30, f_treffer=2, sperr=0.4,
        notiz="Schaden je Gegner, Radius und Serien-Bonus offen; 30 je Gegner als Mittelwert inkl. Serie angenommen.",
        V={"f_schaden", "f_treffer"}),
    wpn(waffe="Poliermaschine", arc="Kingx", rolle="Variante", art="kinetisch", zustellung="Schlag (Polierknäuel)", form="Einzelziel",
        reichweite=1, as_=75, schaden=18, puls="Attackpuls", pulswert=3,
        faeh="Rundumschlag", wirkung="Rundumschlag, legt 1 Stapel Verwundbar an alle Getroffenen; kleine Reparatur je getroffenem Gegner. Eigener Schaden gedrosselt.",
        f_schaden=20, f_treffer=2, team=80, selbst=50, sperr=0.4,
        notiz="Team-Wirkung: 1 Verwundbar-Stapel ≈ 40 Mehrschaden je Ziel (10 % × ~100 Team-Schaden/s × 4 s). Reparatur 25 je Gegner (Platzhalter).",
        V={"schaden", "f_schaden", "f_treffer", "team", "selbst"}),
    # ---- Kaliber
    wpn(waffe="Bolzengewehr", arc="Kaliber", rolle="Signaturwaffe", art="kinetisch", zustellung="Kugel", form="Einzelziel",
        reichweite=7, as_=30, schaden=170, durchdr=20, puls="Attackpuls", pulswert=4,
        faeh="Präzisionsschuss", wirkung="Der nächste normale Angriff ist ein Volltreffer (+100 %); mit Zielerfassung beim ersten Schuss auf ein neues Ziel +200 %.",
        f_schaden=170, sperr=0.9,
        notiz="Fähigkeits-Schaden = Mehrschaden des Volltreffers (+100 % von 170)."),
    wpn(waffe="Repetiergewehr", arc="Kaliber", rolle="Variante", art="kinetisch", zustellung="Kugel", form="Einzelziel",
        reichweite=7, as_=60, schaden=85, durchdr=10, puls="Attackpuls", pulswert=6,
        faeh="Streufeuer", wirkung="Je ein Schuss schnell hintereinander auf jedes verschiedene Ziel in Reichweite; jeder Schuss auf ein anderes als das aktuelle Ziel ist ein Volltreffer.",
        f_schaden=140, f_treffer=3, sperr=0.9,
        notiz="Mehr Attackspeed, weniger Schaden je Schuss. Streufeuer: Ø 3 Ziele = 1 normaler Schuss aufs aktuelle Ziel (85) + 2 Volltreffer (je 170) = 425 → Ø 140 je Treffer.",
        V={"as_", "schaden", "durchdr", "f_schaden", "f_treffer"}),
    # ---- Hysterio
    wpn(waffe="Schneidlaser", arc="Hysterio", rolle="Signaturwaffe", art="Energie", zustellung="Laser (Aufbau 0,4 s), Energiekugel", form="Linie bis Reichweite",
        reichweite=5, as_=50, schaden=30, ziele=1.5, element="Feuer (Burnout)", elementwert=25, puls="Timepuls", pulswert=8,
        faeh="Dauerschnitt", wirkung="3 s Dauerstrahl in einer Linie durch alle Gegner bis zum Arenarand; alle 0,5 s 40 Schaden je Gegner (240 je Ziel); jeder Tick legt Feuer-Belastung an.",
        f_schaden=240, f_treffer=2, sperr=3.0,
        notiz="Ø Ziele Normalangriff 1,5 und Fähigkeit 2 sind Schätzungen der Aufstellung.",
        V={"ziele", "f_treffer"}),
    wpn(waffe="Plasmabrenner", arc="Hysterio", rolle="Variante", art="Energie", zustellung="Kegel", form="Kegel ca. 3 Felder",
        reichweite=3, as_=50, schaden=25, ziele=2, element="Feuer (Burnout)", elementwert=20, puls="Timepuls", pulswert=8,
        faeh="Brennfächer", wirkung="Breiter, schwenkender Schnitt über den Kegel.",
        f_schaden=180, f_treffer=2.5, sperr=3.0,
        notiz="Werte offen; Vorschlag: 6 Ticks × 30 je Ziel. Steht näher an der Front.",
        V={"as_", "schaden", "ziele", "elementwert", "f_schaden", "f_treffer", "puls", "pulswert"}),
    # ---- Trombus
    wpn(waffe="Photonenpistole", arc="Trombus", rolle="Signaturwaffe", art="Energie", zustellung="Bolzen", form="Einzelziel",
        reichweite=3, as_=100, schaden=30, puls="Timepuls", pulswert=10,
        faeh="Abdichten", wirkung="Verbündeter mit der geringsten Integrität (auch Trombus) erhält 180 Schildgabe und 4 s +20 Shieldgate.",
        team=210, sperr=1.2,
        notiz="Team-Wirkung: 180 Schildgabe + ca. 30 Wert für 4 s Shieldgate."),
    wpn(waffe="Phasenschweißer", arc="Trombus", rolle="Variante", art="Energie", zustellung="Strahl (Schweißer)", form="Einzelziel",
        reichweite=3, as_=80, schaden=30, puls="Timepuls", pulswert=10,
        faeh="Funkenschirm", wirkung="Kleiner Schild auf alle Verbündeten um ihn herum und 4 s mehr Lauftempo.",
        team=260, f_treffer=1, sperr=1.2,
        notiz="Offen: Schildmenge, Radius, Tempo-Bonus, Trombus selbst? Vorschlag: 80 Schild je Verbündeten, Radius 2,5, Ø 3 Verbündete, +20 % Tempo (≈ 20 Wert). Simulator: Schild je Verbündeten = (Team-Wirkung − 20) ÷ 3.",
        V={"as_", "schaden", "team", "puls", "pulswert"}),
    # ---- Rotor
    wpn(waffe="Schwungrad", arc="Rotor", rolle="Signaturwaffe", art="kinetisch", zustellung="Schlag (Nahkampf)", form="Einzelziel",
        reichweite=1, as_=100, schaden=30, puls="Attackpuls", pulswert=6,
        faeh="Zentrifugalschlag", wirkung="Schlägt einmal zu und legt 1 Stapel Verwundbar an.",
        f_schaden=60, team=40, sperr=0.4,
        notiz="Übrige Werte offen (Nutzer). Vorschlag an Support-Schablone (30 Schaden/s).",
        V={"as_", "schaden", "f_schaden", "team"}),
    wpn(waffe="Klingenrad", arc="Rotor", rolle="Variante", art="kinetisch", zustellung="Schlag (Nahkampf)", form="Einzelziel",
        reichweite=1, as_=100, schaden=25, puls="Attackpuls", pulswert=6,
        faeh="Verwundumschlag", wirkung="Dreht das Klingenrad einmal um sich herum, trifft alle Gegner im Umkreis und legt bei jedem einmal Leakage an.",
        f_schaden=45, f_treffer=2, sperr=0.4,
        notiz="Vorschlag: 30 Schaden je Gegner + Leakage (50 % des Rohschadens) = 45 je Gegner, Ø 2 Gegner.",
        V={"as_", "schaden", "f_schaden", "f_treffer"}),
    # ---- Saboto
    wpn(waffe="Sperrnieter", arc="Saboto", rolle="Signaturwaffe", art="kinetisch", zustellung="Bolzen", form="Einzelziel",
        reichweite=3, as_=100, schaden=30, puls="Attackpuls", pulswert=5,
        faeh="Lockout", wirkung="Einzelziel: Reparaturblockade + 1 Stapel Verwundbar.",
        f_schaden=40, team=160, kontrolle=2, sperr=0.6,
        notiz="Team-Wirkung: verhinderte Reparatur ca. 120 (4 s Blockade) + Verwundbar 40. Schadens- und Dauerwerte offen (Excel, Nutzer).",
        V={"as_", "schaden", "f_schaden", "team", "sperr"}),
    wpn(waffe="Störsender", arc="Saboto", rolle="Variante", art="kinetisch", zustellung="Bolzen", form="Einzelziel",
        reichweite=3, as_=80, schaden=30, puls="Timepuls", pulswert=8,
        faeh="Funkstille", wirkung="Fläche Radius 2: kürzere Reparaturblockade auf alle Gegner darin.",
        f_treffer=2.5, team=125, kontrolle=2, sperr=0.6,
        notiz="Vorschlag: Blockade 2,5 s, Ø 2,5 Gegner, ≈ 20 verhinderte Reparatur/s je Gegner.",
        V={"as_", "schaden", "f_treffer", "team", "sperr"}),
    # ---- Baobab
    wpn(waffe="Blattschild", arc="Baobab", rolle="Signaturwaffe", art="Energie", zustellung="Schlag", form="Einzelziel",
        reichweite=1, as_=40, schaden=25, puls="Timepuls", pulswert=10,
        faeh="Wurzeln schlagen", wirkung="Provoziert Gegner im Radius 1,5 für die Dauer; Blockhaltung (nicht verschiebbar, greift nicht an); speichert 50 % des erlittenen Schadens und repariert sich danach um diesen Wert (Omnireparatur).",
        selbst=120, kontrolle=6, sperr=4.0, wirk=4.0,
        notiz="Dauer Platzhalter 4 s. Selbst-Erhalt: ca. 60 erlittener Schaden/s × 4 s × 50 %.",
        V={"selbst"}),
    wpn(waffe="Dornenschild", arc="Baobab", rolle="Variante", art="Energie", zustellung="Schlag", form="Einzelziel",
        reichweite=1, as_=40, schaden=25, puls="Timepuls", pulswert=10,
        faeh="Dornenschild", wirkung="Provokation Radius 1,5, gleiche Blockhaltung; jeder Angreifer bekommt am Ende 50 % des Schadens zurück, den er Baobab zugefügt hat (inkl. umgeleiteter Angriffe). Keine Selbstreparatur.",
        f_schaden=40, f_treffer=3, kontrolle=6, sperr=4.0, wirk=4.0,
        notiz="Rückwurf: ca. 240 erlittener Schaden × 50 % auf Ø 3 Angreifer verteilt. Normalangriff wie Blattschild angenommen.",
        V={"as_", "schaden", "f_schaden", "f_treffer"}),
    # ---- Tendril
    wpn(waffe="Rankenhaken", arc="Tendril", rolle="Signaturwaffe", art="kinetisch", zustellung="Schlag", form="Einzelziel",
        reichweite=2, as_=50, schaden=20, puls="Attackpuls", pulswert=4,
        faeh="Einholen", wirkung="Zieht den gefährlichsten gegnerischen Nahkämpfer (sonst gefährlichsten Gegner) bis zu 3 Felder heran und provoziert ihn 3 s.",
        f_schaden=30, kontrolle=7, sperr=1.3,
        notiz="Schaden der Fähigkeit offen (Vorschlag 30). Kontrolle 7 = Ziehen + Provokation; Festhalten zählt bei der ARC-Passive.",
        V={"f_schaden"}),
    wpn(waffe="Dornenpeitsche", arc="Tendril", rolle="Variante", art="kinetisch", zustellung="Schlag (Peitsche)", form="Einzelziel",
        reichweite=2, as_=50, schaden=20, puls="Attackpuls", pulswert=4,
        faeh="Dornenpeitsche (Name offen)", wirkung="Trifft alle Gegner in 3 Feldern und legt Verwundbar an; kein Ziehen, keine Provokation.",
        f_schaden=20, f_treffer=3, team=120, kontrolle=2, sperr=1.3,
        notiz="Ø 3 Gegner, je 1 Verwundbar-Stapel ≈ 40 Mehrschaden. Normalangriff wie Rankenhaken angenommen.",
        V={"as_", "schaden", "f_schaden", "f_treffer", "team"}),
    # ---- Zenith
    wpn(waffe="Sonnenstrahl", arc="Zenith", rolle="Signaturwaffe", art="Energie", zustellung="Strahl", form="Einzelziel",
        reichweite=5, as_=150, schaden=25, element="Feuer (Burnout)", elementwert=15, puls="Timepuls", pulswert=10,
        faeh="Brennpunkt", wirkung="Sofort voll aufgeheizt (+40 %) und 3 s +50 % Attackspeed.",
        f_schaden=75, sperr=0.55, wirk=3.0,
        notiz="Fähigkeits-Schaden = Mehrschaden im 3-s-Fenster (+50 % Attackspeed, sofort aufgeheizt) ≈ 75.",
        V={"f_schaden"}),
    wpn(waffe="Brennglas", arc="Zenith", rolle="Variante", art="Energie", zustellung="Strahl (schwer)", form="Einzelziel",
        reichweite=5, as_=60, schaden=60, element="Feuer (Burnout)", elementwert=25, puls="Timepuls", pulswert=10,
        faeh="Sonnenschlag", wirkung="Verbraucht das ganze Aufheizen für einen schweren Strahl (bis ca. ×3 bei +40 %) auf das Ziel mit der wenigsten Integrität in Reichweite; danach Aufheizen 0. Aufheizen bleibt beim Zielwechsel.",
        f_schaden=180, sperr=0.55,
        notiz="Langsamer, schwerer Normalangriff. Sonnenschlag ≈ 3 × 60.",
        V={"as_", "schaden", "elementwert", "f_schaden"}),
    # ---- Flare
    wpn(waffe="Lichtbogenwerfer", arc="Flare", rolle="Signaturwaffe", art="Energie", zustellung="Bolzen", form="Einzelziel",
        reichweite=5, as_=60, schaden=30, element="Elektro (Overload)", elementwert=0, puls="Attackpuls", pulswert=4,
        faeh="Sonnenkette", wirkung="Blitz mit 80 Schaden, springt 2-mal (+1 je Gegner mit Status, max. +3), Sprungweite 2, jedes Ziel einmal. Erstes Ziel 100 Elektro-Belastung, weitere 40 (Aufladung).",
        f_schaden=80, f_treffer=3.5, kontrolle=1, sperr=1.0,
        notiz="Element nur über die Fähigkeit (Normalangriff ohne Elementarwert). Ø 3,5 Treffer = 3 + ½ Statussprung.",
        V={"f_treffer"}),
    wpn(waffe="Erdungsstab", arc="Flare", rolle="Variante", art="Energie", zustellung="Bolzen", form="Einzelziel",
        reichweite=5, as_=60, schaden=30, element="Terra", elementwert=0, puls="Attackpuls", pulswert=4,
        faeh="Sonnenkette (Terra)", wirkung="Wie Sonnenkette, aber Element Terra: erstes Ziel 100 Terra-Belastung (= 1 Terra-Stapel), weitere 40.",
        f_schaden=80, f_treffer=3.5, kontrolle=3, sperr=1.0,
        notiz="Terra-Beben mit Erschütterung (½ Feld Stoß) → Quelle für Kingx' Anspringen.",
        V={"f_treffer"}),
    # ---- Chlora
    wpn(waffe="Samenschleuder", arc="Chlora", rolle="Signaturwaffe", art="kinetisch", zustellung="Blütenwaffe", form="Einzelziel",
        reichweite=2, as_=100, schaden=30, puls="Timepuls", pulswert=5,
        faeh="Aussaat", wirkung="Samen keimen im Umkreis und geben Regeneration in der Fläche (Leben über Zeit); viel Reparatur insgesamt.",
        team=240, f_treffer=1, sperr=1.0,
        notiz="Übrige Werte offen (Nutzer). Vorschlag: 20 Leben/s × 4 s je Verbündeten, Radius 2, Ø 3 Verbündete (12.12.2026: von 25 gesenkt). Simulator: Regeneration je s = Team-Wirkung ÷ 12.",
        V={"as_", "schaden", "team"}),
    wpn(waffe="Kapselwerfer", arc="Chlora", rolle="Variante", art="kinetisch", zustellung="Blütenwaffe (Kapsel)", form="Einzelziel",
        reichweite=2, as_=100, schaden=30, puls="Timepuls", pulswert=5,
        faeh="Aufplatzen", wirkung="Samenkapsel platzt: Burst-Heilung in der Fläche, sofort; insgesamt etwas weniger als die Regeneration.",
        team=200, sperr=1.0,
        notiz="Vorschlag: 80 sofort je Verbündeten, Radius 1,5, Ø 2,5 Verbündete. Simulator: Heilung je Verbündeten = Team-Wirkung ÷ 2,5.",
        V={"as_", "schaden", "team"}),
    # ---- Bloom
    wpn(waffe="Pollenwerfer", arc="Bloom", rolle="Signaturwaffe", art="kinetisch", zustellung="Bolzen (Bogen)", form="Einzelziel",
        reichweite=3, as_=100, schaden=25, puls="Timepuls", pulswert=10,
        faeh="Verwelken", wirkung="Schaden an einem Gegner, nimmt ihm 50 % seines Pulses (aufgerundet) und legt 4 s Reparaturblockade an.",
        f_schaden=60, team=120, kontrolle=5, sperr=0.8,
        notiz="Schaden offen (Vorschlag 60). Team-Wirkung = verhinderte Reparatur durch die Blockade.",
        V={"f_schaden", "team"}),
    wpn(waffe="Knollenmörser", arc="Bloom", rolle="Variante", art="kinetisch", zustellung="Mörser", form="Fläche Radius 1",
        reichweite=3, as_=60, schaden=30, ziele=1.5, puls="Timepuls", pulswert=10,
        faeh="Pulsieren", wirkung="Verbündete im Radius 5 (nicht Bloom) erhalten 50 % Puls und 5 s +50 % Power (additiv zum Power-Faktor); Bloom selbst 25 % Puls und +25 % Power (Teamgeist).",
        team=400, sperr=0.8,
        notiz="Übrige Werte offen. Team-Wirkung grob: Ø 4 Verbündete × (halbe Fähigkeit ≈ 60 + 5 s × 50 % Power × ~40 Schaden/s ÷ 2).",
        V={"as_", "schaden", "ziele", "team"}),
    # ---- Distolio
    wpn(waffe="Saugdorn", arc="Distolio", rolle="Signaturwaffe", art="Energie", zustellung="Bolzen (Dorn)", form="Einzelziel",
        reichweite=3, as_=80, schaden=30, puls="Attackpuls", pulswert=5,
        faeh="Befall", wirkung="Einzelziel: EMP (Abzug 50 % der max. SP oder 50, dann 7 s Schild aus: keine Regeneration, keine Schildgabe).",
        f_schaden=30, team=200, kontrolle=3, sperr=0.6,
        notiz="Team-Wirkung: erster EMP ca. 350 SP Abzug am Ziel mit dem meisten Schild, danach vor allem verhinderte Schildgabe/Regeneration (am leeren Schild zieht ein neuer EMP kaum ab) → Ø ca. 200. Schadenswerte offen.",
        V={"as_", "schaden", "f_schaden", "team", "sperr"}),
    wpn(waffe="Sporenwolke", arc="Distolio", rolle="Variante", art="Energie", zustellung="Wolke", form="Einzelziel",
        reichweite=3, as_=80, schaden=30, puls="Timepuls", pulswert=8,
        faeh="Mehltau", wirkung="Fläche Radius 2: entfernt bei allen Gegnern einmalig alle zeitlich begrenzten Buffs (Auren, Passiven, Schild bleiben).",
        f_treffer=2.5, team=125, kontrolle=3, sperr=0.6,
        notiz="Wert hängt stark vom Gegner ab (gegen Bloom/Trombus hoch, sonst gering). Vorschlag ≈ 50 je Gegner.",
        V={"as_", "schaden", "f_treffer", "team", "sperr"}),
]
ARC_INFO = {a[0]: a for a in ARCS}
WEAPONS.sort(key=lambda w: (CLASS_ORDER[ARC_INFO[w["arc"]][2]], ARC_INFO[w["arc"]][1] != "Factory 10",
                            [a[0] for a in ARCS_SORTED].index(w["arc"]), w["rolle"] != "Signaturwaffe"))

# ---------------------------------------------------------------- Blatt Waffen
ww = wb.create_sheet("Waffen", 1)
wcols = [("Waffe", 15), ("ARC", 10), ("Klasse", 10), ("Typ", 10), ("Fraktion", 10), ("Rolle", 11),
         ("Schadensart", 10), ("Zustellung", 14), ("Form", 12), ("Reichweite (Felder)", 9), ("Attackspeed (Angriffe/100 s)", 10),
         ("Schaden je Treffer (Werteblatt)", 10), ("Ø Ziele je Angriff", 8), ("Durchdringung", 9), ("Element", 13), ("Elementarwert je Treffer", 9),
         ("Puls-Typ", 11), ("Puls-Wert (Attackpuls N / Timepuls s)", 11), ("Combatpuls x (eigener Treffer)", 9), ("Combatpuls y (erlittener Treffer)", 9), ("Combatpuls z (Schwelle)", 9),
         ("Fähigkeit", 16), ("Wirkung der Fähigkeit", 50), ("Fähigkeit: Schaden je Treffer (Werteblatt)", 11), ("Fähigkeit: Ø Treffer", 9),
         ("Fähigkeit: Team-Wirkung je Einsatz", 11), ("Fähigkeit: Selbst-Erhalt je Einsatz", 11), ("Fähigkeit: Kontrolle (0–10)", 10),
         ("Sperrzeit (s, kein Angriff)", 9), ("Wirkdauer (s, Timepuls wartet)", 9), ("Herleitung / Notiz", 50),
         ("Power (ARC)", 8), ("Angriffe je s", 8), ("Schaden je Treffer im Spiel", 9), ("Fähigkeit ca. alle (s)", 9),
         ("Normalangriff Schaden/s (Spiel)", 11), ("Fähigkeit Schaden/s (Spiel)", 11), ("Waffe gesamt Schaden/s (ohne Passiven)", 11),
         ("Elementarbelastung je s", 10), ("Vorschläge in dieser Zeile", 10)]
header(ww, [("Text", 9), ("Angriff", 7), ("Puls", 5), ("Fähigkeit", 10), ("Berechnet", 9)], wcols)
FIELDS = {"reichweite": 10, "as_": 11, "schaden": 12, "ziele": 13, "durchdr": 14, "element": 15, "elementwert": 16,
          "puls": 17, "pulswert": 18, "cx": 19, "cy": 20, "cz": 21, "faeh": 22, "wirkung": 23, "f_schaden": 24,
          "f_treffer": 25, "team": 26, "selbst": 27, "kontrolle": 28, "sperr": 29, "wirk": 30, "notiz": 31}
FMT = {"reichweite": "0.0", "as_": "0", "schaden": "0", "ziele": "0.0", "durchdr": "0", "elementwert": "0", "pulswert": "0",
       "cx": "0", "cy": "0", "cz": "0", "f_schaden": "0", "f_treffer": "0.0", "team": "0", "selbst": "0", "kontrolle": "0",
       "sperr": "0.00", "wirk": "0.00"}
NUM_W = len(WEAPONS)
for i, w in enumerate(WEAPONS):
    r = 3 + i
    w["row"] = r
    info = ARC_INFO[w["arc"]]
    kl = info[2]
    cf = PatternFill("solid", fgColor=CLASS_FILL[kl])
    style(ww.cell(row=r, column=1, value=w["waffe"]), F_GR, cf)
    style(ww.cell(row=r, column=2, value=w["arc"]), F_TX, cf)
    style(ww.cell(row=r, column=3, value=f"=INDEX(ARCs!$C:$C,MATCH(B{r},ARCs!$A:$A,0))"), F_LK, cf)
    style(ww.cell(row=r, column=4, value=f"=INDEX(ARCs!$D:$D,MATCH(B{r},ARCs!$A:$A,0))"), F_LK, cf)
    style(ww.cell(row=r, column=5, value=f"=INDEX(ARCs!$B:$B,MATCH(B{r},ARCs!$A:$A,0))"), F_LK, cf)
    style(ww.cell(row=r, column=6, value=w["rolle"]), F_TX, cf)
    style(ww.cell(row=r, column=7, value=w["art"]), F_IN, FILL_IN)
    style(ww.cell(row=r, column=8, value=w["zustellung"]), F_IN, FILL_IN, align=WRAP)
    style(ww.cell(row=r, column=9, value=w["form"]), F_IN, FILL_IN, align=WRAP)
    if w["wirk"] is None:
        w["wirk"] = w["sperr"]
    for key, col in FIELDS.items():
        k = "as_" if key == "as_" else key
        v = w.get(k)
        if key == "pulswert" and w["puls"] == "Combatpuls":
            v = None
        if key in ("cx", "cy", "cz") and w["puls"] != "Combatpuls":
            v = None
        c = ww.cell(row=r, column=col, value=v)
        if key in ("notiz", "wirkung"):
            style(c, F_TX, None, None, WRAP)
            continue
        if key == "faeh":
            style(c, F_GR, PatternFill("solid", fgColor="C8E6C9"), None, WRAP)
            continue
        is_v = key in w["V"]
        style(c, F_IN, FILL_VS if is_v else FILL_IN, FMT.get(key), WRAP if isinstance(v, str) else None)
        if is_v:
            offene.append(("Waffen", f"{L(col)}{r}", f"{w['waffe']} ({w['arc']}): {wcols[col-1][0]}", v))
    # Berechnet
    fx = [
        (32, f"=INDEX(ARCs!$M:$M,MATCH(B{r},ARCs!$A:$A,0))", "0.00"),
        (33, f"=K{r}/100", "0.00"),
        (34, f"=L{r}*{P_FAKTOR}", "0"),
        (35, f'=IF(Q{r}="Attackpuls",R{r}/AG{r}+AC{r},IF(Q{r}="Timepuls",R{r}+MAX(AC{r},AD{r}),'
             f'IF(Q{r}="Combatpuls",U{r}/(S{r}*AG{r}*M{r}+T{r}*INDEX({RECV_VALS},MATCH(C{r},{RECV_KEYS},0)))+AC{r},"")))', "0.0"),
        (36, f"=AH{r}*AF{r}*AG{r}*M{r}*(1-AC{r}/AI{r})", "0.0"),
        (37, f"=X{r}*{P_FAKTOR}*AF{r}*Y{r}/AI{r}", "0.0"),
        (38, f"=AJ{r}+AK{r}", "0.0"),
        (39, f"=P{r}*AG{r}*M{r}", "0.0"),
        (40, None, "0"),
    ]
    for col, f, fmt in fx:
        if col == 40:
            f = len(w["V"])
            style(ww.cell(row=r, column=col, value=f), F_TX, FILL_FX, fmt)
            continue
        style(ww.cell(row=r, column=col, value=f), F_LK if col == 32 else F_FX, FILL_FX, fmt)
    ww.row_dimensions[r].height = 66
ww.freeze_panes = "C3"
ww.auto_filter.ref = f"A2:{L(len(wcols))}{2 + NUM_W}"
r = 3 + NUM_W + 1
for t in [
    "Gelb = abgenommener Wert (Werteblatt). Orange = Vorschlag von Claude, weil das Werteblatt hier noch keinen Wert hat; bitte prüfen und überschreiben (Liste: Blatt „Offene Werte“).",
    "Schaden im Spiel = Werteblatt-Schaden × Schadensfaktor 1,8 (bis 11.12.2026: 1,2) × Power. Attackspeed 100 = 1 Angriff je Sekunde (Obergrenze 300).",
    "Fähigkeit ca. alle: Attackpuls = N ÷ Angriffe/s + Sperrzeit · Timepuls = Intervall + max(Sperrzeit, Wirkdauer) (Timepuls läuft erst nach der Fähigkeit) · Combatpuls = z ÷ (x × eigene Treffer/s + y × erlittene Treffer/s) + Sperrzeit. Ohne Auren, Puls-Ladung und Blutrausch.",
    "Normalangriff Schaden/s rechnet die Sperrzeit der Fähigkeit heraus (in der Zeit greift der ARC nicht an).",
    "Fähigkeit: Schaden je Treffer = Mehrschaden gegenüber einem Normalangriff, wo die Fähigkeit nur verstärkt (Präzisionsschuss, Brennpunkt).",
    "Team-Wirkung je Einsatz = Reparatur, Schildgabe oder Wert eines Buffs/Debuffs in Schadenspunkten (Schätzung, Herleitung in der Notiz). 1 Stapel Verwundbar ≈ 40 je Ziel.",
    "Kontrolle (0–10): 1–2 = leichter Effekt auf ein Ziel, 4 = Stoß/Zug auf ein Ziel, 6–7 = Provokation bzw. Ziehen + Provokation, Fläche höher.",
]:
    ww.cell(row=r, column=1, value=t).font = Font(name=FONT, italic=True, size=9)
    r += 1

# ---------------------------------------------------------------- Blatt Passiven
wp = wb.create_sheet("Passiven", 2)
pcols = [("Ebene", 9), ("Gilt für (Typ bzw. ARC)", 12), ("ARCs", 14), ("Passive", 18), ("Wirkung", 55), ("Stand", 14),
         ("Schaden-Bonus Normalangriff", 10), ("Schaden-Bonus Fähigkeit", 10), ("Zusatz-Schaden/s", 9), ("Zähigkeit-Bonus", 9),
         ("Team-Wirkung/s", 9), ("Team-Bonus (auf Fähigkeits-Heilung)", 10), ("Kontrolle (0–10)", 9), ("Ø Auslastung", 9),
         ("Ø Schaden Normal", 9), ("Ø Schaden Fähigkeit", 9), ("Ø Zusatz-Schaden/s", 9), ("Ø Zähigkeit", 9), ("Ø Team/s", 9), ("Ø Team-Bonus", 9), ("Ø Kontrolle", 9),
         ("Herleitung der Schätzung", 60)]
header(wp, [("Text", 6), ("Max-Wirkung (Potenzial)", 7), ("Ø Auslastung", 1), ("Ø Wirkung (für Kampfwert)", 7), ("Text", 1)], pcols)
# Werte: (dmgN, dmgF, zus, zaeh, team, teamB, kontr, ausl, herleitung, stand, V-Liste)
PASS_VAL = {
    "Bulwark": (0, 0, 0, .82, 0, 0, 0, .45, "Volle Verhärtung 45 % Reduktion = 1/(1−0,45) → +82 % effektive Integrität. Im Schnitt knapp halb aufgebaut (zerfällt nach 2 s ohne Treffer).", "FEST"),
    "Berserker": (1.56, 1.56, 0, 0, 0, 0, 0, .30, "Max. +60 % Schaden × +60 % Angriffstempo = ×2,56. Wirkt erst bei niedrigem Leben, Ø ca. 30 %.", "FEST, Auslegung offen"),
    "Sniper": (1.0, 0, 0, 0, 0, 0, 0, .20, "Volltreffer = +100 % auf einen Schuss; Zielwechsel etwa jeder 5. Schuss → Ø 20 %.", "FEST"),
    "Lancer": (.40, .40, 0, 0, 0, 0, 0, .40, "Max. +40 % bei 5 Zielen in der Linie; Ø ca. 2–3 Ziele → 40 % Auslastung.", "FEST"),
    "Sustainer": (0, 0, 0, 0, 0, 0, 0, 1.0, "Wird im Kampfwert direkt gerechnet: Anteil der Angriffe als Heilschuss (Blatt Gewichtung) × halber Rohschaden → Team-Wirkung statt Schaden.", "FEST"),
    "Enhancer": (.10, .10, 0, 0, 0, 0, 0, .70, "Er erhält 50 % seiner Buffs selbst. Rotor: +7,5 % Attackspeed extra; Bloom: Puls/Power-Anteil. Grob +10 % eigener Schaden.", "FEST"),
    "Suppressor": (0, 0, 0, 0, 10, 0, 2, .40, "Debuffs springen beim Tod weiter: verlängert Blockade/EMP auf ein weiteres Ziel. Nur wenn ein Ziel mit Debuff stirbt (Ø 40 %).", "FEST"),
    "Bastion": (0, 0, 0, -.15, 30, 0, 1, .50, "25 % des Schadens an Verbündeten im Radius → Schutz ≈ 30/s bei vollem Druck; er selbst nimmt dafür mehr (−15 % Zähigkeit).", "FEST"),
    "Warden": (0, 0, 0, 0, 8, 0, 1, .60, "Partner +20 % Schaden auf Ziele, die den Warden angreifen: 20 % × ~40 Schaden/s Partner = 8/s.", "FEST"),
    "Heliostat": (.40, .40, 0, 0, 0, 0, 0, .65, "Max. +40 % nach 8 s auf demselben Ziel; verliert es bei Zielwechsel. Ø ca. 65 %.", "FEST"),
    "Conduit": (0, .50, 0, 0, 0, 0, 0, .40, "+1 Sprung je Gegner mit Status (max. +3) → bis +50 % Fähigkeitsschaden zusätzlich zu den Ø Treffern der Waffe.", "FEST"),
    "Molok": (.25, .25, 0, 0, 10, 0, 0, .45, "+25 % kinetischer Schaden bei voller Verhärtung (an Verhärtung gekoppelt, Ø 45 %); nächster Verbündeter ebenso: 25 % × ~40 Schaden/s = 10/s.", "FEST, Werte Platzhalter"),
    "Kingx": (0, 0, 0, .05, 0, 0, 3, .50, "Anspringen: Mobilität/Taktik 3 Punkte (braucht Stoß/Zug im Team). Zähigkeit: Sustain bei Kill-Beteiligung minus Selbstschaden je Sprung ≈ +5 %.", "FEST, Werte Platzhalter"),
    "Kaliber": (1.60, 0, 0, 0, 0, 0, 0, .50, "3 Stapel: +30 % Schaden und +30 Attackspeed (fest; bei Grund 30 = doppeltes Tempo) → ×1,3 × 2 = +160 %. Bewegung löscht alles, Ø 50 %. Achtung: fester AS-Bonus wirkt beim Repetiergewehr (60) nur halb so stark – hier vereinfacht gleich.", "FEST, Werte Platzhalter"),
    "Hysterio": (0, 0, 0, 0, 12, 0, 2, .60, "6 Ticks Dauerschnitt = 6 Korrosion (−30 Rüstung) auf Ø 2 Zielen; das kinetische Team macht dort ~30 % mehr (≈ 12/s).", "FEST, Werte Platzhalter"),
    "Trombus": (0, 0, 0, 0, 0, .50, 0, .40, "Bis +50 % Schildgabe bei Integrität 0 %; Ziele liegen meist zwischen 20 und 50 % → Ø 40 %.", "FEST, Werte Platzhalter"),
    "Rotor": (.15, .15, 0, 0, 12, 0, 0, .80, "+15 % Attackspeed auf sich (Teamgeist-Anteil beim Typ) und Ø 2 Verbündete im Radius 2,5: 15 % × 2 × ~40 Schaden/s = 12/s. Radius klein → Ø 80 %.", "FEST, Name offen"),
    "Saboto": (0, 0, 0, 0, 0, 0, 3, .50, "Puls der blockierten Gegner −30 % Ladetempo; wirkt nur, solange die Blockade liegt.", "FEST, Wert Platzhalter"),
    "Baobab": (0, 0, 0, 0, 25, 0, 2, .35, "Alle normalen Angriffe auf Verbündete im Radius 3 gehen auf ihn, aber nur während der Fähigkeit (≈ 4 von 14 s).", "FEST"),
    "Tendril": (0, 0, 0, 0, 0, 0, 5, .60, "3 s Puls-Stillstand je Fähigkeitstreffer (Rankenhaken 1 Ziel, Dornenpeitsche bis zu alle in 3 Feldern).", "FEST, Werte Platzhalter"),
    "Zenith": (.05, .05, 0, 0, 3, 0, 2, .60, "Doppelte Feuer-Belastung bei voller Hitze → Burnout öfter (blockiert Schildregeneration), Synergie mit Flare.", "FEST"),
    "Flare": (0, .30, 0, 0, 0, 0, 2, .70, "+40 Belastung je Kettentreffer → mehr Status, längere Ketten (Leitung), Overload/Terra öfter.", "FEST, Werte Platzhalter"),
    "Chlora": (0, 0, 0, 0, 0, .33, 0, 1.0, "Jeder dritte Fähigkeitseinsatz doppelt = Ø +33 % Fähigkeits-Heilung, immer aktiv.", "FEST"),
    "Bloom": (0, .15, 0, 0, 10, 0, 1, .80, "Alle 6 s Puls-Ladung im Radius 3 für sich und Verbündete → Fähigkeiten ca. 15 % öfter; Team ≈ 10/s.", "FEST, Name offen"),
    "Distolio": (0, 0, 10, 0, 0, 0, 1, .80, "Knospe je auslaufendem Debuff: Vorschlag 40 Schaden in Radius 1 (Ø 1,5 Ziele) etwa alle 6 s ≈ 10/s + Terra-Belastung.", "FEST, Schaden offen"),
}
PASS_VS = {"Distolio": {"zus"}}
prow = 3
PASS_FIRST = prow
for typ, (nm, wi) in TYP_PASS.items():
    arcs = ", ".join(a[0] for a in ARCS if a[3] == typ)
    PASS_VAL[typ]
    rows = [("Typ-Passive", typ, arcs, nm, wi, typ)]
    for ebene, key, arcsx, nm_, wi_, vk in rows:
        pass
    vk = typ
    vals = PASS_VAL[vk]
    for k, v in enumerate(["Typ-Passive", typ, arcs, nm, wi, vals[9]], start=1):
        style(wp.cell(row=prow, column=k, value=v), F_GR if k == 4 else F_TX, PatternFill("solid", fgColor="ECEFF1"), None, WRAP)
    for k in range(8):
        v = vals[k]
        fmt = "0" if k in (2, 4, 6) else "0%"
        style(wp.cell(row=prow, column=7 + k, value=v), F_IN, FILL_IN, fmt)
    for k in range(7):
        src = L(7 + k)
        fmt = "0.0" if k in (2, 4, 6) else "0%"
        style(wp.cell(row=prow, column=15 + k, value=f"={src}{prow}*$N{prow}"), F_FX, FILL_FX, fmt)
    style(wp.cell(row=prow, column=22, value=vals[8]), F_TX, None, None, WRAP)
    wp.row_dimensions[prow].height = 60
    prow += 1
prow += 1
for a in ARCS_SORTED:
    name = a[0]
    nm, wi = ARC_PASS[name]
    vals = PASS_VAL[name]
    for k, v in enumerate(["ARC-Passive", name, name, nm, wi, vals[9]], start=1):
        style(wp.cell(row=prow, column=k, value=v), F_GR if k == 4 else F_TX, PatternFill("solid", fgColor=CLASS_FILL[a[2]]), None, WRAP)
    keys = ["dmgN", "dmgF", "zus", "zaeh", "team", "teamB", "kontr", "ausl"]
    for k in range(8):
        v = vals[k]
        fmt = "0" if k in (2, 4, 6) else "0%"
        is_v = keys[k] in PASS_VS.get(name, set())
        style(wp.cell(row=prow, column=7 + k, value=v), F_IN, FILL_VS if is_v else FILL_IN, fmt)
        if is_v:
            offene.append(("Passiven", f"{L(7+k)}{prow}", f"{nm} ({name}): {pcols[6+k][0]}", v))
    for k in range(7):
        src = L(7 + k)
        fmt = "0.0" if k in (2, 4, 6) else "0%"
        style(wp.cell(row=prow, column=15 + k, value=f"={src}{prow}*$N{prow}"), F_FX, FILL_FX, fmt)
    style(wp.cell(row=prow, column=22, value=vals[8]), F_TX, None, None, WRAP)
    wp.row_dimensions[prow].height = 60
    prow += 1
PASS_LAST = prow - 1
wp.freeze_panes = "E3"
r = prow + 1
for t in [
    "Die Passiven-Werte (Spalten G–N) sind Schätzungen von Claude, keine Spielwerte. Sie übersetzen jede Passive in die Teilwerte des Kampfwerts. Max-Wirkung = Potenzial unter idealen Bedingungen; Ø Auslastung = wie oft bzw. wie stark sie im Schnitt greift.",
    "Schaden-Bonus und Zähigkeit-Bonus als Prozent; Zusatz-Schaden/s und Team-Wirkung/s in Schadenspunkten je Sekunde; Kontrolle in Punkten (0–10).",
    "Der Kampfwert zählt pro ARC-Waffen-Kombination Typ-Passive + ARC-Passive zusammen (Spalte „Gilt für“ = Typ bzw. ARC-Name).",
]:
    wp.cell(row=r, column=1, value=t).font = Font(name=FONT, italic=True, size=9)
    r += 1
PKEY = f"Passiven!$B${PASS_FIRST}:$B${PASS_LAST}"


def pcol(c):
    return f"Passiven!${c}${PASS_FIRST}:${c}${PASS_LAST}"


# ---------------------------------------------------------------- Blatt Kampfwert
wk = wb.create_sheet("Kampfwert", 3)
kcols = [("Waffe", 15), ("ARC", 10), ("Klasse", 10), ("Typ", 10), ("Rolle", 11),
         # Passiven Ø F..L
         ("Schaden-Bonus Normal", 9), ("Schaden-Bonus Fähigkeit", 9), ("Zusatz-Schaden/s", 9), ("Zähigkeit-Bonus", 9), ("Team/s (passiv)", 9), ("Team-Bonus", 9), ("Kontrolle (passiv)", 9),
         # ARC-Werte M..S
         ("Leben", 8), ("Schild", 8), ("Rüstung", 8), ("Shieldgate", 8), ("Recovery", 8), ("Tempo", 8), ("Reichweite", 8),
         # Rohwerte T..Y
         ("Anteil Heilschüsse", 9), ("Schaden je s", 10), ("Team-Wirkung je s", 10), ("Effektive Integrität", 11), ("Kontrolle (Punkte)", 9), ("Reichweite + Tempo (Index)", 10),
         # Indizes Z..AD
         ("Index Zähigkeit", 9), ("Index Schaden", 9), ("Index Team", 9), ("Index Kontrolle", 9), ("Index Reichweite/Tempo", 9),
         # Ergebnis AE..AI  (AE leer Trenner? nein)
         ("Platz gesamt", 8), ("KAMPFWERT", 12), ("Klassenmittel", 10), ("Abweichung vom Klassenmittel", 11), ("Hinweis", 9),
         # Potenzial AJ..AO
         ("Schaden je s (max.)", 10), ("Team je s (max.)", 10), ("Eff. Integrität (max.)", 11), ("Kontrolle (max.)", 9), ("Kampfwert Potenzial", 11), ("Potenzial ÷ Kampfwert", 10)]
header(wk, [("Text", 5), ("Passiven Ø", 7), ("Werte", 7), ("Berechnet", 6), ("Index", 5), ("Ergebnis", 5), ("Potenzial", 6)], kcols)
first, last = 3, 2 + NUM_W
for i, w in enumerate(WEAPONS):
    r = 3 + i
    wr = w["row"]
    kl = ARC_INFO[w["arc"]][2]
    cf = PatternFill("solid", fgColor=CLASS_FILL[kl])
    style(wk.cell(row=r, column=1, value=f"=Waffen!A{wr}"), F_LK, cf)
    style(wk.cell(row=r, column=2, value=f"=Waffen!B{wr}"), F_LK, cf)
    style(wk.cell(row=r, column=3, value=f"=Waffen!C{wr}"), F_LK, cf)
    style(wk.cell(row=r, column=4, value=f"=Waffen!D{wr}"), F_LK, cf)
    style(wk.cell(row=r, column=5, value=f"=Waffen!F{wr}"), F_LK, cf)
    # Passiven Ø (O..U im Blatt Passiven)
    for k, pc in enumerate(["O", "P", "Q", "R", "S", "T", "U"]):
        fmt = "0.0" if k in (2, 4, 6) else "0%"
        style(wk.cell(row=r, column=6 + k, value=f"=SUMIF({PKEY},D{r},{pcol(pc)})+SUMIF({PKEY},B{r},{pcol(pc)})"), F_LK, FILL_FX, fmt)
    # ARC-Werte
    for k, ac in enumerate(["G", "H", "I", "J", "K", "L"]):
        style(wk.cell(row=r, column=13 + k, value=f"=INDEX(ARCs!${ac}:${ac},MATCH(B{r},ARCs!$A:$A,0))"), F_LK, FILL_FX, "0")
    style(wk.cell(row=r, column=19, value=f"=Waffen!J{wr}"), F_LK, FILL_FX, "0.0")
    # Rohwerte
    style(wk.cell(row=r, column=20, value=f'=IF(D{r}="Sustainer",{P_FELD},0)'), F_FX, FILL_FX, "0%")
    dmg = f"Waffen!AJ{wr}*(1-T{r})*(1+F{r})+Waffen!AK{wr}*(1+G{r})+H{r}"
    style(wk.cell(row=r, column=21, value=f"={dmg}"), F_FX, FILL_FX, "0.0")
    feld = f"T{r}*{P_FELDH}*Waffen!L{wr}*Waffen!AF{wr}*Waffen!AG{wr}*(1-Waffen!AC{wr}/Waffen!AI{wr})"
    team = f"Waffen!Z{wr}/Waffen!AI{wr}*(1+K{r})+J{r}+{feld}"
    style(wk.cell(row=r, column=22, value=f"={team}"), F_FX, FILL_FX, "0.0")
    ehp_base = (f"M{r}*({P_KIN}/(1-MIN(O{r},{P_DECKEL})/100)+(1-{P_KIN})/0.8)"
                f"+N{r}*({P_KIN}/0.8+(1-{P_KIN})/(1-MIN(P{r},{P_DECKEL})/100))"
                f"+N{r}*0.03*Q{r}/100*{P_REGEN}+Waffen!AA{wr}*{P_DAUER}/Waffen!AI{wr}")
    style(wk.cell(row=r, column=23, value=f"=({ehp_base})*(1+I{r})"), F_FX, FILL_FX, "#,##0")
    style(wk.cell(row=r, column=24, value=f"=Waffen!AB{wr}+L{r}"), F_FX, FILL_FX, "0.0")
    style(wk.cell(row=r, column=25, value=f"=(R{r}/AVERAGE($R${first}:$R${last})+S{r}/AVERAGE($S${first}:$S${last}))/2*100"), F_FX, FILL_FX, "0")
    # Indizes
    style(wk.cell(row=r, column=26, value=f"=W{r}/AVERAGE($W${first}:$W${last})*100"), F_FX, FILL_FX, "0")
    style(wk.cell(row=r, column=27, value=f"=U{r}/AVERAGE($U${first}:$U${last})*100"), F_FX, FILL_FX, "0")
    style(wk.cell(row=r, column=28, value=f"=V{r}/AVERAGE($V${first}:$V${last})*100"), F_FX, FILL_FX, "0")
    style(wk.cell(row=r, column=29, value=f"=X{r}/AVERAGE($X${first}:$X${last})*100"), F_FX, FILL_FX, "0")
    style(wk.cell(row=r, column=30, value=f"=Y{r}"), F_FX, FILL_FX, "0")
    # Ergebnis
    kw = (f"=({W[0]}*Z{r}+{W[1]}*AA{r}+{W[2]}*AB{r}+{W[3]}*AC{r}+{W[4]}*AD{r})/SUM({W[0]}:{W[4]})")
    style(wk.cell(row=r, column=31, value=f"=RANK(AF{r},$AF${first}:$AF${last})"), F_FX, FILL_FX, "0")
    style(wk.cell(row=r, column=32, value=kw), Font(name=FONT, bold=True, size=11), PatternFill("solid", fgColor="FFF59D"), "0")
    style(wk.cell(row=r, column=33, value=f"=AVERAGEIF($C${first}:$C${last},C{r},$AF${first}:$AF${last})"), F_FX, FILL_FX, "0")
    style(wk.cell(row=r, column=34, value=f"=AF{r}/AG{r}-1"), F_FX, FILL_FX, "+0%;-0%;0%")
    style(wk.cell(row=r, column=35, value=f'=IF(ABS(AH{r})>{P_TOL},"prüfen","ok")'), F_FX, FILL_FX)
    # Potenzial: Passiven mit Max-Werten (G..M im Blatt Passiven)
    def pm(c):
        return f"(SUMIF({PKEY},D{r},{pcol(c)})+SUMIF({PKEY},B{r},{pcol(c)}))"
    dmg_m = f"Waffen!AJ{wr}*(1-T{r})*(1+{pm('G')})+Waffen!AK{wr}*(1+{pm('H')})+{pm('I')}"
    style(wk.cell(row=r, column=36, value=f"={dmg_m}"), F_FX, FILL_FX, "0.0")
    team_m = f"Waffen!Z{wr}/Waffen!AI{wr}*(1+{pm('L')})+{pm('K')}+{feld}"
    style(wk.cell(row=r, column=37, value=f"={team_m}"), F_FX, FILL_FX, "0.0")
    style(wk.cell(row=r, column=38, value=f"=({ehp_base})*(1+{pm('J')})"), F_FX, FILL_FX, "#,##0")
    style(wk.cell(row=r, column=39, value=f"=Waffen!AB{wr}+{pm('M')}"), F_FX, FILL_FX, "0.0")
    kwp = (f"=({W[0]}*AL{r}/AVERAGE($W${first}:$W${last})*100+{W[1]}*AJ{r}/AVERAGE($U${first}:$U${last})*100"
           f"+{W[2]}*AK{r}/AVERAGE($V${first}:$V${last})*100+{W[3]}*AM{r}/AVERAGE($X${first}:$X${last})*100+{W[4]}*AD{r})/SUM({W[0]}:{W[4]})")
    style(wk.cell(row=r, column=40, value=kwp), Font(name=FONT, bold=True, size=10), PatternFill("solid", fgColor="F8BBD0"), "0")
    style(wk.cell(row=r, column=41, value=f"=AN{r}/AF{r}"), F_FX, FILL_FX, "0.00")
wk.freeze_panes = "C3"
wk.auto_filter.ref = f"A2:{L(len(kcols))}{last}"
wk.conditional_formatting.add(f"AH{first}:AH{last}", CellIsRule(operator="greaterThan", formula=[P_TOL], fill=PatternFill("solid", fgColor="FFCDD2")))
wk.conditional_formatting.add(f"AH{first}:AH{last}", CellIsRule(operator="lessThan", formula=[f"-{P_TOL}"], fill=PatternFill("solid", fgColor="BBDEFB")))
from openpyxl.formatting.rule import ColorScaleRule
wk.conditional_formatting.add(f"AF{first}:AF{last}", ColorScaleRule(start_type="min", start_color="F8696B", mid_type="percentile", mid_value=50, mid_color="FFEB84", end_type="max", end_color="63BE7B"))
for col in ["Z", "AA", "AB", "AC", "AD"]:
    wk.conditional_formatting.add(f"{col}{first}:{col}{last}", ColorScaleRule(start_type="min", start_color="FFFFFF", end_type="max", end_color="4DB6AC"))
r = last + 2
# Klassenübersicht
wk.cell(row=r, column=1, value="Übersicht je Klasse").font = F_GR
r += 1
for k, t in enumerate(["Klasse", "Ø Kampfwert", "Min", "Max", "Spanne", "Ø Zähigkeit", "Ø Schaden", "Ø Team", "Ø Kontrolle"]):
    c = wk.cell(row=r, column=1 + k, value=t)
    c.font = F_HD
    c.fill = FILL_HD
    c.border = BORDER
    c.alignment = CENTER
r += 1
for kl in ["Frontliner", "DPS", "Support"]:
    cr = f"$C${first}:$C${last}"
    style(wk.cell(row=r, column=1, value=kl), F_GR, PatternFill("solid", fgColor=CLASS_FILL[kl]))
    style(wk.cell(row=r, column=2, value=f'=AVERAGEIF({cr},A{r},$AF${first}:$AF${last})'), F_FX, FILL_FX, "0")
    style(wk.cell(row=r, column=3, value=f'=_xlfn.MINIFS($AF${first}:$AF${last},{cr},A{r})'), F_FX, FILL_FX, "0")
    style(wk.cell(row=r, column=4, value=f'=_xlfn.MAXIFS($AF${first}:$AF${last},{cr},A{r})'), F_FX, FILL_FX, "0")
    style(wk.cell(row=r, column=5, value=f"=D{r}-C{r}"), F_FX, FILL_FX, "0")
    for k, col in enumerate(["Z", "AA", "AB", "AC"]):
        style(wk.cell(row=r, column=6 + k, value=f'=AVERAGEIF({cr},A{r},${col}${first}:${col}${last})'), F_FX, FILL_FX, "0")
    r += 1
r += 1
for t in [
    "KAMPFWERT: 100 = Durchschnitt aller 28 ARC-Waffen-Kombinationen. Gewichte und Annahmen im Blatt Gewichtung.",
    "Effektive Integrität = Leben und Schild gewichtet nach Wirkungsmatrix (kinetisch: Leben × 1/(1−Rüstung), Schild × 1/0,8; Energie: Leben × 1/0,8, Schild × 1/(1−Shieldgate)) + Schildregeneration + Selbst-Erhalt aus Fähigkeiten, × (1 + Zähigkeit-Bonus).",
    "Schaden je s = Normalangriff × (1 − Heilschuss-Anteil) × (1 + Bonus Normal) + Fähigkeit × (1 + Bonus Fähigkeit) + Zusatz-Schaden der Passiven.",
    "Team-Wirkung je s = Team-Wirkung der Fähigkeit ÷ Intervall × (1 + Team-Bonus) + Team-Wirkung der Passiven + Heilschüsse (Feldversorgung).",
    "Abweichung vom Klassenmittel: rot = deutlich stärker als die Klasse, blau = deutlich schwächer (Toleranz im Blatt Gewichtung).",
    "Potenzial ÷ Kampfwert: hoch = stark bedingungsabhängig (Kaliber steht still, Kingx bei wenig Leben …).",
]:
    wk.cell(row=r, column=1, value=t).font = Font(name=FONT, italic=True, size=9)
    r += 1

# ---------------------------------------------------------------- Blatt Status & Regeln
ws = wb.create_sheet("Status & Regeln", 4)
ws["A1"] = "Statuseffekte, Elemente und Kampfregeln (Stand 11.12.2026, Referenz)"
ws["A1"].font = F_TI
scols = [("Effekt", 22), ("Art", 14), ("Wirkung", 70), ("Stapel / Dauer", 40), ("Quellen (ARC: Waffe/Passive)", 45), ("Stand", 18)]
for i, (t, wd) in enumerate(scols, start=1):
    c = ws.cell(row=3, column=i, value=t)
    c.font = F_HD
    c.fill = FILL_HD
    c.border = BORDER
    c.alignment = CENTER
    ws.column_dimensions[L(i)].width = wd
STATUS = [
    ("Verwundbar", "nicht elementar", "+10 % erlittener Schaden je Stapel, additiv zu den Verstärkungen, für jeden Schaden (auch Status und Kernschmelze).", "Stapeln bis 5 (= +50 %); Fähigkeitstreffer = 1 Stapel; neuer Stapel erneuert alle auf 4 s (ENTWURF).", "Kingx: Poliermaschine · Tendril: Dornenpeitsche · Rotor: Schwungrad · Saboto: Sperrnieter", "FEST 10.12.2026"),
    ("Korrosion", "nicht elementar", "−5 Rüstung je Stapel; zersetzt die aktuelle (auch gebuffte) Rüstung. Bei Rüstung 0 → Gebrochen.", "Bis 10 Stapel (= −50); alle weg nach 4 s ohne neuen Stapel.", "Hysterio: Aufschneiden (je Fähigkeits-Tick)", "FEST"),
    ("Gebrochen", "nicht elementar", "Rüstung 0, Rüstungs-Buffs wirken nicht. Auch, wenn ein verschobener ARC am Zaun oder auf einem anderen ARC landet.", "Erneuern, 4 s; aus Korrosion verbraucht es danach die Stapel.", "Hysterio (über Korrosion) · Molok, Tendril (Verschieben gegen Zaun/ARC)", "FEST"),
    ("Leakage", "nicht elementar", "Leitungsschaden (Blutung): gesamt 50 % des Rohschadens des auslösenden Treffers (mit Verstärkungen, ohne Volltreffer), Tick alle 0,5 s.", "3 s; gemeinsamer Vorrat am Ziel, neuer Leakage setzt auf 3 s.", "Rotor: Klingenrad (Verwundumschlag)", "FEST"),
    ("Reparaturblockade", "nicht elementar", "Blockiert Reparatur, Schildgabe und Omnireparatur (nicht die Schildregeneration).", "Erneuern, 4 s.", "Saboto: Sperrnieter (Lockout), Störsender (Funkstille, kürzer) · Bloom: Pollenwerfer (Verwelken, 4 s)", "FEST"),
    ("EMP", "nicht elementar", "Abzug 50 % der max. SP oder 50 SP (je nachdem, was mehr ist; Overshield zuerst), dann Schild aus: keine Regeneration, keine Schildgabe. Abzug ist kein Schaden.", "Erneuern, 7 s.", "Distolio: Saugdorn (Befall)", "FEST"),
    ("Buffs entfernen", "Mechanik", "Entfernt einmalig alle zeitlich begrenzten Buffs; Auren, ARC-/Typ-Passiven und Schild bleiben.", "sofort", "Distolio: Sporenwolke (Mehltau)", "FEST 11.12.2026"),
    ("Provokation", "Kontrolle", "Ziel muss den Provozierenden angreifen. Danach 5 s Immunität gegen Provokation; zwei Provokationen: die neuere gewinnt.", "je Quelle", "Molok: Abrissbirne · Baobab: beide Waffen (Radius 1,5, Dauer der Fähigkeit) · Tendril: Rankenhaken (3 s)", "FEST"),
    ("Ziehen / Stoßen", "Kontrolle", "Verschiebt das Ziel; löst Kingx' Anspringen aus; am Zaun/auf ARC → Gebrochen.", "sofort", "Molok: Stanzhammer (Stoß 1–1,5) · Tendril: Rankenhaken (Zug 3) · Flare: Erdungsstab (Erschütterung ½ Feld)", "FEST"),
    ("Festhalten", "Puls-Effekt", "Puls steht 3 s still (Attack- und Combatpuls zählen nicht, Timepuls steht). Neuer Treffer setzt auf 3 s, stapelt nicht. Stillstand schlägt Kurzschluss.", "3 s", "Tendril (ARC-Passive)", "FEST 11.12.2026"),
    ("Kurzschluss", "Puls-Effekt", "Puls lädt 30 % langsamer, solange die Reparaturblockade liegt.", "an Blockade gebunden", "Saboto (ARC-Passive)", "FEST 11.12.2026"),
    ("Verwelken (Puls)", "Puls-Effekt", "Nimmt einmalig 50 % des Pulses (Attackpuls aufgerundet); wirkt immer sofort, auch während Festhalten.", "sofort", "Bloom: Pollenwerfer", "FEST"),
    ("Burnout (Feuer)", "Element", "Ticks alle 0,25 s (4 je Tick); jeder Tick setzt die Schildregenerations-Verzögerung zurück. Feuer-Treffer auf brennende Ziele +20 %.", "Stapelt nicht im Schaden; +4 s je Auslösung, Rest max. 8 s.", "Hysterio: Schneidlaser (25), Plasmabrenner · Zenith: Sonnenstrahl (15, Glutkern doppelt), Brennglas", "Einordnung FEST, Werte ENTWURF"),
    ("Overload (Elektro)", "Element", "Kettenblitz verbraucht Stapel (max. 5); je Stapel 3 % max. Leben; 3 Sprünge je 2 Felder; legt 20 Elektro-Belastung an.", "max. 5 Stapel je Blitz; je Ziel 1 Blitz/s.", "Flare: Lichtbogenwerfer (Fähigkeit 100 erstes Ziel, 40 weitere)", "ENTWURF, für Akt 1 nötig"),
    ("Terra (Beben)", "Element", "Jede Auslösung = 1 Terra-Stapel; bei 3: Beben 8 % max. Leben direkt aufs Leben + Erschütterung (bricht alles ab, stößt ½ Feld).", "Stapel halten 4 s; 5 s Immunität nach dem Beben.", "Flare: Erdungsstab (100 erstes Ziel, 40 weitere) · Distolio: Distelknospe (40)", "FEST 7.12.2026, Werte PH"),
    ("Elementarbelastung", "Regel", "Jeder Treffer legt den Elementarwert an; bei 100 löst der Status aus, Überschuss bleibt. Ein Konto je Element und Ziel, gemeinsam für alle Angreifer. Nach 3 s ohne Belastung Zerfall.", "–", "–", "FEST"),
]
for i, row in enumerate(STATUS):
    r = 4 + i
    for k, v in enumerate(row, start=1):
        style(ws.cell(row=r, column=k, value=v), F_GR if k == 1 else F_TX, None, None, WRAP)
    ws.row_dimensions[r].height = 48
r = 4 + len(STATUS) + 1
ws.cell(row=r, column=1, value="Kampfregeln, die den Wert eines ARCs bestimmen").font = F_GR
r += 1
RULES = [
    ("Schadensfaktor", "Alle Werteblatt-Schadenszahlen × 1,8 im Spiel (12.12.2026, vorher × 1,2). Reparatur, Schildgabe und Statusschaden bleiben."),
    ("Wirkungsmatrix", "Kinetisch: Schild ×0,8, Leben × (1 − Rüstung). Energie: Schild × (1 − Shieldgate), Leben ×0,8. Status: ×1,0. Kipp-Schwelle 20 %: über 20 Rüstung ist Energie gegen Leben stärker."),
    ("Durchdringung", "Zieht Prozentpunkte von der Rüstung ab; nur schwere, langsame Waffen (Kaliber)."),
    ("Schadensformel", "Rohschaden = Waffenschaden × Power × (1 + Summe der Verstärkungen) → Schadensreduktion → Schild → Leben. Verstärkungen addieren sich in einem Topf, kein Deckel."),
    ("Volltreffer", "Verstärkung +100 %, nur aus festen Regeln (kein Zufall, keine Krits)."),
    ("Overshield", "Schildgabe über das Maximum bis +50 % der max. SP."),
    ("Recovery", "Verzögerung = 800 ÷ Recovery (s); Rate = 3 % max. SP × Recovery ÷ 100 je s."),
    ("Puls", "Attackpuls zählt Angriffe, Combatpuls Treffer (eigene x, erlittene y, Schwelle z), Timepuls ist ein Cooldown und läuft erst nach der Fähigkeit. Attackspeed beschleunigt Attack- und Combatpuls, nicht den Timepuls."),
    ("Attackspeed", "Angriffe je 100 s; 100 = 1/s; Obergrenze 300. Buffs: (Grundwert + fest) × (1 + Prozent)."),
    ("Tempo", "100 = 1 Feld je Sekunde."),
    ("Feldversorgung", "Sustainer heilen mit Angriffen um den halben Rohschaden (× Power, ohne Verstärkungen); kinetisch → Leben, Energie → Schild."),
    ("Kill-Beteiligung", "Letzte 3 s getroffen oder Status angelegt, oder ≥ 25 % der max. Integrität Schaden im Kampf."),
    ("Kernschmelze", "Ab 120 s steigender Schaden in % des Maximums auf Leben und Schild gleichzeitig; Verwundbar verstärkt sie."),
    ("Klassen-Schablonen", "Frontliner 2500 Integrität / 10 Schaden/s / Tempo 100 / Rüstung 35 · DPS 1000 / 50 / 120 / 10 · Support 1750 / 30 / 120 / 20 (nur Richtlinie)."),
    ("Maßstab", "Ein DPS hält gegen einen gleichwertigen DPS ca. 20 s; ein Treffer möglichst ≥ 20 Schaden."),
]
for n, t in RULES:
    style(ws.cell(row=r, column=1, value=n), F_GR)
    ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=5)
    style(ws.cell(row=r, column=2, value=t), F_TX, None, None, WRAP)
    ws.row_dimensions[r].height = 30
    r += 1

# ---------------------------------------------------------------- Blatt Offene Werte
wo = wb.create_sheet("Offene Werte", 5)
wo["A1"] = "Vorschläge von Claude (orange), die noch nicht abgenommen sind"
wo["A1"].font = F_TI
wo["A2"] = "Diese Werte stehen in keinem Werteblatt; sie sind nur eingesetzt, damit der Kampfwert rechnen kann. Bitte im jeweiligen Blatt prüfen und überschreiben."
wo["A2"].font = Font(name=FONT, italic=True, size=10)
for i, (t, wd) in enumerate([("Blatt", 12), ("Zelle", 8), ("Was", 70), ("Vorschlag", 14)], start=1):
    c = wo.cell(row=4, column=i, value=t)
    c.font = F_HD
    c.fill = FILL_HD
    c.border = BORDER
    wo.column_dimensions[L(i)].width = wd
for i, (b, z, was, v) in enumerate(offene):
    r = 5 + i
    for k, val in enumerate([b, z, was], start=1):
        style(wo.cell(row=r, column=k, value=val))
    style(wo.cell(row=r, column=4, value=f"='{b}'!{z}" if b != "Status & Regeln" else v), F_LK, FILL_VS)
    wo.cell(row=r, column=4).number_format = "General"
r = 5 + len(offene) + 1
wo.cell(row=r, column=1, value="Außerdem offen (ohne Zahl im Excel):").font = F_GR
for t in ["Namen: Rotors ARC-Passive, Blooms ARC-Passive (Puls-Ladung), Abrissbirnen-Fähigkeit, Dornenpeitschen-Fähigkeit.",
          "Kingx: Serien-Bonus je Stapel und Verfallszeit; Selbstschaden-Anteil je Anspringen; Sustain-Menge bei Kill-Beteiligung.",
          "Molok: Stoßweite (1–1,5 Felder). Baobab: Dauer Wurzeln schlagen (bisher 4 s).",
          "Trombus Funkenschirm: Radius, Tempo-Bonus, gilt er auch für Trombus selbst?",
          "Saboto/Distolio: Dauer der kürzeren Blockade (Funkstille), Schaden der Distelknospe.",
          "Passiven-Schätzungen (Blatt Passiven, Spalten G–N) sind Claudes Einschätzung des Potenzials, keine Spielwerte."]:
    r += 1
    wo.cell(row=r, column=1, value="• " + t).font = Font(name=FONT, size=10)

# ---------------------------------------------------------------- Lesehilfe
wl = wb.create_sheet("Lesehilfe", 0)
wl["A1"] = "ARC-Werte – Überblick und Kampfwert (Stand 12.12.2026)"
wl["A1"].font = F_TI
lines = [
    ("Blätter", None),
    ("ARCs", "Ein Eintrag je ARC (14): Grundwerte (gelb, editierbar), berechnete Schildwerte, Kampfwert mit Signaturwaffe und Variante, alle Passiven und Texte."),
    ("Waffen", "Alle 28 Waffen (Signaturwaffe + Variante je ARC), sortiert nach Klasse: Angriff, Puls, Fähigkeit und berechnete Schadenswerte. Farbe der ersten Spalten = Klasse (blau Frontliner, rot DPS, grün Support)."),
    ("Passiven", "11 Typ-Passiven und 14 ARC-Passiven mit Wirkung und Schätzung ihres Potenzials (Max-Wirkung) und der Ø Auslastung."),
    ("Kampfwert", "Kampfwert je ARC-Waffen-Kombination, Rang, Vergleich mit dem Klassenmittel, Potenzial."),
    ("Gewichtung", "Gewichte der fünf Teilwerte und alle Annahmen (z. B. Anteil kinetischer Schaden, Kampfdauer). Hier stellst du ein, was dir wichtiger ist."),
    ("Status & Regeln", "Statuseffekte, Elemente und die Kampfregeln, die in die Rechnung eingehen (nur Referenz)."),
    ("Offene Werte", "Liste aller orangen Vorschläge mit Live-Verweis auf die Zelle."),
    ("Farben", None),
    ("Gelb, blaue Schrift", "Abgenommener Wert aus den Werteblättern. Darf geändert werden."),
    ("Orange, blaue Schrift", "Vorschlag von Claude (im Werteblatt noch offen). Bitte prüfen und überschreiben."),
    ("Grau, schwarze Schrift", "Formel. Nicht überschreiben, rechnet automatisch."),
    ("Grüne Schrift", "Verweis auf ein anderes Blatt."),
    ("Bedienung", None),
    ("Werte ändern", "Ändere gelbe/orange Zellen in ARCs, Waffen oder Passiven. Kampfwert, Klassenvergleich und die Spalten im Blatt ARCs rechnen sofort neu."),
    ("Neue Werte übernehmen", "Gib die Datei zurück; Claude überträgt nur deine Änderungen in Werteblätter und Spieldaten (Code ist noch alter Stand)."),
    ("Kampfwert lesen", "100 = durchschnittliche ARC-Waffen-Kombination. Vergleiche vor allem innerhalb der Klasse; „prüfen“ heißt: mehr als ±15 % vom Klassenmittel."),
    ("Grenzen", "Der Kampfwert ist eine Schätzung mit festen Annahmen (Ø Ziele, Auslastung der Passiven, Team-Wirkung von Buffs). Synergien zwischen ARCs (z. B. Molok + Kingx) erfasst er nur grob; die echte Prüfung macht der Kampfsimulator."),
    ("Änderungen 12.12.2026", "Schadensfaktor 1,2 → 1,8 (flache Schadenswerte +50 %; Passiven unverändert). Überperformer leicht gesenkt: Pollenwerfer Attackspeed 120 → 100; Dornenpeitsche-Fähigkeit 30 → 20 Schaden; Aussaat 25 → 20 Leben/s; Saugdorn Attackspeed 100 → 80. Begründung und Simulationsergebnisse: docs/messungen.md."),
    ("Hinweis", "Laut CLAUDE.md sind es 18 ARCs; in den Werteblättern stehen 14 (7 Factory 10, 7 Solaris inkl. Saboto und Distolio). Das Excel enthält diese 14."),
]
r = 3
for a, b in lines:
    if b is None:
        wl.cell(row=r, column=1, value=a).font = Font(name=FONT, bold=True, size=12)
    else:
        c1 = wl.cell(row=r, column=1, value=a)
        c1.font = F_GR
        c2 = wl.cell(row=r, column=2, value=b)
        c2.font = Font(name=FONT, size=10)
        c2.alignment = WRAP
        if a.startswith("Gelb"):
            c1.fill = FILL_IN
            c1.font = Font(name=FONT, bold=True, color="0000FF")
        if a.startswith("Orange"):
            c1.fill = FILL_VS
            c1.font = Font(name=FONT, bold=True, color="0000FF")
        if a.startswith("Grau"):
            c1.fill = FILL_FX
        if a.startswith("Grüne"):
            c1.font = Font(name=FONT, bold=True, color="008000")
    r += 1
wl.column_dimensions["A"].width = 24
wl.column_dimensions["B"].width = 120

wb.move_sheet("Kampfwert", offset=-1)
order = ["Lesehilfe", "ARCs", "Waffen", "Passiven", "Kampfwert", "Gewichtung", "Status & Regeln", "Offene Werte"]
wb._sheets = [wb[n] for n in order]
for s in wb.worksheets:
    s.sheet_view.zoomScale = 90
wb.save(OUT)
print("ok", len(offene), "Vorschläge")

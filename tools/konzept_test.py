# -*- coding: utf-8 -*-
"""Testreihen mit dem Konzept-Simulator.

python3 tools/konzept_test.py <excel> [faktor] [anzahl_zufallsteams]
Gibt Kennzahlen als Text aus und schreibt JSON nach test-results/konzept-<faktor>.json.
"""
import json
import os
import random
import sys
from collections import defaultdict

sys.path.insert(0, os.path.dirname(__file__))
from konzept_sim import load, battle  # noqa: E402

path = sys.argv[1]
factor = float(sys.argv[2]) if len(sys.argv) > 2 else None
n_rand = int(sys.argv[3]) if len(sys.argv) > 3 else 80
data = load(path)
if factor is None:
    factor = data["factor"]
W = data["weapons"]
A = data["arcs"]
by_arc = defaultdict(list)
for wn, w in W.items():
    by_arc[w["arc"]].append(wn)
cls = defaultdict(list)
for a, v in A.items():
    cls[v["klasse"]].append(a)
SEEDS = (1, 2, 3)

# ------------------------------------------------------------- feste Teams
SHOW = {
    "F10 Standard": [("Molok", "Stanzhammer"), ("Kingx", "Trennschleifer"), ("Kaliber", "Bolzengewehr"), ("Hysterio", "Schneidlaser"), ("Trombus", "Photonenpistole")],
    "F10 Kontrolle": [("Molok", "Abrissbirne"), ("Kingx", "Poliermaschine"), ("Hysterio", "Plasmabrenner"), ("Rotor", "Schwungrad"), ("Saboto", "Sperrnieter")],
    "Solaris Standard": [("Baobab", "Blattschild"), ("Tendril", "Rankenhaken"), ("Zenith", "Sonnenstrahl"), ("Flare", "Lichtbogenwerfer"), ("Chlora", "Samenschleuder")],
    "Solaris Fähigkeiten": [("Baobab", "Dornenschild"), ("Zenith", "Brennglas"), ("Flare", "Erdungsstab"), ("Bloom", "Knollenmörser"), ("Distolio", "Saugdorn")],
    "Doppel-Frontline": [("Molok", "Stanzhammer"), ("Kingx", "Trennschleifer"), ("Baobab", "Blattschild"), ("Tendril", "Rankenhaken"), ("Chlora", "Kapselwerfer")],
    "Glaskanonen": [("Tendril", "Dornenpeitsche"), ("Kaliber", "Repetiergewehr"), ("Hysterio", "Schneidlaser"), ("Zenith", "Sonnenstrahl"), ("Flare", "Lichtbogenwerfer")],
    "Heiler-Burg": [("Baobab", "Blattschild"), ("Molok", "Abrissbirne"), ("Trombus", "Phasenschweißer"), ("Chlora", "Samenschleuder"), ("Bloom", "Pollenwerfer")],
    "Suppressor-Squad": [("Molok", "Stanzhammer"), ("Tendril", "Rankenhaken"), ("Kaliber", "Bolzengewehr"), ("Saboto", "Sperrnieter"), ("Distolio", "Saugdorn")],
    "Nahkampf-Rausch": [("Kingx", "Poliermaschine"), ("Molok", "Stanzhammer"), ("Rotor", "Klingenrad"), ("Hysterio", "Plasmabrenner"), ("Chlora", "Kapselwerfer")],
    "Gemischt Fern": [("Tendril", "Rankenhaken"), ("Kaliber", "Bolzengewehr"), ("Flare", "Erdungsstab"), ("Trombus", "Photonenpistole"), ("Bloom", "Pollenwerfer")],
}


def fight(t0, t1):
    """Beide Seiten, mehrere Seeds. Rückgabe: Siege t0, Siege t1, Unentschieden, Dauern, Kernschmelze-Anteil, Einheiten."""
    res = []
    for s in SEEDS:
        for swap in (False, True):
            a, b = (t1, t0) if swap else (t0, t1)
            w, t, bt = battle(data, a, b, seed=s, factor=factor)
            if swap:
                w = {0: 1, 1: 0}.get(w, -1)
            res.append((w, t, bt, swap))
    return res


def unit_rows(bt, swap):
    for u in bt.units:
        side = u.side if not swap else 1 - u.side
        yield side, u


out = {"factor": factor}
print(f"=== Schadensfaktor {factor} ===")

# ------------------------------------------------------------- 1) Duelle DPS gegen DPS (Maßstab ca. 20 s)
dps = [wn for wn, w in W.items() if A[w["arc"]]["klasse"] == "DPS"]
dur = []
for i, a in enumerate(dps):
    for b in dps[i + 1:]:
        if W[a]["arc"] == W[b]["arc"]:
            continue
        w, t, bt = battle(data, [(W[a]["arc"], a)], [(W[b]["arc"], b)], seed=1, factor=factor)
        dur.append(t)
out["dps_duell_s"] = sum(dur) / len(dur)
print(f"DPS-Duell 1 gegen 1: Ø {out['dps_duell_s']:.1f} s (Maßstab ca. 20 s)")

# ------------------------------------------------------------- 2) feste Teams, jeder gegen jeden
names = list(SHOW)
wins = defaultdict(float)
games = defaultdict(int)
durs = []
melt = 0
total = 0
matrix = {}
for i, a in enumerate(names):
    for b in names[i + 1:]:
        res = fight(SHOW[a], SHOW[b])
        wa = sum(1 for r in res if r[0] == 0)
        wb = sum(1 for r in res if r[0] == 1)
        dr = len(res) - wa - wb
        wins[a] += wa + dr / 2
        wins[b] += wb + dr / 2
        games[a] += len(res)
        games[b] += len(res)
        matrix[f"{a} | {b}"] = (wa, wb, dr)
        for r in res:
            durs.append(r[1])
            melt += r[1] > 120
            total += 1
out["teams"] = {n: wins[n] / games[n] for n in names}
out["teams_dauer"] = sum(durs) / len(durs)
out["teams_kernschmelze"] = melt / total
print(f"\nFeste Teams ({total} Kämpfe): Ø Dauer {out['teams_dauer']:.1f} s, Kernschmelze erreicht: {out['teams_kernschmelze']:.0%}")
for n in sorted(names, key=lambda n: -out["teams"][n]):
    print(f"  {n:22s} Siegquote {out['teams'][n]:.0%}")
out["matrix"] = matrix


# ------------------------------------------------------------- 3) Zufallsteams: Einfluss je ARC und Waffe
rng = random.Random(7)


def random_team():
    while True:
        nf = rng.choice([1, 2, 2])
        nd = rng.choice([1, 2])
        ns = 5 - nf - nd
        if ns < 1 or ns > 2:
            continue
        arcs = rng.sample(cls["Frontliner"], nf) + rng.sample(cls["DPS"], nd) + rng.sample(cls["Support"], ns)
        return [(a, rng.choice(by_arc[a])) for a in arcs]


teams = [random_team() for _ in range(n_rand)]
arc_w = defaultdict(float)
arc_g = defaultdict(int)
wpn_w = defaultdict(float)
wpn_g = defaultdict(int)
arc_dmg = defaultdict(float)
arc_heal = defaultdict(float)
arc_life = defaultdict(float)
arc_n = defaultdict(int)
rdur = []
rmelt = 0
for i in range(0, n_rand - 1, 2):
    t0, t1 = teams[i], teams[i + 1]
    for k in range(3):  # jedes Paar gegen drei weitere Gegner
        t1 = teams[(i + 1 + 2 * k) % n_rand]
        if t1 is t0:
            continue
        for s in SEEDS[:2]:
            for swap in (False, True):
                a, b = (t1, t0) if swap else (t0, t1)
                w, t, bt = battle(data, a, b, seed=s, factor=factor)
                rdur.append(t)
                rmelt += t > 120
                for u in bt.units:
                    win = 1.0 if w == u.side else (0.5 if w == -1 else 0.0)
                    arc_w[u.arc] += win
                    arc_g[u.arc] += 1
                    wpn_w[u.wpn] += win
                    wpn_g[u.wpn] += 1
                    arc_dmg[u.arc] += u.st["dmg"] / max(1, t)
                    arc_heal[u.arc] += (u.st["heal"] + u.st["shield"]) / max(1, t)
                    arc_life[u.arc] += u.st["alive_t"] / t
                    arc_n[u.arc] += 1
out["zufall_dauer"] = sum(rdur) / len(rdur)
out["zufall_kernschmelze"] = rmelt / len(rdur)
out["arc"] = {a: dict(sieg=arc_w[a] / arc_g[a], dmg_s=arc_dmg[a] / arc_n[a], heal_s=arc_heal[a] / arc_n[a],
                      ueberlebt=arc_life[a] / arc_n[a], klasse=A[a]["klasse"]) for a in arc_g}
out["waffe"] = {wn: dict(sieg=wpn_w[wn] / wpn_g[wn], spiele=wpn_g[wn], arc=W[wn]["arc"]) for wn in wpn_g}
print(f"\nZufallsteams ({len(rdur)} Kämpfe): Ø Dauer {out['zufall_dauer']:.1f} s, Kernschmelze: {out['zufall_kernschmelze']:.0%}")
print("  ARC        Klasse      Siegquote  Schaden/s  Heil+Schild/s  Anteil Kampfzeit am Leben")
for a in sorted(out["arc"], key=lambda a: -out["arc"][a]["sieg"]):
    v = out["arc"][a]
    print(f"  {a:10s} {v['klasse']:11s} {v['sieg']:6.0%}    {v['dmg_s']:7.1f}    {v['heal_s']:7.1f}       {v['ueberlebt']:5.0%}")
print("  Waffen:")
for wn in sorted(out["waffe"], key=lambda w: -out["waffe"][w]["sieg"]):
    v = out["waffe"][wn]
    print(f"    {wn:17s} ({v['arc']:9s}) {v['sieg']:5.0%}  n={v['spiele']}")
os.makedirs("test-results", exist_ok=True)
with open(f"test-results/konzept-{factor}.json", "w") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)

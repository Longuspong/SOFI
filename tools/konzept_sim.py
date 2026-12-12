# -*- coding: utf-8 -*-
"""Konzept-Simulator (vereinfacht) für den Werte-Durchgang.

Rechnet Kämpfe nach dem Konzeptstand der Werteblätter (Stand 12.12.2026), NICHT nach dem
Spiel-Code (der ist noch alter Stand). Alle Zahlen kommen aus dem Balancing-Excel
(Blätter ARCs, Waffen, Gewichtung). Feste Mechanik-Werte (Radien, Dauern) stehen unten im Code.

Vereinfachungen: freie Fläche ohne Hindernisse (9 × 10 Felder), Angriffe schlagen sofort ein
(kein Vorlauf, keine Flugzeit), einfache Bewegung ohne Ausweichen, Kollision nur als Abstoßen.
Deterministisch: gleicher Seed = gleiches Ergebnis.

Aufruf als Modul: from konzept_sim import load, battle
"""
import math
import random

DT = 0.05
ARENA_W, ARENA_H = 9.0, 10.0
MELTDOWN_START = 120.0
TIME_LIMIT = 300.0
MELEE_SLACK = 0.45      # Reichweite + halber Körper
HECK_AS = 5             # Heckenschütze: Attackspeed (fest) je Stapel (12.12.2026; vorher 10)


# ------------------------------------------------------------------ Daten laden
def load(path):
    import openpyxl
    wb = openpyxl.load_workbook(path)
    ws = wb["ARCs"]
    arcs = {}
    for r in range(3, 40):
        name = ws.cell(r, 1).value
        if not name or ws.cell(r, 5).value is None:
            continue
        integ = ws.cell(r, 5).value
        share = ws.cell(r, 6).value
        hp = math.floor(integ * (1 - share))
        arcs[name] = dict(name=name, fraktion=ws.cell(r, 2).value, klasse=ws.cell(r, 3).value, typ=ws.cell(r, 4).value,
                          hp=hp, sp=integ - hp, armor=ws.cell(r, 9).value, sg=ws.cell(r, 10).value,
                          rec=ws.cell(r, 11).value, tempo=ws.cell(r, 12).value, power=ws.cell(r, 13).value)
    ww = wb["Waffen"]
    weapons = {}
    for r in range(3, 60):
        wn = ww.cell(r, 1).value
        if not wn or ww.cell(r, 11).value is None:
            continue
        g = lambda c: ww.cell(r, c).value
        weapons[wn] = dict(name=wn, arc=g(2), rolle=g(6), art=g(7), range=g(10), as_=g(11), dmg=g(12), ziele=g(13),
                           pen=g(14) or 0, element=g(15), elem=g(16) or 0, puls=g(17), pulswert=g(18),
                           cx=g(19), cy=g(20), cz=g(21), faeh=g(22), fdmg=g(24) or 0, ftreffer=g(25) or 1,
                           team=g(26) or 0, selbst=g(27) or 0, sperr=g(29) or 0, wirk=g(30) or 0)
    gw = wb["Gewichtung"]
    factor = gw["B4"].value
    return dict(arcs=arcs, weapons=weapons, factor=factor)


# ------------------------------------------------------------------ Hilfen
def dist(a, b):
    return math.hypot(a.x - b.x, a.y - b.y)


def seg_dist(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy
    if L2 == 0:
        return math.hypot(px - ax, py - ay), 0
    t = ((px - ax) * dx + (py - ay) * dy) / L2
    t = max(0.0, min(1.0, t))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t


class Unit:
    pass


class Battle:
    def __init__(self, data, team0, team1, seed=1, factor=None, log=False):
        self.data = data
        self.factor = data["factor"] if factor is None else factor
        self.t = 0.0
        self.rng = random.Random(seed)
        self.units = []
        self.buds = []          # Distelknospen: (zeit, x, y, owner)
        self.log = log
        for side, team in enumerate((team0, team1)):
            self._place(side, team)
        for u in self.units:
            # Warden-Bindung: nächster Verbündeter bei der Aufstellung
            if u.typ == "Warden":
                al = [a for a in self.units if a.side == u.side and a is not u]
                if al:
                    p = min(al, key=lambda a: dist(a, u))
                    p.bind_partner_of = u

    # -------------------------------------------------------------- Aufstellung
    def _place(self, side, team):
        front = [x for x in team if self.data["arcs"][x[0]]["klasse"] == "Frontliner"]
        back = [x for x in team if x not in front]
        rows = [(front, 3.2), (back, 1.4)]
        for grp, depth in rows:
            n = len(grp)
            for i, (arc, wpn) in enumerate(grp):
                x = (i + 1) * ARENA_W / (n + 1) + self.rng.uniform(-0.4, 0.4)
                y = depth + self.rng.uniform(-0.3, 0.3)
                if side == 1:
                    y = ARENA_H - y
                self.units.append(self._make(side, arc, wpn, x, y))

    def _make(self, side, arc, wpn, x, y):
        a = self.data["arcs"][arc]
        w = self.data["weapons"][wpn]
        u = Unit()
        u.id = len(self.units)
        u.side, u.arc, u.wpn, u.w = side, arc, wpn, w
        u.klasse, u.typ = a["klasse"], a["typ"]
        u.x, u.y = x, y
        u.maxhp, u.maxsp = a["hp"], a["sp"]
        u.hp, u.sp = float(a["hp"]), float(a["sp"])
        u.armor, u.sg0, u.rec, u.tempo, u.power0 = a["armor"], a["sg"], a["rec"], a["tempo"], a["power"]
        u.alive = True
        u.target = None
        u.cd = 0.3
        u.lock_until = 0.0
        u.puls_wait_until = 0.0
        u.apuls = 0.0
        u.tpuls = 0.0
        u.cpuls = 0.0
        u.regen_from = 0.0
        u.status = {}      # name -> dict(until, stacks, owner, ...)
        u.buffs = {}       # name -> dict(until, value)  (zeitlich begrenzt, entfernbar)
        u.hard_stacks = 0
        u.hard_last = -9
        u.heat = 0.0
        u.heat_target = None
        u.heat_last = 0.0
        u.sniper_seen = set()
        u.full_hit_next = 0
        u.still_since = 0.0
        u.moved = False
        u.serie = {}       # Kingx Drehangriff: Ziel-id -> (stapel, zuletzt)
        u.channel = None   # laufende Kanal-Fähigkeit
        u.provoked_by = None
        u.provoke_until = 0.0
        u.provoke_immune = 0.0
        u.unpushable_until = 0.0
        u.stored = 0.0     # Baobab Wurzeln
        u.reflect = {}     # Dornenschild
        u.ability_count = 0
        u.bind_partner_of = None
        u.loads = {}       # Element -> Belastung
        u.load_last = {}
        u.terra = 0
        u.terra_until = 0.0
        u.terra_immune = 0.0
        u.last_hit_by = {}  # quelle-id -> zeit
        u.dmg_by = {}       # quelle-id -> schaden
        u.last_repaired = -99.0
        u.leak_pool = 0.0
        u.leak_until = 0.0
        u.leak_owner = None
        u.puls_freeze_until = 0.0
        u.bloom_timer = 6.0
        u.jump_until = 0.0
        # Statistik
        u.st = dict(dmg=0.0, heal=0.0, shield=0.0, team=0.0, kills=0, alive_t=0.0, abil=0)
        return u

    # -------------------------------------------------------------- Abfragen
    def enemies(self, u):
        return [e for e in self.units if e.alive and e.side != u.side]

    def allies(self, u, self_incl=True):
        return [a for a in self.units if a.alive and a.side == u.side and (self_incl or a is not u)]

    def integ(self, u):
        return (u.hp + u.sp) / (u.maxhp + u.maxsp)

    def has(self, u, s):
        st = u.status.get(s)
        return st is not None and st["until"] > self.t

    def power(self, u):
        p = u.power0
        b = u.buffs.get("power")
        if b and b["until"] > self.t:
            p += b["value"]
        return p

    def shieldgate(self, u):
        g = u.sg0
        b = u.buffs.get("sg")
        if b and b["until"] > self.t:
            g += b["value"]
        return min(50, g)

    def eff_armor(self, u, pen):
        if self.has(u, "gebrochen"):
            return 0
        k = u.status.get("korrosion")
        kor = k["stacks"] * 5 if k and k["until"] > self.t else 0
        return max(0, min(50, u.armor - kor - pen))

    def attack_speed(self, u):
        base = u.w["as_"]
        fest = 0
        pct = 0.0
        if u.arc == "Kaliber":
            fest += HECK_AS * self.heck_stacks(u)
        if u.typ == "Berserker":
            pct += 0.6 * (1 - u.hp / u.maxhp)
        # Rotor-Aura (stärkste wirkt), Rotor selbst mit Teamgeist
        aura = 0.0
        for r in self.units:
            if r.alive and r.side == u.side and r.arc == "Rotor" and dist(r, u) <= 2.5:
                aura = max(aura, 0.225 if r is u else 0.15)
        pct += aura
        b = u.buffs.get("as")
        if b and b["until"] > self.t:
            pct += b["value"]
        return min(300, (base + fest) * (1 + pct))

    def heck_stacks(self, u):
        return min(3, int((self.t - u.still_since) / 2.0))

    def speed(self, u):
        s = u.tempo / 100.0
        b = u.buffs.get("tempo")
        if b and b["until"] > self.t:
            s *= 1 + b["value"]
        return s

    def in_range(self, u, e, rng=None):
        r = u.w["range"] if rng is None else rng
        return dist(u, e) <= r + MELEE_SLACK

    def dps_est(self, e):
        return e.w["dmg"] * e.w["as_"] / 100

    # -------------------------------------------------------------- Zielwahl
    def choose_target(self, u):
        en = self.enemies(u)
        if not en:
            return None
        if u.provoked_by is not None and self.t < u.provoke_until and u.provoked_by.alive:
            return u.provoked_by
        if u.typ == "Sniper":
            prio = {"Support": 0, "DPS": 1, "Frontliner": 2}
            return min(en, key=lambda e: (prio[e.klasse], dist(u, e)))
        if u.typ == "Heliostat":
            return max(en, key=lambda e: (e.maxhp + e.maxsp, -dist(u, e)))
        if u.typ == "Warden":
            mel = [e for e in en if e.w["range"] <= 2]
            pool = mel or en
            return max(pool, key=lambda e: (self.dps_est(e), -dist(u, e)))
        if u.typ == "Conduit":
            return max(en, key=lambda e: (sum(1 for o in en if o is not e and dist(o, e) <= 2), -dist(u, e)))
        return min(en, key=lambda e: (round(dist(u, e), 1), self.integ(e)))

    # -------------------------------------------------------------- Schaden
    def deal(self, src, tgt, base, kind, *, hit=True, ability=False, element=None, elem=0, full=0, amp=0.0,
             scale=True, redirectable=True, normal_attack=False):
        """base = Werteblatt-Schaden (scale=True: × Faktor × Power), sonst absoluter Rohschaden."""
        if not tgt.alive:
            return 0.0
        # Wurzelnetz: normale Angriffe auf Verbündete im Radius 3 gehen auf Baobab
        if redirectable and normal_attack:
            for bb in self.units:
                if (bb.alive and bb.side == tgt.side and bb is not tgt and bb.arc == "Baobab" and bb.channel
                        and bb.channel["kind"] in ("wurzeln", "dornen") and dist(bb, tgt) <= 3):
                    tgt = bb
                    break
        amps = amp + full
        if src is not None:
            amps += self.src_amps(src, tgt, kind, element, ability)
        vul = tgt.status.get("verwundbar")
        if vul and vul["until"] > self.t:
            amps += 0.1 * vul["stacks"]
        raw = base * (self.factor * self.power(src) if (scale and src is not None) else 1.0) * (1 + amps)
        # Schutzwall: 25 % des Schadens an Verbündeten im Radius 2 geht auf Baobab
        if redirectable and tgt.arc != "Baobab":
            for bb in self.units:
                if bb.alive and bb.side == tgt.side and bb.arc == "Baobab" and dist(bb, tgt) <= 2.0:
                    share = raw * 0.25
                    raw -= share
                    self.apply_raw(src, bb, share, kind, hit=False)
                    break
        dealt = self.apply_raw(src, tgt, raw, kind, hit=hit, pen=(src.w["pen"] if src is not None and not ability else 0))
        if src is not None and hit and element and elem:
            self.add_load(src, tgt, element, elem)
        return dealt

    def src_amps(self, src, tgt, kind, element, ability):
        a = 0.0
        if src.typ == "Berserker":
            a += 0.6 * (1 - src.hp / src.maxhp)
        if kind == "kin":
            # Lastverteilung: Molok und nächster Verbündeter in 3 Feldern
            for m in self.units:
                if m.alive and m.side == src.side and m.arc == "Molok" and m.hard_stacks > 0:
                    if m is src or self.molok_partner(m) is src:
                        a += 0.25 * m.hard_stacks / 15
            if src.arc == "Kaliber":
                a += 0.10 * self.heck_stacks(src)
        if src.typ == "Lancer":
            pass  # Bündelung wird beim Linienangriff übergeben
        if src.typ == "Heliostat" and (src.heat_target is tgt or src.wpn == "Brennglas"):
            a += src.heat
        if src.typ == "Enhancer" and src.arc == "Rotor":
            pass
        if src.bind_partner_of is not None and tgt.target is src.bind_partner_of:
            a += 0.20
        if element and element.startswith("Feuer") and self.has(tgt, "burnout"):
            a += 0.20
        return a

    def molok_partner(self, m):
        al = [a for a in self.allies(m, False) if dist(a, m) <= 3]
        return min(al, key=lambda a: dist(a, m)) if al else None

    def apply_raw(self, src, tgt, raw, kind, hit=True, pen=0):
        if not tgt.alive or raw <= 0:
            return 0.0
        # Verhärtung (Bulwark)
        if tgt.typ == "Bulwark":
            if self.t - tgt.hard_last > 2.0:
                tgt.hard_stacks = 0
            raw *= 1 - min(0.45, 0.03 * tgt.hard_stacks)
            if hit:
                tgt.hard_stacks = min(15, tgt.hard_stacks + 1)
                tgt.hard_last = self.t
        total = 0.0
        if kind in ("status", "pierce"):
            fs, fl = 1.0, 1.0
        elif kind == "kin":
            fs, fl = 0.8, 1 - self.eff_armor(tgt, pen) / 100
        else:
            fs, fl = 1 - self.shieldgate(tgt) / 100, 0.8
        if tgt.sp > 0 and not kind == "pierce":
            s = min(tgt.sp, raw * fs)
            tgt.sp -= s
            total += s
            raw -= s / fs if fs > 0 else raw
        if raw > 0:
            l = raw * fl
            tgt.hp -= l
            total += l
        tgt.regen_from = self.t + 800 / tgt.rec
        if src is not None:
            src.st["dmg"] += total
            tgt.last_hit_by[src.id] = self.t
            tgt.dmg_by[src.id] = tgt.dmg_by.get(src.id, 0) + total
            if hit:
                self.combat_charge(src, "x")
        if hit:
            self.combat_charge(tgt, "y")
        # Baobab: Wurzeln speichern / Dornenschild merkt sich Angreifer
        if tgt.arc == "Baobab" and tgt.channel:
            if tgt.channel["kind"] == "wurzeln":
                tgt.stored += total * 0.5
            elif tgt.channel["kind"] == "dornen" and src is not None:
                tgt.reflect[src.id] = tgt.reflect.get(src.id, 0) + total
        return total

    def combat_charge(self, u, which):
        if u.w["puls"] != "Combatpuls" or not u.alive:
            return
        if self.t < u.puls_freeze_until:
            return
        v = u.w["cx"] if which == "x" else u.w["cy"]
        u.cpuls += v * self.puls_rate(u)

    def puls_rate(self, u):
        st = u.status.get("blockade")
        if st and st["until"] > self.t and st.get("saboto"):
            return 0.7
        return 1.0

    # -------------------------------------------------------------- Heilung
    def repair(self, src, tgt, amount, omni=False):
        if not tgt.alive or self.has(tgt, "blockade"):
            return 0.0
        h = min(amount, tgt.maxhp - tgt.hp)
        tgt.hp += h
        if h > 0:
            tgt.last_repaired = self.t
        g = 0.0
        if omni and not self.has(tgt, "emp"):
            g = min(amount - h, tgt.maxsp - tgt.sp) if amount > h else 0
            tgt.sp += max(0, g)
        if src is not None:
            src.st["heal"] += h + max(0, g)
        return h

    def shield_gift(self, src, tgt, amount):
        if not tgt.alive or self.has(tgt, "blockade") or self.has(tgt, "emp"):
            return 0.0
        if src is not None and src.arc == "Trombus":
            i = self.integ(tgt)
            if i < 0.5:
                amount *= 1 + 0.5 * (0.5 - i) / 0.5
        cap = tgt.maxsp * 1.5
        g = max(0.0, min(amount, cap - tgt.sp))
        tgt.sp += g
        if g > 0:
            tgt.last_repaired = self.t
        if src is not None:
            src.st["shield"] += g
        return g

    # -------------------------------------------------------------- Status
    def add_status(self, src, tgt, name, dur, stacks=1, cap=None, refresh_all=True, suppressor=None):
        if not tgt.alive:
            return
        s = tgt.status.get(name)
        if s and s["until"] > self.t:
            s["stacks"] = min(cap, s["stacks"] + stacks) if cap else s["stacks"]
            s["until"] = max(s["until"], self.t + dur) if not refresh_all else self.t + dur
            s["owner"] = src
        else:
            tgt.status[name] = dict(until=self.t + dur, stacks=min(cap, stacks) if cap else stacks, owner=src)
        sup = suppressor if suppressor is not None else (src is not None and src.typ == "Suppressor")
        tgt.status[name]["sup"] = sup
        tgt.status[name]["saboto"] = bool(src is not None and src.arc == "Saboto" and name == "blockade")
        tgt.status[name]["disto"] = bool(src is not None and src.arc == "Distolio")
        if src is not None:
            tgt.last_hit_by[src.id] = self.t

    def add_load(self, src, tgt, element, v):
        if not tgt.alive:
            return
        el = element.split(" ")[0]
        if el == "Feuer" and src.arc == "Zenith" and src.heat >= 0.399:
            v *= 2  # Glutkern
        tgt.loads[el] = tgt.loads.get(el, 0) + v
        tgt.load_last[el] = self.t
        while tgt.loads[el] >= 100:
            tgt.loads[el] -= 100
            self.trigger_element(src, tgt, el)

    def trigger_element(self, src, tgt, el):
        if el == "Feuer":
            s = tgt.status.get("burnout")
            if s and s["until"] > self.t:
                s["until"] = min(self.t + 8, s["until"] + 4)
            else:
                tgt.status["burnout"] = dict(until=self.t + 4, stacks=1, owner=src, next=self.t + 0.25)
        elif el == "Elektro":
            # Overload: Kettenblitz, 3 % max. Leben, 3 Sprünge à 2 Felder, +20 Elektro bei Folgezielen
            hit = [tgt]
            cur = tgt
            for _ in range(3):
                cand = [e for e in self.units if e.alive and e.side == tgt.side and e not in hit and dist(e, cur) <= 2]
                if not cand:
                    break
                cur = min(cand, key=lambda e: dist(e, cur))
                hit.append(cur)
            for i, e in enumerate(hit):
                self.apply_raw(src, e, 0.03 * e.maxhp, "status", hit=False)
        elif el == "Terra":
            if self.t < tgt.terra_immune:
                return
            if self.t > tgt.terra_until:
                tgt.terra = 0
            tgt.terra += 1
            tgt.terra_until = self.t + 4
            if tgt.terra >= 3:
                tgt.terra = 0
                tgt.terra_immune = self.t + 5
                self.apply_raw(src, tgt, 0.08 * tgt.maxhp, "pierce", hit=False)  # Beben direkt aufs Leben
                if tgt.channel:
                    tgt.channel = None
                self.push(src, tgt, 0.5, away_from=src)

    # -------------------------------------------------------------- Bewegung durch Fähigkeiten
    def push(self, src, tgt, d, away_from=None, toward=None):
        if not tgt.alive or self.t < tgt.unpushable_until:
            return
        ref = away_from or src
        if toward is not None:
            dx, dy = toward.x - tgt.x, toward.y - tgt.y
            L = math.hypot(dx, dy) or 1
            mv = min(d, max(0, L - 1.0))
            tgt.x += dx / L * mv
            tgt.y += dy / L * mv
        else:
            dx, dy = tgt.x - ref.x, tgt.y - ref.y
            L = math.hypot(dx, dy) or 1
            tgt.x += dx / L * d
            tgt.y += dy / L * d
        tgt.x = min(ARENA_W, max(0, tgt.x))
        tgt.y = min(ARENA_H, max(0, tgt.y))
        tgt.moved = True
        # Kingx: Anspringen
        for k in self.units:
            if (k.alive and k.arc == "Kingx" and k.side != tgt.side and dist(k, tgt) <= 5
                    and not (k.provoked_by is not None and self.t < k.provoke_until)):
                k.target = tgt
                k.jump_until = self.t + 1.2
                k.hp -= k.hp * 0.05  # Selbstschaden je Anspringen (PH), nie tödlich
                k.hp = max(1, k.hp)

    def provoke(self, src, tgt, dur):
        if self.t < tgt.provoke_immune or not tgt.alive:
            return
        tgt.provoked_by = src
        tgt.provoke_until = self.t + dur
        tgt.provoke_immune = self.t + dur + 5
        tgt.target = src

    # -------------------------------------------------------------- Fähigkeiten
    def cast(self, u):
        w = u.w
        name = w["faeh"]
        u.ability_count += 1
        u.st["abil"] += 1
        tgt = u.target if (u.target and u.target.alive) else self.choose_target(u)
        en = self.enemies(u)
        f = w["fdmg"]
        lock = w["sperr"]
        wn = u.wpn
        if wn == "Stanzhammer" and tgt:
            self.deal(u, tgt, f, "kin", ability=True)
            self.push(u, tgt, 1.25)
        elif wn == "Abrissbirne":
            for e in [e for e in en if dist(u, e) <= 1.5 + MELEE_SLACK]:
                self.deal(u, e, f, "kin", ability=True)
                self.provoke(u, e, 2.0)
        elif wn == "Trennschleifer":
            for e in [e for e in en if dist(u, e) <= 1.5 + MELEE_SLACK]:
                st, last = u.serie.get(e.id, (0, -9))
                if self.t - last > 5:
                    st = 0
                self.deal(u, e, f, "kin", ability=True, amp=0.15 * st)
                u.serie[e.id] = (min(3, st + 1), self.t)
        elif wn == "Poliermaschine":
            n = 0
            for e in [e for e in en if dist(u, e) <= 1.5 + MELEE_SLACK]:
                self.deal(u, e, f, "kin", ability=True)
                self.add_status(u, e, "verwundbar", 4, 1, cap=5)
                n += 1
            self.repair(u, u, 25 * n)
        elif wn == "Bolzengewehr":
            u.full_hit_next = 1
        elif wn == "Repetiergewehr":
            for e in [e for e in en if self.in_range(u, e)]:
                full = 1 if e is not u.target else 0
                self.deal(u, e, w["dmg"], "kin", ability=True, full=full)
        elif wn in ("Schneidlaser", "Plasmabrenner") and tgt:
            u.channel = dict(kind="strahl", end=self.t + 3.0, next=self.t + 0.5, tgt=tgt,
                             tick=(40 if wn == "Schneidlaser" else f / 6))
            lock = 3.0
        elif wn == "Photonenpistole":
            al = self.allies(u)
            if al:
                a = min(al, key=self.integ)
                self.shield_gift(u, a, 180 * self.power(u))
                a.buffs["sg"] = dict(until=self.t + 4, value=20)
                u.st["team"] += 30
        elif wn == "Phasenschweißer":
            for a in [a for a in self.allies(u) if dist(a, u) <= 2.5]:
                self.shield_gift(u, a, (w["team"] - 20) / 3 * self.power(u))
                a.buffs["tempo"] = dict(until=self.t + 4, value=0.2)
        elif wn == "Schwungrad" and tgt:
            self.deal(u, tgt, f, "kin", ability=True)
            self.add_status(u, tgt, "verwundbar", 4, 1, cap=5)
        elif wn == "Klingenrad":
            for e in [e for e in en if dist(u, e) <= 1.5 + MELEE_SLACK]:
                d = self.deal(u, e, 30, "kin", ability=True)
                raw = 30 * self.factor * self.power(u)
                e.leak_pool += 0.5 * raw
                e.leak_until = self.t + 3
                e.leak_owner = u
        elif wn == "Sperrnieter":
            cand = [e for e in en if self.in_range(u, e)]
            t2 = max(cand, key=lambda e: e.last_repaired) if cand else tgt
            if t2 is not None and t2.last_repaired < 0 and tgt is not None:
                t2 = tgt
            if t2:
                self.deal(u, t2, f, "kin", ability=True)
                self.add_status(u, t2, "blockade", 4)
                self.add_status(u, t2, "verwundbar", 4, 1, cap=5)
        elif wn == "Störsender" and tgt:
            for e in [e for e in en if dist(e, tgt) <= 2]:
                self.add_status(u, e, "blockade", 2.5)
        elif wn in ("Blattschild", "Dornenschild"):
            for e in [e for e in en if dist(u, e) <= 1.5 + MELEE_SLACK]:
                self.provoke(u, e, 4.0)
            u.channel = dict(kind="wurzeln" if wn == "Blattschild" else "dornen", end=self.t + 4.0)
            u.unpushable_until = self.t + 4.0
            u.stored = 0.0
            u.reflect = {}
            lock = 4.0
        elif wn in ("Rankenhaken",):
            mel = [e for e in en if e.w["range"] <= 2]
            pool = mel or en
            if pool:
                e = max(pool, key=lambda e: (self.dps_est(e), -dist(u, e)))
                self.push(u, e, 3.0, toward=u)
                self.provoke(u, e, 3.0)
                self.deal(u, e, f, "kin", ability=True)
                e.puls_freeze_until = self.t + 3
        elif wn == "Dornenpeitsche":
            for e in [e for e in en if dist(u, e) <= 3 + MELEE_SLACK]:
                self.deal(u, e, f, "kin", ability=True)
                self.add_status(u, e, "verwundbar", 4, 1, cap=5)
                e.puls_freeze_until = self.t + 3
        elif wn == "Sonnenstrahl":
            u.heat = 0.40
            u.heat_target = tgt
            u.heat_last = self.t
            u.buffs["as"] = dict(until=self.t + 3, value=0.5)
        elif wn == "Brennglas":
            cand = [e for e in en if self.in_range(u, e)]
            if cand:
                e = min(cand, key=self.integ)
                mult = 1 + (u.heat / 0.40) * 2 if u.heat > 0 else 1
                self.deal(u, e, w["dmg"] * mult, "en", ability=True, element=w["element"], elem=w["elem"])
                u.heat = 0.0
        elif wn in ("Lichtbogenwerfer", "Erdungsstab") and tgt:
            el = "Elektro" if wn == "Lichtbogenwerfer" else "Terra"
            jumps = 2 + min(3, sum(1 for e in en if self.has_any_status(e)))
            hit = [tgt]
            cur = tgt
            for _ in range(jumps):
                cand = [e for e in en if e not in hit and dist(e, cur) <= 2]
                if not cand:
                    break
                cur = min(cand, key=lambda e: dist(e, cur))
                hit.append(cur)
            for i, e in enumerate(hit):
                self.deal(u, e, f, "en", ability=True)
                self.add_load(u, e, el, 100 if i == 0 else 40)
        elif wn in ("Samenschleuder", "Kapselwerfer"):
            dbl = 2 if u.ability_count % 3 == 0 else 1
            if wn == "Samenschleuder":
                for a in [a for a in self.allies(u) if dist(a, u) <= 2.0]:
                    a.buffs["regen"] = dict(until=self.t + 4, value=w["team"] / 12 * dbl * self.power(u), src=u)
            else:
                al = self.allies(u)
                if al:
                    c = min(al, key=self.integ)
                    for a in [a for a in al if dist(a, c) <= 1.5]:
                        self.repair(u, a, w["team"] / 2.5 * dbl * self.power(u))
        elif wn == "Pollenwerfer" and tgt:
            self.deal(u, tgt, f, "kin", ability=True)
            self.halve_puls(tgt)
            self.add_status(u, tgt, "blockade", 4, suppressor=False)
        elif wn == "Knollenmörser":
            for a in [a for a in self.allies(u, False) if dist(a, u) <= 5]:
                self.add_puls(a, 0.5)
                a.buffs["power"] = dict(until=self.t + 5, value=0.5)
            self.add_puls(u, 0.25)
            u.buffs["power"] = dict(until=self.t + 5, value=0.25)
        elif wn == "Saugdorn":
            cand = [e for e in en if self.in_range(u, e)]
            if cand:
                e = max(cand, key=lambda e: e.sp)
                self.deal(u, e, f, "en", ability=True)
                cut = max(0.5 * e.maxsp, 50)
                e.sp = max(0.0, e.sp - cut)
                e.regen_from = self.t + 800 / e.rec
                self.add_status(u, e, "emp", 7)
        elif wn == "Sporenwolke" and tgt:
            for e in [e for e in en if dist(e, tgt) <= 2]:
                for k in list(e.buffs.keys()):
                    if k != "regen":
                        del e.buffs[k]
        u.lock_until = self.t + lock
        u.puls_wait_until = self.t + max(lock, w["wirk"] or 0)

    def has_any_status(self, e):
        return any(v["until"] > self.t for v in e.status.values()) or e.leak_until > self.t

    def halve_puls(self, e):
        p = e.w["puls"]
        if p == "Attackpuls":
            e.apuls = math.floor(e.apuls / 2)
        elif p == "Timepuls":
            e.tpuls *= 0.5
        else:
            e.cpuls *= 0.5

    def add_puls(self, a, frac):
        p = a.w["puls"]
        if p == "Attackpuls":
            a.apuls += math.ceil(a.w["pulswert"] * frac)
        elif p == "Timepuls":
            a.tpuls += a.w["pulswert"] * frac
        else:
            a.cpuls += a.w["cz"] * frac

    # -------------------------------------------------------------- Normalangriff
    def normal_attack(self, u):
        w = u.w
        tgt = u.target
        # Feldversorgung (Sustainer)
        if u.typ == "Sustainer":
            heal = w["dmg"] * self.power(u) * 0.5
            cand = []
            for a in self.allies(u):
                if not self.in_range(u, a) and a is not u:
                    continue
                miss = (a.maxsp - a.sp) if w["art"] == "Energie" else (a.maxhp - a.hp)
                if miss >= heal:
                    cand.append(a)
            if cand:
                a = min(cand, key=self.integ)
                if w["art"] == "Energie":
                    self.shield_gift(u, a, heal)
                else:
                    self.repair(u, a, heal)
                return True
        if tgt is None or not tgt.alive or not self.in_range(u, tgt):
            return False
        kind = "kin" if w["art"] == "kinetisch" else "en"
        full = 0
        if u.typ == "Sniper" and tgt.id not in u.sniper_seen:
            full += 1
            u.sniper_seen.add(tgt.id)
        if u.full_hit_next:
            full += u.full_hit_next
            u.full_hit_next = 0
        if u.wpn == "Schneidlaser":
            hits = self.line_targets(u, tgt, w["range"])
            amp = min(0.4, 0.1 * (len(hits) - 1))
            for e in hits:
                self.deal(u, e, w["dmg"], kind, element=w["element"], elem=w["elem"], amp=amp, normal_attack=True)
        elif u.wpn == "Plasmabrenner":
            hits = self.cone_targets(u, tgt, w["range"])
            amp = min(0.4, 0.1 * (len(hits) - 1))
            for e in hits:
                self.deal(u, e, w["dmg"], kind, element=w["element"], elem=w["elem"], amp=amp, normal_attack=True)
        elif u.wpn == "Knollenmörser":
            for e in [e for e in self.enemies(u) if dist(e, tgt) <= 1.0]:
                self.deal(u, e, w["dmg"], kind, normal_attack=True)
        else:
            el = w["element"] if w["elem"] else None
            self.deal(u, tgt, w["dmg"], kind, element=el, elem=w["elem"], full=full, normal_attack=True)
        return True

    def line_targets(self, u, tgt, rng, to_edge=False):
        dx, dy = tgt.x - u.x, tgt.y - u.y
        L = math.hypot(dx, dy) or 1
        reach = 20 if to_edge else rng + MELEE_SLACK
        bx, by = u.x + dx / L * reach, u.y + dy / L * reach
        out = []
        for e in self.enemies(u):
            d, _ = seg_dist(e.x, e.y, u.x, u.y, bx, by)
            if d <= 0.5:
                out.append(e)
        if tgt not in out:
            out.append(tgt)
        return out

    def cone_targets(self, u, tgt, rng):
        ang = math.atan2(tgt.y - u.y, tgt.x - u.x)
        out = []
        for e in self.enemies(u):
            d = dist(u, e)
            if d > rng + MELEE_SLACK:
                continue
            a = math.atan2(e.y - u.y, e.x - u.x)
            if abs((a - ang + math.pi) % (2 * math.pi) - math.pi) <= math.radians(45) or e is tgt:
                out.append(e)
        return out

    # -------------------------------------------------------------- Schritt
    def step(self):
        t = self.t
        alive = [u for u in self.units if u.alive]
        # Kanal-Fähigkeiten (Strahl, Baobab)
        for u in alive:
            ch = u.channel
            if not ch:
                continue
            if ch["kind"] == "strahl":
                if ch["tgt"] is None or not ch["tgt"].alive:
                    nt = self.choose_target(u)
                    ch["tgt"] = nt
                if t >= ch["next"] and ch["tgt"] is not None:
                    ch["next"] += 0.5
                    if u.wpn == "Schneidlaser":
                        hits = self.line_targets(u, ch["tgt"], 0, to_edge=True)
                    else:
                        hits = self.cone_targets(u, ch["tgt"], u.w["range"])
                    amp = min(0.4, 0.1 * (len(hits) - 1))
                    for e in hits:
                        self.deal(u, e, ch["tick"], "en", ability=True, element=u.w["element"], elem=u.w["elem"], amp=amp)
                        if u.arc == "Hysterio":
                            self.add_status(u, e, "korrosion", 4, 1, cap=10)
                if t >= ch["end"]:
                    u.channel = None
            elif ch["kind"] in ("wurzeln", "dornen") and t >= ch["end"]:
                if ch["kind"] == "wurzeln":
                    self.repair(u, u, u.stored, omni=True)
                else:
                    for sid, d in u.reflect.items():
                        s = self.units[sid]
                        if s.alive:
                            self.apply_raw(u, s, d * 0.5, "en", hit=False)
                u.channel = None
        # Ziel und Bewegung
        for u in alive:
            if not u.alive:
                continue
            if u.target is None or not u.target.alive or (u.provoked_by is not None and t >= u.provoke_until and u.target is u.provoked_by):
                if u.provoked_by is not None and t >= u.provoke_until:
                    u.provoked_by = None
                u.target = self.choose_target(u)
            if u.provoked_by is not None and t < u.provoke_until and u.provoked_by.alive:
                u.target = u.provoked_by
            tg = u.target
            u.moved = False
            if tg is None or t < u.lock_until:
                continue
            if u.typ == "Sustainer":
                # bleibt in Reichweite der Verbündeten, aber nah genug für Gegner
                pass
            rng = u.w["range"]
            d = dist(u, tg)
            if d > rng + MELEE_SLACK - 0.05:
                sp = self.speed(u) * (4 if t < u.jump_until else 1)
                step = min(sp * DT, d - (rng + MELEE_SLACK - 0.1))
                if step > 0:
                    u.x += (tg.x - u.x) / d * step
                    u.y += (tg.y - u.y) / d * step
                    u.moved = True
            if u.moved and u.arc == "Kaliber":
                u.still_since = t
        # Abstoßen
        for i, a in enumerate(alive):
            for b in alive[i + 1:]:
                d = dist(a, b)
                if 0 < d < 0.8:
                    o = (0.8 - d) / 2
                    nx, ny = (b.x - a.x) / d, (b.y - a.y) / d
                    if t >= a.unpushable_until:
                        a.x -= nx * o
                        a.y -= ny * o
                    if t >= b.unpushable_until:
                        b.x += nx * o
                        b.y += ny * o
        # Angriffe und Pulse
        for u in alive:
            if not u.alive:
                continue
            u.cd -= DT
            if u.typ == "Heliostat":
                if u.heat_target is not u.target and u.wpn != "Brennglas":
                    u.heat = 0.0
                    u.heat_target = u.target
                elif u.target is not None and self.in_range(u, u.target) and t >= u.lock_until:
                    u.heat = min(0.40, u.heat + 0.05 * DT)
                    u.heat_target = u.target
            frozen = t < u.puls_freeze_until
            if u.w["puls"] == "Timepuls" and t >= u.puls_wait_until and not frozen:
                u.tpuls += DT * self.puls_rate(u)
            if t < u.lock_until:
                continue
            if u.cd <= 0 and u.target is not None:
                if self.normal_attack(u):
                    u.cd = 100 / self.attack_speed(u)
                    if u.w["puls"] == "Attackpuls" and not frozen:
                        u.apuls += self.puls_rate(u)
            # Auslösen
            p = u.w["puls"]
            ready = ((p == "Attackpuls" and u.apuls >= u.w["pulswert"]) or
                     (p == "Timepuls" and u.tpuls >= u.w["pulswert"]) or
                     (p == "Combatpuls" and u.cpuls >= u.w["cz"]))
            if ready and self.enemies(u):
                if p == "Attackpuls":
                    u.apuls -= u.w["pulswert"]
                elif p == "Timepuls":
                    u.tpuls = 0
                else:
                    u.cpuls = 0
                self.cast(u)
        # Bloom: Puls-Ladung alle 6 s
        for u in alive:
            if u.arc == "Bloom" and u.alive:
                u.bloom_timer -= DT
                if u.bloom_timer <= 0:
                    u.bloom_timer += 6
                    for a in [a for a in self.allies(u) if dist(a, u) <= 3]:
                        p = a.w["puls"]
                        if p == "Attackpuls":
                            a.apuls += 1
                        elif p == "Timepuls":
                            a.tpuls += 1
                        else:
                            a.cpuls += 10
        # Stati, Regeneration, Kernschmelze
        for u in alive:
            if not u.alive:
                continue
            b = u.status.get("burnout")
            if b and b["until"] > t:
                while b["next"] <= t:
                    b["next"] += 0.25
                    self.apply_raw(b["owner"], u, 4, "status", hit=False)
            if u.leak_until > t and u.leak_pool > 0:
                rem = max(DT, u.leak_until - t)
                amt = u.leak_pool * DT / rem
                u.leak_pool -= amt
                self.apply_raw(u.leak_owner, u, amt, "status", hit=False)
            rg = u.buffs.get("regen")
            if rg and rg["until"] > t:
                self.repair(rg["src"], u, rg["value"] * DT)
            if u.sp < u.maxsp and t >= u.regen_from and not self.has(u, "emp"):
                u.sp = min(u.maxsp, u.sp + u.maxsp * 0.03 * u.rec / 100 * DT)
            if t >= MELTDOWN_START:
                rate = (1 + 0.2 * int(t - MELTDOWN_START)) / 100
                u.sp = max(0.0, u.sp - u.maxsp * rate * DT)
                u.hp -= u.maxhp * rate * DT
            for el, last in list(u.load_last.items()):
                if t - last > 3 and u.loads.get(el, 0) > 0:
                    u.loads[el] = max(0, u.loads[el] - 200 * DT)
            u.st["alive_t"] = t
        # Distelknospen: auslaufende EMPs von Distolio
        for u in alive:
            e = u.status.get("emp")
            if e and e.get("disto") and e["until"] <= t and not e.get("budded"):
                e["budded"] = True
                self.buds.append((t + 1.5, u.x, u.y, e["owner"]))
        for bud in list(self.buds):
            if bud[0] <= t:
                self.buds.remove(bud)
                _, bx, by, own = bud
                for e in self.units:
                    if e.alive and own is not None and e.side != own.side and math.hypot(e.x - bx, e.y - by) <= 1 + MELEE_SLACK:
                        self.deal(own, e, 40, "en", ability=True)
                        self.add_load(own, e, "Terra", 40)
        # Tod
        for u in alive:
            if u.alive and u.hp <= 0:
                u.alive = False
                u.hp = 0
                self.on_death(u)
        self.t += DT

    def on_death(self, d):
        # Kill und Kill-Beteiligung
        killer = max(d.last_hit_by.items(), key=lambda kv: kv[1])[0] if d.last_hit_by else None
        if killer is not None:
            self.units[killer].st["kills"] += 1
        for k in self.units:
            if k.alive and k.arc == "Kingx" and k.side != d.side:
                lh = d.last_hit_by.get(k.id, -99)
                if self.t - lh <= 3 or d.dmg_by.get(k.id, 0) >= 0.25 * (d.maxhp + d.maxsp):
                    self.repair(k, k, 150)
        # Nachwirkung: Suppressor-Debuffs springen mit halber Restdauer
        rest = [e for e in self.units if e.alive and e.side == d.side]
        if not rest:
            return
        nxt = min(rest, key=lambda e: dist(e, d))
        for name, s in d.status.items():
            if s.get("sup") and s["until"] > self.t:
                half = (s["until"] - self.t) / 2
                self.add_status(s["owner"], nxt, name, half, s["stacks"], cap=5 if name == "verwundbar" else None, suppressor=True)
                if name == "emp":
                    nxt.sp = max(0.0, nxt.sp - max(0.5 * nxt.maxsp, 50))
                if s.get("disto"):
                    self.buds.append((self.t + 1.5, d.x, d.y, s["owner"]))

    def run(self):
        while self.t < TIME_LIMIT:
            self.step()
            a0 = any(u.alive for u in self.units if u.side == 0)
            a1 = any(u.alive for u in self.units if u.side == 1)
            if not a0 or not a1:
                return (0 if a0 else (1 if a1 else -1)), self.t
        return -1, self.t


def battle(data, team0, team1, seed=1, factor=None):
    b = Battle(data, team0, team1, seed=seed, factor=factor)
    winner, t = b.run()
    return winner, t, b

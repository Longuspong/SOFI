class_name PlanData
extends RefCounted
## Der Plan eines Teams: Aufstellung (wo stehen wir, welches Ziel verfolgen wir) + Taktik (wen greifen wir an, wann zünden wir).
##
## Kreislauf der Aufstellungen: Wall schlägt Keil, Keil schlägt Zange, Zange schlägt Fächer, Fächer schlägt Wall.
## Wer im Vorteil ist, macht den ganzen Kampf über mehr Schaden (edge_pm) und nimmt weniger (edge_dr_pm), je im 3 gegen 3
## und im 5 gegen 5. Alle Zahlen PH. Ziel: Der passende Plan gewinnt einen knappen Kampf in etwa 70 % der Fälle, der falsche
## in 10 bis 35 %, und keine Aufstellung ist insgesamt besser. Gemessen mit tools/matrix.sh forms (echte Gegner aus Akt 1).

const FORMATIONS: Array[StringName] = [&"wall", &"wedge", &"pincer", &"fan"]
const TACTICS: Array[StringName] = [&"instinct", &"focus", &"hunt", &"guard", &"volley"]

const FORMATION := {
	&"wall": {
		name = "Wall", goal = "Aushalten", beats = &"wedge", edge_pm = [150, 190], edge_dr_pm = [200, 180],
		text = "Die Front rückt als geschlossene Linie langsam vor. Dahinter wird geschossen.",
		why = "Ein Keil läuft sich an der Linie fest.",
	},
	&"wedge": {
		name = "Keil", goal = "Durchbrechen", beats = &"pincer", edge_pm = [350, 520], edge_dr_pm = [100, 200],
		text = "Alle stürmen schnell durch die Mitte und stürzen sich auf die hintere Reihe.",
		why = "Eine Zange ist in der Mitte dünn, dort bricht der Keil durch.",
	},
	&"pincer": {
		name = "Zange", goal = "Umgehen", beats = &"fan", edge_pm = [350, 420], edge_dr_pm = [150, 200],
		text = "Zwei laufen außen herum und fallen dem Gegner in den Rücken. Die Mitte rückt langsam nach.",
		why = "Ein weiter Fächer kann seine Schützen nicht schützen.",
	},
	&"fan": {
		name = "Fächer", goal = "Abstand halten", beats = &"wall", edge_pm = [200, 250], edge_dr_pm = [100, 100],
		text = "Weit auseinander. Schützen weichen zurück, wenn ihnen jemand zu nahe kommt.",
		why = "Ein Wall ist langsam und lässt sich aus der Ferne zerlegen.",
	},
}

const TACTIC := {
	&"instinct": {
		name = "Instinkt", text = "Jeder ARC kämpft, wie es seinem Typ liegt.",
		tip = "Gut, wenn deine ARCs verschiedene Ziele brauchen.",
	},
	&"focus": {
		name = "Fokus", text = "Alle auf einen: das schwächste Ziel in Reichweite, bis es fällt.",
		tip = "Gut gegen Heiler und dicke Panzer.",
	},
	&"hunt": {
		name = "Jagd", text = "Erst die Unterstützer, dann die Schützen: mehr Schaden an ihnen, aber offene Deckung.",
		tip = "Gut mit schnellen ARCs oder großer Reichweite.",
	},
	&"guard": {
		name = "Leibwache", text = "Alle schützen euren zerbrechlichsten ARC und schlagen, wer ihn angreift.",
		tip = "Gut, wenn ein ARC den ganzen Schaden macht.",
	},
	&"volley": {
		name = "Salve", text = "Fähigkeiten werden aufgespart und dann alle zusammen verstärkt gezündet.",
		tip = "Gut mit starken Fähigkeiten, schlecht in kurzen Kämpfen.",
	},
}

## Plätze: [Rolle, seitlich, Abstand zur Mittellinie] in Milli-Feldern.
const SLOTS_3 := {
	&"wall": [[&"front", -1500, 2300], [&"front", 1500, 2300], [&"back", 0, 4500]],
	&"wedge": [[&"tip", 0, 2100], [&"back", -1700, 3700], [&"back", 1700, 3700]],
	&"pincer": [[&"flank_l", -3300, 3000], [&"flank_r", 3300, 3000], [&"front", 0, 4600]],
	&"fan": [[&"front", 0, 2700], [&"back", -2900, 4600], [&"back", 2900, 4600]],
}
const SLOTS_5 := {
	&"wall": [[&"front", -2700, 2600], [&"front", 0, 2300], [&"front", 2700, 2600], [&"back", -1500, 5000], [&"back", 1500, 5000]],
	&"wedge": [[&"tip", 0, 2100], [&"front", -1700, 3400], [&"front", 1700, 3400], [&"back", -1000, 5300], [&"back", 1000, 5300]],
	&"pincer": [[&"flank_l", -3900, 2400], [&"flank_r", 3900, 2400], [&"front", 0, 4100], [&"back", -1700, 5600], [&"back", 1700, 5600]],
	&"fan": [[&"front", 0, 2500], [&"front", -2400, 3700], [&"front", 2400, 3700], [&"back", -3700, 5500], [&"back", 3700, 5500]],
}

## Regeln, mit denen im Spiel gekämpft wird (Tests und Werkzeuge nutzen dieselben). Zahlen PH.
## damage_pm: Kämpfe sollen 15 bis 45 s dauern, nicht 60 bis 80 wie bisher. adapter: jeder ARC zählt nur für seine Fraktion.
## space_pm: Abstand, den Verbündete halten (Promille ihrer Größe). cast_gap_ms: Pause zwischen zwei Fähigkeiten einer Seite.
## quake_stacks: so viele volle Erde-Ladungen braucht ein Beben. Mit dreien löste ein einzelner Erde-Charger so gut wie nie aus.
## charge_hold_ms: so lange bleibt Ladung nach dem letzten Treffer stehen: den ganzen Kampf. Jeder Treffer zählt, nichts läuft
## heimlich wieder leer. Vorher waren es 3 s, und langsame Schützen verloren ihre Ladung zwischen zwei Schüssen.
const RULES := {
	matchups = true, adapter = false, meltdown = false, damage_pm = 1250, overheat_ms = 40000, time_limit_ms = 120000,
	space_pm = 1800, cast_gap_ms = 700, quake_stacks = 1, charge_hold_ms = 1000000000, strikes_count = true,
}

## „+15 % Schaden, 20 % Schutz“: was der Vorteil dieser Aufstellung bringt
static func edge_text(f: StringName, count: int) -> String:
	var i := 0 if count <= 3 else 1
	return "+%d %% Schaden, %d %% Schutz" % [FORMATION[f].edge_pm[i] / 10, FORMATION[f].edge_dr_pm[i] / 10]


## Kampffläche (Breite, Höhe) in Milli-Feldern.
## Schmal, damit die Figuren auf dem Handy groß genug sind (PH; bis 27.12.2026: 9 × 13 und 11 × 15).
const ARENA_3 := Vector2i(8200, 13000)
const ARENA_5 := Vector2i(9600, 15000)


## 1 = a ist gegen b im Vorteil, -1 = im Nachteil, 0 = ausgeglichen.
static func matchup(a: StringName, b: StringName) -> int:
	if not FORMATION.has(a) or not FORMATION.has(b):
		return 0
	if FORMATION[a].beats == b:
		return 1
	if FORMATION[b].beats == a:
		return -1
	return 0


## Aufstellung, die diese hier schlägt.
static func counter_of(f: StringName) -> StringName:
	for k in FORMATIONS:
		if FORMATION[k].beats == f:
			return k
	return &""


static func slots(f: StringName, count: int) -> Array:
	var table: Dictionary = SLOTS_3 if count <= 3 else SLOTS_5
	return table[f]


static func arena_for(count: int) -> Arena:
	var s := ARENA_3 if count <= 3 else ARENA_5
	return Arena.rect(s.x, s.y)


## Wie gut passt ein ARC auf eine Rolle? Höher = besser (nur für den Vorschlag „Automatisch“).
static func fit(def: Dictionary, role: StringName) -> int:
	var front: bool = def.arc_class == &"frontliner"
	match role:
		&"tip":
			return (1000 if front else 0) + def.stats.integrity / 10
		&"front":
			return (900 if front else 200 if def.movement == &"advance" else 0) + def.stats.integrity / 10
		# Eine Flanke braucht Schaden, die andere darf ein Frontliner sein. Unterstützer gehen dort unter:
		# gemessen 57 % Siege mit zwei Schadens-ARCs, 58 % mit Schaden und Front, 9 % mit Front und Unterstützer
		&"flank_l":
			return (900 if def.arc_class == &"dps" else 500 if front else 0) + def.stats.speed * 2
		&"flank_r":
			return (560 if front else 500 if def.arc_class == &"dps" else 0) + def.stats.speed * 2
	return 0 if front else 1000 - def.stats.integrity / 10


## Verteilt ARCs auf die Plätze einer Aufstellung. Liefert je Platz den Index des ARCs (-1 = leer).
## taken: Plätze, auf denen schon jemand steht.
static func auto_assign(defs: Array, f: StringName, count: int, taken: Array = []) -> Array[int]:
	var table := slots(f, count)
	var out: Array[int] = []
	out.resize(table.size())
	out.fill(-1)
	var free := range(defs.size())
	# Wichtige Plätze zuerst: Spitze, Front, Flanken, dann hinten
	var order := range(table.size())
	var rank := {&"tip": 0, &"front": 1, &"flank_l": 2, &"flank_r": 2, &"back": 3}
	order.sort_custom(func(a, b): return rank[table[a][0]] < rank[table[b][0]] if rank[table[a][0]] != rank[table[b][0]] else a < b)
	for si in order:
		if free.is_empty():
			break
		if taken.has(si):
			continue
		var best: int = free[0]
		for i in free:
			if fit(defs[i], table[si][0]) > fit(defs[best], table[si][0]):
				best = i
		out[si] = best
		free.erase(best)
	return out


## Platzierungen für Battle: entries = Liste von {def, …} in Platz-Reihenfolge (leere Plätze als {}).
static func placements(entries: Array, f: StringName, side: int, arena: Arena, count: int) -> Array:
	var table := slots(f, count)
	var out: Array = []
	var cx := arena.w / 2
	var cy := arena.h / 2
	for i in mini(entries.size(), table.size()):
		var e: Dictionary = entries[i]
		if e.is_empty():
			continue
		var s: Array = table[i]
		var p := e.duplicate()
		p.x = cx + (s[1] if side == 0 else -s[1])
		p.y = cy - s[2] if side == 0 else cy + s[2]
		p.slot_role = s[0]
		p.slot = i
		out.append(p)
	return out

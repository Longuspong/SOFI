class_name SkillData
extends RefCounted
## Skilltree: je ARC drei Wesenszüge (Spalten) und vier Reihen. Jede Reihe ist eine Entscheidung:
## Man lernt genau einen der drei Knoten, die anderen beiden bleiben zu (Nutzer, 27.12.2026: „alles freischalten ist zu beliebig“).
## Die vierte Reihe sind die Schlüsselknoten: Sie kosten einen Energiekern und verlangen KEY_NEED Knoten desselben Wesenszugs.
##
## Ein Knoten besteht aus Namen und Änderungen (ops). Die Beschreibung entsteht aus den ops,
## Text und Wirkung können also nie auseinanderlaufen. Alle Zahlen PH.
## Waffen und Fähigkeiten sind fest (Nutzer, 13. und 27.12.2026): Kein Knoten tauscht sie aus.
##
## ops: ["mul", Pfad, Promille]  ["add", Pfad, Zahl]  ["set", Pfad, Wert]  ["perk", Name, Wert]

const BRANCHES := 3
const NODES := 4
## Ab dieser Stufe öffnet sich die Reihe (PH)
const ROW_LEVEL: Array[int] = [2, 3, 4, 5]
## So viele Knoten desselben Wesenszugs verlangt sein Schlüsselknoten (PH)
const KEY_NEED := 2

const TREES := {
	"molok": [
		{name = "Mauer", text = "Steht, wenn alle anderen liegen.", nodes = [
			["Dicke Platten", [["mul", "stats.integrity", 1100]]],
			["Eingerastet", [["mul", "passive.decay_ms", 2000]]],
			["Nachgießen", [["perk", "regen_pm", 3]]],
			["Letzte Schicht", [["perk", "second_wind_pm", 250]]]]},
		{name = "Abrisskommando", text = "Macht Platz, notfalls mit dem ganzen Körper.", nodes = [
			["Schwerer Kopf", [["mul", "weapon.damage", 1150]]],
			["Volle Presse", [["mul", "weapon.ability.damage", 1400]]],
			["Dellen", [["perk", "corrode_hit", 1]]],
			["Dampframme", [["perk", "sweep_pm", 700]]]]},
		{name = "Vorarbeiter", text = "Gibt den Takt vor, die anderen schlagen zu.", nodes = [
			["Werksschutz", [["add", "stats.armor", 8]]],
			["Taktgeber", [["mul", "arc_passive.max_boost_pm", 1600]]],
			["Alle Mann", [["perk", "team_shield", 90]]],
			["Schichtwechsel", [["perk", "team_power_pm", 250]]]]},
	],
	"kingx": [
		{name = "Wüterich", text = "Ein Feuerkämpfer, der nur nach vorn kennt.", nodes = [
			["Scharfe Kante", [["mul", "weapon.damage", 1120], ["mul", "weapon.ability.damage", 1120]]],
			["Im Rausch", [["mul", "passive.max_damage_pm", 1400], ["mul", "passive.max_attack_speed_pm", 1400]]],
			["Nachsetzen", [["perk", "execute_pm", 300]]],
			["Kettenreaktion", [["perk", "kill_pulse", 1], ["perk", "kill_speed_pm", 300]]]]},
		{name = "Dauerläufer", text = "Repariert sich an dem, was er zerlegt.", nodes = [
			["Dickes Fell", [["mul", "stats.integrity", 1120]]],
			["Funkenflug", [["perk", "lifesteal_pm", 90]]],
			["Nachglühen", [["perk", "kill_heal_pm", 150]]],
			["Zweiter Atem", [["perk", "second_wind_pm", 250]]]]},
		{name = "Quälgeist", text = "Macht andere mürbe, bis sie von allein fallen.", nodes = [
			["Raue Scheibe", [["perk", "vuln_every", 3]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Salz in die Wunde", [["perk", "vs_status_pm", 200]]],
			["Offene Wunden", [["perk", "cast_vuln", 1], ["perk", "leech_status_pm", 150]]]]},
	],
	"kaliber": [
		{name = "Scharfschütze", text = "Atmet aus, wartet, trifft.", nodes = [
			["Ruhige Hand", [["mul", "arc_passive.stack_ms", 700]]],
			["Erstschlag", [["perk", "opener_pm", 200]]],
			["Durchschlag", [["add", "weapon.penetration", 25]]],
			["Ein Schuss, ein Ziel", [["perk", "perfect_every", 4]]]]},
		{name = "Dauerfeuer", text = "Lieber zehnmal treffen als einmal zielen.", nodes = [
			["Schneller Verschluss", [["mul", "weapon.attack_speed", 1120]]],
			["Splitter", [["perk", "splash_pm", 250]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Doppellader", [["perk", "repeat_every", 3]]]]},
		{name = "Einzelgänger", text = "Kommt auch allein wieder nach Hause.", nodes = [
			["Gepanzerter Rücken", [["mul", "stats.integrity", 1200]]],
			["Leichte Beine", [["mul", "stats.speed", 1200]]],
			["Notschild", [["perk", "cast_shield_pm", 120]]],
			["Kopfgeld", [["perk", "kill_pulse", 1], ["perk", "kill_heal_pm", 250]]]]},
	],
	"hysterio": [
		{name = "Schneidbrenner", text = "Hält drauf, bis es durch ist.", nodes = [
			["Heller Strahl", [["mul", "weapon.damage", 1120], ["mul", "weapon.ability.damage", 1120]]],
			["Aufreißen", [["set", "arc_passive.corrosion_per_tick", 2]]],
			["Länger dran", [["add", "weapon.ability.duration_ms", 1000]]],
			["Weißglut", [["perk", "beam_ramp_pm", 150]]]]},
		{name = "Reihenmacher", text = "Freut sich über jeden, der sich hinten anstellt.", nodes = [
			["Breiter Strahl", [["mul", "weapon.shape.width", 1800], ["mul", "weapon.ability.width", 1800]]],
			["Enge Bündel", [["mul", "passive.per_extra_pm", 1400], ["mul", "passive.max_pm", 1400]]],
			["Blendwerk", [["perk", "slow_hit_pm", 150]]],
			["Nachbrennen", [["perk", "double_cast_every", 2]]]]},
		{name = "Panzerskorpion", text = "Weniger Hitze, mehr Hülle.", nodes = [
			["Schuppen", [["mul", "stats.integrity", 1120]]],
			["Wärmetauscher", [["perk", "lifesteal_pm", 70]]],
			["Geduckt", [["perk", "last_stand_pm", 200]]],
			["Häutung", [["perk", "second_wind_pm", 250]]]]},
	],
	"trombus": [
		{name = "Schildmacher", text = "Erst abdichten, dann reden.", nodes = [
			["Dicke Dichtung", [["mul", "weapon.ability.amount", 1250]]],
			["Bedarfsgerecht", [["mul", "arc_passive.max_bonus_pm", 1800]]],
			["Frühschicht", [["perk", "start_pulse_pm", 500]]],
			["Zweite Naht", [["perk", "seal_second_pm", 700]]]]},
		{name = "Sanitäter", text = "Ist immer genau da, wo es knirscht.", nodes = [
			["Schnelle Hände", [["mul", "weapon.attack_speed", 1150]]],
			["Volle Ladung", [["mul", "passive.share_pm", 1300]]],
			["Erste Hilfe", [["perk", "team_heal_pm", 60]]],
			["Doppelt genäht", [["perk", "double_cast_every", 2]]]]},
		{name = "Rammwagen", text = "Ein Helfer, der auch austeilt.", nodes = [
			["Blei im Lauf", [["mul", "weapon.damage", 1250]]],
			["Breite Reifen", [["mul", "stats.integrity", 1150]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Angriffsbefehl", [["perk", "team_power_pm", 200], ["perk", "team_speed_pm", 100]]]]},
	],
	"rotor": [
		{name = "Taktgeber", text = "Alle drehen mit.", nodes = [
			["Großer Kreis", [["mul", "arc_passive.radius", 1400]]],
			["Mehr Schwung", [["mul", "arc_passive.value_pm", 1450]]],
			["Mitreißen", [["perk", "team_speed_pm", 150]]],
			["Volle Drehzahl", [["perk", "team_power_pm", 250]]]]},
		{name = "Klingentänzer", text = "Wer zu nahe kommt, verliert Öl.", nodes = [
			["Geschliffen", [["mul", "weapon.damage", 1150]]],
			["Blutspur", [["perk", "vuln_every", 4]]],
			["Kreiselkraft", [["perk", "cast_speed_pm", 300]]],
			["Ölspur", [["perk", "leak_every", 2]]]]},
		{name = "Standfest", text = "Kippt nie um.", nodes = [
			["Schwungmasse", [["mul", "stats.integrity", 1100]]],
			["Ablenken", [["add", "stats.armor", 6]]],
			["Aufziehen", [["perk", "cast_heal_pm", 50]]],
			["Stehaufkreisel", [["perk", "second_wind_pm", 250]]]]},
	],
	"saboto": [
		{name = "Störenfried", text = "Nichts funktioniert, wenn er in der Nähe ist.", nodes = [
			["Festgefressen", [["mul", "weapon.ability.repair_lock_ms", 1500]]],
			["Wackelkontakt", [["mul", "arc_passive.slow_pm", 1500]]],
			["Sand im Getriebe", [["perk", "slow_hit_pm", 200]]],
			["Dominoeffekt", [["perk", "lock_spread", 2]]]]},
		{name = "Kopfjäger", text = "Sucht sich immer den Wichtigsten.", nodes = [
			["Spitze Nieten", [["mul", "weapon.damage", 1150]]],
			["Jagdtrieb", [["perk", "hunter_pm", 250]]],
			["Wunder Punkt", [["perk", "vs_status_pm", 200]]],
			["Vollstrecker", [["perk", "execute_pm", 300], ["perk", "kill_pulse", 1]]]]},
		{name = "Fluchtkünstler", text = "War nie hier.", nodes = [
			["Leichtlauf", [["mul", "stats.speed", 1200]]],
			["Verkleidung", [["mul", "stats.integrity", 1100]]],
			["Nebelwand", [["perk", "cast_shield_pm", 60]]],
			["Doppelter Boden", [["perk", "second_wind_pm", 250]]]]},
	],
	"baobab": [
		{name = "Alter Baum", text = "Hat schon Schlimmeres überlebt.", nodes = [
			["Dicke Rinde", [["mul", "stats.integrity", 1120]]],
			["Tiefe Wurzeln", [["add", "weapon.ability.duration_ms", 1500]]],
			["Saftfluss", [["perk", "regen_pm", 5]]],
			["Jahresringe", [["perk", "ring_dr_pm", 80]]]]},
		{name = "Dornenkrone", text = "Wer ihn schlägt, schlägt sich selbst.", nodes = [
			["Dornen", [["perk", "thorns_pm", 150]]],
			["Harte Spitzen", [["mul", "weapon.ability.share_pm", 1500]]],
			["Astschlag", [["mul", "weapon.damage", 1300]]],
			["Dornenwald", [["perk", "thorns_pm", 200], ["mul", "weapon.ability.taunt_radius", 2000]]]]},
		{name = "Schattenspender", text = "Unter seiner Krone ist Platz für alle.", nodes = [
			["Breite Krone", [["mul", "passive.radius", 1500]]],
			["Tragende Äste", [["mul", "passive.share_pm", 1400]]],
			["Blätterdach", [["perk", "team_shield", 110]]],
			["Urwald", [["perk", "team_heal_pm", 80], ["perk", "team_power_pm", 150]]]]},
	],
	"tendril": [
		{name = "Fallensteller", text = "Wer hinten steht, steht nicht sicher.", nodes = [
			["Lange Ranken", [["mul", "weapon.ability.pull_distance", 1500], ["mul", "weapon.range", 1200]]],
			["Fester Griff", [["mul", "arc_passive.ms", 1500]]],
			["Widerhaken", [["perk", "cast_vuln", 2]]],
			["Schleppnetz", [["perk", "pull_more", 1]]]]},
		{name = "Würger", text = "Lässt nicht los.", nodes = [
			["Scharfe Dornen", [["mul", "weapon.damage", 1300]]],
			["Zuziehen", [["perk", "vs_status_pm", 300]]],
			["Rindenbrecher", [["perk", "corrode_hit", 2]]],
			["Doppelschlinge", [["perk", "double_cast_every", 2]]]]},
		{name = "Beschützer", text = "Sucht sich einen Freund und bleibt.", nodes = [
			["Zähe Fasern", [["mul", "stats.integrity", 1120]]],
			["Enges Band", [["mul", "passive.boost_pm", 1750]]],
			["Nachwachsen", [["perk", "cast_heal_pm", 80]]],
			["Rankenpanzer", [["perk", "last_stand_pm", 300], ["perk", "thorns_pm", 150]]]]},
	],
	"zenith": [
		{name = "Brennglas", text = "Sammelt alles für einen Moment.", nodes = [
			["Klare Linse", [["mul", "weapon.damage", 1100]]],
			["Vorgeglüht", [["mul", "passive.per_second_pm", 1600]]],
			["Brandmal", [["perk", "vs_status_pm", 200]]],
			["Sonnenstich", [["perk", "heat_crit_every", 3]]]]},
		{name = "Dauerglut", text = "Wird heißer, je länger man wartet.", nodes = [
			["Mehr Hitze", [["mul", "passive.max_pm", 1500]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Lange Mittagsstunde", [["add", "weapon.ability.duration_ms", 2000]]],
			["Streulicht", [["perk", "splash_pm", 350]]]]},
		{name = "Abendrot", text = "Lebt von dem Licht, das er abgibt.", nodes = [
			["Holzrahmen", [["mul", "stats.integrity", 1120]]],
			["Sonnensegel", [["perk", "start_shield_pm", 80]]],
			["Lichtschirm", [["perk", "cast_shield_pm", 80]]],
			["Sonnenfresser", [["perk", "lifesteal_pm", 150]]]]},
	],
	"flare": [
		{name = "Gewitter", text = "Ein Blitz kommt selten allein.", nodes = [
			["Mehr Funken", [["add", "weapon.ability.jumps", 1]]],
			["Weite Sprünge", [["mul", "weapon.ability.jump_range", 1400]]],
			["Aufgeladen", [["perk", "start_pulse_pm", 500]]],
			["Kettensturm", [["perk", "double_cast_every", 2]]]]},
		{name = "Überspannung", text = "Macht aus jedem Kratzer ein Problem.", nodes = [
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Nachhall", [["perk", "status_pm", 300]]],
			["Reizleitung", [["perk", "vs_status_pm", 200]]],
			["Dauerentladung", [["perk", "splash_pm", 600]]]]},
		{name = "Irrlicht", text = "Schwer zu fassen, schwer zu löschen.", nodes = [
			["Leichtfüßig", [["mul", "stats.speed", 1200]]],
			["Blütenhülle", [["mul", "stats.integrity", 1120]]],
			["Funkenschild", [["perk", "cast_shield_pm", 80]]],
			["Geistesblitz", [["perk", "kill_pulse", 1], ["perk", "kill_heal_pm", 250]]]]},
	],
	"chlora": [
		{name = "Gärtner", text = "Wo gesät wird, wächst alles wieder.", nodes = [
			["Guter Boden", [["mul", "weapon.ability.amount", 1250]]],
			["Glücksklee", [["set", "arc_passive.every", 2]]],
			["Weites Beet", [["mul", "weapon.ability.radius", 1400]]],
			["Immergrün", [["perk", "bed_guard_pm", 200]]]]},
		{name = "Pfleger", text = "Hat für jeden einen Samen übrig.", nodes = [
			["Flinke Samen", [["mul", "weapon.attack_speed", 1150]]],
			["Volle Hand", [["mul", "passive.share_pm", 1300]]],
			["Blätterschutz", [["perk", "team_shield", 40]]],
			["Blütezeit", [["perk", "team_power_pm", 200]]]]},
		{name = "Unkraut", text = "Überwuchert auch Gegner.", nodes = [
			["Harte Kerne", [["mul", "weapon.damage", 1250]]],
			["Klettfrucht", [["perk", "slow_hit_pm", 150]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Schmarotzer", [["perk", "lifesteal_pm", 250], ["perk", "lock_hit_ms", 1500]]]]},
	],
	"bloom": [
		{name = "Aufputscher", text = "Eine Nase voll und alle wollen los.", nodes = [
			["Kräftiger Duft", [["mul", "weapon.ability.power_pm", 1300]]],
			["Frühblüher", [["perk", "start_pulse_pm", 500]]],
			["Lange Blüte", [["mul", "weapon.ability.duration_ms", 1400]]],
			["Zweite Blüte", [["perk", "double_cast_every", 2]]]]},
		{name = "Wurzelfunk", text = "Hält alle Fähigkeiten im Fluss.", nodes = [
			["Schnelle Wurzeln", [["mul", "arc_passive.interval_ms", 750]]],
			["Tiefes Netz", [["mul", "arc_passive.time_ms", 1600], ["mul", "arc_passive.combat", 1600], ["mul", "arc_passive.radius", 1400]]],
			["Mitwachsen", [["perk", "team_speed_pm", 120]]],
			["Gleichklang", [["perk", "ally_cast_pulse_pm", 150]]]]},
		{name = "Giftblüte", text = "Hübsch anzusehen, ungesund zu berühren.", nodes = [
			["Schwere Knollen", [["mul", "weapon.damage", 1200]]],
			["Klebriger Pollen", [["perk", "slow_hit_pm", 150]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Sporenregen", [["mul", "weapon.shape.radius", 1700], ["perk", "vuln_every", 2]]]]},
	],
	"distolio": [
		{name = "Schildfresser", text = "Schilde schmecken ihm am besten.", nodes = [
			["Tiefe Stacheln", [["add", "weapon.shieldbreaker", 30], ["mul", "weapon.damage", 1080]]],
			["Saugkraft", [["perk", "lifesteal_pm", 150]]],
			["Klette", [["perk", "lock_hit_ms", 1200]]],
			["Festmahl", [["perk", "shield_steal_pm", 600]]]]},
		{name = "Knospenmeister", text = "Lässt überall kleine Überraschungen liegen.", nodes = [
			["Dicke Knospe", [["mul", "arc_passive.damage", 1500]]],
			["Weite Splitter", [["mul", "arc_passive.radius", 1700]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Distelfeld", [["perk", "double_cast_every", 2]]]]},
		{name = "Stachelpelz", text = "Rollt sich ein und lacht.", nodes = [
			["Dickes Kleid", [["mul", "stats.integrity", 1180]]],
			["Stacheln", [["perk", "thorns_pm", 200]]],
			["Einrollen", [["perk", "last_stand_pm", 250]]],
			["Neu austreiben", [["perk", "second_wind_pm", 250]]]]},
	],
}


static func tree(arc_id: String) -> Array:
	return TREES.get(arc_id, [])


## Knoten-Kennung: "Ast.Stufe", z. B. "0.3" = Schlüsselknoten im ersten Ast.
static func node_id(branch: int, step: int) -> String:
	return "%d.%d" % [branch, step]


## Die ersten n Reihen, alle im selben Wesenszug
static func path(b: int, n: int) -> Array:
	return range(clampi(n, 0, NODES)).map(func(row: int) -> String: return node_id(b, row))


## So viele Reihen sind auf dieser Stufe offen
static func rows_open(level: int) -> int:
	return ROW_LEVEL.filter(func(lv: int) -> bool: return level >= lv).size()


## Knoten, der in dieser Reihe gelernt ist, sonst ""
static func in_row(nodes: Array, row: int) -> String:
	for n: String in nodes:
		if step_of(n) == row:
			return n
	return ""


## Wie viele der kleinen Knoten (ohne Schlüsselknoten) gehören zu diesem Wesenszug?
static func count_in(nodes: Array, b: int) -> int:
	return nodes.filter(func(n: String) -> bool: return branch_of(n) == b and not is_key(n)).size()


## Was davon nach den Regeln gelten darf: je Reihe einer, nur offene Reihen, Schlüsselknoten nur mit genug Vorlauf.
## Für alte Spielstände, in denen man noch alles lernen konnte: Der stärkste Wesenszug behält seine Knoten.
static func legal(nodes: Array, level: int) -> Array:
	var order := range(BRANCHES)
	order.sort_custom(func(a: int, b: int) -> bool:
		var ka := nodes.has(node_id(a, NODES - 1))
		var kb := nodes.has(node_id(b, NODES - 1))
		if ka != kb:
			return ka
		var ca := count_in(nodes, a)
		var cb := count_in(nodes, b)
		return ca > cb if ca != cb else a < b)
	var out: Array = []
	for row in rows_open(level):
		for b: int in order:
			var id := node_id(b, row)
			if nodes.has(id) and (row < NODES - 1 or count_in(out, b) >= KEY_NEED):
				out.append(id)
				break
	return out


static func branch_of(id: String) -> int:
	return int(id.get_slice(".", 0))


static func step_of(id: String) -> int:
	return int(id.get_slice(".", 1))


static func is_key(id: String) -> bool:
	return step_of(id) == NODES - 1


static func node(arc_id: String, id: String) -> Array:
	return TREES[arc_id][branch_of(id)].nodes[step_of(id)]


## Wirkt nur, wenn der ARC überhaupt ein Element trägt (Charger oder eingebaut)
static func needs_element(arc_id: String, id: String) -> bool:
	return node(arc_id, id)[1].all(func(op: Array) -> bool: return op[0] == "perk" and op[1] in ["buildup_pm", "status_pm"])


static func node_text(arc_id: String, id: String) -> String:
	var out: Array[String] = []
	for op in node(arc_id, id)[1]:
		var t := op_text(arc_id, op)
		if t != "":
			out.append(t)
	return " ".join(out)


# ---------- Texte aus den Änderungen ----------

const PATH_TEXT := {
	"stats.integrity": "Integrität", "stats.armor": "Panzerung", "stats.speed": "Lauftempo",
	"weapon.damage": "Schaden", "weapon.attack_speed": "Angriffstempo", "weapon.range": "Reichweite",
	"weapon.penetration": "Durchschlag gegen Panzerung", "weapon.shieldbreaker": "Durchschlag gegen Schildabwehr",
	"weapon.shape.width": "Strahlbreite", "weapon.shape.radius": "Einschlagfläche",
	"weapon.ability.damage": "Fähigkeitsschaden", "weapon.ability.amount": "Wirkung der Fähigkeit",
	"weapon.ability.radius": "Fläche der Fähigkeit", "weapon.ability.range": "", "weapon.ability.width": "",
	"weapon.ability.duration_ms": "Dauer der Fähigkeit", "weapon.ability.repair_lock_ms": "Dauer der Reparatursperre",
	"weapon.ability.share_pm": "Rückwirkung der Fähigkeit", "weapon.ability.taunt_radius": "Reichweite der Provokation",
	"weapon.ability.pull_distance": "Zugweite", "weapon.ability.jumps": "Sprung der Kette",
	"weapon.ability.jump_range": "Sprungweite", "weapon.ability.power_pm": "Power aus der Fähigkeit",
	"passive.max_damage_pm": "Blutrausch", "passive.max_attack_speed_pm": "",
	"passive.per_extra_pm": "Bündelung", "passive.max_pm": "Obergrenze der Typ-Passive",
	"passive.share_pm": "Anteil der Typ-Passive", "passive.radius": "Reichweite der Typ-Passive",
	"passive.boost_pm": "Bindung", "passive.per_second_pm": "Tempo beim Aufheizen", "passive.decay_ms": "Haltbarkeit der Verhärtung",
	"arc_passive.max_boost_pm": "Lastverteilung", "arc_passive.max_bonus_pm": "Schild nach Bedarf",
	"arc_passive.radius": "Reichweite der ARC-Passive", "arc_passive.value_pm": "Schwungaura", "arc_passive.slow_pm": "Kurzschluss",
	"arc_passive.ms": "Dauer von Festhalten", "arc_passive.damage": "Knospenschaden",
	"arc_passive.time_ms": "Puls-Ladung", "arc_passive.combat": "",
}


static func _pct(pm: int) -> String:
	var v := (pm - 1000) / 10.0
	var s := ("%d" % absi(roundi(v)))
	return ("+" if v >= 0 else "−") + s + " %"


static func _sec(ms: int) -> String:
	return ("%.1f" % (ms / 1000.0)).replace(".0", "").replace(".", ",") + " s"


static func op_text(arc_id: String, op: Array) -> String:
	match op[0]:
		"mul":
			if op[1] == "arc_passive.stack_ms":
				return "Heckenschütze baut sich %d %% schneller auf." % roundi((1000.0 / op[2] - 1) * 100)
			if op[1] == "arc_passive.interval_ms":
				return "Puls-Ladung wirkt %d %% öfter." % roundi((1000.0 / op[2] - 1) * 100)
			var n: String = PATH_TEXT.get(op[1], op[1])
			return "" if n == "" else "%s %s." % [_pct(op[2]), n]
		"add":
			if op[1].ends_with("_ms"):
				return "+%s %s." % [_sec(op[2]), PATH_TEXT.get(op[1], op[1])]
			return "%s%d %s." % ["+" if op[2] >= 0 else "−", absi(op[2]), PATH_TEXT.get(op[1], op[1])]
		"set":
			match op[1]:
				"arc_passive.every": return "Jede zweite Fähigkeit wirkt doppelt statt jeder dritten."
				"arc_passive.corrosion_per_tick": return "Jeder Schnitt zersetzt doppelt so viel Panzerung."
			return "%s: %s." % [op[1], op[2]]
		"perk":
			# Die Fähigkeit beim Namen nennen: „Drehangriff macht verwundbar …“
			return perk_text(op[1], op[2]).replace("Die Fähigkeit", ArcData.arc(arc_id).weapon.ability.name)
	return ""


static func perk_text(p: String, v: int) -> String:
	match p:
		"start_shield_pm": return "Startet mit %d %% Extraschild." % (v / 10)
		"start_pulse_pm": return "Fähigkeit ist zu Kampfbeginn schon zu %d %% geladen." % (v / 10)
		"second_wind_pm": return "Fällt er zum ersten Mal, steht er mit %d %% Leben wieder auf." % (v / 10)
		"lifesteal_pm": return "Repariert sich um %d %% des angerichteten Schadens." % (v / 10)
		"thorns_pm": return "Nahkämpfer bekommen %d %% ihres Schadens zurück." % (v / 10)
		"last_stand_pm": return "Unter 40 %% Integrität nimmt er %d %% weniger Schaden." % (v / 10)
		"splash_pm": return "Treffer streuen mit %d %% auf Gegner direkt daneben." % (v / 10)
		"execute_pm": return "+%d %% Schaden gegen Ziele unter 35 %% Integrität." % (v / 10)
		"opener_pm": return "+%d %% Schaden gegen Ziele über 80 %% Integrität." % (v / 10)
		"hunter_pm": return "+%d %% Schaden gegen Schützen und Unterstützer." % (v / 10)
		"breaker_pm": return "+%d %% Schaden gegen Frontliner." % (v / 10)
		"vs_status_pm": return "+%d %% Schaden gegen geschwächte Ziele." % (v / 10)
		"perfect_every": return "Jeder %d. Schuss ist ein Volltreffer." % v
		"corrode_hit": return "Jeder Treffer zersetzt %d Panzerung." % (v * 5)
		"vuln_every": return "Jeder %d. Treffer macht verwundbar: +10 %% Schaden von allen, 4 s lang." % v
		"slow_hit_pm": return "Treffer verlangsamen um %d %%." % (v / 10)
		"lock_hit_ms": return "Treffer sperren die Reparatur für %s." % _sec(v)
		"buildup_pm": return "Sein Charger lädt Gegner %d %% schneller auf." % (v / 10)
		"status_pm": return "Brand, Beben und Blitz machen %d %% mehr Schaden." % (v / 10)
		"cast_vuln": return "Die Fähigkeit macht verwundbar: +%d %% Schaden von allen, 4 s lang." % (v * 10)
		"cast_shield_pm": return "Die Fähigkeit gibt ihm selbst %d %% Schild." % (v / 10)
		"cast_heal_pm": return "Die Fähigkeit repariert ihn um %d %%." % (v / 10)
		"cast_speed_pm": return "Nach der Fähigkeit 4 s lang +%d %% Angriffstempo." % (v / 10)
		"team_power_pm": return "Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +%d %% Power." % (v / 10)
		"team_speed_pm": return "Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +%d %% Angriffstempo." % (v / 10)
		"team_shield": return "Die Fähigkeit gibt Verbündeten in der Nähe %d Schild." % v
		"team_heal_pm": return "Die Fähigkeit repariert Verbündete in der Nähe um %d %%." % (v / 10)
		"double_cast_every": return "Jede %s Fähigkeit wirkt gleich noch einmal." % ("zweite" if v == 2 else "%d." % v)
		"kill_heal_pm": return "Fällt ein Gegner, repariert er sich um %d %%." % (v / 10)
		"kill_pulse": return "Fällt ein Gegner, ist seine Fähigkeit sofort bereit."
		"kill_speed_pm": return "Danach 5 s lang +%d %% Tempo." % (v / 10)
		"regen_pm": return "Repariert %s %% Leben je Sekunde." % ("%.1f" % (v / 10.0)).replace(".", ",")
		"sweep_pm": return "Die Fähigkeit trifft auch alle direkt neben dem Ziel (%d %% Schaden) und stößt sie weg." % (v / 10)
		"leech_status_pm": return "Repariert sich um %d %% des Schadens an geschwächten Zielen." % (v / 10)
		"repeat_every": return "Nach jedem %d. Schuss schießt er sofort noch einmal." % v
		"beam_ramp_pm": return "Die Fähigkeit wird mit jedem Schnitt %d %% heißer." % (v / 10)
		"seal_second_pm": return "Die Fähigkeit schützt auch den Zweitschwächsten, mit %d %% der Wirkung." % (v / 10)
		"leak_every": return "Jeder %d. Treffer schlitzt auf: Das Ziel verliert 3 s lang Öl, noch einmal der halbe Schaden." % v
		"lock_spread": return "Die Fähigkeit springt auf die %d nächsten Gegner über, mit halbem Schaden." % v
		"ring_dr_pm": return "Jede Fähigkeit härtet die Rinde für den Rest des Kampfes: %d %% weniger Schaden, bis viermal." % (v / 10)
		"pull_more": return "Die Fähigkeit zieht %d Gegner auf einmal heran." % (v + 1)
		"heat_crit_every": return "Voll aufgeheizt ist jeder %d. Treffer ein Volltreffer." % v
		"bed_guard_pm": return "Wer im Beet steht, nimmt %d %% weniger Schaden." % (v / 10)
		"ally_cast_pulse_pm": return "Zündet ein Verbündeter seine Fähigkeit, lädt sich die eigene um %d %% auf." % (v / 10)
		"shield_steal_pm": return "Was die Fähigkeit an Schild herunterreißt, bekommt der schwächste Verbündete (%d %%)." % (v / 10)
	return p

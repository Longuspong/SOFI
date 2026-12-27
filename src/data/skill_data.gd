class_name SkillData
extends RefCounted
## Skilltree: je ARC drei Wesenszüge (Spalten) und vier Reihen. Jede Reihe ist eine Entscheidung:
## Man lernt genau einen der drei Knoten, die anderen beiden bleiben zu (Nutzer, 27.12.2026: „alles freischalten ist zu beliebig“).
## Die vierte Reihe sind die Schlüsselknoten: Sie kosten einen Energiekern und verlangen KEY_NEED Knoten desselben Wesenszugs.
##
## Ein Knoten besteht aus Namen und Änderungen (ops). Die Beschreibung entsteht aus den ops (SkillText),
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
			["Eingerastet", [["mul", "passive.decay_ms", 1700]]],
			["Nachgießen", [["perk", "regen_pm", 3]]],
			["Letzte Schicht", [["perk", "second_wind_pm", 110]]]]},
		{name = "Abrisskommando", text = "Macht Platz, notfalls mit dem ganzen Körper.", nodes = [
			["Schwerer Kopf", [["mul", "weapon.damage", 1220]]],
			["Volle Presse", [["mul", "weapon.ability.damage", 1500]]],
			["Dellen", [["perk", "corrode_hit", 2]]],
			["Dampframme", [["perk", "sweep_pm", 1000], ["mul", "weapon.ability.damage", 1300]]]]},
		{name = "Vorarbeiter", text = "Gibt den Takt vor, die anderen schlagen zu.", nodes = [
			["Werksschutz", [["add", "stats.armor", 8], ["perk", "start_shield_pm", 60]]],
			["Taktgeber", [["perk", "team_speed_pm", 200]]],
			["Alle Mann", [["perk", "team_shield", 70]]],
			["Schichtwechsel", [["perk", "team_power_pm", 350]]]]},
	],
	"kingx": [
		{name = "Wüterich", text = "Ein Feuerkämpfer, der nur nach vorn kennt.", nodes = [
			["Scharfe Kante", [["mul", "weapon.damage", 1120], ["mul", "weapon.ability.damage", 1120]]],
			["Im Rausch", [["mul", "passive.max_damage_pm", 1400], ["mul", "passive.max_attack_speed_pm", 1400]]],
			["Nachsetzen", [["perk", "execute_pm", 300]]],
			["Kettenreaktion", [["mul", "weapon.ability.damage", 1500], ["perk", "kill_pulse", 1], ["perk", "kill_speed_pm", 400]]]]},
		{name = "Dauerläufer", text = "Repariert sich an dem, was er zerlegt.", nodes = [
			["Dickes Fell", [["mul", "stats.integrity", 1120]]],
			["Funkenflug", [["perk", "lifesteal_pm", 90]]],
			["Nachglühen", [["perk", "kill_heal_pm", 150]]],
			["Zweiter Atem", [["perk", "second_wind_pm", 130]]]]},
		{name = "Quälgeist", text = "Macht andere mürbe, bis sie von allein fallen.", nodes = [
			["Raue Scheibe", [["perk", "vuln_every", 3]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Salz in die Wunde", [["perk", "vs_status_pm", 200]]],
			["Offene Wunden", [["perk", "cast_vuln", 1], ["perk", "leech_status_pm", 200]]]]},
	],
	"kaliber": [
		{name = "Scharfschütze", text = "Atmet aus, wartet, trifft.", nodes = [
			["Ruhige Hand", [["mul", "arc_passive.stack_ms", 700]]],
			["Erstschlag", [["perk", "opener_pm", 350]]],
			["Durchschlag", [["add", "weapon.penetration", 50]]],
			["Ein Schuss, ein Ziel", [["perk", "perfect_every", 4]]]]},
		{name = "Dauerfeuer", text = "Lieber zehnmal treffen als einmal zielen.", nodes = [
			["Schneller Verschluss", [["mul", "weapon.attack_speed", 1200]]],
			["Splitter", [["perk", "splash_pm", 450]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Doppellader", [["perk", "repeat_every", 3]]]]},
		{name = "Einzelgänger", text = "Kommt auch allein wieder nach Hause.", nodes = [
			["Gepanzerter Rücken", [["mul", "stats.integrity", 1200]]],
			["Fester Stand", [["perk", "cast_speed_pm", 300]]],
			["Notschild", [["perk", "cast_shield_pm", 120]]],
			["Kopfgeld", [["perk", "kill_pulse", 1], ["perk", "kill_heal_pm", 250]]]]},
	],
	"hysterio": [
		{name = "Schneidbrenner", text = "Hält drauf, bis es durch ist.", nodes = [
			["Heller Strahl", [["mul", "weapon.damage", 1120], ["mul", "weapon.ability.damage", 1120]]],
			["Aufreißen", [["set", "arc_passive.corrosion_per_tick", 2], ["perk", "vs_status_pm", 150]]],
			["Länger dran", [["add", "weapon.ability.duration_ms", 1000]]],
			["Weißglut", [["perk", "beam_ramp_pm", 110]]]]},
		{name = "Reihenmacher", text = "Freut sich über jeden, der sich hinten anstellt.", nodes = [
			["Breiter Strahl", [["mul", "weapon.shape.width", 2500], ["mul", "weapon.ability.width", 2500]]],
			["Enge Bündel", [["mul", "passive.per_extra_pm", 2200], ["mul", "passive.max_pm", 2200]]],
			["Blendwerk", [["perk", "slow_hit_pm", 150]]],
			["Nachbrennen", [["perk", "double_cast_every", 2]]]]},
		{name = "Panzerskorpion", text = "Weniger Hitze, mehr Hülle.", nodes = [
			["Schuppen", [["mul", "stats.integrity", 1120]]],
			["Wärmetauscher", [["perk", "lifesteal_pm", 70]]],
			["Geduckt", [["perk", "last_stand_pm", 200]]],
			["Häutung", [["perk", "second_wind_pm", 170]]]]},
	],
	"trombus": [
		{name = "Schildmacher", text = "Erst abdichten, dann reden.", nodes = [
			["Dicke Dichtung", [["mul", "weapon.ability.amount", 1250]]],
			["Bedarfsgerecht", [["mul", "arc_passive.max_bonus_pm", 2400]]],
			["Frühschicht", [["perk", "start_pulse_pm", 500]]],
			["Zweite Naht", [["perk", "seal_second_pm", 600]]]]},
		{name = "Sanitäter", text = "Ist immer genau da, wo es knirscht.", nodes = [
			["Schnelle Hände", [["mul", "weapon.attack_speed", 1150]]],
			["Volle Ladung", [["mul", "passive.share_pm", 1600]]],
			["Erste Hilfe", [["perk", "team_heal_pm", 50]]],
			["Doppelt genäht", [["perk", "double_cast_every", 2], ["perk", "start_pulse_pm", 500]]]]},
		{name = "Rammwagen", text = "Ein Helfer, der auch austeilt.", nodes = [
			["Blei im Lauf", [["mul", "weapon.damage", 1250]]],
			["Breite Reifen", [["mul", "stats.integrity", 1100]]],
			["Überspannt", [["perk", "buildup_pm", 500]]],
			["Angriffsbefehl", [["perk", "team_power_pm", 300], ["perk", "team_speed_pm", 200]]]]},
	],
	"rotor": [
		{name = "Taktgeber", text = "Alle drehen mit.", nodes = [
			["Großer Kreis", [["mul", "arc_passive.radius", 1400], ["mul", "arc_passive.value_pm", 1267]]],
			["Mehr Schwung", [["mul", "arc_passive.value_pm", 1600]]],
			["Mitreißen", [["perk", "team_speed_pm", 220]]],
			["Volle Drehzahl", [["perk", "team_power_pm", 500]]]]},
		{name = "Klingentänzer", text = "Wer zu nahe kommt, verliert Öl.", nodes = [
			["Geschliffen", [["mul", "weapon.damage", 1150]]],
			["Blutspur", [["perk", "vuln_every", 5]]],
			["Kreiselkraft", [["perk", "cast_speed_pm", 300]]],
			["Ölspur", [["perk", "leak_every", 3]]]]},
		{name = "Standfest", text = "Kippt nie um.", nodes = [
			["Schwungmasse", [["mul", "stats.integrity", 1100]]],
			["Ablenken", [["add", "stats.armor", 12]]],
			["Aufziehen", [["perk", "cast_heal_pm", 50]]],
			["Stehaufkreisel", [["perk", "second_wind_pm", 120]]]]},
	],
	"saboto": [
		{name = "Störenfried", text = "Nichts funktioniert, wenn er in der Nähe ist.", nodes = [
			["Festgefressen", [["mul", "weapon.ability.repair_lock_ms", 1500], ["perk", "cast_vuln", 1]]],
			["Wackelkontakt", [["perk", "lock_hit_ms", 2000], ["mul", "arc_passive.slow_pm", 2000]]],
			["Sand im Getriebe", [["perk", "slow_hit_pm", 200]]],
			["Dominoeffekt", [["perk", "lock_spread", 2]]]]},
		{name = "Kopfjäger", text = "Sucht sich immer den Wichtigsten.", nodes = [
			["Spitze Nieten", [["mul", "weapon.damage", 1150]]],
			["Jagdtrieb", [["perk", "hunter_pm", 250]]],
			["Wunder Punkt", [["perk", "vs_status_pm", 200]]],
			["Vollstrecker", [["perk", "execute_pm", 400], ["perk", "kill_pulse", 1]]]]},
		{name = "Fluchtkünstler", text = "War nie hier.", nodes = [
			["Leichtlauf", [["mul", "stats.speed", 1150], ["mul", "weapon.attack_speed", 1120]]],
			["Verkleidung", [["mul", "stats.integrity", 1080]]],
			["Nebelwand", [["perk", "cast_shield_pm", 25]]],
			["Doppelter Boden", [["perk", "second_wind_pm", 80]]]]},
	],
	"baobab": [
		{name = "Alter Baum", text = "Hat schon Schlimmeres überlebt.", nodes = [
			["Dicke Rinde", [["mul", "stats.integrity", 1080]]],
			["Tiefe Wurzeln", [["add", "weapon.ability.duration_ms", 500], ["perk", "cast_shield_pm", 50]]],
			["Saftfluss", [["perk", "regen_pm", 5]]],
			["Jahresringe", [["perk", "ring_dr_pm", 80]]]]},
		{name = "Dornenkrone", text = "Wer ihn schlägt, schlägt sich selbst.", nodes = [
			["Dornen", [["perk", "thorns_pm", 220]]],
			["Harte Spitzen", [["mul", "weapon.ability.share_pm", 1500]]],
			["Astschlag", [["mul", "weapon.damage", 1300]]],
			["Dornenwald", [["perk", "thorns_pm", 200], ["mul", "weapon.ability.taunt_radius", 2000]]]]},
		{name = "Schattenspender", text = "Unter seiner Krone ist Platz für alle.", nodes = [
			["Breite Krone", [["mul", "passive.radius", 1500], ["add", "stats.armor", 10]]],
			["Tragende Äste", [["mul", "passive.share_pm", 1200], ["mul", "stats.integrity", 1060]]],
			["Blätterdach", [["perk", "team_shield", 80]]],
			["Urwald", [["perk", "team_heal_pm", 100], ["perk", "team_power_pm", 300]]]]},
	],
	"tendril": [
		{name = "Fallensteller", text = "Wer hinten steht, steht nicht sicher.", nodes = [
			["Lange Ranken", [["mul", "weapon.ability.pull_distance", 1500], ["perk", "cast_speed_pm", 400]]],
			["Fester Griff", [["mul", "arc_passive.ms", 1700], ["perk", "cast_shield_pm", 40]]],
			["Widerhaken", [["perk", "cast_vuln", 2]]],
			["Schleppnetz", [["perk", "pull_more", 1]]]]},
		{name = "Würger", text = "Lässt nicht los.", nodes = [
			["Scharfe Dornen", [["mul", "weapon.damage", 1450]]],
			["Zuziehen", [["perk", "slow_hit_pm", 200]]],
			["Rindenbrecher", [["perk", "corrode_hit", 2]]],
			["Doppelschlinge", [["perk", "double_cast_every", 1], ["perk", "cast_vuln", 1], ["mul", "arc_passive.ms", 1500]]]]},
		{name = "Beschützer", text = "Sucht sich einen Freund und bleibt.", nodes = [
			["Zähe Fasern", [["mul", "stats.integrity", 1100]]],
			["Enges Band", [["mul", "passive.boost_pm", 1750]]],
			["Nachwachsen", [["perk", "cast_heal_pm", 80]]],
			["Rankenpanzer", [["perk", "last_stand_pm", 180], ["perk", "thorns_pm", 100]]]]},
	],
	"zenith": [
		{name = "Brennglas", text = "Sammelt alles für einen Moment.", nodes = [
			["Klare Linse", [["mul", "weapon.damage", 1100]]],
			["Vorgeglüht", [["mul", "passive.per_second_pm", 2000]]],
			["Brandmal", [["perk", "vs_status_pm", 200]]],
			["Sonnenstich", [["perk", "heat_crit_every", 3]]]]},
		{name = "Dauerglut", text = "Wird heißer, je länger man wartet.", nodes = [
			["Mehr Hitze", [["mul", "passive.max_pm", 1500]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Lange Mittagsstunde", [["add", "weapon.ability.duration_ms", 2000]]],
			["Streulicht", [["perk", "splash_pm", 400]]]]},
		{name = "Abendrot", text = "Lebt von dem Licht, das er abgibt.", nodes = [
			["Holzrahmen", [["mul", "stats.integrity", 1120]]],
			["Sonnensegel", [["perk", "start_shield_pm", 80]]],
			["Lichtschirm", [["perk", "cast_shield_pm", 55]]],
			["Sonnenfresser", [["perk", "lifesteal_pm", 150]]]]},
	],
	"flare": [
		{name = "Gewitter", text = "Ein Blitz kommt selten allein.", nodes = [
			["Mehr Funken", [["add", "weapon.ability.jumps", 1], ["mul", "weapon.ability.damage", 1300]]],
			["Weite Sprünge", [["mul", "weapon.ability.jump_range", 1400]]],
			["Aufgeladen", [["perk", "start_pulse_pm", 900]]],
			["Kettensturm", [["perk", "double_cast_every", 2]]]]},
		{name = "Überspannung", text = "Macht aus jedem Kratzer ein Problem.", nodes = [
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Nachhall", [["perk", "status_pm", 300]]],
			["Reizleitung", [["perk", "vs_status_pm", 300]]],
			["Dauerentladung", [["perk", "splash_pm", 600]]]]},
		{name = "Irrlicht", text = "Schwer zu fassen, schwer zu löschen.", nodes = [
			["Leichtfüßig", [["mul", "stats.speed", 1150], ["mul", "weapon.attack_speed", 1120]]],
			["Blütenhülle", [["mul", "stats.integrity", 1120]]],
			["Funkenschild", [["perk", "cast_shield_pm", 45]]],
			["Geistesblitz", [["perk", "kill_pulse", 1], ["perk", "kill_heal_pm", 350]]]]},
	],
	"chlora": [
		{name = "Gärtner", text = "Wo gesät wird, wächst alles wieder.", nodes = [
			["Guter Boden", [["mul", "weapon.ability.amount", 1250]]],
			["Glücksklee", [["set", "arc_passive.every", 2]]],
			["Weites Beet", [["mul", "weapon.ability.radius", 1300]]],
			["Immergrün", [["perk", "bed_guard_pm", 200]]]]},
		{name = "Pfleger", text = "Hat für jeden einen Samen übrig.", nodes = [
			["Flinke Samen", [["mul", "weapon.attack_speed", 1150]]],
			["Volle Hand", [["mul", "passive.share_pm", 1500]]],
			["Blätterschutz", [["perk", "team_shield", 20]]],
			["Blütezeit", [["perk", "team_power_pm", 200]]]]},
		{name = "Unkraut", text = "Überwuchert auch Gegner.", nodes = [
			["Harte Kerne", [["mul", "weapon.damage", 1250]]],
			["Klettfrucht", [["perk", "slow_hit_pm", 150]]],
			["Überspannt", [["perk", "buildup_pm", 500]]],
			["Schmarotzer", [["perk", "lifesteal_pm", 250], ["perk", "lock_hit_ms", 1500]]]]},
	],
	"bloom": [
		{name = "Aufputscher", text = "Eine Nase voll und alle wollen los.", nodes = [
			["Kräftiger Duft", [["mul", "weapon.ability.power_pm", 1200]]],
			["Frühblüher", [["perk", "start_pulse_pm", 750]]],
			["Lange Blüte", [["mul", "weapon.ability.duration_ms", 1200]]],
			["Zweite Blüte", [["perk", "double_cast_every", 3], ["mul", "weapon.ability.power_pm", 1200]]]]},
		{name = "Wurzelfunk", text = "Hält alle Fähigkeiten im Fluss.", nodes = [
			["Schnelle Wurzeln", [["mul", "arc_passive.interval_ms", 700]]],
			["Tiefes Netz", [["mul", "arc_passive.attack", 2000], ["mul", "arc_passive.time_ms", 2000], ["mul", "arc_passive.combat", 2000], ["perk", "team_heal_pm", 30]]],
			["Mitwachsen", [["perk", "team_speed_pm", 200]]],
			["Gleichklang", [["perk", "ally_cast_pulse_pm", 300], ["perk", "team_shield", 30]]]]},
		{name = "Giftblüte", text = "Hübsch anzusehen, ungesund zu berühren.", nodes = [
			["Schwere Knollen", [["mul", "weapon.damage", 1250]]],
			["Klebriger Pollen", [["perk", "slow_hit_pm", 150]]],
			["Überspannt", [["perk", "buildup_pm", 500]]],
			["Sporenregen", [["mul", "weapon.shape.radius", 1700], ["perk", "vuln_every", 2]]]]},
	],
	"distolio": [
		{name = "Schildfresser", text = "Schilde schmecken ihm am besten.", nodes = [
			["Tiefe Stacheln", [["add", "weapon.shieldbreaker", 30], ["mul", "weapon.damage", 1180]]],
			["Saugkraft", [["perk", "lifesteal_pm", 150]]],
			["Klette", [["perk", "slow_hit_pm", 200]]],
			["Festmahl", [["perk", "shield_steal_pm", 600]]]]},
		{name = "Knospenmeister", text = "Lässt überall kleine Überraschungen liegen.", nodes = [
			["Dicke Knospe", [["mul", "arc_passive.damage", 1700]]],
			["Weite Splitter", [["mul", "arc_passive.radius", 1700]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Distelfeld", [["perk", "double_cast_every", 2], ["mul", "arc_passive.damage", 1250]]]]},
		{name = "Stachelpelz", text = "Rollt sich ein und lacht.", nodes = [
			["Dickes Kleid", [["mul", "stats.integrity", 1100]]],
			["Stacheln", [["perk", "thorns_pm", 250], ["add", "stats.armor", 10]]],
			["Einrollen", [["perk", "last_stand_pm", 150]]],
			["Neu austreiben", [["perk", "second_wind_pm", 130]]]]},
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

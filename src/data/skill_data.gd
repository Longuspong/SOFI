class_name SkillData
extends RefCounted
## Skilltree: je ARC drei Wesenszüge. Jeder ist ein Weg aus vier Etappen: zwei kleine Werte-Knoten, dann ein großer.
## Der letzte große ist die goldene Fähigkeit, sie braucht einen Energiekern. Jede Stufe gibt einen Punkt, jeder Knoten kostet einen.
## Alles lernen geht nie (Nutzer, 27.12.2026: „alles freischalten ist zu beliebig“), kleine Knoten dazwischen (Nutzer, 28.12.2026).
##
## Ein Knoten besteht aus Namen und Änderungen (ops). Die Beschreibung entsteht aus den ops (SkillText),
## Text und Wirkung können also nie auseinanderlaufen. Alle Zahlen PH.
## Waffen und Fähigkeiten sind fest (Nutzer, 13. und 27.12.2026): Kein Knoten tauscht sie aus.
##
## ops: ["mul", Pfad, Promille]  ["add", Pfad, Zahl]  ["set", Pfad, Wert]  ["perk", Name, Wert]
## small: die Werte-Knoten eines Wesenszugs der Reihe nach, zwei je Etappe (Kürzel aus SMALL)
## Kennung eines Knotens: „Ast.Etappe“ für die großen („0.3“ = goldene Fähigkeit im ersten Ast), „Ast.Etappe.1“ und „.2“ für die kleinen davor

const BRANCHES := 3
const STAGES := 4
## So viele kleine Knoten stehen vor jedem großen
const PAIR := 2

## Kürzel → [Name, Änderungen]. Gemessen mit tools/balance.sh small: Drei kleine sind etwa so viel wert wie ein großer.
## Lauftempo und schnelleres Schildladen fehlen mit Absicht: Sie brachten in der Messung nichts.
const SMALL := {
	"hp": ["Integrität", [["mul", "stats.integrity", 1040]]],
	"arm": ["Panzerung", [["add", "stats.armor", 8]]],
	"dmg": ["Schaden", [["mul", "weapon.damage", 1050], ["mul", "weapon.ability.damage", 1050]]],
	"asp": ["Angriffstempo", [["mul", "weapon.attack_speed", 1060]]],
	"pwr": ["Kraft", [["mul", "stats.power", 1050]]],
}

const TREES := {
	"molok": [
		{name = "Mauer", text = "Steht, wenn alle anderen liegen.", small = "hp arm  arm hp  hp arm  hp arm", nodes = [
			["Dicke Platten", [["mul", "stats.integrity", 1100]]],
			["Eingerastet", [["mul", "passive.decay_ms", 1700]]],
			["Nachgießen", [["perk", "regen_pm", 3]]],
			["Letzte Schicht", [["perk", "second_wind_pm", 110]]]]},
		{name = "Abrisskommando", text = "Macht Platz, notfalls mit dem ganzen Körper.", small = "dmg hp  dmg asp  dmg arm  dmg asp", nodes = [
			["Schwerer Kopf", [["mul", "weapon.damage", 1220]]],
			["Volle Presse", [["mul", "weapon.ability.damage", 1500]]],
			["Dellen", [["perk", "corrode_hit", 2]]],
			["Dampframme", [["perk", "sweep_pm", 1000], ["mul", "weapon.ability.damage", 1300]]]]},
		{name = "Vorarbeiter", text = "Gibt den Takt vor, die anderen schlagen zu.", small = "asp hp  arm asp  hp asp  arm asp", nodes = [
			["Werksschutz", [["add", "stats.armor", 8], ["perk", "start_shield_pm", 60]]],
			["Taktgeber", [["perk", "team_speed_pm", 200]]],
			["Alle Mann", [["perk", "team_shield", 70]]],
			["Schichtwechsel", [["perk", "team_power_pm", 350]]]]},
	],
	"kingx": [
		{name = "Wüterich", text = "Ein Feuerkämpfer, der nur nach vorn kennt.", small = "dmg asp  dmg hp  asp dmg  dmg asp", nodes = [
			["Scharfe Kante", [["mul", "weapon.damage", 1120], ["mul", "weapon.ability.damage", 1120]]],
			["Im Rausch", [["mul", "passive.max_damage_pm", 1400], ["mul", "passive.max_attack_speed_pm", 1400]]],
			["Nachsetzen", [["perk", "execute_pm", 300]]],
			["Kettenreaktion", [["mul", "weapon.ability.damage", 1500], ["perk", "kill_pulse", 1], ["perk", "kill_speed_pm", 400]]]]},
		{name = "Dauerläufer", text = "Repariert sich an dem, was er zerlegt.", small = "hp arm  hp asp  arm hp  hp dmg", nodes = [
			["Dickes Fell", [["mul", "stats.integrity", 1120]]],
			["Funkenflug", [["perk", "lifesteal_pm", 90]]],
			["Nachglühen", [["perk", "kill_heal_pm", 150]]],
			["Zweiter Atem", [["perk", "second_wind_pm", 130]]]]},
		{name = "Quälgeist", text = "Macht andere mürbe, bis sie von allein fallen.", small = "asp hp  asp dmg  arm asp  hp dmg", nodes = [
			["Raue Scheibe", [["perk", "vuln_every", 3]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Salz in die Wunde", [["perk", "vs_status_pm", 200]]],
			["Offene Wunden", [["perk", "cast_vuln", 1], ["perk", "leech_status_pm", 200]]]]},
	],
	"kaliber": [
		{name = "Scharfschütze", text = "Atmet aus, wartet, trifft.", small = "dmg hp  dmg arm  dmg hp  dmg asp", nodes = [
			["Ruhige Hand", [["mul", "arc_passive.stack_ms", 700]]],
			["Erstschlag", [["perk", "opener_pm", 350]]],
			["Durchschlag", [["add", "weapon.penetration", 50]]],
			["Ein Schuss, ein Ziel", [["perk", "perfect_every", 4]]]]},
		{name = "Dauerfeuer", text = "Lieber zehnmal treffen als einmal zielen.", small = "dmg hp  asp dmg  dmg hp  asp dmg", nodes = [
			["Schneller Verschluss", [["mul", "weapon.attack_speed", 1200]]],
			["Splitter", [["perk", "splash_pm", 450]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Doppellader", [["perk", "repeat_every", 3]]]]},
		{name = "Einzelgänger", text = "Kommt auch allein wieder nach Hause.", small = "hp arm  dmg hp  arm hp  dmg hp", nodes = [
			["Gepanzerter Rücken", [["mul", "stats.integrity", 1200]]],
			["Fester Stand", [["perk", "cast_speed_pm", 300]]],
			["Notschild", [["perk", "cast_shield_pm", 120]]],
			["Kopfgeld", [["perk", "kill_pulse", 1], ["perk", "kill_heal_pm", 250]]]]},
	],
	"hysterio": [
		{name = "Schneidbrenner", text = "Hält drauf, bis es durch ist.", small = "dmg asp  dmg hp  dmg asp  dmg asp", nodes = [
			["Heller Strahl", [["mul", "weapon.damage", 1120], ["mul", "weapon.ability.damage", 1120]]],
			["Aufreißen", [["set", "arc_passive.corrosion_per_tick", 2], ["perk", "vs_status_pm", 150]]],
			["Länger dran", [["add", "weapon.ability.duration_ms", 1000]]],
			["Weißglut", [["perk", "beam_ramp_pm", 110]]]]},
		{name = "Reihenmacher", text = "Freut sich über jeden, der sich hinten anstellt.", small = "dmg hp  asp dmg  hp asp  dmg asp", nodes = [
			["Breiter Strahl", [["mul", "weapon.shape.width", 2500], ["mul", "weapon.ability.width", 2500]]],
			["Enge Bündel", [["mul", "passive.per_extra_pm", 2200], ["mul", "passive.max_pm", 2200]]],
			["Blendwerk", [["perk", "slow_hit_pm", 150]]],
			["Nachbrennen", [["perk", "double_cast_every", 2]]]]},
		{name = "Panzerskorpion", text = "Weniger Hitze, mehr Hülle.", small = "hp arm  hp dmg  arm hp  hp dmg", nodes = [
			["Schuppen", [["mul", "stats.integrity", 1120]]],
			["Wärmetauscher", [["perk", "lifesteal_pm", 70]]],
			["Geduckt", [["perk", "last_stand_pm", 200]]],
			["Häutung", [["perk", "second_wind_pm", 170]]]]},
	],
	"trombus": [
		{name = "Schildmacher", text = "Erst abdichten, dann reden.", small = "pwr hp  pwr asp  pwr hp  pwr arm", nodes = [
			["Dicke Dichtung", [["mul", "weapon.ability.amount", 1250]]],
			["Bedarfsgerecht", [["mul", "arc_passive.max_bonus_pm", 2400]]],
			["Frühschicht", [["perk", "start_pulse_pm", 500]]],
			["Zweite Naht", [["perk", "seal_second_pm", 600]]]]},
		{name = "Sanitäter", text = "Ist immer genau da, wo es knirscht.", small = "asp pwr  pwr hp  asp pwr  pwr hp", nodes = [
			["Schnelle Hände", [["mul", "weapon.attack_speed", 1150]]],
			["Volle Ladung", [["mul", "passive.share_pm", 1600]]],
			["Erste Hilfe", [["perk", "team_heal_pm", 50]]],
			["Doppelt genäht", [["perk", "double_cast_every", 2], ["perk", "start_pulse_pm", 500]]]]},
		{name = "Rammwagen", text = "Ein Helfer, der auch austeilt.", small = "dmg hp  asp arm  dmg hp  dmg asp", nodes = [
			["Blei im Lauf", [["mul", "weapon.damage", 1250]]],
			["Breite Reifen", [["mul", "stats.integrity", 1100]]],
			["Überspannt", [["perk", "buildup_pm", 500]]],
			["Angriffsbefehl", [["perk", "team_power_pm", 300], ["perk", "team_speed_pm", 200]]]]},
	],
	"rotor": [
		{name = "Taktgeber", text = "Alle drehen mit.", small = "pwr hp  pwr arm  asp hp  pwr arm", nodes = [
			["Großer Kreis", [["mul", "arc_passive.radius", 1400], ["mul", "arc_passive.value_pm", 1267]]],
			["Mehr Schwung", [["mul", "arc_passive.value_pm", 1600]]],
			["Mitreißen", [["perk", "team_speed_pm", 220]]],
			["Volle Drehzahl", [["perk", "team_power_pm", 500]]]]},
		{name = "Klingentänzer", text = "Wer zu nahe kommt, verliert Öl.", small = "dmg asp  asp hp  dmg asp  asp dmg", nodes = [
			["Geschliffen", [["mul", "weapon.damage", 1150]]],
			["Blutspur", [["perk", "vuln_every", 5]]],
			["Kreiselkraft", [["perk", "cast_speed_pm", 300]]],
			["Ölspur", [["perk", "leak_every", 3]]]]},
		{name = "Standfest", text = "Kippt nie um.", small = "hp arm  arm hp  hp asp  hp arm", nodes = [
			["Schwungmasse", [["mul", "stats.integrity", 1100]]],
			["Ablenken", [["add", "stats.armor", 12]]],
			["Aufziehen", [["perk", "cast_heal_pm", 50]]],
			["Stehaufkreisel", [["perk", "second_wind_pm", 120]]]]},
	],
	"saboto": [
		{name = "Störenfried", text = "Nichts funktioniert, wenn er in der Nähe ist.", small = "asp hp  asp arm  hp asp  asp dmg", nodes = [
			["Festgefressen", [["mul", "weapon.ability.repair_lock_ms", 1500], ["perk", "cast_vuln", 1]]],
			["Wackelkontakt", [["perk", "lock_hit_ms", 2000], ["mul", "arc_passive.slow_pm", 2000]]],
			["Sand im Getriebe", [["perk", "slow_hit_pm", 200]]],
			["Dominoeffekt", [["perk", "lock_spread", 2]]]]},
		{name = "Kopfjäger", text = "Sucht sich immer den Wichtigsten.", small = "dmg asp  dmg hp  asp dmg  dmg asp", nodes = [
			["Spitze Nieten", [["mul", "weapon.damage", 1150]]],
			["Jagdtrieb", [["perk", "hunter_pm", 250]]],
			["Wunder Punkt", [["perk", "vs_status_pm", 200]]],
			["Vollstrecker", [["perk", "execute_pm", 400], ["perk", "kill_pulse", 1]]]]},
		{name = "Fluchtkünstler", text = "War nie hier.", small = "asp hp  hp arm  arm asp  hp arm", nodes = [
			["Leichtlauf", [["mul", "stats.speed", 1150], ["mul", "weapon.attack_speed", 1120]]],
			["Verkleidung", [["mul", "stats.integrity", 1080]]],
			["Nebelwand", [["perk", "cast_shield_pm", 25]]],
			["Doppelter Boden", [["perk", "second_wind_pm", 80]]]]},
	],
	"baobab": [
		{name = "Alter Baum", text = "Hat schon Schlimmeres überlebt.", small = "hp arm  arm hp  hp arm  arm hp", nodes = [
			["Dicke Rinde", [["mul", "stats.integrity", 1080]]],
			["Tiefe Wurzeln", [["add", "weapon.ability.duration_ms", 500], ["perk", "cast_shield_pm", 50]]],
			["Saftfluss", [["perk", "regen_pm", 5]]],
			["Jahresringe", [["perk", "ring_dr_pm", 80]]]]},
		{name = "Dornenkrone", text = "Wer ihn schlägt, schlägt sich selbst.", small = "arm dmg  hp arm  dmg hp  arm dmg", nodes = [
			["Dornen", [["perk", "thorns_pm", 220]]],
			["Harte Spitzen", [["mul", "weapon.ability.share_pm", 1500]]],
			["Astschlag", [["mul", "weapon.damage", 1300]]],
			["Dornenwald", [["perk", "thorns_pm", 200], ["mul", "weapon.ability.taunt_radius", 2000]]]]},
		{name = "Schattenspender", text = "Unter seiner Krone ist Platz für alle.", small = "hp pwr  arm hp  pwr hp  arm pwr", nodes = [
			["Breite Krone", [["mul", "passive.radius", 1500], ["add", "stats.armor", 10]]],
			["Tragende Äste", [["mul", "passive.share_pm", 1200], ["mul", "stats.integrity", 1060]]],
			["Blätterdach", [["perk", "team_shield", 80]]],
			["Urwald", [["perk", "team_heal_pm", 100], ["perk", "team_power_pm", 300]]]]},
	],
	"tendril": [
		{name = "Fallensteller", text = "Wer hinten steht, steht nicht sicher.", small = "asp hp  arm asp  dmg hp  asp arm", nodes = [
			["Lange Ranken", [["mul", "weapon.ability.pull_distance", 1500], ["perk", "cast_speed_pm", 400]]],
			["Fester Griff", [["mul", "arc_passive.ms", 1700], ["perk", "cast_shield_pm", 40]]],
			["Widerhaken", [["perk", "cast_vuln", 2]]],
			["Schleppnetz", [["perk", "pull_more", 1]]]]},
		{name = "Würger", text = "Lässt nicht los.", small = "dmg asp  dmg hp  asp dmg  dmg asp", nodes = [
			["Scharfe Dornen", [["mul", "weapon.damage", 1450]]],
			["Zuziehen", [["perk", "slow_hit_pm", 200]]],
			["Rindenbrecher", [["perk", "corrode_hit", 2]]],
			["Doppelschlinge", [["perk", "double_cast_every", 1], ["perk", "cast_vuln", 1], ["mul", "arc_passive.ms", 1500]]]]},
		{name = "Beschützer", text = "Sucht sich einen Freund und bleibt.", small = "hp arm  pwr hp  arm hp  hp arm", nodes = [
			["Zähe Fasern", [["mul", "stats.integrity", 1100]]],
			["Enges Band", [["mul", "passive.boost_pm", 1750]]],
			["Nachwachsen", [["perk", "cast_heal_pm", 80]]],
			["Rankenpanzer", [["perk", "last_stand_pm", 180], ["perk", "thorns_pm", 100]]]]},
	],
	"zenith": [
		{name = "Brennglas", text = "Sammelt alles für einen Moment.", small = "dmg hp  dmg asp  dmg hp  dmg asp", nodes = [
			["Klare Linse", [["mul", "weapon.damage", 1100]]],
			["Vorgeglüht", [["mul", "passive.per_second_pm", 2000]]],
			["Brandmal", [["perk", "vs_status_pm", 200]]],
			["Sonnenstich", [["perk", "heat_crit_every", 3]]]]},
		{name = "Dauerglut", text = "Wird heißer, je länger man wartet.", small = "asp dmg  asp hp  dmg asp  asp dmg", nodes = [
			["Mehr Hitze", [["mul", "passive.max_pm", 1500]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Lange Mittagsstunde", [["add", "weapon.ability.duration_ms", 2000]]],
			["Streulicht", [["perk", "splash_pm", 400]]]]},
		{name = "Abendrot", text = "Lebt von dem Licht, das er abgibt.", small = "hp arm  hp dmg  arm hp  hp dmg", nodes = [
			["Holzrahmen", [["mul", "stats.integrity", 1120]]],
			["Sonnensegel", [["perk", "start_shield_pm", 80]]],
			["Lichtschirm", [["perk", "cast_shield_pm", 55]]],
			["Sonnenfresser", [["perk", "lifesteal_pm", 150]]]]},
	],
	"flare": [
		{name = "Gewitter", text = "Ein Blitz kommt selten allein.", small = "dmg asp  dmg hp  asp dmg  dmg asp", nodes = [
			["Mehr Funken", [["add", "weapon.ability.jumps", 1], ["mul", "weapon.ability.damage", 1300]]],
			["Weite Sprünge", [["mul", "weapon.ability.jump_range", 1400]]],
			["Aufgeladen", [["perk", "start_pulse_pm", 900]]],
			["Kettensturm", [["perk", "double_cast_every", 2]]]]},
		{name = "Überspannung", text = "Macht aus jedem Kratzer ein Problem.", small = "asp dmg  asp hp  dmg asp  asp dmg", nodes = [
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Nachhall", [["perk", "status_pm", 300]]],
			["Reizleitung", [["perk", "vs_status_pm", 300]]],
			["Dauerentladung", [["perk", "splash_pm", 600]]]]},
		{name = "Irrlicht", text = "Schwer zu fassen, schwer zu löschen.", small = "hp asp  hp arm  asp hp  dmg hp", nodes = [
			["Leichtfüßig", [["mul", "stats.speed", 1150], ["mul", "weapon.attack_speed", 1120]]],
			["Blütenhülle", [["mul", "stats.integrity", 1120]]],
			["Funkenschild", [["perk", "cast_shield_pm", 45]]],
			["Geistesblitz", [["perk", "kill_pulse", 1], ["perk", "kill_heal_pm", 350]]]]},
	],
	"chlora": [
		{name = "Gärtner", text = "Wo gesät wird, wächst alles wieder.", small = "pwr hp  pwr hp  asp pwr  pwr hp", nodes = [
			["Guter Boden", [["mul", "weapon.ability.amount", 1250]]],
			["Glücksklee", [["set", "arc_passive.every", 2]]],
			["Weites Beet", [["mul", "weapon.ability.radius", 1300]]],
			["Immergrün", [["perk", "bed_guard_pm", 200]]]]},
		{name = "Pfleger", text = "Hat für jeden einen Samen übrig.", small = "asp pwr  pwr hp  asp hp  pwr asp", nodes = [
			["Flinke Samen", [["mul", "weapon.attack_speed", 1150]]],
			["Volle Hand", [["mul", "passive.share_pm", 1500]]],
			["Blätterschutz", [["perk", "team_shield", 20]]],
			["Blütezeit", [["perk", "team_power_pm", 200]]]]},
		{name = "Unkraut", text = "Überwuchert auch Gegner.", small = "dmg asp  dmg hp  asp dmg  dmg hp", nodes = [
			["Harte Kerne", [["mul", "weapon.damage", 1250]]],
			["Klettfrucht", [["perk", "slow_hit_pm", 150]]],
			["Überspannt", [["perk", "buildup_pm", 500]]],
			["Schmarotzer", [["perk", "lifesteal_pm", 250], ["perk", "lock_hit_ms", 1500]]]]},
	],
	"bloom": [
		{name = "Aufputscher", text = "Eine Nase voll und alle wollen los.", small = "pwr hp  pwr asp  pwr hp  pwr asp", nodes = [
			["Kräftiger Duft", [["mul", "weapon.ability.power_pm", 1200]]],
			["Frühblüher", [["perk", "start_pulse_pm", 750]]],
			["Lange Blüte", [["mul", "weapon.ability.duration_ms", 1200]]],
			["Zweite Blüte", [["perk", "double_cast_every", 3], ["mul", "weapon.ability.power_pm", 1200]]]]},
		{name = "Wurzelfunk", text = "Hält alle Fähigkeiten im Fluss.", small = "hp pwr  asp pwr  hp pwr  pwr hp", nodes = [
			["Schnelle Wurzeln", [["mul", "arc_passive.interval_ms", 700]]],
			["Tiefes Netz", [["mul", "arc_passive.attack", 2000], ["mul", "arc_passive.time_ms", 2000], ["mul", "arc_passive.combat", 2000], ["perk", "team_heal_pm", 30]]],
			["Mitwachsen", [["perk", "team_speed_pm", 200]]],
			["Gleichklang", [["perk", "ally_cast_pulse_pm", 300], ["perk", "team_shield", 30]]]]},
		{name = "Giftblüte", text = "Hübsch anzusehen, ungesund zu berühren.", small = "dmg hp  asp dmg  dmg hp  dmg asp", nodes = [
			["Schwere Knollen", [["mul", "weapon.damage", 1250]]],
			["Klebriger Pollen", [["perk", "slow_hit_pm", 150]]],
			["Überspannt", [["perk", "buildup_pm", 500]]],
			["Sporenregen", [["mul", "weapon.shape.radius", 1700], ["perk", "vuln_every", 2]]]]},
	],
	"distolio": [
		{name = "Schildfresser", text = "Schilde schmecken ihm am besten.", small = "dmg asp  dmg hp  asp dmg  dmg asp", nodes = [
			["Tiefe Stacheln", [["add", "weapon.shieldbreaker", 30], ["mul", "weapon.damage", 1180]]],
			["Saugkraft", [["perk", "lifesteal_pm", 150]]],
			["Klette", [["perk", "slow_hit_pm", 200]]],
			["Festmahl", [["perk", "shield_steal_pm", 600]]]]},
		{name = "Knospenmeister", text = "Lässt überall kleine Überraschungen liegen.", small = "dmg hp  asp hp  dmg asp  asp dmg", nodes = [
			["Dicke Knospe", [["mul", "arc_passive.damage", 1700]]],
			["Weite Splitter", [["mul", "arc_passive.radius", 1700]]],
			["Überspannt", [["perk", "buildup_pm", 300]]],
			["Distelfeld", [["perk", "double_cast_every", 2], ["mul", "arc_passive.damage", 1250]]]]},
		{name = "Stachelpelz", text = "Rollt sich ein und lacht.", small = "hp arm  arm hp  hp arm  arm hp", nodes = [
			["Dickes Kleid", [["mul", "stats.integrity", 1100]]],
			["Stacheln", [["perk", "thorns_pm", 250], ["add", "stats.armor", 10]]],
			["Einrollen", [["perk", "last_stand_pm", 150]]],
			["Neu austreiben", [["perk", "second_wind_pm", 130]]]]},
	],
}


static func tree(arc_id: String) -> Array:
	return TREES.get(arc_id, [])


## Großer Knoten am Ende einer Etappe
static func node_id(branch: int, stage: int) -> String:
	return "%d.%d" % [branch, stage]


## Kleiner Knoten davor, k = 1 oder 2
static func small_id(branch: int, stage: int, k: int) -> String:
	return "%d.%d.%d" % [branch, stage, k]


static func branch_of(id: String) -> int:
	return int(id.get_slice(".", 0))


static func stage_of(id: String) -> int:
	return int(id.get_slice(".", 1))


static func is_small(id: String) -> bool:
	return id.count(".") == 2


## Goldene Fähigkeit?
static func is_key(id: String) -> bool:
	return stage_of(id) == STAGES - 1 and not is_small(id)


## Alle Knoten eines Wesenszugs in der Reihenfolge des Wegs: klein, klein, groß, …
static func way(b: int) -> Array:
	var out: Array = []
	for g in STAGES:
		for k in PAIR:
			out.append(small_id(b, g, k + 1))
		out.append(node_id(b, g))
	return out


## Die ersten n Knoten auf einem Weg. Ist er zu Ende, geht es im nächsten Wesenszug weiter. Für Gegner, Tests und Messungen.
static func path(b: int, n: int) -> Array:
	var out: Array = []
	for i in BRANCHES:
		out.append_array(way((b + i) % BRANCHES))
	return out.slice(0, maxi(0, n))


## Was fehlt noch, bis dieser Knoten offen ist? Kleine brauchen die Etappen davor, große auch ihre beiden kleinen.
static func missing(nodes: Array, id: String) -> Array:
	var out: Array = []
	for n: String in way(branch_of(id)):
		if n == id or (is_small(id) and stage_of(n) == stage_of(id)):
			break
		if not nodes.has(n):
			out.append(n)
	return out


## Was davon nach den Regeln gelten darf: ohne Lücken und nicht mehr, als Punkte da sind.
## Reichen die Punkte nicht, behält der stärkste Wesenszug seine Knoten zuerst.
static func legal(nodes: Array, points: int) -> Array:
	var order := range(BRANCHES)
	order.sort_custom(func(a: int, b: int) -> bool:
		var ca := count_in(nodes, a)
		var cb := count_in(nodes, b)
		return ca > cb if ca != cb else a < b)
	var out: Array = []
	for b: int in order:
		for id: String in way(b):
			if out.size() < points and nodes.has(id) and missing(out, id).is_empty():
				out.append(id)
	return out


static func count_in(nodes: Array, b: int) -> int:
	return nodes.filter(func(n: String) -> bool: return branch_of(n) == b).size()


## [Name, Änderungen]
static func node(arc_id: String, id: String) -> Array:
	var b: Dictionary = TREES[arc_id][branch_of(id)]
	if not is_small(id):
		return b.nodes[stage_of(id)]
	var key: String = b.small.split(" ", false)[stage_of(id) * PAIR + int(id.get_slice(".", 2)) - 1]
	var s: Array = SMALL[key]
	if key != "dmg":
		return s
	# Nicht jede Fähigkeit macht Schaden
	var a: Dictionary = ArcData.arc(arc_id).weapon.ability
	return s if a.has("damage") else [s[0], s[1].slice(0, 1)]


## Wirkt nur, wenn der ARC überhaupt ein Element trägt (Charger oder eingebaut)
static func needs_element(arc_id: String, id: String) -> bool:
	return node(arc_id, id)[1].all(func(op: Array) -> bool: return op[0] == "perk" and op[1] in ["buildup_pm", "status_pm"])

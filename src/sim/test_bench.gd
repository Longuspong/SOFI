class_name TestBench
extends RefCounted
## Prüfstand der Werkstatt: ein ARC gegen drei Übungsziele, gerechnet mit dem echten Kampf.
## So stimmt alles, was die Werkstatt über einen Charger zeigt und sagt. Nichts davon ist geschätzt.
## Die Ziele stehen still, wehren sich nicht und werden immer wieder heil.

## Kampffläche in Milli-Feldern: so breit wie die Bühne der Werkstatt
const SIZE := Vector2i(4300, 2000)
## Wo die Ziele stehen: eins vorn, zwei dahinter, nah genug für überspringende Blitze
const SPOTS: Array[Vector2i] = [Vector2i(2650, 850), Vector2i(3500, 1500), Vector2i(3850, 550)]
## Ziele sind so zäh wie ein durchschnittlicher ARC
const TARGET := {integrity = 1000, armor = 20}
const MEASURE_MS := 18000

static var _known := {}


## Übungsziel aus einem Material (faction10 = Stahl, solaris = Holz)
static func target(faction: StringName, level: int, i: int) -> Dictionary:
	var d := ArcData.make_drone(&"guard" if i == 0 else &"ranged", faction, ArcData.arc("kingx"))
	d.key = "t%d" % i
	d.stats.integrity = TARGET.integrity * (1000 + Build.LEVEL_PM * (level - 1)) / 1000
	d.stats.armor = TARGET.armor
	d.stats.speed = 0
	d.weapon.damage = 0
	d.weapon.attack_speed = 1
	d.weapon.pulse = {kind = &"time", ms = 1000000000}
	d.perks = {second_wind_pm = 1000}
	return d


static func create(def: Dictionary, faction: StringName, p_seed := 7) -> Battle:
	var lv: int = def.get("level", 1)
	var foes: Array = []
	for i in SPOTS.size():
		foes.append({def = target(faction, lv, i), x = SPOTS[i].x, y = SPOTS[i].y, level = lv})
	var setup := {
		seed = p_seed, arena = Arena.rect(SIZE.x, SIZE.y), traits = [false, false], ai = &"classic",
		sides = [[{def = def, x = 700, y = 1000, level = lv}], foes],
	}
	setup.merge(PlanData.RULES)
	setup.overheat_ms = Battle.NEVER
	setup.time_limit_ms = Battle.NEVER
	return Battle.create(setup)


## Ein Schritt. Die Ziele rücken nach einem Stoß zurück an ihren Platz und werden heil, bevor sie umfallen.
static func step(b: Battle) -> void:
	b.step()
	for i in SPOTS.size():
		var u := b.units[i + 1]
		u.x = int(move_toward(u.x, SPOTS[i].x, 25))
		u.y = int(move_toward(u.y, SPOTS[i].y, 25))
		# Selbst ein Volltreffer wirft es nicht um: Die „Zweite Luft“ steht immer wieder bereit
		u.second_wind_used = false
		if u.integrity_pm() < 300:
			u.hp = u.max_hp * 1000
			u.sp = u.max_sp * 1000


## Wie schnell ist die Ladung bei diesem Material voll? {hits, ms}: Angriffe und Zeit bis zur ersten Auslösung.
## hits = 0 heißt: in MEASURE_MS nicht geschafft.
static func measure(a: Dictionary, el: StringName, faction: StringName) -> Dictionary:
	var key := "%s/%d/%s/%s/%s/%s" % [a.arc, a.get("level", 1), a.get("quirk", ""), ",".join(a.get("nodes", [])), el, faction]
	if _known.has(key):
		return _known[key]
	var build := a.duplicate()
	build.charger = String(el)
	var b := create(Build.compile(a.arc, build), faction)
	var out := {hits = 0, ms = -1}
	var hits := 0
	var seen := 0
	while b.ms < MEASURE_MS and out.ms < 0 and el != &"":
		step(b)
		while seen < b.events.size() and out.ms < 0:
			var e: Dictionary = b.events[seen]
			seen += 1
			if e.t == &"fire" and e.attacker == 0 and not e.heal:
				hits += 1
			elif e.t == &"element":
				out = {hits = maxi(1, hits), ms = e.ms}
	_known[key] = out
	return out

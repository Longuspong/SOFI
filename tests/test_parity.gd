extends RefCounted
## Vergleicht die Simulation Schritt für Schritt mit 72 Kämpfen aus dem alten Web-Stand.
## Jede Prüfsumme deckt Ort, Leben, Schild, Ladung und Ziel aller Einheiten ab.

var t: SceneTree


## Werte der Web-Fassung, die seitdem geändert wurden (Nutzer, 28.12.2026: „Kaliber etwas weniger schaden …, die anderen … EFFEKTIVER“).
## null = gab es dort nicht. Die Vergleichskämpfe rechnen weiter mit den alten Zahlen.
const WEB := {
	"molok": {"stats.integrity": 2800, "passive.per_hit_pm": 30, "passive.decay_ms": 2000, "weapon.pulse.per_hit_taken": 5, "weapon.ability.taunt_ms": null, "weapon.ability.taunt_radius": null},
	"kingx": {"stats.integrity": 2200, "weapon.damage": 30, "weapon.ability.damage": 36, "weapon.kill_assist_repair": 120},
	"kaliber": {"stats.integrity": 950, "weapon.damage": 204},
	"hysterio": {"weapon.damage": 36, "weapon.ability.damage": 48, "targeting.kind": &"nearest", "movement": &"max_range"},
	"trombus": {"weapon.ability.amount": 180},
	"rotor": {"stats.integrity": 1900, "arc_passive.radius": 2500, "arc_passive.value_pm": 150},
	"saboto": {"stats.integrity": 1600, "weapon.damage": 30, "weapon.pulse.n": 5, "weapon.ability.repair_lock_ms": 4000, "weapon.ability.vuln_stacks": 1},
	"baobab": {"passive.radius": 2000, "passive.share_pm": 250, "weapon.ability.taunt_radius": 1500},
	"tendril": {"stats.integrity": 2300, "arc_passive.ms": 3000, "weapon.damage": 24, "weapon.pulse.n": 4, "weapon.ability.back_row": null},
	"zenith": {"passive.per_second_pm": 50, "weapon.damage": 30},
	"flare": {"stats.integrity": 850, "weapon.attack_speed": 60, "weapon.damage": 36, "weapon.ability.damage": 96},
	"chlora": {"weapon.ability.amount": 20},
	"distolio": {"stats.integrity": 1550, "arc_passive.damage": 48, "weapon.ability.damage": 36},
}
static var _web := {}


## Ein ARC mit den Werten der Web-Fassung
static func web(id: String) -> Dictionary:
	if not _web.has(id):
		var d: Dictionary = ArcData.arc(id).duplicate(true)
		for path: String in WEB.get(id, {}):
			var box: Dictionary = d
			var parts := path.split(".")
			for i in parts.size() - 1:
				box = box[parts[i]]
			if WEB[id][path] == null:
				box.erase(parts[-1])
			else:
				box[parts[-1]] = WEB[id][path]
		_web[id] = d
	return _web[id]


static func arena_of(d: Dictionary) -> Arena:
	var a := Arena.new()
	a.shape = StringName(d.shape)
	a.w = int(d.w)
	a.h = int(d.h)
	a.fence = d.fence
	for o in d.obstacles:
		a.obstacles.append(Vector3i(int(o[0]), int(o[1]), int(o[2])))
	return a


static func unit_of(e: Dictionary) -> Dictionary:
	var p := {x = int(e.x), y = int(e.y)}
	if e.has("drone"):
		p.def = ArcData.make_drone(StringName(e.drone), StringName(e.faction), web(e.base), int(e.dwear))
	else:
		p.def = web(e.arc)
		p.weapon = e.weapon
		if e.has("faction"):
			p.faction = StringName(e.faction)
	for k in ["wear_pm", "hp_pm", "wave"]:
		if e.has(k):
			p[k] = int(e[k])
	return p


static func setup_of(d: Dictionary) -> Dictionary:
	var sides := [[], []]
	for s in 2:
		for e in d.sides[s]:
			sides[s].append(unit_of(e))
	return {
		seed = int(d.seed), arena = arena_of(d.arena), ai = StringName(d.ai), damage_pm = int(d.damage_pm),
		meltdown = d.meltdown, traits = d.traits, wave_break_ms = int(d.wave_break_ms), sides = sides,
	}


static func state_hash(b: Battle) -> int:
	var h := 2166136261
	for u in b.units:
		for v in [u.x, u.y, u.hp, u.sp, u.pulse, 1 if u.alive else 0, u.target_id]:
			h = ((h ^ (v & 0xffffffff)) * 16777619) & 0xffffffff
	return h


func test_same_battles_as_web() -> void:
	var data: Array = JSON.parse_string(FileAccess.get_file_as_string("res://tests/golden/battles.json"))
	var full: Array = []
	var full_path := OS.get_environment("GOLDEN_FULL")
	if full_path != "":
		full = JSON.parse_string(FileAccess.get_file_as_string(full_path))
	for d in data:
		if not t.mine(int(d.k)):
			continue
		var b := Battle.create(setup_of(d))
		var n := 0
		var i := 0
		var same := true
		while b.outcome == &"" and n < 20000:
			b.step()
			n += 1
			if n % 10 == 0 or b.outcome != &"":
				if i >= d.samples.size() or state_hash(b) != int(d.samples[i]):
					same = false
					var msg := "Kampf %d weicht ab bei %d ms" % [d.k, b.ms]
					if not full.is_empty() and i < full[int(d.k)].size():
						msg += _diff(b, full[int(d.k)][i], d)
					t.ok(false, msg)
					break
				i += 1
		if not same:
			continue
		t.eq(String(b.outcome), d.end.outcome, "Kampf %d Ausgang" % d.k)
		t.eq(b.ms, int(d.end.ms), "Kampf %d Dauer" % d.k)
		for u in b.units:
			t.eq(u.damage_dealt, int(d.end.dealt[u.id]), "Kampf %d Schaden von %s" % [d.k, u.def.name])
			t.eq(u.kills, int(d.end.kills[u.id]), "Kampf %d Ausschaltungen von %s" % [d.k, u.def.name])
			t.eq(u.repair_done, int(d.end.repair[u.id]), "Kampf %d Reparatur von %s" % [d.k, u.def.name])
			t.eq(u.shield_given, int(d.end.shield[u.id]), "Kampf %d Schild von %s" % [d.k, u.def.name])


func _diff(b: Battle, row: Array, d: Dictionary) -> String:
	var names := ["x", "y", "hp", "sp", "pulse", "alive", "target"]
	var out := ""
	for u in b.units:
		var got := [u.x, u.y, u.hp, u.sp, u.pulse, 1 if u.alive else 0, u.target_id]
		for i in 7:
			if got[i] != int(row[u.id * 7 + i]):
				out += "\n      %s#%d %s: soll %d, ist %d" % [u.def.id, u.id, names[i], row[u.id * 7 + i], got[i]]
	return out + "\n      ARCs: " + str(d.sides[0].map(func(e): return [e.get("arc", e.get("drone")), e.get("weapon", "")])) + str(d.sides[1].map(func(e): return [e.get("arc", e.get("drone")), e.get("weapon", "")]))

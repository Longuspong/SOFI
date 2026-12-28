extends SceneTree
## Misst Aufstellungen, Taktiken, Charger und Wesenszüge in vielen Kämpfen ohne Grafik.
## Aufruf über tools/balance.sh (parallel). Einzeln:
##   SHARD=0/4 godot --headless --path . -s tools/balance.gd -- <Modus> <Kämpfe> [3|5]
## Modi: arcs, roles (LEVEL=8), formations, tactics, chargers, nodes, small, branches, quirks, length
## Gleiches Team auf beiden Seiten, nur eine Sache ist verschieden. 50 % heißt: gleich gut.

const ALL := ["molok", "kingx", "kaliber", "hysterio", "trombus", "rotor", "saboto", "baobab", "tendril", "zenith", "flare", "chlora", "bloom", "distolio"]

var out := {}
var roles := {}


func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var mode := a[0] if a.size() > 0 else "length"
	var n := int(a[1]) if a.size() > 1 else 100
	var size := int(a[2]) if a.size() > 2 else 3
	var part := OS.get_environment("SHARD")
	var shard := int(part.get_slice("/", 0)) if part.contains("/") else 0
	for i in n:
		var rng := Rng.new(90001 + shard * 100003 + i * 17)
		call("_" + mode, rng, size, i)
	for k in out:
		var v: Array = out[k]
		print("R\t%s\t%d\t%d\t%d\t%d\t%d" % [k, v[0], v[1], v[2], v[3], v[4]])
	for k in roles:
		print("Q\t%s\t%s" % [k, "\t".join(roles[k].map(func(x: int) -> String: return str(x)))])
	quit()


## Ergebnis merken: Kämpfe, Siege, Dauer, Ausgeglichene, Vorsprung
func _note(key: String, win: bool, ms: int, draw := false, lead := 0) -> void:
	var v: Array = out.get(key, [0, 0, 0, 0, 0])
	v[0] += 1
	v[1] += 1 if win else 0
	v[2] += ms / 100
	v[3] += 1 if draw else 0
	v[4] += lead
	out[key] = v


## Vorsprung der Seite am Ende: übrige Integrität minus die des Gegners, in Promille. Genauer als Sieg oder Niederlage.
static func _lead(b: Battle, side: int) -> int:
	var left := [0, 0]
	var full := [1, 1]
	for u in b.units:
		full[u.side] += u.max_hp + u.max_sp
		if u.alive:
			left[u.side] += (u.hp + u.sp) / 1000
	return left[side] * 1000 / full[side] - left[1 - side] * 1000 / full[1 - side]


## Ausgewogenes Zufallsteam: eine Front, ein Unterstützer, der Rest beliebig, jeder nur einmal.
func _team(rng: Rng, size: int) -> Array:
	var front := ["molok", "kingx", "baobab", "tendril"]
	var sup := ["trombus", "rotor", "saboto", "chlora", "bloom", "distolio"]
	var dps := ["kaliber", "hysterio", "zenith", "flare"]
	var t: Array = [rng.pick(front), rng.pick(dps), rng.pick(sup)]
	while t.size() < size:
		var x: String = rng.pick(ALL)
		if not t.has(x):
			t.append(x)
	return t


func _fight(rng: Rng, size: int, a: Array, b: Array, pa: Dictionary, pb: Dictionary) -> Battle:
	var ar := PlanData.arena_for(size)
	var order_a := PlanData.auto_assign(a, pa.formation, size)
	var order_b := PlanData.auto_assign(b, pb.formation, size)
	var ea := order_a.map(func(i): return {def = a[i]} if i >= 0 else {})
	var eb := order_b.map(func(i): return {def = b[i]} if i >= 0 else {})
	var setup := PlanData.RULES.duplicate()
	setup.merge({
		seed = rng.next_u32() & 0xffff, arena = ar, plans = [pa, pb],
		sides = [PlanData.placements(ea, pa.formation, 0, ar, size), PlanData.placements(eb, pb.formation, 1, ar, size)],
	})
	var bt := Battle.create(setup)
	bt.run_to_end()
	return bt


func _defs(ids: Array, build := {}) -> Array:
	return ids.map(func(x): return Build.compile(x, build))


func _plan(rng: Rng, tactic := &"") -> Dictionary:
	return {formation = rng.pick(PlanData.FORMATIONS), tactic = tactic if tactic != &"" else rng.pick(PlanData.TACTICS)}


func _length(rng: Rng, size: int, _i: int) -> void:
	var b := _fight(rng, size, _rand_builds(rng, _team(rng, size)), _rand_builds(rng, _team(rng, size)), _plan(rng), _plan(rng))
	_note("Dauer %02d0 s" % (b.ms / 10000), b.outcome == &"victory", b.ms)
	_note("alle", b.outcome == &"victory", b.ms, b.outcome == &"retreat")


func _rand_builds(rng: Rng, ids: Array) -> Array:
	return ids.map(func(x):
		var br := rng.int_below(3)
		var nodes := SkillData.path(br, rng.int_below(12))
		return Build.compile(x, {level = 12, nodes = nodes, charger = rng.pick(["", "fire", "terra", "electro", "chaos"]), quirk = QuirkData.roll(rng)}))


## Welcher ARC gewinnt wie oft?
func _arcs(rng: Rng, size: int, _i: int) -> void:
	var a := _team(rng, size)
	var c := _team(rng, size)
	var b := _fight(rng, size, _defs(a), _defs(c), _plan(rng), _plan(rng))
	for x in a:
		_note(x, b.outcome == &"victory", b.ms)
	for x in c:
		_note(x, b.outcome == &"defeat", b.ms)


## Erfüllt jeder seine Aufgabe? Je ARC und Kampf: Schaden gemacht, eingesteckt, geheilt, Schild gegeben, Zeit auf dem Feld.
## Werte je Sekunde des Kampfes, damit lange Kämpfe nicht mehr zählen.
func _roles(rng: Rng, size: int, _i: int) -> void:
	var a := _team(rng, size)
	var c := _team(rng, size)
	var lv := int(OS.get_environment("LEVEL")) if OS.has_environment("LEVEL") else 1
	var b := _fight(rng, size, _defs(a, {level = lv}), _defs(c, {level = lv}), _plan(rng), _plan(rng))
	for u in b.units:
		var v: Array = roles.get(u.def.id, [0, 0, 0, 0, 0, 0, 0, 0, 0])
		var team_taken := 0
		for o in b.units:
			if o.side == u.side:
				team_taken += o.damage_taken
		v[0] += 1
		v[1] += 1 if (b.outcome == &"victory") == (u.side == 0) and b.outcome != &"retreat" else 0
		v[2] += u.damage_dealt * 1000 / b.ms * 10
		v[3] += u.damage_taken * 1000 / b.ms * 10
		v[4] += u.damage_taken * 1000 / maxi(1, team_taken)
		v[5] += u.repair_done * 1000 / b.ms * 10
		v[6] += u.shield_given * 1000 / b.ms * 10
		v[7] += 1000 if u.alive else u.died_ms * 1000 / b.ms
		v[8] += b.ms / 100
		roles[u.def.id] = v


func _formations(rng: Rng, size: int, i: int) -> void:
	var ids := _team(rng, size)
	var f := PlanData.FORMATIONS[i % 4]
	for g in PlanData.FORMATIONS:
		if f == g:
			continue
		var b := _fight(rng, size, _defs(ids), _defs(ids), {formation = f, tactic = &"instinct"}, {formation = g, tactic = &"instinct"})
		_note("%s gegen %s" % [PlanData.FORMATION[f].name, PlanData.FORMATION[g].name], b.outcome == &"victory", b.ms)


func _tactics(rng: Rng, size: int, i: int) -> void:
	var ids := _team(rng, size)
	var f: StringName = rng.pick(PlanData.FORMATIONS)
	var x: StringName = PlanData.TACTICS[i % 5]
	for y in PlanData.TACTICS:
		if x == y:
			continue
		var b := _fight(rng, size, _defs(ids), _defs(ids), {formation = f, tactic = x}, {formation = f, tactic = y})
		_note("%s gegen %s" % [PlanData.TACTIC[x].name, PlanData.TACTIC[y].name], b.outcome == &"victory", b.ms)
		_note("%s gesamt" % PlanData.TACTIC[x].name, b.outcome == &"victory", b.ms)
		_note("%s gesamt" % PlanData.TACTIC[y].name, b.outcome == &"defeat", b.ms)


## Team mit Charger gegen dasselbe Team ohne; Gegner in F10- oder Solaris-Material
## Umgebung EL=terra misst nur einen Charger.
func _chargers(rng: Rng, size: int, i: int) -> void:
	var ids := _team(rng, size)
	var mat: StringName = [&"factory10", &"solaris"][i % 2]
	var only := OS.get_environment("EL")
	for ch in ["fire", "terra", "electro", "chaos"]:
		if only != "" and ch != only:
			continue
		var me := _defs(ids, {charger = ch, level = 4})
		var foe := _defs(ids, {level = 4, faction = String(mat)})
		var p := _plan(rng, &"instinct")
		var b := _fight(rng, size, me, foe, p, p)
		_note("%s gegen %s" % [ElementData.INFO[StringName(ch)].name, ElementData.MATERIAL[mat].name], b.outcome == &"victory", b.ms)
		_note("%s gesamt" % ElementData.INFO[StringName(ch)].name, b.outcome == &"victory", b.ms)


## Ein ARC mit einem einzigen großen Knoten gegen denselben ARC ohne. Die drei Knoten einer Etappe sollen etwa gleich viel bringen.
## Umgebung ROW=0 … 3 misst eine Etappe bei allen, NODES=molok.0,flare.3.1 nur einzelne (ARC, Etappe, Weg).
## Alle Knoten einer Etappe bekommen dieselben Teams, sonst überdeckt der Zufall den Unterschied.
func _nodes(rng: Rng, size: int, i: int) -> void:
	var id: String = ALL[i % ALL.size()]
	var only := OS.get_environment("ROW")
	var want := [int(only) if only != "" else -1, -1]
	var some := OS.get_environment("NODES").split(",", false)
	if not some.is_empty():
		var w := some[i % some.size()].split(".")
		id = w[0]
		want = [int(w[1]), int(w[2]) if w.size() > 2 else -1]
	var ids := _team(rng, size)
	ids.erase(id)
	ids = [id] + ids.slice(0, size - 1)
	var p := _plan(rng, &"instinct")
	var ch: String = ["fire", "electro", "terra", "chaos"][rng.int_below(4)]
	var foe := _defs(ids, {level = 5})
	foe[0] = Build.compile(id, {level = 5, charger = ch})
	for row in SkillData.STAGES:
		for br in 3:
			if (want[0] >= 0 and row != want[0]) or (want[1] >= 0 and br != want[1]):
				continue
			var nid := SkillData.node_id(br, row)
			var me := foe.duplicate()
			me[0] = Build.compile(id, {level = 5, charger = ch, nodes = [nid]})
			for swap in 2:
				var b := _fight(rng, size, me if swap == 0 else foe, foe if swap == 0 else me, p, p)
				_note("%s %d.%d %s" % [id, row, br, SkillData.node(id, nid)[0]], b.outcome == (&"victory" if swap == 0 else &"defeat"), b.ms, false, _lead(b, swap))


## Ein ARC mit drei gleichen kleinen Knoten gegen denselben ARC ohne. Umgebung ARC=kaliber zeigt einen ARC allein.
func _small(rng: Rng, size: int, i: int) -> void:
	var some := OS.get_environment("ARC").split(",", false)
	var id: String = some[i % some.size()] if not some.is_empty() else ALL[i % ALL.size()]
	var ids := _team(rng, size)
	ids.erase(id)
	ids = [id] + ids.slice(0, size - 1)
	var p := _plan(rng, &"instinct")
	var ch: String = ["fire", "electro", "terra", "chaos"][rng.int_below(4)]
	var foe := _defs(ids, {level = 5})
	foe[0] = Build.compile(id, {level = 5, charger = ch})
	for key: String in SkillData.SMALL:
		var d: Dictionary = ArcData.arc(id).duplicate(true)
		d.perks = {}
		for k in 3:
			for op: Array in SkillData.SMALL[key][1]:
				Build.apply(d, op)
		for s: String in ["integrity", "power"]:
			d.stats[s] = d.stats[s] * (1000 + Build.LEVEL_PM * 4) / 1000
		d.level = 5
		Build.apply_charger(d, StringName(ch))
		var me := foe.duplicate()
		me[0] = d
		for swap in 2:
			var b := _fight(rng, size, me if swap == 0 else foe, foe if swap == 0 else me, p, p)
			_note("%s3 × %s" % ["%s " % id if not some.is_empty() else "", SkillData.SMALL[key][0]], b.outcome == (&"victory" if swap == 0 else &"defeat"), b.ms, false, _lead(b, swap))


## Ein ARC mit vollem Wesenszug gegen denselben ARC ohne Knoten, Rest gleich. Umgebung ARC=bloom,kingx misst nur diese.
func _branches(rng: Rng, size: int, i: int) -> void:
	var some := OS.get_environment("ARC").split(",", false)
	var id: String = some[i % some.size()] if not some.is_empty() else ALL[i % ALL.size()]
	var ids := _team(rng, size)
	while ids.has(id):
		ids.erase(id)
	ids = [id] + ids.slice(0, size - 1)
	var p := _plan(rng, &"instinct")
	var foe := _defs(ids, {level = 5})
	for br in 3:
		var me := _defs(ids, {level = 5})
		me[0] = Build.compile(id, {level = 5, nodes = SkillData.way(br), charger = OS.get_environment("CHARGER")})
		if OS.get_environment("CHARGER") != "":
			foe[0] = Build.compile(id, {level = 5, charger = OS.get_environment("CHARGER")})
		for swap in 2:
			var b := _fight(rng, size, me if swap == 0 else foe, foe if swap == 0 else me, p, p)
			_note("%s: %s" % [id, SkillData.tree(id)[br].name], b.outcome == (&"victory" if swap == 0 else &"defeat"), b.ms, false, _lead(b, swap))


func _quirks(rng: Rng, size: int, i: int) -> void:
	var q: String = QuirkData.ids()[i % QuirkData.QUIRKS.size()]
	var ids := _team(rng, size)
	var p := _plan(rng, &"instinct")
	# Beide Seiten tragen denselben Charger, sonst wäre „lädt schneller auf“ nichts wert
	var ch: String = ["fire", "electro", "terra", "chaos"][rng.int_below(4)]
	for swap in 2:
		var me := _defs(ids, {quirk = q, charger = ch})
		var foe := _defs(ids, {charger = ch})
		var b := _fight(rng, size, me if swap == 0 else foe, foe if swap == 0 else me, p, p)
		_note(QuirkData.info(q).name, b.outcome == (&"victory" if swap == 0 else &"defeat"), b.ms)

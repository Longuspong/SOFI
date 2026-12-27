extends SceneTree
## Rechnet jeden Kampf aus Akt 1 viele Male durch: Rudel der Gegenden, Rivalen, Wellen.
## Aufruf über tools/fights.sh (parallel). Einzeln: SHARD=0/4 godot --headless --path . -s tools/fights.gd -- <Kämpfe> [Filter] [+Stufe]
## Eigenes Team: zufällig, aber sinnvoll besetzt, auf der Stufe der Gegner (+Stufe verschiebt das). Drei Spielertypen:
##   klug = Konter-Aufstellung, alle Punkte im Skilltree, Charger, zur Hälfte passend zum Material
##   halb = irgendeine bekannte Aufstellung, halbe Punkte, jeder zweite mit irgendeinem Charger
##   stur = immer Wall und Instinkt, keine Punkte, kein Charger

const FRONT := ["molok", "kingx", "baobab", "tendril"]
const DPS := ["kaliber", "hysterio", "zenith", "flare"]
const SUP := ["trombus", "rotor", "saboto", "chlora", "bloom", "distolio"]

var rng := RandomNumberGenerator.new()


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var a := OS.get_cmdline_user_args()
	var n := int(a[0]) if a.size() > 0 else 12
	var filter := a[1] if a.size() > 1 else ""
	var plus := int(a[2]) if a.size() > 2 else 0
	Game.write = false
	var part := OS.get_environment("SHARD")
	var shard := int(part.get_slice("/", 0)) if part.contains("/") else 0
	var parts := int(part.get_slice("/", 1)) if part.contains("/") else 1
	var list := await collect()
	# Filter: Teile von Namen, mit Komma getrennt. Gezählt wird nach dem Filtern, damit sich die Arbeit gut verteilt
	var at := 0
	for i in list.size():
		var f: Dictionary = list[i]
		if filter != "" and not Array(filter.split(",")).any(func(x: String) -> bool: return f.key.contains(x)):
			continue
		at += 1
		if at % parts != shard:
			continue
		for who: String in ["klug", "halb", "stur"]:
			var win := 0
			var draw := 0
			var ms := 0
			rng.seed = 7000 + i
			for k in n:
				var b := fight(f, who, k, plus)
				win += 1 if b.outcome == &"victory" else 0
				draw += 1 if b.outcome != &"victory" and b.ms >= PlanData.RULES.time_limit_ms else 0
				ms += b.ms
			print("R\t%02d %s\t%s\t%d\t%d\t%d\t%d\t%s" % [i, f.key, who, n, win, ms / 100, draw, _foes(f.req.foes)])
	quit()


static func _foes(l: Array) -> String:
	return " ".join(l.map(func(f: Dictionary) -> String: return "%s%d" % [f.get("arc", f.get("drone", "")).left(5), f.level]))


## Alle Kämpfe von Akt 1 in der Reihenfolge der Geschichte: {key, req, lv}
static func collect() -> Array:
	var out: Array = []
	for id: String in ZoneData.ORDER:
		Game.s = Game.fresh()
		Game.s.step = "free" if id != "freighter" else "wake"
		if id == "freighter":
			for p: String in ["hysterio", "kingx", "rotor"]:
				Game.set_flag("picked_" + p)
		var z := ZoneData.build(id)
		for p: Dictionary in z.packs:
			out.append({key = "%s/%s" % [id, p.id], req = {kind = "wild", count = 3, foes = p.foes, plan = p.plan}, lv = _level(p.foes)})
		z.land.free()
		if id == "crash":
			await _story(out, "crash/reaktor", "", "")
		if id == "outpost":
			await _story(out, "outpost/tor", "oren", "five")
			await _story(out, "outpost/rusk", "oren", "rusk")
		if id == "field":
			await _story(out, "field/nadir", "nadir", "field")
		if id == "sun":
			await _story(out, "sun/thessa", "thessa", "thessa")
	return out


static func _level(foes: Array) -> int:
	return foes.map(func(f: Dictionary) -> int: return f.level).max()


static func _story(out: Array, key: String, who: String, step: String) -> void:
	var stage := Recorder.new()
	if key == "crash/reaktor":
		stage.req = WorldScreen.reactor()
	else:
		Game.s = Game.fresh()
		for id: String in ["kingx", "kaliber", "rotor", "chlora", "zenith"]:
			Game.add_arc(id, 3, "fair")
		Game.s.step = step
		await Story.talk(stage, who)
	out.append({key = key, req = stage.req, lv = _level(stage.req.foes)})


## Nimmt nur auf, welchen Kampf die Geschichte anfordert
class Recorder:
	var req := {}
	func say(_l: Array) -> void: pass
	func ask(_a: String, _b: String, _c: String) -> bool: return true
	func fight(r: Dictionary) -> Dictionary:
		req = r
		return {outcome = &"defeat", caught = []}
	func toast(_t: String, _g := &"") -> void: pass
	func goal_changed() -> void: pass
	func open_gate(_id: String) -> void: pass
	func refresh_zone() -> void: pass
	func workshop(_u: int, _t: String) -> void: pass


func _pick(l: Array, not_in: Array) -> String:
	for i in 40:
		var x: String = l[rng.randi() % l.size()]
		if not not_in.has(x):
			return x
	return l[0]


## Team wie im Spiel zu dieser Zeit
func team(f: Dictionary, who: String, plus: int, fixed := []) -> Array:
	var zone: String = f.key.get_slice("/", 0)
	var id: String = f.key.get_slice("/", 1)
	var size: int = f.req.count
	var ids: Array = []
	var lv: int = clampi(f.lv + plus, 1, Build.MAX_LEVEL)
	if zone == "freighter":
		ids = [["kaliber", "hysterio"][rng.randi() % 2], ["molok", "kingx"][rng.randi() % 2], ["trombus", "rotor"][rng.randi() % 2]]
		if id == "sec1": ids = ids.slice(0, 1)
		if id == "sec2": ids = ids.slice(0, 2)
		lv = 2 if id in ["cargo2", "saboto"] else 1
	else:
		ids = [_pick(FRONT, []), _pick(DPS, []), _pick(SUP, [])]
		while ids.size() < size:
			ids.append(_pick(FRONT + DPS + SUP, ids))
	if not fixed.is_empty():
		ids = fixed
	var weak := &""
	var mats := {}
	for e: Dictionary in f.req.foes:
		if e.has("arc"):
			var w: StringName = ElementData.MATERIAL[ArcData.arc(e.arc).faction].weak
			mats[w] = mats.get(w, 0) + 1
	for w: StringName in mats:
		if weak == &"" or mats[w] > mats[weak]:
			weak = w
	var out: Array = []
	for a: String in ids:
		# Immer gleich viel würfeln, damit alle drei Spielertypen dieselben Teams bekommen
		var branch := rng.randi() % 3
		var el := ["fire", "electro", "terra", "chaos"][rng.randi() % 4] as String
		var good := rng.randf() < 0.5
		var has := rng.randf() < 0.5
		var quirk: String = QuirkData.ids()[rng.randi() % QuirkData.ids().size()] if zone != "freighter" else "fair"
		var n := 0
		if not zone in ["freighter", "crash"] and id != "chlora":
			n = {"klug": lv, "halb": lv / 2, "stur": 0}[who]
		var nodes: Array = []
		for k in n:
			var node := SkillData.node_id((branch + k / 4) % 3, k % 4)
			if k < 4 or k % 4 != 3:   # nur ein Schlüsselknoten
				nodes.append(node)
		var ch := ""
		if zone != "freighter" and (zone != "crash" and id != "chlora" or out.is_empty()):
			if who == "klug":
				ch = String(weak) if good else el
			elif who == "halb" and has:
				ch = el
		if zone == "crash" and ch != "":
			ch = "electro"
		out.append(Build.compile(a, {level = lv, quirk = quirk, nodes = nodes, charger = ch}))
	return out


## force: {mine, mine_tactic, foe, foe_tactic, foe_pm, team} überschreibt die Vorgaben (für Messungen)
func fight(f: Dictionary, who: String, k: int, plus: int, force := {}) -> Battle:
	var defs := team(f, who, plus, force.get("team", []))
	var count: int = f.req.count
	var arena := PlanData.arena_for(count)
	var known := {"freighter": ["wall", "wedge"], "crash": ["wall", "wedge"], "outpost": ["wall", "wedge", "fan"], "forest": ["wall", "wedge", "fan"], "field": ["wall", "wedge", "fan"]}
	var foe: StringName = force.get("foe", StringName(f.req.plan.formation))
	var mine := &"wall"
	var can: Array = known.get(f.key.get_slice("/", 0), ["wall", "wedge", "fan", "pincer"])
	var dice := rng.randi()
	if who == "klug" and f.key != "freighter/sec1":
		var c := PlanData.counter_of(foe)
		if can.has(String(c)):
			mine = c
		elif PlanData.matchup(mine, foe) < 0:
			mine = &"wedge"
	elif who == "halb":
		mine = StringName(can[dice % can.size()])
	mine = force.get("mine", mine)
	var order := PlanData.auto_assign(defs, mine, count)
	var own := order.map(func(i: int) -> Dictionary: return {def = defs[i], level = 1} if i >= 0 else {})
	var foes: Array = f.req.foes
	var fdefs: Array = []
	for i in foes.size():
		var d := BattleScreen.foe_def(foes[i], i, foes)
		var pm: int = force.get("foe_pm", 1000)
		d.stats.integrity = d.stats.integrity * pm / 1000
		d.stats.power = d.stats.power * pm / 1000
		fdefs.append(d)
	var right: Array = []
	var waves := 1
	for e: Dictionary in foes:
		waves = maxi(waves, 1 + int(e.get("wave", 0)))
	for w in waves:
		var idx: Array = []
		for i in foes.size():
			if int(foes[i].get("wave", 0)) == w:
				idx.append(i)
		var o := PlanData.auto_assign(idx.map(func(i: int) -> Dictionary: return fdefs[i]), foe, count)
		right.append_array(PlanData.placements(o.map(func(q: int) -> Dictionary:
			return {def = fdefs[idx[q]], level = 1, wave = w, wear_pm = foes[idx[q]].get("wear", 0) if foes[idx[q]].has("arc") else 0} if q >= 0 else {}), foe, 1, arena, count))
	var setup := {
		seed = 100 + k * 37, arena = arena, traits = [true, true], capsules = 0, wild = false,
		plans = [{formation = mine, tactic = force.get("mine_tactic", &"instinct")}, {formation = foe, tactic = force.get("foe_tactic", StringName(f.req.plan.tactic))}],
		sides = [PlanData.placements(own, mine, 0, arena, count), right],
	}
	setup.merge(PlanData.RULES)
	var b := Battle.create(setup)
	_go(b)
	return b


func _go(b: Battle) -> void:
	b.run_to_end()

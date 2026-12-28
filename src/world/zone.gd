class_name Zone
extends RefCounted
## Eine Gegend der Welt: Gelände plus alles, was darin fest seinen Platz hat.
## Die Baupläne stehen in ZoneData. Hier sind nur die Handgriffe dafür.

const DRONES := ["melee", "ranged", "guard", "repair"]
## Besiegte Rudel kommen nach so viel Spielzeit wieder (PH)
const RESPAWN_MS := 300000
## Das Bild geht über den Rand hinaus weiter
const EDGE := 7

var id: String
var title: String
var biome: StringName
var seed := 1
var map: TerrainMap
var land: Landscape
var spawns := {}
var exits: Array[Dictionary] = []
var things := {}
var packs: Array[Dictionary] = []
var folks := {}
var marks := {}
var _nodes: Array = []


static func start(p_id: String, p_title: String, p_biome: StringName, w: int, h: int, p_seed: int) -> Zone:
	var z := Zone.new()
	z.id = p_id
	z.title = p_title
	z.biome = p_biome
	z.seed = p_seed
	z.map = TerrainMap.create(w, h, p_biome, p_seed)
	return z


## Nach dem Malen des Geländes, vor den Dingen
func ground() -> void:
	if ZoneData.DOCKS.has(id):
		var d: Array = ZoneData.DOCKS[id]
		map.patch(Vector2(d[0], d[1]), Vector2(2.9, 2.7), 0.6)
	land = Landscape.create(map, EDGE)


## Zum Schluss: Bewuchs streuen, Lauffläche berechnen, geschlossene Tore sperren
func finish(density := 1.0) -> void:
	if ZoneData.DOCKS.has(id):
		var d: Array = ZoneData.DOCKS[id]
		kiel(d[0], d[1], d[2], Vector2(d[3], d[4]))
	for e in exits:
		map.clear.append(Vector3(e.at.x, e.at.y, 2.4))
	for s: String in spawns:
		map.clear.append(Vector3(spawns[s].x, spawns[s].y, 1.6))
	for p in packs:
		map.clear.append(Vector3(p.at.x, p.at.y, 2.6))
	for f: String in folks:
		map.clear.append(Vector3(folks[f].at.x, folks[f].at.y, 1.2))
	for t: String in things:
		map.clear.append(Vector3(things[t].at.x, things[t].at.y, 1.5))
	if density > 0.0:
		land.scatter(seed * 7 + 3, density)
		_edge_trees()
	land.flush()
	map.build_nav()
	for t: String in things:
		var g: Dictionary = things[t]
		if g.kind == "gate":
			map.mark(g.at, g.block, true)
			if not g.open:
				_block_gate(g, false)


## Bewuchs jenseits des Randes, damit die Gegend nicht einfach aufhört
func _edge_trees() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = seed * 13 + 1
	var info: Dictionary = BiomeData.INFO[biome]
	for i in int((map.w + map.h) * 1.3):
		var side := r.randi() % 5
		var x := r.randf_range(-EDGE + 0.5, map.w + EDGE - 0.5)
		var z := r.randf_range(-EDGE + 0.5, map.h + EDGE - 0.5)
		match side:
			0, 1: x = r.randf_range(-EDGE + 0.5, 0.6)
			2, 3: x = map.w - r.randf_range(-EDGE + 0.5, 0.6)
			4: z = map.h - r.randf_range(-EDGE + 0.5, 0.6)
		if x > 0.6 and x < map.w - 0.6 and z < map.h - 0.6:
			continue
		if map.level_at(x, z) < 1 or map.path_at(x, z) > 0.1:
			continue
		var tall: bool = r.randf() < 0.6 and not info.tall.is_empty()
		var table: Dictionary = info.tall if tall else info.low
		if table.is_empty():
			continue
		land.put(BiomeData.pick(table, r.randf()), x, z, {v = r.randi() % 3, rot = r.randf() * TAU, s = r.randf_range(0.9, 1.25), layer = "tall" if tall else "low"})


# ---------------------------------------------------------------- Dinge

func mark(name: String, x: float, z: float) -> void:
	marks[name] = Vector2(x, z)


func spawn(name: String, x: float, z: float) -> void:
	spawns[name] = Vector2(x, z)


## Übergang in eine andere Gegend. half: halbe Größe der Fläche
func exit(to: String, x: float, z: float, half: Vector2, o := {}) -> void:
	var e := {to = to, at = Vector2(x, z), half = half, spawn = o.get("spawn", "from_" + id), need = o.get("need", ""), why = o.get("why", "")}
	exits.append(e)
	marks["to_" + to] = Vector2(x, z)


func thing(tid: String, kind: String, x: float, z: float, o := {}) -> Dictionary:
	var t := {id = tid, kind = kind, at = Vector2(x, z), reach = 1.7, verb = "", glyph = &"hand", done = Game.done(id, tid), node = null, hidden = false}
	t.merge(o, true)
	things[tid] = t
	marks[tid] = t.at
	return t


## Kiste mit Beute. lock: Rätselform (“quad“ | „hex“), dann ist sie verschlüsselt
func cache(tid: String, x: float, z: float, loot: Dictionary, o := {}) -> void:
	var t := thing(tid, "cache", x, z, {verb = "Öffnen", glyph = &"chest", loot = loot, lock = o.get("lock", ""), rot = o.get("rot", 0.0)})
	if t.lock != "":
		t.verb = "Knacken"
		t.glyph = &"puzzle"
	t.node = land.single(&"cache_open" if t.done else &"cache", x, z, {rot = t.rot, s = 1.35, block = 0.35, v = 1 if t.lock != "" else 0})


## Tor quer zum Weg. rot: Drehung, block: halbe Breite
func gate(tid: String, x: float, z: float, o := {}) -> void:
	var t := thing(tid, "gate", x, z, {rot = o.get("rot", 0.0), block = o.get("block", 1.6), open = Game.done(id, tid), text = o.get("text", "Das Tor ist zu."), verb = "", glyph = &"lock", passive = true})
	# Auf dem Schiff schließen Schotts, draußen Wurzeltore
	t.look = "bulkhead" if biome == &"deck" else "gate"
	t.node = land.single(StringName(t.look + ("_open" if t.open else "")), x, z, {rot = t.rot, s = o.get("s", 1.0)})


func _block_gate(g: Dictionary, open: bool) -> void:
	var d := Vector2(cos(g.rot), -sin(g.rot))
	var n := int(g.block / 0.3)
	for k in range(-n, n + 1):
		map.mark(g.at + d * k * 0.3, 0.45, open)


func open_gate(tid: String) -> void:
	var g: Dictionary = things.get(tid, {})
	if g.is_empty() or g.open:
		return
	g.open = true
	Game.set_done(id, tid)
	_block_gate(g, true)
	swap_mesh(g, StringName(g.look + "_open"))


func swap_mesh(t: Dictionary, name: StringName, v := 0) -> void:
	if t.node:
		var m := Props.mesh(name, v, true)
		t.node.mesh = m
		for c in t.node.get_children():
			if c is MeshInstance3D:
				c.mesh = m


## Rätselkonsole; opens: Tor, das sie öffnet
func console(tid: String, x: float, z: float, o := {}) -> void:
	var t := thing(tid, "console", x, z, {verb = "Reparieren", glyph = &"puzzle", shape = o.get("shape", "quad"), level = o.get("level", 1), opens = o.get("opens", ""), rot = o.get("rot", 0.0), need = o.get("need", "")})
	t.node = land.single(&"console", x, z, {rot = t.rot, s = 1.2, block = 0.45})


## Funkfeuer: Rastplatz, füllt Kapseln auf, Ziel der Schnellreise
func beacon(tid: String, x: float, z: float, name: String, o := {}) -> void:
	var t := thing(tid, "beacon", x, z, {verb = "Rasten", glyph = &"heart", name = name, lock = o.get("lock", ""), reach = 2.0})
	if not Game.s.beacons.has(id):
		t.verb = "Einschalten"
	t.node = land.single(&"beacon", x, z, {s = 1.3, block = 0.8})


## Der Kiel: Zugang zum Lager. Am Außenposten steht er immer, sonst landet er neben dem Funkfeuer, sobald es an ist
## (Nutzer, 28.12.2026: „an jedem Stützpunkt über den Kiel zu erreichen“). at: von hier steigt man ein
const KIEL_S := 0.66

func kiel(x: float, z: float, rot: float, at: Vector2, always := false) -> void:
	var t := thing("kiel", "ship", at.x, at.y, {verb = "Kiel", glyph = &"ship", reach = 2.4, body = Vector2(x, z), rot = rot, state = Game.s.ship})
	t.node = land.single(&"kiel", x, z, {v = Game.s.ship, rot = rot, s = 0.78 if always else KIEL_S})
	t.size = 1.0 if always else KIEL_S / 0.78
	t.hidden = not always and not kiel_follows()
	t.node.visible = not t.hidden
	map.clear.append(Vector3(x, z, 3.0))
	if not t.hidden:
		map.blocks.append_array(_kiel_blocks(t))


## Ist das Funkfeuer dieser Gegend an, und kann der Kiel schon schweben?
func kiel_follows() -> bool:
	return Game.s.beacons.has(id) and Story.reached("tree")


## Rumpf, Bug und Heck: hier kommt man nicht durch
func _kiel_blocks(t: Dictionary) -> Array[Vector3]:
	var d: Vector2 = Vector2(sin(t.rot), cos(t.rot)) * 2.6 * float(t.size)
	var out: Array[Vector3] = [Vector3(t.body.x, t.body.y, 2.0 * t.size), Vector3(t.body.x + d.x, t.body.y + d.y, 1.4 * t.size), Vector3(t.body.x - d.x, t.body.y - d.y, 1.4 * t.size)]
	return out


## Der Kiel setzt auf: Ab jetzt steht er da, man kommt nicht mehr hindurch und kann ihn benutzen.
func land_kiel() -> void:
	var t: Dictionary = things.get("kiel", {})
	if t.is_empty() or not t.hidden:
		return
	t.hidden = false
	t.node.visible = true
	for b in _kiel_blocks(t):
		map.mark(Vector2(b.x, b.y), b.z + 0.14, false)


## Neue Ausbauten auch in der Welt zeigen
func refresh_kiel() -> void:
	var t: Dictionary = things.get("kiel", {})
	if not t.is_empty() and t.state != Game.s.ship:
		t.state = Game.s.ship
		swap_mesh(t, &"kiel", t.state)


func sign(tid: String, x: float, z: float, text: String, rot := 0.0) -> void:
	thing(tid, "sign", x, z, {verb = "Lesen", glyph = &"info", text = text})
	land.put(&"sign", x, z, {rot = rot, near = true, block = 0.35, s = 1.25})


## Mensch oder ähnliches. key: Name im Skript, model: Figur
func folk(key: String, model: String, name: String, x: float, z: float, yaw := 0.0, o := {}) -> void:
	folks[key] = {key = key, model = model, name = name, at = Vector2(x, z), yaw = yaw, stroll = o.get("stroll", 0.0), show = o.get("show", Callable())}
	marks[key] = Vector2(x, z)


## Wildes Rudel. who: „rotor ranged melee“ (ARCs und Drohnen), „rotor+1“ = eine Stufe höher
## „kingx:0:fire+1“ → Gegner: ARC, Ast im Skilltree, Charger, Stufe obendrauf. skill: so viele Knoten hat er gelernt, ALL = alle seine Punkte.
const ALL := 99
static func foe(word: String, lv: int, skill := 0) -> Dictionary:
	if word.contains("+"):
		lv += int(word.get_slice("+", 1))
		word = word.get_slice("+", 0)
	var p := word.split(":")
	if DRONES.has(p[0]):
		return {drone = p[0], level = lv}
	var f := {arc = p[0], level = mini(Build.MAX_LEVEL, lv), quirk = "fair"}
	if p.size() > 1 and skill > 0:
		f.nodes = SkillData.path(int(p[1]), mini(skill, f.level - 1))
	if p.size() > 2:
		f.charger = p[2]
	return f


## who: „kingx:0 melee ranged“, plan: „wall/focus“, o.skill: gelernte Knoten. Wilde ARCs nutzen nur einen Teil ihrer Punkte: Sie sind noch ungeformt.
func pack(pid: String, x: float, z: float, lv: int, who: String, plan := "wedge", o := {}) -> void:
	var foes: Array = []
	var lead := ""
	for w in who.split(" ", false):
		var f := foe(w, lv, o.get("skill", 0))
		if lead == "" and f.has("arc"):
			lead = f.arc
		foes.append(f)
	var p := {
		id = pid, at = Vector2(x, z), foes = foes, lead = lead, plan = {formation = plan.get_slice("/", 0), tactic = plan.get_slice("/", 1) if plan.contains("/") else "instinct"},
		once = o.get("once", false), show = o.get("show", Callable()), title = o.get("title", ""), sight = o.get("sight", 4.6), can_catch = o.get("can_catch", true), reward = o.get("reward", {}), wear = o.get("wear", 0),
	}
	p.gone = _is_gone(p)
	packs.append(p)
	marks[pid] = p.at
	_roll(p)


func _is_gone(p: Dictionary) -> bool:
	var t: Variant = Game.zone(id).packs.get(p.id)
	if t == null:
		return false
	return p.once or Game.s.play_ms - int(t) < RESPAWN_MS


## Eigenarten auswürfeln: bei jedem neuen Rudel anders
func _roll(p: Dictionary) -> void:
	for f: Dictionary in p.foes:
		if f.has("arc"):
			f.quirk = QuirkData.ids()[randi() % QuirkData.ids().size()]
			if p.wear > 0:
				f.wear = p.wear


func beat_pack(p: Dictionary) -> void:
	p.gone = true
	Game.zone(id).packs[p.id] = Game.s.play_ms


## Reihen von Dingen (Zäune, Lampen, Mauern)
func line(name: StringName, a: Vector2, b: Vector2, step: float, o := {}) -> void:
	var n := maxi(1, roundi(a.distance_to(b) / step))
	var rot := -(b - a).angle()
	for i in n + (1 if o.get("both", true) else 0):
		var p := a.lerp(b, float(i) / n) + ((b - a) / n * 0.5 if not o.get("both", true) else Vector2.ZERO)
		var q := o.duplicate()
		q.rot = rot + o.get("turn", 0.0)
		q.layer = o.get("layer", "low")
		land.put(name, p.x, p.y, q)

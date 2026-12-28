class_name ZoneData
extends RefCounted
## Die feste Welt von Akt 1: acht Gegenden, von Hand gebaut. x nach rechts, z nach unten (Süden), Maße in Feldern.
## Nichts davon wird gewürfelt, nur die Eigenarten der wilden ARCs. Gegnerstufen sind PH.

const ORDER := ["freighter", "crash", "outpost", "forest", "field", "sun", "ruins", "cave"]

## Name, Lage auf der Karte (0 … 1), Nachbarn, kurze Beschreibung, wilde ARCs und ihre Stufen (geprüft in tests/test_world.gd)
const INFO := {
	"freighter": {title = "Frachter", at = Vector2(0.12, 0.93), links = [], text = "Hier bist du aufgewacht.", wild = [], lv = [1, 3]},
	"crash": {title = "Absturzstelle", at = Vector2(0.46, 0.87), links = ["outpost"], text = "Trümmer, Funken und verwilderte Fracht.", wild = ["rotor", "trombus", "saboto", "molok"], lv = [3, 5]},
	"outpost": {title = "Außenposten", at = Vector2(0.56, 0.68), links = ["crash", "forest", "field"], text = "Dein Zuhause auf Solaria.", wild = ["chlora", "zenith", "rotor", "kaliber", "flare"], lv = [5, 6]},
	"forest": {title = "Wurzelhain", at = Vector2(0.22, 0.58), links = ["outpost", "field"], text = "Alter Wald. Hier wachsen ARCs an.", wild = ["tendril", "baobab", "bloom", "distolio", "chlora", "zenith"], lv = [6, 8]},
	"field": {title = "Schlachtfeld", at = Vector2(0.59, 0.47), links = ["outpost", "forest", "sun"], text = "Was der Angriff übrig ließ.", wild = ["kingx", "molok", "kaliber", "flare", "hysterio", "trombus", "zenith", "chlora"], lv = [9, 11]},
	"sun": {title = "Hegrakolios", at = Vector2(0.40, 0.29), links = ["field", "ruins"], text = "Sonnenfelder und die Hauptstadt.", wild = ["zenith", "flare", "chlora", "baobab", "tendril", "bloom", "rotor", "kingx"], lv = [13, 14]},
	"ruins": {title = "Altes Labor", at = Vector2(0.76, 0.27), links = ["sun", "cave"], text = "Hier wurde geforscht. Jetzt wohnt hier niemand. Fast.", wild = ["distolio", "saboto", "kaliber", "hysterio", "rotor", "kingx", "zenith", "tendril"], lv = [15, 17]},
	"cave": {title = "Kristallhöhle", at = Vector2(0.72, 0.10), links = ["ruins"], text = "Dunkel, still, und jemand hat aufgeräumt.", wild = ["saboto", "trombus", "kingx", "distolio", "tendril", "zenith", "kaliber", "rotor"], lv = [17, 18]},
}

## Landeplätze des Kiel neben den Funkfeuern: Mitte x, z, Drehung, Einstieg x, z. Der Außenposten hat seinen eigenen Platz.
const DOCKS := {
	"crash": [14.5, 12.9, PI, 17.0, 12.9],
	"forest": [31.4, 26.2, -2.5, 30.4, 28.5],
	"field": [22.0, 37.6, PI / 2, 24.2, 39.6],
	"sun": [31.3, 14.6, -PI / 2, 31.3, 17.1],
	"ruins": [28.2, 36.8, PI, 25.7, 36.8],
	"cave": [20.6, 46.0, PI / 2, 20.6, 48.6],
}


static func build(id: String) -> Zone:
	var z: Zone
	match id:
		"freighter": z = _freighter()
		"crash": z = _crash()
		"outpost": z = _outpost()
		"forest": z = _forest()
		"field": z = _field()
		"sun": z = _sun()
		"ruins": z = _ruins()
		"cave": z = _cave()
	return z


## Nächste Gegend auf dem Weg von a nach b ("" = schon da)
static func next_hop(a: String, b: String) -> String:
	if a == b or not INFO.has(a) or not INFO.has(b):
		return ""
	var from := {a: ""}
	var queue := [a]
	while not queue.is_empty():
		var c: String = queue.pop_front()
		if c == b:
			break
		for n: String in INFO[c].links:
			if not from.has(n) and not (_blocked(c, n)):
				from[n] = c
				queue.append(n)
	if not from.has(b):
		return ""
	var c := b
	while from[c] != a:
		c = from[c]
	return c


## Abkürzung Wald → Schlachtfeld erst nach dem Rätsel
static func _blocked(a: String, b: String) -> bool:
	return (a == "forest" and b == "field" or a == "field" and b == "forest") and not Game.done("forest", "shortcut")


static func S(id: String) -> bool:
	return Story.reached(id)


## Felsbucht um einen Ausgang am oberen Rand. Das Tor bei c ist die einzige Lücke.
static func _pass(m: TerrainMap, c: Vector2, half := 1.9) -> void:
	for side: float in [-1.0, 1.0]:
		m.ridge([c + Vector2(side * (half + 1.35), 0), c + Vector2(side * (half + 3.6), -1.0), c + Vector2(side * (half + 4.4), -c.y)], 1.35, 2.0, 0.35)


# ================================================================ Frachter

## Ecken eines Weges abrunden
static func _smooth(way: Array, rounds := 2) -> Array:
	for n in rounds:
		var out: Array = [way[0]]
		for i in way.size() - 1:
			var a: Vector2 = way[i]
			var b: Vector2 = way[i + 1]
			out.append(a.lerp(b, 0.25))
			out.append(a.lerp(b, 0.75))
		out.append(way[-1])
		way = out
	return way


static func _freighter() -> Zone:
	var z := Zone.start("freighter", "Frachter", &"deck", 24, 150, 5)
	var m := z.map
	m.level.fill(2.0)
	# Räume von unten nach oben: [x0, x1, Länge]
	var top := 147.0
	var rooms := {}
	for r: Array in [["a0", 3, 21, 17], ["c0", 13, 17, 4], ["a1", 6, 18, 10], ["c1", 10, 14, 4], ["s1", 5, 17, 9], ["c1b", 7, 11, 4], ["a2", 4, 16, 10], ["c2", 8, 12, 4],
			["s2", 6, 19, 10], ["c2b", 13, 17, 4], ["a3", 8, 20, 10], ["c3", 11, 15, 4], ["s3", 4, 20, 11], ["c3b", 10, 14, 4], ["a4", 2, 22, 21], ["c4", 10, 14, 4], ["a5", 3, 21, 14]]:
		var z1 := top
		var z0: float = top - r[3]
		top = z0
		rooms[r[0]] = Rect2(r[1], z0, r[2] - r[1], z1 - z0)
		for j in range(int(z0) - 1, int(z1) + 2):
			for i in range(r[1], r[2] + 1):
				if j >= int(z0) and j <= int(z1):
					m.level[m.at(i, j)] = 0.0
	var mid := func(k: String) -> Vector2: return rooms[k].get_center()
	# Laufspur als heller Weg, Warnflächen vor den Toren
	var way: Array = []
	for k: String in ["a0", "c0", "a1", "c1", "s1", "c1b", "a2", "c2", "s2", "c2b", "a3", "c3", "s3", "c3b", "a4", "c4", "a5"]:
		var c: Vector2 = mid.call(k)
		if not way.is_empty() and way[-1].x != c.x and k.begins_with("c"):
			way.append(Vector2(c.x, rooms[k].end.y + 1.5))
		if k == "a4":
			# Im Frachtraum führt die Spur um die Container herum
			for p: Vector2 in [Vector2(10, 19.4), Vector2(13.6, 17.4), Vector2(13.8, 14.0), Vector2(12.2, 12.0), Vector2(8.2, 10.4), Vector2(7.4, 7.0), Vector2(7.8, 3.6)]:
				way.append(rooms[k].position + p)
			continue
		way.append(c)
	way = _smooth(way)
	m.road(way, 0.9, 0.0)
	for k: String in ["c1", "c1b", "c2", "c2b", "c3", "c3b", "c4"]:
		m.patch(mid.call(k), Vector2(2.4, 1.6), 0.0)
	z.ground()
	var l := z.land
	l.lane(way)
	# A0 Ladedeck mit dem Kiel in den Klammern
	var a0: Vector2 = mid.call("a0")
	z.spawn("start", a0.x + 4.5, a0.y + 4.5)
	var ship := l.single(&"kiel", a0.x - 4.0, a0.y + 0.5, {v = PropsShips.NEW, rot = PI, near = true, s = 0.86, block = 2.2})
	ship.position.y = 0.35
	m.blocks.append(Vector3(a0.x - 4.0, a0.y + 3.0, 1.8))
	m.blocks.append(Vector3(a0.x - 4.0, a0.y - 2.2, 1.8))
	z.mark("kiel", a0.x - 1.2, a0.y + 0.5)
	for x: float in [-8.0, -3.6, 0.5, 5.5]:
		l.put(&"lamp", a0.x + x, a0.y - 7.6, {v = 1, near = true, rot = -PI / 2, layer = "low"})
	for p: Vector3 in [Vector3(7.6, 6.4, 0), Vector3(7.9, 4.6, 1), Vector3(7.7, -5.9, 0), Vector3(7.4, -3.1, 0.3)]:
		l.put(&"container" if p.z < 0.5 else &"crate", a0.x + p.x, a0.y + p.y, {v = int(p.y) & 1, near = true, rot = p.z, block = 1.1 if p.z < 0.5 else 0.45, layer = "low"})
	# Stationen
	for i in 3:
		var r: Rect2 = rooms[["a1", "a2", "a3"][i]]
		var c := r.get_center()
		var role: String = ["dps", "frontliner", "support"][i]
		var st := z.thing("station_" + role, "station", c.x, c.y - 0.6, {verb = "Ansehen", glyph = &"capsule", role = role, reach = 3.0, pair = Story.PICKS[role]})
		st.done = Game.flag("pick_" + role)
		for k in 2:
			l.put(&"capsule", c.x - 2.2 + k * 4.4, c.y - 1.4, {near = true, s = 1.6, block = 0.7, layer = "low", v = k})
		for k in 4:
			l.put(&"crate", r.position.x + 0.8 + (k % 2) * (r.size.x - 1.6), r.position.y + 1.2 + (k / 2) * (r.size.y - 2.4), {near = true, rot = k * 0.4, s = 1.2, block = 0.5, layer = "low"})
		l.put(&"lamp", r.position.x + 0.7, c.y, {v = 1, near = true, layer = "low"})
		l.put(&"lamp", r.end.x - 0.7, c.y, {v = 1, near = true, rot = PI, layer = "low"})
	# Sperren: Tor A öffnet nach der Wahl, Tor B nach dem Kampf
	for i in 3:
		var a: Vector2 = mid.call("c%d" % (i + 1))
		var b: Vector2 = mid.call("c%db" % (i + 1))
		z.gate("gate%d" % (i + 1), a.x, a.y, {text = "Verriegelt. Erst brauchst du einen ARC.", block = 1.8})
		z.gate("lock%d" % (i + 1), b.x, b.y, {text = "Die Security-Drohnen halten das Tor zu.", block = 1.8})
	var kinds := ["melee", "melee guard", "melee guard repair"]
	for i in 3:
		var c: Vector2 = mid.call("s%d" % (i + 1))
		z.pack("sec%d" % (i + 1), c.x, c.y - 1.0, 1, kinds[i], ["wedge", "wedge", "pincer"][i], {once = true, can_catch = false, sight = 5.4, title = "Security-Drohnen"})
		for k in 3:
			var r: Rect2 = rooms["s%d" % (i + 1)]
			l.put(&"container", r.position.x + 1.0 if k < 2 else r.end.x - 1.0, r.end.y - [2.0, 4.6, 4.2][k], {v = k % 2, near = true, block = 1.0, layer = "low"})
	# Frachtraum: zwei Fracht-ARCs, die nicht gewählt wurden
	var a4: Rect2 = rooms["a4"]
	z.pack("cargo1", a4.position.x + 14.5, a4.end.y - 6.5, 2, Story.unpicked("dps") + " melee ranged", "wedge", {once = true, can_catch = false, wear = 200})
	z.pack("cargo2", a4.position.x + 6.0, a4.position.y + 6.0, 2, Story.unpicked("frontliner") + " ranged repair", "wall", {once = true, can_catch = false, wear = 200})
	var stack := [Vector2(3, 17), Vector2(5, 17), Vector2(3, 14), Vector2(10, 15.6), Vector2(10, 13.4), Vector2(12, 9.5), Vector2(14, 9.5), Vector2(17.5, 11), Vector2(17.5, 14), Vector2(1.6, 8), Vector2(10, 5), Vector2(12, 5), Vector2(17.5, 3.5), Vector2(15.5, 3.5), Vector2(5, 10.5)]
	for i in stack.size():
		l.put(&"container", a4.position.x + stack[i].x, a4.position.y + stack[i].y, {v = i % 2, near = true, block = 1.0, layer = "low", rot = PI / 2 if i % 4 == 3 else 0.0})
	z.cache("cargo_box", a4.end.x - 2.0, a4.position.y + 8.5, {scrap = 20, charger = "terra"}, {lock = "quad", rot = -PI / 2})
	# Kernsektor
	var a5: Rect2 = rooms["a5"]
	var c5 := a5.get_center()
	z.gate("gate_core", mid.call("c4").x, mid.call("c4").y, {text = "Dahinter summt der Kern. Erst die Fracht beruhigen.", block = 1.8})
	z.pack("saboto", c5.x, c5.y + 1.0, 3, "saboto guard ranged", "wedge/focus", {once = true, can_catch = false, sight = 6.0, title = "Security-Einheit S-10"})
	var line := z.thing("core_line", "line", c5.x, a5.position.y + 4.6, {verb = "Leitung kappen", glyph = &"electro", reach = 2.4})
	line.core = l.single(&"reactor", c5.x, a5.position.y + 1.7, {block = 1.6})
	line.node = l.single(&"power_line", c5.x, a5.position.y + 4.6, {block = 0.7})
	for s: float in [-1.0, 1.0]:
		l.put(&"coil", c5.x + s * 3.4, a5.position.y + 1.6, {near = true, block = 0.6, layer = "low"})
		l.put(&"coil", c5.x + s * 5.2, a5.position.y + 1.6, {near = true, block = 0.6, layer = "low"})
	for k in 4:
		l.put(&"lamp", a5.position.x + 0.8 + (k % 2) * (a5.size.x - 1.6), a5.position.y + 4.0 + (k / 2) * 6.0, {v = 1, near = true, rot = PI * (k % 2), layer = "low"})
	z.finish(0.0)
	return z


# ================================================================ Absturzstelle

static func _crash() -> Zone:
	var z := Zone.start("crash", "Absturzstelle", &"wreck", 42, 56, 11)
	var m := z.map
	m.rim(3.2, 2.0, [Vector3(21, 0, 3.2)])
	m.hill(Vector2(8, 29), Vector2(5.0, 4.4), 1.0)
	m.hill(Vector2(34, 16), Vector2(5.5, 4.6), 1.0)
	m.hill(Vector2(36, 13), Vector2(3.4, 2.6), 2.0, 0.6)
	m.hill(Vector2(6, 12), Vector2(4.0, 5.0), 1.0)
	m.lake(Vector2(34, 32), Vector2(4.6, 3.4))
	m.road([Vector2(19, 43), Vector2(16, 36), Vector2(19, 29), Vector2(25, 25), Vector2(26, 18), Vector2(21, 11), Vector2(21, 0)], 1.1)
	m.road([Vector2(16, 34), Vector2(13, 30)], 0.8)
	m.road([Vector2(26, 23), Vector2(30, 22)], 0.7)
	# Schleifspur des Frachters
	for p: Array in [[Vector2(20, 47), Vector2(7, 3.4)], [Vector2(28, 50), Vector2(6, 3.0)], [Vector2(12, 45), Vector2(4, 2.6)], [Vector2(27, 36), Vector2(3, 2)]]:
		m.patch(p[0], p[1])
	m.stair(Vector2(12.6, 29.4), Vector2(-1, 0), 2.0)
	m.stair(Vector2(29.2, 18.0), Vector2(1, 0), 2.0)
	m.stair(Vector2(35.4, 15.6), Vector2(0, -1), 1.8, 1)
	z.ground()
	var l := z.land
	l.put(&"hull_wreck", 20, 50, {near = true, s = 1.7, rot = 0.25, block = 4.2, layer = "low"})
	l.put(&"hull_wreck", 30.5, 48, {near = true, s = 1.25, rot = -0.9, block = 3.0, layer = "low"})
	l.put(&"engine_wreck", 33.0, 31.0, {near = true, s = 1.5, rot = 1.2, y = -0.35, layer = "low"})
	l.put(&"engine_wreck", 10.5, 42.0, {near = true, s = 1.3, rot = -0.4, block = 1.5, layer = "low"})
	for p: Array in [[25, 42, 0.4], [14, 38.5, 1.1], [27.5, 39.5, 2.0], [23, 33, 0.9], [9, 36, 2.4], [30, 26.5, 0.2]]:
		l.put(&"container", p[0], p[1], {v = int(p[0]) % 2, near = true, rot = p[2], block = 1.05, layer = "low"})
	for p: Array in [[17, 41], [22, 40], [13, 34], [24, 29], [29, 34], [18, 24], [30, 20], [12, 22], [22, 17], [33, 41], [36, 38]]:
		l.put(&"plate_wreck", p[0], p[1], {near = true, rot = p[0] * 1.7, s = 1.2, block = 0.5, layer = "low"})
		l.put(&"scrap", p[0] + 1.1, p[1] + 0.6, {near = true, rot = p[1], s = 1.2, layer = "low"})
	z.spawn("start", 18.5, 41.5)
	z.spawn("from_outpost", 21, 5)
	z.exit("outpost", 21, 1.4, Vector2(3, 1.0), {need = "north", why = "Erst musst du wissen, wohin. Such ein Funkgerät."})
	var radio := z.thing("radio", "radio", 7.6, 28.4, {verb = "Funken", glyph = &"talk", reach = 2.2})
	radio.node = l.single(&"radio", 7.2, 27.6, {block = 0.6, rot = 0.5})
	z.cache("charger_box", 5.4, 30.6, {charger = "electro", scrap = 5}, {rot = 0.6})
	z.cache("wreck_box", 36.0, 43.0, {scrap = 25, capsules = 1}, {rot = -0.8})
	z.cache("ridge_box", 36.4, 12.6, {scrap = 20, cores = 1}, {lock = "quad", rot = -0.4})
	z.cache("west_box", 5.6, 13.0, {scrap = 20, charger = "electro"}, {rot = 0.9})
	z.pack("rotor", 24.5, 24.0, 3, "rotor melee ranged", "wedge", {wear = 150, sight = 5.4})
	z.pack("trombus", 11.0, 18.0, 4, "trombus guard melee", "wall")
	z.pack("stray", 34.4, 17.6, 5, "saboto guard ranged", "wedge/focus")
	z.pack("loader", 29.0, 9.0, 4, "molok ranged repair", "wall")
	z.beacon("beacon", 17.2, 9.6, "Absturzstelle")
	z.thing("reactor", "trial", 30.0, 43.6, {verb = "Reaktor sichern", glyph = &"timer", reach = 2.4})
	l.put(&"crystal", 30.0, 45.0, {v = 1, near = true, s = 1.8, block = 0.7, layer = "low"})
	z.sign("sign", 23.4, 6.4, "Nach Norden: Außenposten der Solaris.\nJemand hat „Achtung, wild“ daneben geritzt.")
	m.stair(Vector2(9.4, 14.6), Vector2(-1, 0), 1.8)
	z.finish(0.9)
	return z


# ================================================================ Außenposten

static func _outpost() -> Zone:
	var z := Zone.start("outpost", "Außenposten", &"meadow", 48, 58, 21)
	var m := z.map
	m.rim(3.0, 2.0, [Vector3(23, 58, 3.4), Vector3(0, 35, 3.4), Vector3(27, 0, 3.4)])
	m.hill(Vector2(40, 14), Vector2(6.5, 8.0), 1.0)
	m.hill(Vector2(43, 9), Vector2(3.4, 3.8), 2.0, 0.6)
	m.hill(Vector2(38, 50), Vector2(6.0, 4.0), 1.0)
	m.hill(Vector2(8, 10), Vector2(6.0, 5.0), 1.0)
	m.river([Vector2(15, -2), Vector2(14, 10), Vector2(11, 20), Vector2(12, 34), Vector2(9, 46)], 1.35)
	m.lake(Vector2(9, 47), Vector2(5.4, 4.6))
	m.road([Vector2(23, 58), Vector2(22, 48), Vector2(25, 40), Vector2(26, 32)], 1.15)
	m.road([Vector2(26, 20), Vector2(27, 10), Vector2(27, 0)], 1.15)
	m.road([Vector2(24, 36), Vector2(16, 35), Vector2(0, 35)], 1.0)
	m.square(Vector2(26, 26), Vector2(8.0, 6.4), 0.4)
	m.road([Vector2(33, 27), Vector2(38, 31)], 1.2)
	m.square(Vector2(40, 33), Vector2(4.6, 4.0), 0.3)
	m.road([Vector2(33, 24), Vector2(35.4, 19)], 0.8)
	m.patch(Vector2(33, 45), Vector2(4, 3))
	m.patch(Vector2(18, 13), Vector2(3, 4))
	m.bridge(Vector2(9.2, 35), Vector2(15.0, 35), 1.9)
	m.stair(Vector2(35.0, 17.4), Vector2(1, 0), 2.0)
	m.stair(Vector2(33.4, 50.0), Vector2(1, 0), 1.8)
	_pass(m, Vector2(27, 8))
	z.ground()
	var l := z.land
	# Dorf
	l.put(&"hut", 19.5, 21.0, {near = true, rot = 0.7, block = 1.7, layer = "low"})
	l.put(&"hut", 24.0, 17.6, {near = true, rot = 0.15, v = 1, block = 1.7, layer = "low"})
	l.put(&"hut", 18.4, 28.6, {near = true, rot = 1.35, v = 2, block = 1.7, layer = "low"})
	z.thing("workshop", "workshop", 32.0, 22.9, {verb = "Werkstatt", glyph = &"gear", reach = 2.2})
	l.put(&"workshop", 32.4, 20.6, {near = true, rot = -0.25, block = 2.0, layer = "low"})
	l.put(&"radio", 21.8, 14.6, {near = true, block = 0.6, layer = "low"})
	z.beacon("beacon", 26.0, 26.4, "Außenposten")
	for p: Array in [[22.5, 31.4, 0], [29.8, 31.2, 0], [24.2, 9.6, 0], [30.0, 9.6, 0], [18.6, 33.0, 0]]:
		l.put(&"banner", p[0], p[1], {v = 0, near = true, block = 0.25, layer = "low"})
	z.line(&"fence", Vector2(15.4, 24.0), Vector2(15.4, 32.0), 1.3, {near = true, s = 1.3, block = 0.5})
	z.line(&"fence", Vector2(16.0, 17.4), Vector2(20.0, 14.0), 1.3, {near = true, s = 1.3, block = 0.5})
	z.line(&"fence", Vector2(31.6, 32.2), Vector2(34.4, 35.4), 1.3, {near = true, s = 1.3, block = 0.5})
	for p: Vector2 in [Vector2(21.6, 24), Vector2(30.4, 28.6), Vector2(28.8, 20.4), Vector2(36.6, 29.6), Vector2(43.6, 36.0)]:
		l.put(&"lamp", p.x, p.y, {near = true, block = 0.25, layer = "low", rot = p.x})
	for p: Vector2 in [Vector2(34.6, 23.4), Vector2(35.3, 24.4), Vector2(17.2, 23.8), Vector2(37.0, 37.2), Vector2(43.4, 30.2)]:
		l.put(&"crate", p.x, p.y, {near = true, s = 1.25, rot = p.x, block = 0.5, layer = "low"})
	# Der Kiel auf dem Landeplatz
	z.kiel(40.4, 32.6, -2.5, Vector2(38.0, 36.4), true)
	# Leute
	z.folk("nila", "nila", "Nila", 34.6, 27.0, -0.6)
	z.folk("oren", "oren", "Oren", 24.0, 24.0, 0.4)
	z.folk("bewohner1", "villager_a", "Lume", 20.6, 26.4, 0.9, {stroll = 2.2})
	z.folk("bewohner2", "villager_b", "Pell", 29.6, 17.2, -0.5, {stroll = 1.6})
	z.folk("tavi", "tavi", "Tavi", 22.6, 29.2, 0.2, {stroll = 2.4, show = func() -> bool: return S("back")})
	# Wilde ARCs auf der Wiese
	z.pack("chlora", 33.0, 44.6, 5, "chlora melee ranged", "fan", {sight = 4.0})
	z.pack("zenith", 5.6, 24.4, 5, "zenith guard ranged", "fan/focus")
	z.pack("rotor2", 20.0, 9.0, 6, "rotor kaliber melee", "wedge")
	z.pack("flare", 41.0, 12.2, 6, "flare guard melee", "pincer")
	z.cache("hill_box", 38.6, 50.2, {scrap = 20, capsules = 2}, {rot = 2.6})
	z.cache("lake_box", 4.4, 42.6, {scrap = 15, charger = "fire"}, {lock = "quad", rot = 0.7})
	z.cache("top_box", 42.6, 8.2, {cores = 1, scrap = 10}, {rot = -0.3})
	z.cache("river_box", 7.8, 8.4, {scrap = 30}, {rot = 0.4})
	m.stair(Vector2(41.8, 12.2), Vector2(0, -1), 1.8, 1)
	m.stair(Vector2(8.0, 14.8), Vector2(0, -1), 1.8)
	z.sign("sign", 20.6, 38.2, "← Wurzelhain\n↑ Außenposten\n↓ Absturzstelle")
	z.gate("north", 27.0, 8.0, {text = "Das Nordtor bleibt zu, bis die Gegend sicher ist.", block = 1.9})
	z.spawn("start", 25, 38)
	z.spawn("from_crash", 23, 53)
	z.spawn("from_forest", 5, 35)
	z.spawn("from_field", 27, 5)
	z.exit("crash", 23, 56.6, Vector2(3, 1))
	z.exit("forest", 1.4, 35, Vector2(1, 3), {need = "wood", why = "Im Wald wird es ernst. Fang dir erst Verstärkung."})
	z.exit("field", 27, 1.4, Vector2(3, 1))
	z.finish(0.8)
	return z


# ================================================================ Wurzelhain

static func _forest() -> Zone:
	var z := Zone.start("forest", "Wurzelhain", &"forest", 52, 66, 31)
	var m := z.map
	m.rim(3.4, 2.0, [Vector3(52, 44, 3.2), Vector3(42, 0, 3.0)])
	m.hill(Vector2(25, 31), Vector2(6.6, 5.4), 1.0)
	m.hill(Vector2(10, 14), Vector2(6.4, 6.0), 1.0)
	m.hill(Vector2(8, 11), Vector2(3.4, 3.0), 2.0, 0.6)
	m.ridge([Vector2(34, 22), Vector2(46, 26)], 2.2, 1.0)
	m.ridge([Vector2(20, 48), Vector2(33, 54)], 1.8, 1.0)
	m.hill(Vector2(44, 58), Vector2(5.0, 4.0), 1.0)
	m.river([Vector2(-1, 24), Vector2(8, 27), Vector2(15, 34), Vector2(16, 44), Vector2(12, 52), Vector2(15, 62), Vector2(14, 68)], 1.3)
	m.lake(Vector2(36, 12), Vector2(4.4, 3.2))
	m.road([Vector2(52, 44), Vector2(42, 43), Vector2(34, 39), Vector2(25, 41), Vector2(19, 38)], 1.0)
	m.road([Vector2(34, 39), Vector2(35, 31), Vector2(30, 22), Vector2(24, 15), Vector2(16, 20)], 0.95)
	m.road([Vector2(24, 15), Vector2(32, 6), Vector2(42, 6), Vector2(42, 0)], 0.9)
	m.road([Vector2(25, 41), Vector2(24, 52), Vector2(19, 57), Vector2(8, 57)], 0.9)
	m.road([Vector2(30, 34), Vector2(27, 35)], 0.7)
	m.bridge(Vector2(9.8, 57), Vector2(16.4, 57), 1.8)
	m.stair(Vector2(28.0, 35.6), Vector2(0, -1), 2.2)
	m.stair(Vector2(16.0, 17.0), Vector2(-1, 0), 2.0)
	m.stair(Vector2(39.6, 55.2), Vector2(1, 0), 1.8)
	_pass(m, Vector2(42, 9))
	z.ground()
	var l := z.land
	l.single(&"tree_giant", 24.0, 29.0, {s = 1.25, near = true, mat = l.tall_mat, block = 1.9})
	m.clear.append(Vector3(24.0, 29.0, 3.6))
	for p: Array in [[20.6, 32.4], [27.6, 28.2], [21.0, 27.0]]:
		l.put(&"shroom", p[0], p[1], {v = 1, near = true, s = 1.7, layer = "low"})
	for p: Array in [[38, 41.4, 0.3], [30, 40.6, 1.0], [21, 44, 2.0], [28, 19, 0.6], [33, 9, 1.6], [45, 46, 0.2]]:
		l.put(&"log", p[0], p[1], {rot = p[2], s = 1.3, block = 0.7, near = true, layer = "low"})
	z.beacon("beacon", 28.4, 31.6, "Wurzelhain", {lock = "hex"})
	z.pack("tendril", 36.0, 34.6, 6, "tendril ranged melee", "pincer", {sight = 5.0})
	z.pack("baobab", 25.0, 14.0, 7, "baobab ranged repair", "wall")
	z.pack("bloom", 20.0, 38.6, 7, "bloom melee ranged", "fan")
	z.pack("thistle", 10.6, 15.4, 8, "distolio:0 tendril:0 guard", "pincer/hunt", {skill = 2})
	z.pack("chlora2", 44.0, 39.6, 7, "chlora zenith guard", "fan")
	z.pack("nest", 7.6, 56.0, 7, "baobab bloom melee", "wall/focus", {once = true, sight = 6.5, title = "Das Nest", reward = {cores = 1, charger = "fire"}, show = func() -> bool: return S("wood")})
	z.folk("tavi", "tavi", "Tavi", 5.0, 58.4, 1.2, {show = func() -> bool: return S("wood") and not S("back")})
	z.cache("moss_box", 44.6, 58.6, {scrap = 25, charger = "chaos"}, {rot = -0.7})
	z.cache("ridge_box", 8.0, 10.6, {cores = 1, scrap = 15}, {lock = "quad", rot = 0.5})
	z.cache("pond_box", 39.8, 9.4, {scrap = 25, capsules = 2}, {rot = -0.6})
	z.cache("root_box", 22.4, 33.6, {scrap = 20}, {rot = 0.3})
	m.stair(Vector2(9.6, 14.2), Vector2(0, -1), 1.7, 1)
	z.gate("shortcut", 42.0, 9.0, {text = "Zugewachsen. Von hier geht es zum Schlachtfeld. Die Konsole daneben steuert die Ranken.", block = 1.8})
	z.console("vines", 44.6, 11.6, {shape = "quad", level = 2, opens = "shortcut", rot = 0.3})
	z.spawn("start", 47, 44)
	z.spawn("from_outpost", 47, 44)
	z.spawn("from_field", 42, 5)
	z.exit("outpost", 50.6, 44, Vector2(1, 3))
	z.exit("field", 42, 1.4, Vector2(3, 1), {need = "field", why = "Dort drüben tobt es noch. Erst muss der Außenposten sicher sein."})
	z.finish(1.25)
	return z


# ================================================================ Schlachtfeld

static func _field() -> Zone:
	var z := Zone.start("field", "Schlachtfeld", &"field", 46, 68, 41)
	var m := z.map
	m.rim(3.0, 2.0, [Vector3(22, 68, 3.4), Vector3(0, 60, 3.0), Vector3(25, 0, 3.4)])
	m.hill(Vector2(37, 26), Vector2(5.4, 6.0), 1.0)
	m.hill(Vector2(39, 23), Vector2(3.0, 2.8), 2.0, 0.6)
	m.hill(Vector2(8, 34), Vector2(5.0, 6.0), 1.0)
	m.ridge([Vector2(14, 14), Vector2(4, 16)], 2.4, 1.0)
	m.ridge([Vector2(34, 15), Vector2(44, 13)], 2.2, 1.0)
	m.lake(Vector2(33, 47), Vector2(3.0, 2.2))
	m.lake(Vector2(12, 54), Vector2(2.6, 2.0))
	m.lake(Vector2(17, 27), Vector2(2.4, 1.8))
	m.road([Vector2(22, 68), Vector2(23, 58), Vector2(19, 49), Vector2(24, 40), Vector2(26, 31), Vector2(23, 22), Vector2(25, 12), Vector2(25, 0)], 1.15)
	m.road([Vector2(0, 60), Vector2(10, 60), Vector2(22, 60)], 0.9)
	m.road([Vector2(26, 31), Vector2(31, 29)], 0.7)
	for p: Array in [[Vector2(28, 52), Vector2(4, 3)], [Vector2(14, 42), Vector2(4, 3)], [Vector2(30, 36), Vector2(3, 4)], [Vector2(20, 33), Vector2(3, 2)], [Vector2(24, 14), Vector2(6, 4)]]:
		m.patch(p[0], p[1])
	m.stair(Vector2(31.8, 28.6), Vector2(1, 0), 2.0)
	m.stair(Vector2(13.0, 35.0), Vector2(-1, 0), 1.9)
	_pass(m, Vector2(25, 7.4))
	z.ground()
	var l := z.land
	for p: Array in [[31, 57, 0.3, 1.3], [9, 47, 1.9, 1.2], [36, 38, 2.6, 1.1]]:
		l.put(&"engine_wreck", p[0], p[1], {near = true, rot = p[2], s = p[3], block = 1.5, layer = "low"})
	l.put(&"hull_wreck", 11.0, 24.0, {near = true, s = 1.2, rot = 0.9, block = 2.8, layer = "low"})
	for p: Array in [[26, 55], [18, 56], [27, 45], [15, 48], [22, 36], [29, 39], [19, 30], [28, 24], [20, 19], [30, 18], [33, 53], [12, 38]]:
		l.put(&"plate_wreck", p[0], p[1], {near = true, rot = p[0] * 2.1, s = 1.25, block = 0.5, layer = "low"})
		l.put(&"scrap", p[0] - 1.0, p[1] + 0.8, {near = true, rot = p[1], s = 1.3, layer = "low"})
	for p: Array in [[25.4, 50, 0], [16.6, 44, 0], [28, 33, 0]]:
		l.put(&"banner", p[0], p[1], {v = 0, near = true, block = 0.25, layer = "low", rot = 0.4})
	z.beacon("beacon", 21.0, 41.6, "Schlachtfeld")
	z.pack("kingx", 28.6, 53.4, 9, "kingx:0 melee melee", "wedge", {sight = 5.0, skill = 3})
	z.pack("molok", 14.0, 41.0, 9, "molok kaliber repair", "wall", {wear = 180})
	z.pack("flare", 28.4, 34.6, 10, "flare:0 hysterio:0 guard", "fan/focus", {sight = 5.0, skill = 3})
	z.pack("rush", 20.4, 22.6, 11, "kingx:1 trombus:0 ranged", "wedge/hunt", {skill = 4})
	z.pack("top", 37.4, 27.2, 11, "zenith:0 chlora:0 guard", "fan/guard", {skill = 4})
	z.cache("pit_box", 36.6, 46.0, {scrap = 30, capsules = 1}, {rot = -0.8})
	z.cache("hill_box", 39.4, 22.6, {charger = "terra", scrap = 20}, {lock = "quad", rot = -0.5})
	z.cache("west_box", 6.8, 32.4, {scrap = 25, cores = 1}, {rot = 0.7})
	z.cache("hull_box", 7.4, 24.6, {scrap = 30}, {rot = 1.2})
	m.stair(Vector2(38.6, 26.0), Vector2(0, -1), 1.7, 1)
	# Nadirs Lager am Pass
	var ship := l.single(&"harpunier", 33.6, 8.4, {rot = -2.2, s = 1.1})
	ship.visible = not S("hegra")
	if ship.visible:
		m.blocks.append(Vector3(33.6, 8.4, 2.6))
	z.folk("nadir", "nadir", "Nadir", 25.0, 11.4, 0.0, {show = func() -> bool: return not S("hegra")})
	z.gate("pass", 25.0, 7.4, {text = "Der Pass ist versperrt. Jemand hat hier das Sagen.", block = 1.9, rot = 0.0})
	for p: Array in [[21.4, 12.4], [28.8, 13.0], [22.6, 14.4]]:
		l.put(&"crate", p[0], p[1], {near = true, s = 1.25, block = 0.5, rot = p[0], layer = "low"})
	l.put(&"banner", 22.4, 8.6, {v = 2, near = true, layer = "low"})
	l.put(&"banner", 28.0, 8.6, {v = 2, near = true, layer = "low"})
	z.sign("sign", 20.4, 62.6, "↑ Hegrakolios\n→ Außenposten\n← Wurzelhain (zugewachsen)")
	z.spawn("start", 22, 63)
	z.spawn("from_outpost", 22, 63)
	z.spawn("from_forest", 5, 60)
	z.spawn("from_sun", 25, 4.6)
	z.exit("outpost", 22, 66.6, Vector2(3, 1))
	z.exit("forest", 1.4, 60, Vector2(1, 3), {need = "field"})
	z.exit("sun", 25, 1.4, Vector2(3, 1))
	z.finish(0.85)
	return z


# ================================================================ Hegrakolios und die Sonnenfelder

static func _sun() -> Zone:
	var z := Zone.start("sun", "Hegrakolios", &"sun", 56, 70, 51)
	var m := z.map
	m.rim(3.0, 3.0, [Vector3(24, 70, 3.4), Vector3(56, 42, 3.2)])
	# Stadt auf zwei Terrassen
	m.slab(Vector2(28, 13), Vector2(24, 13.5), 1.0)
	m.slab(Vector2(28, 6), Vector2(15, 7.0), 2.0)
	m.hill(Vector2(9, 44), Vector2(5.4, 5.0), 1.0)
	m.hill(Vector2(7, 42), Vector2(3.0, 2.8), 2.0, 0.6)
	m.hill(Vector2(45, 58), Vector2(5.0, 4.6), 1.0)
	m.lake(Vector2(38, 36), Vector2(4.4, 3.0))
	m.road([Vector2(24, 70), Vector2(23, 60), Vector2(28, 50), Vector2(28, 36), Vector2(28, 28)], 1.4)
	m.road([Vector2(28, 40), Vector2(40, 43), Vector2(56, 42)], 1.0)
	m.road([Vector2(26, 50), Vector2(16, 47)], 0.8)
	m.square(Vector2(28, 20), Vector2(13, 5.0), 0.2)
	m.road([Vector2(28, 26), Vector2(28, 8)], 1.8, 0.1)
	m.square(Vector2(28, 7), Vector2(8, 3.6), 0.2)
	m.road([Vector2(16, 20), Vector2(8, 20)], 1.2, 0.2)
	m.road([Vector2(40, 20), Vector2(48, 20)], 1.2, 0.2)
	for p: Array in [[Vector2(16, 58), Vector2(6, 4)], [Vector2(38, 52), Vector2(6, 4)], [Vector2(18, 38), Vector2(5, 4)]]:
		m.patch(p[0], p[1])
	m.stair(Vector2(28, 26.6), Vector2(0, -1), 4.4)
	m.stair(Vector2(28, 13.2), Vector2(0, -1), 3.6, 1)
	m.stair(Vector2(14.0, 45.4), Vector2(-1, 0), 1.9)
	m.stair(Vector2(40.4, 56.6), Vector2(1, 0), 1.9)
	z.ground()
	var l := z.land
	# Tor und Prachtstraße
	for x: float in [23.0, 33.0]:
		l.put(&"statue", x, 29.0, {near = true, s = 1.15, block = 1.1, layer = "low"})
	for p: Array in [[21, 23.2], [35, 23.2], [21, 16.4], [35, 16.4], [22, 10], [34, 10], [22, 4.4], [34, 4.4]]:
		l.put(&"pillar", p[0], p[1], {near = true, s = 1.1, block = 0.5, layer = "low"})
	l.put(&"arch", 28, 4.0, {near = true, s = 2.0, layer = "low"})
	m.blocks.append(Vector3(24.8, 4.0, 0.7))
	m.blocks.append(Vector3(31.2, 4.0, 0.7))
	for p: Array in [[25, 9.4], [31, 9.4], [25.2, 24.6], [30.8, 24.6]]:
		l.put(&"banner", p[0], p[1], {v = 3, near = true, s = 1.2, block = 0.25, layer = "low"})
	for p: Array in [[10, 16.6, 0.6, 1], [14.6, 24.4, 1.9, 0], [46, 16.4, -0.5, 2], [41.4, 24.2, -1.8, 1], [8, 23, 1.2, 2], [48.4, 23, -1.4, 0]]:
		l.put(&"hut", p[0], p[1], {near = true, rot = p[2], v = p[3], block = 1.7, layer = "low"})
	z.thing("workshop", "workshop", 40.4, 18.6, {verb = "Werkstatt", glyph = &"gear", reach = 2.2})
	l.put(&"workshop", 40.6, 16.2, {near = true, block = 2.0, layer = "low"})
	z.beacon("beacon", 28.0, 20.0, "Hegrakolios")
	for p: Vector2 in [Vector2(18, 21.6), Vector2(24, 17.4), Vector2(32, 17.4), Vector2(38, 21.8), Vector2(12, 20.8), Vector2(44.6, 20.8)]:
		l.put(&"lamp", p.x, p.y, {near = true, block = 0.25, layer = "low", rot = p.x})
	# Sonnenblumenreihen
	for row in 5:
		for k in 9:
			for f: Vector2 in [Vector2(12.0 + k * 0.95, 55.5 + row * 1.3), Vector2(34.0 + k * 0.95, 49.0 + row * 1.3)]:
				if m.path_at(f.x, f.y) < 0.2:
					l.put(&"flower", f.x, f.y, {v = 3, s = 1.7, layer = "low", rot = k})
	z.folk("rahrion", "rahrion", "Rahrion", 28.0, 6.4, 0.0)
	z.folk("thessa", "thessa", "Thessa", 25.4, 8.0, 0.4)
	z.folk("buerger1", "villager_a", "Imke", 18.6, 19.0, 0.6, {stroll = 2.4})
	z.folk("buerger2", "villager_b", "Joris", 37.0, 19.6, -0.6, {stroll = 2.4})
	z.folk("buerger3", "villager_a", "Sanna", 12.6, 21.8, 1.0, {stroll = 1.6})
	z.thing("radar", "console", 7.0, 42.4, {verb = "Daten holen", glyph = &"puzzle", shape = "hex", level = 3, opens = "", need = "errands", why = "Das Radar gehört der Stadt. Frag erst Rahrion."})
	l.put(&"radio", 5.8, 41.0, {near = true, s = 1.2, block = 0.6, layer = "low"})
	z.things["radar"].node = l.single(&"console", 7.0, 42.4, {s = 1.2, block = 0.45, rot = 0.4})
	z.pack("twins", 37.0, 47.0, 13, "zenith:1 flare:0 guard", "fan", {sight = 4.6, skill = 6})
	z.pack("shade", 17.0, 36.6, 13, "chlora:0 baobab:1 ranged", "wall/guard", {skill = 6})
	z.pack("thorn", 45.4, 39.2, 14, "tendril:0 bloom:0 melee", "pincer", {skill = 6})
	z.pack("wheel", 14.6, 63.4, 14, "rotor:0 kingx:2 ranged", "wedge", {skill = 6})
	z.cache("hill_box", 46.0, 59.0, {cores = 1, scrap = 20}, {rot = -0.6})
	z.cache("lake_box", 43.4, 33.0, {scrap = 30, capsules = 2}, {rot = -0.7})
	z.cache("city_box", 6.4, 17.0, {scrap = 30, charger = "fire"}, {lock = "quad", rot = 0.4})
	z.cache("south_box", 40.6, 65.0, {scrap = 25, charger = "electro"}, {rot = -0.3})
	m.stair(Vector2(8.6, 45.0), Vector2(0, -1), 1.7, 1)
	z.spawn("start", 24, 65)
	z.spawn("from_field", 24, 65)
	z.spawn("from_ruins", 51, 42)
	z.exit("field", 24, 68.6, Vector2(3, 1))
	z.exit("ruins", 54.6, 42, Vector2(1, 3), {need = "errands", why = "Dahinter liegt das alte Labor. Rahrion lässt niemanden ohne Auftrag durch."})
	z.finish(0.7)
	return z


# ================================================================ Altes Labor

static func _ruins() -> Zone:
	var z := Zone.start("ruins", "Altes Labor", &"ruins", 48, 62, 61)
	var m := z.map
	m.rim(3.2, 2.0, [Vector3(0, 44, 3.2), Vector3(31, 0, 3.2)])
	m.slab(Vector2(18, 16), Vector2(9.0, 7.5), 1.0)
	m.hill(Vector2(39, 24), Vector2(5.4, 6.4), 1.0)
	m.hill(Vector2(41, 21), Vector2(3.0, 3.0), 2.0, 0.6)
	m.hill(Vector2(12, 55), Vector2(6.0, 3.6), 1.0)
	m.river([Vector2(50, 38), Vector2(38, 37), Vector2(31, 43), Vector2(33, 52), Vector2(30, 64)], 1.3)
	m.road([Vector2(0, 44), Vector2(10, 44), Vector2(18, 40), Vector2(24, 32), Vector2(30, 22), Vector2(31, 10), Vector2(31, 0)], 1.2)
	m.road([Vector2(20, 38), Vector2(18, 27)], 1.1)
	m.road([Vector2(18, 40), Vector2(27, 47), Vector2(40, 48)], 1.0)
	m.square(Vector2(18, 16), Vector2(7.6, 6.0), 0.2)
	m.square(Vector2(23, 33), Vector2(4.4, 3.4), 0.3)
	for p: Array in [[Vector2(10, 34), Vector2(4, 4)], [Vector2(40, 52), Vector2(4, 4)], [Vector2(24, 54), Vector2(4, 3)], [Vector2(38, 8), Vector2(4, 3)]]:
		m.patch(p[0], p[1])
	m.stair(Vector2(18, 24.2), Vector2(0, -1), 3.2)
	m.stair(Vector2(33.4, 25.4), Vector2(1, 0), 1.9)
	m.stair(Vector2(18.4, 54.4), Vector2(-1, 0), 1.9)
	m.bridge(Vector2(28.6, 47.4), Vector2(35.0, 47.6), 1.9)
	_pass(m, Vector2(31, 8))
	z.ground()
	var l := z.land
	for p: Array in [[11, 10], [15, 9.4], [21, 9.4], [25, 10], [10.6, 16], [25.4, 16], [11, 22], [25, 22], [19, 34], [27, 30], [20, 30.4]]:
		l.put(&"pillar", p[0], p[1], {v = int(p[0]) % 3, near = true, s = 1.15, block = 0.5, layer = "low"})
	z.line(&"wall_ruin", Vector2(10.4, 23.0), Vector2(15.6, 23.0), 1.7, {near = true, s = 1.2, block = 0.95})
	z.line(&"wall_ruin", Vector2(20.4, 23.0), Vector2(25.6, 23.0), 1.7, {near = true, s = 1.2, block = 0.95})
	z.line(&"wall_ruin", Vector2(6, 38.4), Vector2(12, 37), 1.9, {near = true, s = 1.2, block = 0.8})
	l.put(&"arch", 24.8, 36.6, {near = true, s = 1.3, rot = 0.7, layer = "low"})
	m.blocks.append(Vector3(23.2, 38.0, 0.6))
	m.blocks.append(Vector3(26.4, 35.2, 0.6))
	l.put(&"statue", 34.6, 13.0, {near = true, s = 1.2, block = 1.1, rot = -0.4, layer = "low"})
	z.gate("lab", 18, 22.4, {text = "Das Labor ist verriegelt. Die Konsole am Platz hat noch Strom.", block = 1.9})
	z.console("lab_console", 21.6, 28.4, {shape = "hex", level = 3, opens = "lab"})
	for p: Array in [["sample1", 14.4, 13.2], ["sample2", 21.8, 13.0], ["sample3", 18.0, 18.4]]:
		var t := z.thing(p[0], "sample", p[1], p[2], {verb = "Probe nehmen", glyph = &"hand", need = "errands", why = "Alte Laborgeräte. Vielleicht interessiert sich jemand dafür."})
		t.node = l.single(&"crystal", p[1], p[2], {v = 1, s = 0.95, block = 0.3})
		t.node.visible = not t.done
	z.beacon("beacon", 24.0, 32.6, "Altes Labor")
	z.pack("quiet", 13.4, 40.0, 15, "distolio:0 saboto:1 guard", "pincer/hunt", {sight = 5.0, skill = 8})
	z.pack("lens", 29.0, 26.0, 16, "kaliber hysterio:0 guard", "fan/focus", {skill = 5})
	z.pack("mill", 40.0, 48.0, 16, "rotor:0 kingx:0 repair", "wedge/volley", {skill = 9})
	z.pack("roof", 39.4, 25.4, 17, "zenith:0 tendril:0 ranged", "fan/hunt", {skill = 9})
	z.pack("keeper", 18.0, 14.0, 17, "trombus:0 molok:0 hysterio:2", "wall/guard", {once = true, sight = 4.0, skill = 9})
	z.cache("roof_box", 41.4, 20.4, {cores = 1, charger = "chaos"}, {lock = "quad", rot = -0.4})
	z.cache("hill_box", 10.0, 55.4, {scrap = 35, capsules = 2}, {rot = 0.5})
	z.cache("river_box", 43.4, 53.4, {scrap = 40}, {rot = -0.8})
	z.cache("lab_box", 18.0, 10.4, {scrap = 30, cores = 1}, {rot = 0.0})
	m.stair(Vector2(40.6, 24.2), Vector2(0, -1), 1.7, 1)
	z.gate("north", 31.0, 8.0, {text = "Kratzspuren führen hier durch. Das Tor klemmt.", block = 1.9})
	z.spawn("start", 5, 44)
	z.spawn("from_sun", 5, 44)
	z.spawn("from_cave", 31, 4.8)
	z.exit("sun", 1.4, 44, Vector2(1, 3))
	z.exit("cave", 31, 1.4, Vector2(3, 1))
	z.finish(0.75)
	return z


# ================================================================ Kristallhöhle

static func _cave() -> Zone:
	var z := Zone.start("cave", "Kristallhöhle", &"cave", 42, 64, 71)
	var m := z.map
	m.level.fill(2.0)
	# Gänge und Kammern in den Fels schneiden
	m.carve([Vector2(20, 66), Vector2(20, 56), Vector2(13, 47), Vector2(15, 38), Vector2(26, 32), Vector2(30, 25), Vector2(22, 18), Vector2(21, 11)], 2.6, 0.0, 1.0)
	m.carve([Vector2(13, 46), Vector2(12, 43)], 5.2, 0.0, 1.4)
	m.carve([Vector2(28, 28), Vector2(30, 27)], 5.6, 0.0, 1.4)
	m.carve([Vector2(18, 10), Vector2(25, 10)], 6.4, 0.0, 1.2)
	m.carve([Vector2(20, 56), Vector2(31, 52), Vector2(34, 46)], 2.0, 0.0, 1.0)
	m.carve([Vector2(15, 38), Vector2(7, 32), Vector2(8, 24)], 2.0, 0.0, 1.0)
	m.carve([Vector2(26, 10), Vector2(34, 9)], 2.8, 0.0, 0.8)
	# Nische hinter dem Funkfeuer, groß genug für den Kiel
	m.carve([Vector2(19.4, 51), Vector2(20.6, 47)], 2.4, 0.0, 0.6)
	m.carve([Vector2(17.8, 46.2), Vector2(23.4, 46.0)], 2.8, 0.0, 0.6)
	m.lake(Vector2(33, 28), Vector2(2.6, 2.2))
	m.lake(Vector2(8, 44), Vector2(1.8, 2.2))
	m.road([Vector2(20, 64), Vector2(20, 56), Vector2(13, 47), Vector2(15, 38), Vector2(26, 32), Vector2(29, 25), Vector2(22, 18), Vector2(21, 12)], 1.0)
	z.ground()
	var l := z.land
	for p: Array in [[17.6, 53.6], [22.6, 54.2], [9.6, 48.4], [16.8, 44.0], [12.0, 37.6], [23.6, 29.4], [33.6, 24.6], [26.0, 22.6], [19.4, 17.0], [15.2, 6.4], [27.4, 6.0], [34.8, 43.6], [6.2, 22.6], [9.8, 23.2]]:
		l.put(&"crystal", p[0], p[1], {v = int(p[0]) % 3, near = true, s = 1.9, block = 0.6, layer = "low", rot = p[1]})
	for p: Array in [[16.4, 57.4], [24.0, 34.6], [18.0, 14.8], [9.2, 40.0]]:
		l.put(&"shroom", p[0], p[1], {v = 1, near = true, s = 1.8, layer = "low"})
	z.beacon("beacon", 19.0, 51.4, "Kristallhöhle")
	z.pack("deep1", 12.4, 43.6, 17, "saboto:0 trombus:0 kingx:1", "wall/focus", {sight = 5.0, skill = 11})
	z.pack("deep2", 28.6, 28.4, 18, "distolio:0 tendril:0 zenith:1", "pincer/hunt", {sight = 5.0, skill = 11})
	z.pack("side", 32.6, 49.2, 18, "kaliber rotor:0 repair", "fan/guard", {skill = 8})
	z.pack("alpha", 21.6, 9.8, 17, "kingx:0+1 zenith:0+1 chlora:0+1", "pincer/hunt", {once = true, sight = 6.0, skill = 11, title = "Alpha-Rudel", reward = {cores = 2, scrap = 60}, show = func() -> bool: return S("cave")})
	z.cache("pool_box", 34.4, 45.2, {cores = 1, scrap = 30}, {rot = -0.5})
	z.cache("dark_box", 8.0, 23.2, {charger = "chaos", scrap = 30}, {lock = "quad", rot = 0.2})
	z.thing("crates", "look", 34.6, 9.4, {verb = "Untersuchen", glyph = &"info", reach = 2.4})
	for p: Array in [[35.4, 7.8, 0.2], [36.2, 9.0, 0.9], [35.2, 10.8, 0.4], [33.8, 7.4, 1.3]]:
		l.put(&"crate", p[0], p[1], {near = true, s = 1.4, rot = p[2], block = 0.55, layer = "low"})
	l.put(&"container", 36.4, 11.4, {v = 0, near = true, block = 1.0, layer = "low", rot = 0.3})
	z.spawn("start", 20, 59)
	z.spawn("from_ruins", 20, 59)
	z.exit("ruins", 20, 62.4, Vector2(3, 1))
	z.finish(0.8)
	return z

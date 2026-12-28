class_name WorldView
extends Node3D
## Die begehbare Welt: Landschaft, Monarc, Begleiter, wilde Rudel, Bewohner, Kamera.
## Kennt weder Menüs noch Geschichte, sondern meldet nur, was passiert.

signal met(pack: Dictionary)
signal exit_reached(e: Dictionary)
signal exit_blocked(e: Dictionary)
## Der Monarc ist dort angekommen, wohin getippt wurde: {kind: "thing"|"folk", id}
signal arrived(what: Dictionary)
signal near_changed(what: Dictionary)

const HUNT_SPEED := 3.2
const LEASH := 8.0
const TOUCH := 1.35
const GAP := 1.25
const DIST := 20.0
const CALM := 6.0

var zone: Zone
var hero: Walker
var party: Array[Walker] = []
var packs: Array[Dictionary] = []
var folks := {}
var statues := {}
var fx: Fx
var cam: Camera3D
## Richtung vom Steuerkreis oder der Tastatur, Länge 0 … 1
var input := Vector2.ZERO
## Gespräch, Menü, Kampf: alle bleiben stehen
var busy := false
var near := {}
var target := {}

var _pitch := deg_to_rad(52.0)
var _cam_at := Vector2.ZERO
var _trail := PackedVector2Array()
var _dust := 0.0
var _stride := 0.0     ## Strecke seit dem letzten Schrittgeräusch
var _near_t := 0.0
var _shake := 0.0
var _dist := DIST
## Gesprächspartner: Kamera rückt näher heran
var talk_at := Vector2.INF
var _exit_lock := ""
var _hero_ring: MeshInstance3D
var _time := 0.0


static func create(id: String, at: Variant = "start") -> WorldView:
	var v := WorldView.new()
	v.zone = ZoneData.build(id)
	v.add_child(v.zone.land)
	v.fx = Fx.new()
	v.add_child(v.fx)
	v.cam = Camera3D.new()
	v.cam.near = 2.0
	v.cam.far = 80.0
	v.add_child(v.cam)
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = BiomeData.col(v.zone.biome, "sky")
	v.add_child(env)
	var p: Vector2 = v.zone.spawns.start
	if at is Vector2:
		p = at
	elif v.zone.spawns.has(at):
		p = v.zone.spawns[at]
	elif v.zone.marks.has(at):
		p = v.zone.marks[at] + Vector2(0, 1.6)
	p = v.zone.map.nearest_open(p, 6.0)
	v.hero = Walker.create(ModelLibrary.folk(&"monarc"), Kit.NEAR, v.zone.map, p, v._entry_yaw(at))
	v.hero.id = "monarc"
	v.add_child(v.hero.rig)
	v._hero_ring = v.fx.mark_node(4, 0.62, Color("3f7df0"), 0.07, 0.10)
	v._cam_at = p
	v._seed_trail()
	v.set_party()
	for k in v.zone.packs:
		v._spawn_pack(k)
	v._spawn_folks()
	v._spawn_statues()
	v.frame(Vector2(540, 1170))
	v._place_cam(1.0)
	return v


## Eine Spur hinter dem Monarc anlegen, damit die Begleiter beim Ankommen nicht aufeinander stehen
func _seed_trail() -> void:
	_trail.clear()
	var back := Vector2(-sin(hero.yaw), -cos(hero.yaw))
	var best := PackedVector2Array([hero.pos])
	for turn: float in [0.0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.6]:
		var line := PackedVector2Array([hero.pos])
		var d := back.rotated(turn)
		for i in range(1, 12):
			var q := hero.pos + d * i * 0.38
			if not zone.map.open_at(q.x, q.y):
				break
			line.append(q)
		if line.size() > best.size():
			best = line
		if best.size() >= 11:
			break
	for i in range(best.size() - 1, -1, -1):
		_trail.append(best[i])


## Beim Ankommen in die Gegend hineinschauen
func _entry_yaw(at: Variant) -> float:
	if at is String and zone.spawns.has(at):
		for e in zone.exits:
			if e.at.distance_to(zone.spawns[at]) < 6.0:
				var d: Vector2 = zone.spawns[at] - e.at
				return atan2(d.x, d.y)
	return 0.0 if at is String and at == "start" else PI


# ---------------------------------------------------------------- Figuren

## Die drei ARCs des Teams laufen hinterher.
func set_party() -> void:
	for w in party:
		w.rig.queue_free()
	party.clear()
	var i := 0
	for a: Dictionary in Game.team_arcs(3):
		var w := Walker.create(ModelLibrary.arc(StringName(a.arc)), Kit.NEAR, zone.map, _behind((i + 1) * GAP), hero.yaw, 0.92, 1.35)
		w.ghost = true
		w.id = "u%d" % a.uid
		w.rig.set_charger(StringName(a.charger))
		add_child(w.rig)
		party.append(w)
		i += 1


func _spawn_pack(p: Dictionary) -> void:
	if p.gone or (p.show.is_valid() and not p.show.call()):
		return
	var list: Array[Walker] = []
	for i in p.foes.size():
		var d := BattleScreen.foe_def(p.foes[i], i, p.foes)
		var at := zone.map.nearest_open(p.at + _slot(i, 0.0))
		var w := Walker.create(ModelLibrary.unit(StringName(d.id)), Kit.NEAR if d.drone == &"" else Kit.FIGHT, zone.map, at, randf() * TAU, 0.98 if d.drone == &"" else 0.92, 1.35)
		w.top_speed = 1.4
		w.rig.set_charger(StringName(d.get("charger", "")))
		add_child(w.rig)
		list.append(w)
	packs.append({data = p, list = list, mode = "idle", t = randf() * 3.0, calm = 0.0, goal = p.at, look = 0.0, level = p.foes.map(func(f: Dictionary) -> int: return f.level).max()})


static func _slot(i: int, yaw: float) -> Vector2:
	if i == 0:
		return Vector2.ZERO
	return Vector2(-1.15 if i == 1 else 1.15, -1.0).rotated(-yaw)


func _spawn_folks() -> void:
	for k: String in folks:
		folks[k].walker.rig.queue_free()
	folks.clear()
	for k: String in zone.folks:
		var f: Dictionary = zone.folks[k]
		if f.show.is_valid() and not f.show.call():
			continue
		var w := Walker.create(ModelLibrary.folk(StringName(f.model)), Kit.NEAR, zone.map, f.at, f.yaw, 1.0, 1.35)
		w.top_speed = 1.3
		add_child(w.rig)
		folks[k] = {data = f, walker = w, t = randf() * 4.0}


## Auswahl an der Station: Beide ARCs stehen neben ihren Kapseln.
func _spawn_statues() -> void:
	for id: String in zone.things:
		var t: Dictionary = zone.things[id]
		if t.kind != "station" or t.done:
			continue
		var pair: Array[Walker] = []
		for i in 2:
			var w := Walker.create(ModelLibrary.arc(StringName(t.pair[i])), Kit.NEAR, zone.map, t.at + Vector2(-2.2 + 4.4 * i, 0.35), 0.35 - 0.7 * i, 1.0, 1.35)
			add_child(w.rig)
			pair.append(w)
		statues[id] = pair


func clear_statue(id: String) -> void:
	for w: Walker in statues.get(id, []):
		fx.puff(Vector3(w.pos.x, w.y + 0.4, w.pos.y), Color.WHITE, 8, 0.3)
		w.rig.queue_free()
	statues.erase(id)


# ---------------------------------------------------------------- Bild

func frame(size: Vector2) -> void:
	var aspect := size.x / maxf(1.0, size.y)
	cam.keep_aspect = Camera3D.KEEP_HEIGHT
	cam.fov = rad_to_deg(2.0 * atan(0.2493 / minf(aspect, 0.4615)))


func shake(amount: float) -> void:
	_shake = maxf(_shake, amount)


func _place_cam(k: float) -> void:
	var m := zone.map
	var side := minf(4.0, m.w * 0.5)
	var want := Vector2(clampf(hero.pos.x, side, m.w - side), minf(hero.pos.y - 0.9, m.h - 4.0))
	var dist := DIST
	if talk_at != Vector2.INF:
		want = (hero.pos + talk_at) * 0.5 + Vector2(0, 1.9)
		dist = 15.0
	_cam_at = _cam_at.lerp(want, k * (0.6 if talk_at != Vector2.INF else 1.0))
	_dist = lerpf(_dist, dist, k * 0.6)
	var c := Vector3(_cam_at.x, hero.y * 0.8, _cam_at.y)
	var sh := Vector3(randf_range(-1, 1), randf_range(-1, 1), 0) * _shake * 0.12
	cam.position = c + Vector3(0, sin(_pitch), cos(_pitch)) * _dist + sh
	cam.look_at_from_position(cam.position, c + sh)
	# Am Nordrand muss der Dunst dicht sein, bevor das Gelände aufhört
	var far := maxf(_cam_at.y - 22.4, 1.5 - Zone.EDGE)
	zone.land.set_haze(far + 9.4, far)
	zone.land.set_focus(Vector3(hero.pos.x, hero.y + 0.7, hero.pos.y), 1.7)


func screen(p: Vector3) -> Vector2:
	return cam.unproject_position(p) if cam.is_inside_tree() else Vector2(-9999, -9999)


## Bildpunkt → Boden
func ground_at(sp: Vector2) -> Vector2:
	var o := cam.project_ray_origin(sp)
	var d := cam.project_ray_normal(sp)
	var y := hero.y
	var p := Vector2.ZERO
	for i in 4:
		var t := (y - o.y) / d.y
		p = Vector2(o.x + d.x * t, o.z + d.z * t)
		y = zone.map.height_at(p.x, p.y)
	return p


# ---------------------------------------------------------------- Steuerung

## Tipp: auf etwas zugehen und es benutzen, oder einfach dorthin laufen
func tap(sp: Vector2) -> void:
	var best := {}
	var bd := 52.0
	for id: String in zone.things:
		var t: Dictionary = zone.things[id]
		if not usable(t):
			continue
		var d := screen(_at3(t.at, 0.5)).distance_to(sp)
		if t.kind in ["station", "ship", "workshop"]:
			d *= 0.6
		if d < bd:
			bd = d
			best = {kind = "thing", id = id, at = t.at, reach = t.reach}
	for k: String in folks:
		var w: Walker = folks[k].walker
		var d := screen(_at3(w.pos, 0.8)).distance_to(sp)
		if d < bd:
			bd = d
			best = {kind = "folk", id = k, at = w.pos, reach = 1.6}
	target = best
	if not best.is_empty() and hero.pos.distance_to(best.at) <= best.reach:
		hero.stop()
		_arrive()
		return
	var to: Vector2 = best.at if not best.is_empty() else ground_at(sp)
	if not hero.go(to):
		target = {}
	else:
		var end := hero.path[-1]
		fx.wave(_at3(end, 0.06), 0.45, Color("9cc4ff"), 0.5, 0.25)


func _arrive() -> void:
	var w := target
	target = {}
	if not w.is_empty():
		hero.face(w.at)
		arrived.emit(w)


static func usable(t: Dictionary) -> bool:
	if t.hidden or t.get("passive", false):
		return false
	return not (t.done and t.kind in ["cache", "sample", "trial"])


func _at3(p: Vector2, up := 0.0) -> Vector3:
	return Vector3(p.x, zone.map.height_at(p.x, p.y) + up, p.y)


# ---------------------------------------------------------------- Takt

func _process(dt: float) -> void:
	dt = minf(dt, 0.1)
	_time += dt
	if not busy:
		_move_hero(dt)
	else:
		hero.step(Vector2.ZERO, dt)
	hero.update(dt)
	_follow(dt)
	for p in packs:
		_step_pack(p, dt)
	for k: String in folks:
		_step_folk(folks[k], dt)
	for id: String in statues:
		for w: Walker in statues[id]:
			w.update(dt)
	_near_t -= dt
	if _near_t <= 0.0:
		_near_t = 0.12
		_find_near()
		_glow()
	_hero_ring.position = Vector3(hero.pos.x, hero.y + 0.03, hero.pos.y)
	_hero_ring.rotation.y = hero.yaw
	_shake = maxf(0.0, _shake - dt * 1.6)
	_place_cam(minf(1.0, dt * 6.0))
	fx.advance(dt)


func _move_hero(dt: float) -> void:
	var moved := 0.0
	if input.length() > 0.12:
		hero.stop()
		target = {}
		moved = hero.step(input, dt)
	elif hero.walking():
		var before := hero.pos
		var done := hero.follow(dt)
		moved = before.distance_to(hero.pos)
		if not target.is_empty() and hero.pos.distance_to(target.at) <= target.reach * 0.85:
			hero.stop()
			done = true
		if done and not target.is_empty():
			if hero.pos.distance_to(target.at) <= target.reach + 0.25:
				_arrive()
			target = {}
	else:
		hero.step(Vector2.ZERO, dt)
	if moved > 0.0:
		_stride += moved
		if _stride > 0.85:
			_stride = 0.0
			Sound.play("step_metal" if zone.biome == &"deck" else "step", randf_range(0.88, 1.12))
		_dust -= dt
		if _dust <= 0.0:
			_dust = 0.26
			fx.puff(Vector3(hero.pos.x, hero.y + 0.05, hero.pos.y), BiomeData.col(zone.biome, "path").lightened(0.25), 1, 0.13, 0.12, 0.45)
		if _trail[-1].distance_to(hero.pos) > 0.1:
			_trail.append(hero.pos)
			if _trail.size() > 90:
				_trail = _trail.slice(_trail.size() - 70)
	_check_exits()


func _check_exits() -> void:
	var on := ""
	for e in zone.exits:
		var d: Vector2 = (hero.pos - e.at).abs()
		if d.x <= e.half.x + 0.2 and d.y <= e.half.y + 0.35:
			on = e.to
			if _exit_lock == on:
				return
			_exit_lock = on
			if e.need != "" and not Story.reached(e.need):
				hero.stop()
				exit_blocked.emit(e)
			else:
				exit_reached.emit(e)
			return
	if on == "":
		_exit_lock = ""


## Punkt auf der eigenen Spur, d Felder hinter dem Monarc
func _behind(d: float) -> Vector2:
	var left := d
	var last := hero.pos
	for i in range(_trail.size() - 1, -1, -1):
		var s := last.distance_to(_trail[i])
		if s >= left and s > 0.0:
			return last.lerp(_trail[i], left / s)
		left -= s
		last = _trail[i]
	return last


func _follow(dt: float) -> void:
	for i in party.size():
		var w := party[i]
		var at := _behind((i + 1) * GAP)
		var ahead := _behind((i + 1) * GAP - 0.4)
		var dir := (ahead - at)
		if dir.length() > 0.01:
			var side := Vector2(-dir.y, dir.x).normalized() * (0.30 if i % 2 == 0 else -0.30)
			if zone.map.open_at(at.x + side.x, at.y + side.y):
				at += side
		var d := at - w.pos
		if d.length() > 6.0:
			w.place(at, hero.yaw)
		elif d.length() > 0.10:
			w.top_speed = clampf(d.length() * 7.0, 1.0, 6.0)
			w.step(d.normalized() * minf(1.0, d.length() * 3.0), dt)
		else:
			w.step(Vector2.ZERO, dt)
		w.update(dt)


# ---------------------------------------------------------------- Rudel

func _step_pack(p: Dictionary, dt: float) -> void:
	var lead: Walker = p.list[0]
	var away := lead.pos.distance_to(hero.pos)
	var shown := absf(lead.pos.x - hero.pos.x) < 11.0 and lead.pos.y - hero.pos.y < 11.0 and hero.pos.y - lead.pos.y < 21.0
	for w: Walker in p.list:
		w.rig.visible = shown
	if not shown and p.mode == "idle":
		return
	p.t -= dt
	p.calm = maxf(0.0, p.calm - dt)
	var home: Vector2 = p.data.at
	match p.mode:
		"idle":
			if lead.walking():
				lead.follow(dt)
			else:
				lead.step(Vector2.ZERO, dt)
				if p.t <= 0.0:
					p.t = randf_range(2.0, 5.0)
					var q := home + Vector2.from_angle(randf() * TAU) * randf_range(0.4, 1.7)
					if zone.map.open_at(q.x, q.y):
						lead.top_speed = 1.3
						lead.go(q)
			if not busy and p.calm <= 0.0 and away < p.data.sight:
				p.look -= dt
				if p.look <= 0.0:
					p.look = 0.25
					if _path_length(lead.pos, hero.pos) < p.data.sight * 1.6:
						p.mode = "alert"
						p.t = 0.6
						lead.stop()
						for w: Walker in p.list:
							w.face(hero.pos)
						Sound.play("alert")
		"alert":
			lead.step(Vector2.ZERO, dt)
			if p.t <= 0.0:
				p.mode = "hunt"
				p.t = 0.0
		"hunt":
			if busy:
				lead.step(Vector2.ZERO, dt)
			else:
				lead.top_speed = HUNT_SPEED
				if p.t <= 0.0:
					p.t = 0.3
					lead.go(hero.pos)
				lead.follow(dt)
				if lead.pos.distance_to(home) > LEASH or away > p.data.sight * 1.9:
					p.mode = "home"
					p.t = 0.0
				for w: Walker in p.list:
					if w.pos.distance_to(hero.pos) < TOUCH and p.mode == "hunt":
						p.mode = "fight"
						hero.stop()
						hero.face(w.pos)
						met.emit(p)
						return
		"home":
			lead.top_speed = 2.6
			if p.t <= 0.0:
				p.t = 0.8
				lead.go(home)
			if lead.follow(dt) or lead.pos.distance_to(home) < 0.8:
				p.mode = "idle"
				p.calm = maxf(p.calm, 1.5)
		"fight":
			lead.step(Vector2.ZERO, dt)
	for i in range(1, p.list.size()):
		var w: Walker = p.list[i]
		var to := lead.pos + _slot(i, lead.yaw)
		var d := to - w.pos
		if d.length() > 0.35 and p.mode != "fight":
			w.top_speed = 1.4 if p.mode == "idle" else HUNT_SPEED * 1.15
			w.step(d.normalized() * minf(1.0, d.length()), dt)
			if d.length() > 5.0:
				w.place(zone.map.nearest_open(to), lead.yaw)
		else:
			w.step(Vector2.ZERO, dt)
	if shown:
		for w: Walker in p.list:
			w.update(dt)


func _path_length(a: Vector2, b: Vector2) -> float:
	var p := zone.map.find_path(a, b)
	if p.is_empty() or p[-1].distance_to(b) > 0.8:
		return INF
	var l := 0.0
	for i in p.size() - 1:
		l += p[i].distance_to(p[i + 1])
	return l


## Nach dem Kampf: besiegt = weg, sonst zieht sich der Monarc ein Stück zurück und das Rudel gibt Ruhe
func settle(p: Dictionary, won: bool) -> void:
	if won:
		for w: Walker in p.list:
			fx.puff(Vector3(w.pos.x, w.y + 0.4, w.pos.y), Color.WHITE, 6, 0.3)
			w.rig.queue_free()
		packs.erase(p)
		return
	p.mode = "home"
	p.t = 0.0
	p.calm = CALM
	var back := _behind(3.5)
	if back.distance_to(p.list[0].pos) < 2.5:
		var d: Vector2 = (hero.pos - p.data.at).normalized()
		back = zone.map.nearest_open(hero.pos + d * 3.0, 4.0)
	hero.place(back, hero.yaw)
	_seed_trail()
	for q in packs:
		q.calm = maxf(q.calm, CALM * 0.6)


# ---------------------------------------------------------------- Bewohner

func _step_folk(f: Dictionary, dt: float) -> void:
	var w: Walker = f.walker
	var far := absf(w.pos.x - hero.pos.x) > 9.0 or w.pos.y - hero.pos.y > 9.0 or hero.pos.y - w.pos.y > 19.0
	w.rig.visible = not far
	if far:
		return
	f.t -= dt
	var close := w.pos.distance_to(hero.pos) < 2.6
	if close or busy:
		w.stop()
		w.step(Vector2.ZERO, dt)
		if close:
			w.face(hero.pos)
	elif w.walking():
		w.follow(dt)
	else:
		w.step(Vector2.ZERO, dt)
		if f.data.stroll > 0.0 and f.t <= 0.0:
			f.t = randf_range(2.5, 6.0)
			var q: Vector2 = f.data.at + Vector2.from_angle(randf() * TAU) * randf() * f.data.stroll
			if zone.map.open_at(q.x, q.y):
				w.go(q)
		elif f.data.stroll <= 0.0 and f.t <= 0.0:
			w.want_yaw = f.data.yaw
	w.update(dt)


# ---------------------------------------------------------------- Umgebung

func _find_near() -> void:
	var best := {}
	var bd := INF
	if not busy:
		for id: String in zone.things:
			var t: Dictionary = zone.things[id]
			var d: float = hero.pos.distance_to(t.at)
			if usable(t) and d < t.reach and d < bd:
				bd = d
				best = {kind = "thing", id = id, at = t.at, reach = t.reach}
		for k: String in folks:
			var d: float = hero.pos.distance_to(folks[k].walker.pos)
			if d < 1.7 and d < bd:
				bd = d
				best = {kind = "folk", id = k, at = folks[k].walker.pos, reach = 1.7}
	if best.get("id", "") != near.get("id", "") or best.get("kind", "") != near.get("kind", ""):
		near = best
		near_changed.emit(best)


## Funkeln über offenen Kisten, Funkfeuern und Proben
func _glow() -> void:
	for id: String in zone.things:
		var t: Dictionary = zone.things[id]
		if t.hidden or t.at.distance_to(hero.pos) > 11.0 or randf() > 0.10:
			continue
		match t.kind:
			"cache", "sample":
				if not t.done:
					fx.rise(_at3(t.at, 0.3), Color("ffd23f") if t.get("lock", "") == "" else Color("c08cff"), 1, 0.35)
			"beacon":
				if Game.s.beacons.has(zone.id):
					fx.rise(_at3(t.at, 0.9), Color("6fe9ff"), 1, 0.3)
			"line":
				if not t.done:
					fx.sparks(_at3(t.at, 0.6), Color("9be8ff"), 2, 1.6, 0.05)


## Der Kiel schwebt von oben herein und setzt neben dem Funkfeuer auf.
func land_kiel() -> void:
	var t: Dictionary = zone.things.get("kiel", {})
	if t.is_empty() or not t.hidden:
		return
	zone.land_kiel()
	# Wer auf dem Landeplatz steht, tritt zur Seite
	hero.place(zone.map.nearest_open(hero.pos, 6.0), hero.yaw)
	_seed_trail()
	var node: MeshInstance3D = t.node
	var y := node.position.y
	node.position.y = y + 11.0
	var tw := node.create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(node, "position:y", y, 1.5)
	Sound.play("travel")
	await tw.finished
	var at := _at3(t.body, 0.15)
	for i in 6:
		fx.puff(at + Vector3(cos(i * TAU / 6.0), 0, sin(i * TAU / 6.0)) * 2.0, Color.WHITE, 3, 0.34)
	shake(0.5)
	Sound.play("gate")


func refresh_zone() -> void:
	_spawn_folks()
	for p in zone.packs:
		var here := false
		for v in packs:
			here = here or v.data == p
		if not here and not p.gone:
			_spawn_pack(p)

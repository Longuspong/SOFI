class_name BattleView
extends Node3D
## Der Kampf in 3D. Rechnet nichts aus: Battle liefert Zustände und Ereignisse, hier werden daraus
## Bewegungen, Strahlen, Wellen und Zahlen. Die ganze Kampffläche bleibt immer im Bild.

## Schwebende Zahl oder Zeile: (Ort, Text, Farbe, Größe, Art). Art: dmg, big, heal, shield, call, info
signal floating(at: Vector3, text: String, color: Color, size: int, kind: String)
signal banner(text: String, sub: String, color: Color)
## Eine Figur sagt ihre Fähigkeit an, kurz bevor sie zündet
signal called(a: Actor, text: String)
signal ended(outcome: StringName)

const STEP := 0.05
const BASE_SCALE := 1.2
const PLAYER := Color("3f7df0")
const ENEMY := Color("ff9a2e")
## Schüsse und Schlagspuren tragen die Farbe ihres Teams (Nutzer, 27.12.2026: „schlecht lesbar, wer was macht“).
## Das Element sieht man an Funken, Ladung und Auslösung.
const SHOT: Array[Color] = [Color("4c90ff"), Color("ff8f1f")]
## Ein Volltreffer ist golden: Mündung, Geschoss und Einschlag
const GOLD := Color("ffc81e")
## Geschosse: [Form, Größe, Mündungsfeuer, Einschlag] je Waffe. Man erkennt den Schuss am Geschoss, nicht am Boden
## (Nutzer, 28.12.2026).
const SHOTS := {
	&"bullet": ["slug", 0.14, 0.72, 0.60],
	&"bolt": ["comet", 0.17, 0.42, 0.42],
	&"mortar": ["ball", 0.23, 0.50, 0.90],
	&"zap": ["ball", 0.17, 0.46, 0.55],
	&"laser": ["", 0.15, 0.62, 0.55],
	&"beam": ["", 0.06, 0.0, 0.30],
	&"melee": ["", 0.0, 0.0, 0.50],
}
## Fähigkeiten, die ein Schlag sind: Die Ansage ist das Ausholen
const BLOWS: Array[StringName] = [&"punch_push", &"strike_vulnerable", &"stun_strike", &"spin_attack"]
## Umriss um die ganze Figur: dunkles Blau oder dunkles Orange, damit man auch im Gedränge sieht, wer zu wem gehört
const LINE: Array[Color] = [Color("1746b8"), Color("b04a00")]
## Blick von oben: steil genug, dass Figuren hintereinander sich kaum verdecken
const PITCH := 62.0

var battle: Battle
var arena: Arena
var biome: StringName
var actors: Array[Actor] = []
var fx: Fx
var cam: Camera3D
var land: Landscape
## Spielgeschwindigkeit 0 (Pause), 1, 2
var speed := 1.0
var running := false
var origin := Vector2.ZERO
var show_slots := true
## Auch leere Plätze zeigen: wenn noch ein ARC auf der Bank sitzt
var show_empty := false
## Detailstufe der Figuren und ob sie Geräusche machen (die Vorführung in der Werkstatt zeigt sie groß und bleibt leise)
var tier := Kit.FIGHT
var quiet := false

var _acc := 0.0
var _seen := 0
var _sums := {}
## Wie oft wurde je Element und Seite schon gerufen?
var _shouts := {}
var _slot_marks: Array[MeshInstance3D] = []
var _places: Array[Vector2] = []
var _held: Actor
var _held_off := Vector2.ZERO
var _shake := 0.0
var _slow := 0.0
var _ended := false
var _cam_target := Vector3.ZERO
var _cam_dist := 26.0
var _cam_shift := 0.0
var _zones: Array[Dictionary] = []


static func create(p_biome: StringName, count: int, p_seed: int) -> BattleView:
	var v := BattleView.new()
	v.biome = p_biome
	v.arena = PlanData.arena_for(count)
	v._build_land(p_seed)
	v.fx = Fx.new()
	v.add_child(v.fx)
	v.fx.warm()
	Sound.warm(["hit", "hit_heavy", "shot", "laser", "pew", "pop", "zap", "crit", "spin", "slam", "charge", "beam", "shield", "jam", "root", "whip", "heal", "bloom", "down",
		"proc_fire", "proc_terra", "proc_electro", "proc_chaos"])
	v.cam = Camera3D.new()
	v.cam.fov = 26.0
	v.cam.near = 1.0
	v.cam.far = 90.0
	v.add_child(v.cam)
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = BiomeData.col(p_biome, "sky")
	v.add_child(env)
	return v


## Kampffläche als Lichtung in ihrer Landschaft
func _build_land(p_seed: int) -> void:
	var aw := arena.w / 1000.0
	var ah := arena.h / 1000.0
	var w := int(aw) + 21
	var h := int(ah) + 30
	var m := TerrainMap.create(w, h, biome, p_seed)
	var c := Vector2(w * 0.5, h * 0.5 + 0.5)
	origin = c
	var r := RandomNumberGenerator.new()
	r.seed = p_seed
	var deck := biome == &"deck"
	if deck:
		m.rim(4.5, 2.0)
	else:
		m.rim(3.4, 2.0)
		# Anhöhen links und rechts, hinten höher
		m.hill(Vector2(c.x - aw * 0.5 - 5.2, c.y - ah * 0.32), Vector2(3.6, 5.0), 1.0)
		m.hill(Vector2(c.x + aw * 0.5 + 5.4, c.y - ah * 0.05), Vector2(3.4, 4.2), 1.0)
		m.ridge([Vector2(0, c.y - ah * 0.5 - 5.5), Vector2(w, c.y - ah * 0.5 - 6.5)], 2.6, 1.0, 1.6)
		if r.randf() < 0.6 and biome != &"cave":
			m.lake(Vector2(c.x + (aw * 0.5 + 4.6) * (1 if r.randf() < 0.5 else -1), c.y + ah * 0.42), Vector2(2.8, 3.2))
	if not deck:
		m.road([Vector2(c.x + r.randf_range(-2, 2), h), Vector2(c.x, c.y + ah * 0.5), Vector2(c.x, c.y - ah * 0.5), Vector2(c.x + r.randf_range(-3, 3), 0)], 1.3)
	for i in 3:
		m.patch(c + Vector2(r.randf_range(-aw, aw), r.randf_range(-ah, ah) * 0.7), Vector2(r.randf_range(1.5, 3.0), r.randf_range(1.2, 2.4)))
	# Kampffläche samt Rand flach und frei halten
	var half := Vector2(aw * 0.5 + 0.9, ah * 0.5 + 0.9)
	for j in h + 1:
		for i in w + 1:
			var d := TerrainMap._box(Vector2(i, j), c, half)
			if d < 1.0:
				var k := m.at(i, j)
				m.level[k] = lerpf(0.0, m.level[k], clampf(d, 0.0, 1.0))
	land = Landscape.create(m)
	land.ground_mat.set_shader_parameter("arena", Vector4(0, 0, aw * 0.5, ah * 0.5))
	var hx := aw * 0.5 + 0.55
	var hz := ah * 0.5 + 0.55
	if deck:
		for i in 10:
			var side := 1.0 if i % 2 == 0 else -1.0
			land.put(&"container" if i % 3 == 0 else &"crate", c.x + side * (hx + 1.3 + r.randf() * 0.8), c.y - hz + i * (ah + 1.0) / 10.0, {v = r.randi() % 2, layer = "low", near = true})
		for i in 5:
			land.put(&"container", c.x - 5.0 + i * 2.5, c.y - hz - 2.2, {v = i % 2, layer = "low", near = true})
	else:
		# Rahmen: hinten hoch, vorn niedrig, damit nichts die Figuren verdeckt
		land.scatter(p_seed, 1.15, func(x: float, z: float, need: float) -> bool:
			var q := Vector2(absf(x - c.x), z - c.y)
			var inside := q.x < hx + need * 0.75 and absf(q.y) < hz + need * 0.75
			if inside:
				return false
			if need > 1.0 and (q.y > hz - 3.0) and q.x < hx + 6.0:
				return false
			return true)
		for i in 5:
			var a := r.randf_range(-hx, hx)
			land.put(BiomeData.pick(BiomeData.INFO[biome].tall, r.randf()), c.x + a, c.y - hz - r.randf_range(1.2, 2.6), {v = r.randi() % 3, rot = r.randf() * TAU, layer = "low"})
		for i in 9:
			var side := 1.0 if i % 2 == 0 else -1.0
			land.put(BiomeData.pick(BiomeData.INFO[biome].low, r.randf()), c.x + side * (hx + r.randf_range(0.3, 1.0)), c.y + r.randf_range(-hz, hz), {v = r.randi() % 3, rot = r.randf() * TAU, layer = "low"})
	land.flush()
	land.position = Vector3(-c.x, 0, -c.y)
	land.ground_mat.set_shader_parameter("haze", Vector2(-hz - 4.0, -hz - 14.6))
	land.water_mat.set_shader_parameter("haze", Vector2(-hz - 4.0, -hz - 14.6))
	add_child(land)


## Simulation → Welt: Spieler vorn (+z), Gegner hinten
func to_world(x: float, y: float) -> Vector2:
	return Vector2((x - arena.w * 0.5) / 1000.0, -(y - arena.h * 0.5) / 1000.0)


## Kamera so, dass die Fläche in den freien Bildteil zwischen top und bottom (Anteile 0 … 1) passt.
func frame(view: Vector2, top: float, bottom: float) -> void:
	var pitch := deg_to_rad(PITCH)
	var aw := arena.w / 1000.0 + 0.9
	var ah := arena.h / 1000.0
	var t := tan(deg_to_rad(cam.fov * 0.5))
	var aspect := view.x / maxf(1.0, view.y)
	cam.keep_aspect = Camera3D.KEEP_HEIGHT
	# senkrecht: Fläche + Figurenhöhe in den freien Anteil
	var free := clampf(1.0 - top - bottom, 0.2, 1.0)
	var need_h := (ah * sin(pitch) + 1.6) / free
	var dist_v := need_h * 0.5 / t + ah * 0.5 * cos(pitch) * 0.55
	var dist_h := (aw * 0.5) / (t * aspect) + ah * 0.5 * cos(pitch)
	_cam_dist = maxf(dist_v, dist_h)
	# Mitte des freien Teils auf die Mitte der Fläche legen
	var mid := (top + (1.0 - bottom)) * 0.5
	var units_per_view := 2.0 * t * _cam_dist
	_cam_shift = (mid - 0.5) * units_per_view / sin(pitch)
	_place_cam(1.0)


func _place_cam(k: float) -> void:
	var pitch := deg_to_rad(PITCH)
	_cam_target = _cam_target.lerp(Vector3(0, 0.3, -_cam_shift), k)
	var off := Vector3(0, sin(pitch), cos(pitch)) * _cam_dist
	var sh := Vector3.ZERO
	if _shake > 0.0:
		sh = Vector3(randf_range(-1, 1), randf_range(-1, 1), 0) * _shake * 0.10
	cam.position = _cam_target + off + sh
	cam.look_at(_cam_target + sh)


# ---------------------------------------------------------------- Aufstellung vor dem Kampf

## teams: je Seite Liste von {def, slot} in Platz-Reihenfolge, formation je Seite. Figuren laufen auf ihre Plätze.
func preview(teams: Array, formations: Array) -> void:
	let_go()
	for m in _slot_marks:
		m.queue_free()
	_slot_marks.clear()
	_places.clear()
	var count := 3 if arena.w == PlanData.ARENA_3.x else 5
	for s: Array in PlanData.slots(formations[0], count):
		_places.append(to_world(arena.w / 2 + s[1], arena.h / 2 - s[2]))
	var keep: Array[Actor] = []
	for side in 2:
		var places := PlanData.placements(teams[side], formations[side], side, arena, count)
		for p in places:
			var at := to_world(p.x, p.y)
			var a: Actor = null
			for o in actors:
				if o.side == side and not keep.has(o) and o.def.id == p.def.id and o.def.get("key", "") == p.def.get("key", ""):
					a = o
					break
			if a == null:
				a = _spawn(p.def, side, at + Vector2(0, 2.5 if side == 0 else -2.5))
				fx.puff(a.ground() + Vector3(0, 0.3, 0), Color.WHITE, 4, 0.25)
			else:
				# Aus der Werkstatt zurück: derselbe ARC, aber vielleicht mit anderem Charger oder Skilltree
				a.def = p.def
				a.rig.set_charger(StringName(p.def.get("charger", "")))
			a.goal = at
			a.slot = p.slot if side == 0 else p.get("tag", -1)
			keep.append(a)
	for o in actors:
		if not keep.has(o):
			fx.puff(o.ground() + Vector3(0, 0.3, 0), Color.WHITE, 4, 0.25)
			_drop(o)
	actors = keep
	for i in _places.size():
		var mk := fx.mark_node(5, 0.62, Color(PLAYER, 0.9), 0.06, 0.10)
		mk.position = Vector3(_places[i].x, 0.025, _places[i].y)
		mk.visible = show_slots and (show_empty or _on_place(i) != null)
		_slot_marks.append(mk)


# ---------------------------------------------------------------- Mit dem Finger umstellen

func _on_place(i: int) -> Actor:
	for a in actors:
		if a.side == 0 and a.slot == i:
			return a
	return null


## Figur unter dem Finger: der Abstand zur Bildschirmlinie vom Fuß bis zum Kopf entscheidet
func _touch_dist(ground: Vector3, height: float, p: Vector2) -> float:
	var q := Geometry2D.get_closest_point_to_segment(p, cam.unproject_position(ground), cam.unproject_position(ground + Vector3(0, height, 0)))
	return q.distance_to(p)


## Welcher eigene Platz liegt unter dem Finger? −1 = keiner
func place_at(p: Vector2) -> int:
	var best := -1
	var near := 46.0
	for i in _places.size():
		var a := _on_place(i)
		if a == null and not show_empty:
			continue
		var d := _touch_dist(Vector3(_places[i].x, 0, _places[i].y), a.rig.model.height * a.scale if a else 0.1, p)
		if d < near:
			near = d
			best = i
	return best


## Welcher Gegner (Stelle in der Gegnerliste) liegt unter dem Finger? −1 = keiner
func foe_at(p: Vector2) -> int:
	var best := -1
	var near := 40.0
	for a in actors:
		if a.side == 1:
			var d := _touch_dist(a.ground(), a.rig.model.height * a.scale, p)
			if d < near:
				near = d
				best = a.slot
	return best


func place_on_screen(i: int) -> Vector2:
	return cam.unproject_position(Vector3(_places[i].x, 0, _places[i].y))


func _ground_at(p: Vector2) -> Vector2:
	var hit: Variant = Plane(Vector3.UP, 0.0).intersects_ray(cam.project_ray_origin(p), cam.project_ray_normal(p))
	return Vector2(hit.x, hit.z) if hit is Vector3 else Vector2.ZERO


func mark_place(i: int, on: bool) -> void:
	if i < 0 or i >= _slot_marks.size():
		return
	var m: ShaderMaterial = _slot_marks[i].material_override
	m.set_shader_parameter("color", Color("ffd23a") if on else Color(PLAYER, 0.9))
	m.set_shader_parameter("fill", 0.35 if on else 0.10)
	m.set_shader_parameter("thick", 0.10 if on else 0.06)


## Figur von Platz i aufheben
func grab(i: int, p: Vector2) -> bool:
	_held = _on_place(i)
	if _held == null:
		return false
	_held.held = true
	_held_off = _held.pos - _ground_at(p)
	for m in _slot_marks:
		m.visible = true
	return true


## Getragene Figur zum Finger ziehen. Ergebnis: der Platz, auf dem sie gerade landen würde
func drag(p: Vector2) -> int:
	if _held == null:
		return -1
	var w := _ground_at(p) + _held_off
	_held.pos = Vector2(clampf(w.x, -arena.w / 2000.0, arena.w / 2000.0), clampf(w.y, -1.0, arena.h / 2000.0))
	var best := -1
	var near := 1.7
	for i in _places.size():
		var d := _places[i].distance_to(_held.pos)
		if d < near:
			near = d
			best = i
	return best


func let_go() -> void:
	if _held:
		_held.held = false
		_held = null
	for i in _slot_marks.size():
		_slot_marks[i].visible = show_slots and (show_empty or _on_place(i) != null)


func _spawn(def: Dictionary, side: int, at: Vector2) -> Actor:
	var a := Actor.new()
	a.def = def
	a.side = side
	a.pos = at
	a.goal = at
	a.from = at
	a.scale = BASE_SCALE * (1.0 if def.drone == &"" else 1.15)
	var model := ModelLibrary.unit(StringName(def.id))
	a.rig = Rig.create(model, tier, 1.5)
	a.rig.set_outline(LINE[side], 2.1)
	a.rig.set_charger(StringName(def.get("charger", "")))
	a.yaw = PI if side == 0 else 0.0
	a.aim_yaw = a.yaw
	add_child(a.rig)
	# Der Kreis zeigt nur das Team und die Blickrichtung. Ladung und Ansage stehen an der Figur.
	a.ring = fx.mark_node(4, def.radius / 1000.0 * 1.35, PLAYER if side == 0 else ENEMY, 0.085, 0.20)
	_place(a)
	return a


func _drop(a: Actor) -> void:
	a.rig.queue_free()
	a.ring.queue_free()
	if a.capsule and is_instance_valid(a.capsule):
		a.capsule.queue_free()


## Nach einem Kampf aufräumen. Beim nächsten Versuch kommen alle Figuren frisch aufs Feld:
## Wer besiegt oder gefangen war, bliebe sonst unsichtbar.
func reset() -> void:
	for a in actors:
		_drop(a)
	actors.clear()
	fx.clear_all()
	_sums.clear()
	_shake = 0.0
	_slow = 0.0
	battle = null
	running = false


func _place(a: Actor) -> void:
	a.rig.position = Vector3(a.pos.x, a.lift, a.pos.y)
	a.rig.rotation.y = a.yaw
	a.rig.scale = Vector3.ONE * a.scale * a.fade
	a.ring.position = Vector3(a.pos.x, 0.02, a.pos.y)
	(a.ring.material_override as ShaderMaterial).set_shader_parameter("yaw", a.yaw)
	a.rig.glow = a.glow


# ---------------------------------------------------------------- Kampf

func start(b: Battle) -> void:
	battle = b
	for m in _slot_marks:
		m.queue_free()
	_slot_marks.clear()
	var old := actors
	actors = []
	for u in b.units:
		var a: Actor = null
		for o in old:
			if o.side == u.side and o.def.id == u.def.id and o.def.get("key", "") == u.def.get("key", ""):
				a = o
				break
		if a:
			old.erase(a)
		else:
			a = _spawn(u.def, u.side, to_world(u.x, u.y))
		a.unit = u
		a.id = u.id
		a.def = u.def
		a.goal = to_world(u.x, u.y)
		a.from = a.goal
		actors.append(a)
		if not u.alive:
			a.rig.visible = false
			a.ring.visible = false
	for o in old:
		_drop(o)
	_acc = 0.0
	_seen = 0
	_shouts.clear()
	_ended = false
	running = true


func actor(id: int) -> Actor:
	return actors[id] if id >= 0 and id < actors.size() else null


func _process(dt: float) -> void:
	dt = minf(dt, 0.1)
	var gdt := dt * speed
	if _slow > 0.0:
		_slow -= dt
		gdt *= 0.35
	_shake = maxf(0.0, _shake - dt * 3.2)
	if battle and running:
		_acc += gdt
		var steps := 0
		while _acc >= STEP and steps < 6:
			_acc -= STEP
			steps += 1
			for a in actors:
				a.from = to_world(a.unit.x, a.unit.y)
			_step_battle()
			for a in actors:
				a.goal = to_world(a.unit.x, a.unit.y)
			_events()
			if battle.outcome != &"" and not _ended:
				_ended = true
				_finish()
				break
		_acc = minf(_acc, STEP)
		_flush_sums(false)
	var alpha := clampf(_acc / STEP, 0.0, 1.0)
	for a in actors:
		_drive(a, gdt, alpha)
	_hold_channels()
	fx.advance(gdt)
	_place_cam(minf(1.0, dt * 5.0))


func _step_battle() -> void:
	battle.step()


func _sound(name: String, pitch := 1.0, volume := 0.0) -> void:
	if not quiet:
		Sound.play(name, pitch, volume)


func _finish() -> void:
	_flush_sums(true)
	var win := battle.outcome == &"victory"
	for a in actors:
		if a.unit.alive and ((a.side == 0) == win) and battle.outcome != &"retreat":
			a.rig.state.joy = -randf() * 0.4
	_slow = 0.6
	ended.emit(battle.outcome)


## Haltung einer Figur aus Einheit und Zeit
func _drive(a: Actor, dt: float, alpha: float) -> void:
	var s := a.rig.state
	# Wer in Reserve steht, lebt noch nicht, ist aber auch nicht besiegt: Er wartet unsichtbar auf seine Welle
	if a.gone or (a.unit and a.unit.reserve_wave > 0):
		return
	var old := a.pos
	a.lift = move_toward(a.lift, 0.5 if a.held else 0.0, dt * 4.0)
	if a.unit and running:
		a.pos = a.from.lerp(a.goal, alpha)
	elif a.held:
		old = a.pos
	else:
		a.pos = a.pos.move_toward(a.goal, dt * 5.5)
	var moved := a.pos - old
	var v := moved.length() / maxf(dt, 0.0001) if dt > 0.0 else 0.0
	a.speed = lerpf(a.speed, clampf(v / 1.6, 0.0, 1.5), minf(1.0, dt * 9.0))
	s.speed = a.speed if a.speed > 0.08 else 0.0
	_step_legs(a, moved, dt)
	var want := a.yaw
	# Dorthin will die Figur schauen, auch wenn sie gerade woanders hinläuft
	var look := a.yaw
	var home := PI if a.side == 0 else 0.0
	var u := a.unit
	if u and running:
		if not u.alive and u.capsule_end_ms < 0 and not u.captured:
			_drive_dead(a, dt)
			return
		var now := battle.ms + alpha * 50.0
		var tgt := actor(u.target_id)
		var busy := u.windup_end_ms >= 0 or u.channel_end_ms > now or now - a.last_action * 1000.0 < 700.0 or u.ability_anim_until_ms > now
		var face := Vector2.ZERO
		if u.channel_end_ms > now:
			face = Vector2(u.channel_dx, -u.channel_dy)
		elif tgt and tgt.unit.alive:
			face = tgt.pos - a.pos
		look = atan2(face.x, face.y) if face.length() > 0.01 else home
		want = look if busy or v < 0.25 else walk_yaw(atan2(moved.x, moved.y), look, a.back)
		s.aiming = move_toward(s.aiming, 1.0 if busy else 0.0, dt * 6.0)
		if u.windup_end_ms >= 0 and u.weapon.windup_ms > 0:
			s.windup = clampf(1.0 - (u.windup_end_ms - now) / float(u.weapon.windup_ms), 0.0, 1.0)
		elif s.fire < 0.0:
			# Der Laser lädt: Der Strahl kommt erst, wenn fire bei 0 ist
			s.windup = clampf(1.0 + s.fire * 1000.0 / maxf(1.0, u.weapon.buildup_ms), 0.0, 1.0)
		else:
			s.windup = move_toward(s.windup, 0.0, dt * 9.0)
		if u.melee:
			_strike(a, u, now - 50.0)
		s.charge = lerpf(s.charge, battle.pulse_fraction_pm(u) / 1000.0 if u.pulse_max > 0 else 0.0, minf(1.0, dt * 8.0))
		s.guard = move_toward(s.guard, 1.0 if u.root_mode != &"" or u.hardening_pm > 60 else 0.0, dt * 4.0)
		s.stun = move_toward(s.stun, 1.0 if u.stun_until_ms > now else 0.0, dt * 8.0)
		s.heat = move_toward(s.heat, _heat_of(u, now), dt * 1.8)
		_status_fx(a, u, now, dt)
		if u.ability_pause_until_ms > battle.ms and not u.is_drone:
			a.glow = 1.0
			if not a.called:
				a.called = true
				called.emit(a, u.ability.name)
		else:
			# Auch wenn ein Beben den Anlauf abgebrochen hat: Beim nächsten Mal wird neu angesagt
			a.called = false
			a.glow = move_toward(a.glow, 0.0, dt * 2.6)
	else:
		look = home
		want = walk_yaw(atan2(moved.x, moved.y), home, a.back) if moved.length() > 0.002 else home
		s.aiming = move_toward(s.aiming, 0.0, dt * 4.0)
		s.windup = 0.0
		s.charge = lerpf(s.charge, 0.25, minf(1.0, dt * 3.0))
	var turn := wrapf(want - a.yaw, -PI, PI)
	var step := turn * minf(1.0, dt * 10.0)
	a.yaw = wrapf(a.yaw + step, -PI, PI)
	s.turn = step / maxf(dt, 0.001) if dt > 0.0 else 0.0
	# Der Oberkörper bleibt beim Ziel, auch wenn die Beine quer laufen
	s.aim = clampf(wrapf(look - a.yaw, -PI, PI), -0.7, 0.7) * 0.8
	if a.capsule_t >= 0.0:
		_drive_capsule(a, dt)
	_place(a)
	if dt > 0.0:
		a.rig.advance(dt)
		if u and running and u.alive:
			_weapon_fx(a, u)


## Welcher Schlag der Folge: rechts, links, … und der letzte vor der Fähigkeit mit beiden Armen.
## Gezählt werden die eigenen Schläge seit der letzten Fähigkeit, nicht der Puls: So wechseln sich die Arme immer ab.
static func _step_of(a: Actor, u: Unit) -> int:
	if u.pulse_kind != &"attack":
		return u.attack_count % 2
	var n: int = u.weapon.pulse.n
	if not u.ability_ready and u.pulse + 1000 >= u.pulse_max:
		return n - 1
	return maxi(0, u.attack_count - a.count_at_cast) % maxi(1, n - 1)


## Schlag als Bewegung. clock: Kampfzeit, zu der das Bild gehört
func _strike(a: Actor, u: Unit, clock: float) -> void:
	var s := a.rig.state
	if u.windup_end_ms >= 0:
		if a.wind_ms != u.windup_end_ms:
			a.wind_ms = u.windup_end_ms
			a.mark = u.windup_target
			s.heavy = false
			s.step = _step_of(a, u)
		s.wind_strike((u.windup_end_ms - clock) / 1000.0, u.weapon.windup_ms / 1000.0)
	elif u.ability_pause_until_ms > battle.ms and u.ability.kind in BLOWS:
		s.heavy = true
		a.mark = u.target_id
		s.wind_strike((u.ability_pause_until_ms - clock) / 1000.0, Battle.ABILITY_PAUSE_MS / 1000.0)
	else:
		s.rest_strike(s.ability if s.heavy else s.fire)


## Was an der Waffe zu sehen ist: Schlagspur in der Luft, Ranke, Glut vor dem Schuss, Dauerstrahl
func _weapon_fx(a: Actor, u: Unit) -> void:
	var s := a.rig.state
	var model := a.rig.model
	var col := SHOT[a.side]
	var spin := s.ability_on() and s.ability_kind == &"spin_attack"
	if spin or s.cutting():
		for i in model.blades.size():
			var b: Array = model.blades[i]
			if b[3] >= 0 and not spin and not s.heavy and s.step % 3 != 2 and s.step % 3 != b[3]:
				continue
			fx.trail("%d/%d" % [a.id, i], a.rig.seg_point(b[0], b[1]), a.rig.seg_point(b[0], b[2]), col)
	if a.def.id == "tendril":
		var hook := s.ability_on() and s.ability_kind == &"reel_in" and s.ability < 0.6
		var t := actor(a.hook if hook else a.mark)
		var out := 1.0 if hook else minf(s.sweep, s.strike)
		if t and t.shown() and out > 0.12:
			fx.hold_vine("v%d" % a.id, a.rig.muzzle_point(), t.center(), out, 0.0 if hook else 0.9 * (1.0 - s.sweep) * s.strike, Color("4fae4a"))
	if s.fire < 0.0:
		fx.hold_glow("g%d" % a.id, a.rig.muzzle_point(), col, 0.10 + 0.42 * s.windup)
	elif u.next_attack_perfect:
		fx.hold_glow("g%d" % a.id, a.rig.muzzle_point(), GOLD, 0.36)
	# Dauerstrahl (Zenith): brennt weiter, solange er dasselbe Ziel hat. Je heißer, desto dicker.
	if u.weapon.delivery == &"beam" and a.mark >= 0 and s.fire < 0.9:
		var t := actor(a.mark)
		if t and t.unit.alive and t.shown() and a.mark == u.target_id:
			fx.hold_beam("z%d" % a.id, a.rig.muzzle_point(), t.center(), col, 0.055 + 0.075 * s.heat + 0.05 * s.recoil(9.0))


## Wohin sich der Körper beim Laufen dreht (go = Laufrichtung, look = Richtung zum Ziel).
## Geht es ungefähr zum Ziel, läuft die Figur vorwärts. Weicht sie zurück, behält sie das Ziel im Blick und geht rückwärts.
static func walk_yaw(go: float, look: float, back: bool) -> float:
	var off := wrapf(go - look, -PI, PI)
	if absf(off) < (1.4 if back else 1.8):
		return go
	return look + clampf(wrapf(off + PI, -PI, PI), -0.6, 0.6)


## Beine nach der Strecke bewegen. Läuft der Körper gegen seine Blickrichtung, läuft auch der Takt zurück.
func _step_legs(a: Actor, moved: Vector2, dt: float) -> void:
	var s := a.rig.state
	var len := moved.length()
	if len > 0.0005:
		var along := cos(atan2(moved.x, moved.y) - a.yaw)
		a.back = along < (0.15 if a.back else -0.15)
		s.stride += len * 3.6 / a.scale * (-1.0 if a.back else 1.0)
	s.back = move_toward(s.back, 1.0 if a.back and len > 0.0005 else 0.0, dt * 6.0)


func _heat_of(u: Unit, now: float) -> float:
	match u.passive_kind:
		&"heat_up":
			return clampf((now - u.heat_start_ms) / 4000.0, 0.0, 1.0) if u.heat_target_id >= 0 else 0.0
	if u.pulse_max > 0 and u.arc_class == &"frontliner":
		return clampf(1.0 - u.integrity_pm() / 1000.0, 0.0, 1.0)
	return clampf(battle.pulse_fraction_pm(u) / 1000.0, 0.0, 1.0)


func _drive_dead(a: Actor, dt: float) -> void:
	var s := a.rig.state
	if s.dead < 0.0:
		s.dead = 0.0
		s.windup = 0.0
	a.ring.visible = false
	if s.dead > 1.0:
		a.fade = maxf(0.0, a.fade - dt * 2.2)
		if a.fade <= 0.02:
			a.gone = true
			a.rig.visible = false
			fx.puff(a.ground() + Vector3(0, 0.25, 0), Color("e9e4d8"), 4, 0.28)
			return
	_place(a)
	if dt > 0.0:
		a.rig.advance(dt)


func _drive_capsule(a: Actor, dt: float) -> void:
	a.capsule_t += dt
	var t := a.capsule_t
	a.ring.visible = false
	if t < 0.30:
		return
	a.fade = maxf(0.0, 1.0 - (t - 0.30) / 0.18)
	a.rig.visible = a.fade > 0.02
	if a.capsule and is_instance_valid(a.capsule):
		a.capsule.visible = true
		var beat := fposmod(t - 0.45, Battle.CAPSULE_SHAKE_MS / 1000.0)
		var tilt := sin(beat * 26.0) * maxf(0.0, 0.30 - beat) * 1.8 if t > 0.55 else 0.0
		a.capsule.rotation = Vector3(0, 0.3, tilt)
		a.capsule.position.y = maxf(0.0, 0.7 - (t - 0.3) * 4.0)


## Dauerhafte Zustände: kleine, seltene Funken in der Farbe des Zustands
func _status_fx(a: Actor, u: Unit, now: float, dt: float) -> void:
	a.fx_t -= dt
	if a.fx_t > 0.0:
		return
	a.fx_t = 0.16
	var c := a.center()
	if u.burnout_until_ms > now:
		fx.sparks(c + Vector3(randf_range(-0.3, 0.3), 0.1, randf_range(-0.3, 0.3)), Color("ff7a2e"), 1, 0.8, 0.12, Vector3.UP * 1.5, 0.45)
	if u.corrosion_stacks > 0:
		fx.sparks(c, Color("9b4dca"), 1, 0.8, 0.08, Vector3.ZERO, 0.4)
	if u.stun_until_ms > now:
		var t := battle.ms / 1000.0 * 5.0
		fx.sparks(a.top() + Vector3(cos(t) * 0.3, 0, sin(t) * 0.3), Color("ffe066"), 1, 0.2, 0.09, Vector3.ZERO, 0.3)
	if u.overload_stacks > 0:
		fx.sparks(c, Color("ffe14a"), 1, 1.6, 0.07, Vector3.ZERO, 0.25)
	if u.root_mode != &"":
		fx.rise(a.ground(), Color("7ccf5a"), 1, 0.7)
	if battle.overheat_pm() > 1000 and randf() < 0.3:
		fx.puff(c, Color("ffd2a0"), 1, 0.12, 0.2, 0.5)


# ---------------------------------------------------------------- Ereignisse

func _tone(u: Unit) -> Color:
	var el: Dictionary = u.weapon.element
	if el.has("element"):
		return _el_color(el.element)
	if u.faction == &"solaris":
		return Color("b8ef6a")
	return Color("ffc94a")


static func _el_color(el: StringName) -> Color:
	match el:
		&"fire": return Color("ff6a2a")
		&"electro": return Color("ffe14a")
		&"terra": return Color("d09a5a")
		&"chaos": return Color("b566ee")
	return Color("ffffff")


func _events() -> void:
	while _seen < battle.events.size():
		var e := battle.events[_seen]
		_seen += 1
		_event(e)


func _event(e: Dictionary) -> void:
	match e.t:
		&"fire":
			_on_fire(e)
		&"hit":
			_on_hit(e)
		&"ability":
			_on_ability(e)
		&"status":
			_add_sum(e.target, e.amount, "status", Color("ff8a4a") if e.kind in [&"burnout", &"meltdown"] else (Color("e8cf3a") if e.kind == &"overload" else Color("c98be0")))
		&"element":
			_on_element(e)
		&"chain":
			var last := actor(e.attacker)
			var col := _el_color(e.element)
			for id: int in e.targets:
				var t := actor(id)
				if t == null:
					continue
				var a: Vector3 = last.rig.muzzle_point() if last.id == e.attacker else last.center()
				fx.lightning(a, t.center(), col, 0.07, 0.34)
				fx.sparks(t.center(), col, 6, 3.4)
				last = t
			_sound("zap")
		&"bolt":
			# Der Blitz schlägt beim ersten ein und springt dann von einem zum nächsten
			var last: Vector3 = Vector3.ZERO
			for id: int in e.targets:
				var t := actor(id)
				if t == null:
					continue
				fx.lightning(t.center() + Vector3(0, 3.2, 0) if id == e.targets[0] else last, t.center(), Color("ffe14a"), 0.07, 0.34)
				last = t.center()
		&"jump":
			var a := actor(e.from)
			var b := actor(e.to)
			if a and b:
				fx.lightning(a.center(), b.center(), Color("c98be0"), 0.04, 0.25)
		&"repair":
			_add_sum(e.target, e.amount, "heal", Color("8df0a0"))
			var t := actor(e.target)
			_link(actor(e.source), t, Color("8df0a0"))
			if t and randf() < 0.5:
				fx.rise(t.ground(), Color("8df0a0"), 2, 0.4)
		&"shield":
			var t := actor(e.target)
			if t and e.ms > 0 and e.amount >= 8:
				_add_sum(e.target, e.amount, "shield", Color("9fecff"))
				_link(actor(e.source), t, Color("7fe6ff"))
				t.rig.flash(Color("9ff0ff"), 0.6)
				if e.amount >= 40:
					fx.bubble(t.center(), t.rig.model.height * t.scale * 0.62, Color("7fe6ff"))
		&"push":
			var t := actor(e.target)
			if t:
				fx.puff(t.ground() + Vector3(0, 0.15, 0), Color("e6dcc6"), 4, 0.20, 0.9)
				_shake = maxf(_shake, 0.5)
		&"pull":
			var a := actor(e.source)
			var t := actor(e.target)
			if a and t:
				a.hook = e.target
				_impact(a, t, 0.6, SHOT[a.side])
		&"hold":
			_say(e.target, "Fähigkeit blockiert", UnitOverlay.LOCKED, 16)
		&"pounce":
			var a := actor(e.source)
			if a:
				fx.puff(a.ground() + Vector3(0, 0.15, 0), Color("ffd9a0"), 4, 0.2)
		&"bud":
			var p := to_world(e.x, e.y)
			var o := actor(e.owner)
			var c := Color("e07ae0") if o and o.def.id == "distolio" else Color("ffb0c8")
			if e.burst:
				fx.star(Vector3(p.x, 0.4, p.y), c, 0.8, 0.18)
				fx.burst(Vector3(p.x, 0.3, p.y), 1.2, c, 12)
			else:
				fx.zone(Vector3(p.x, 0, p.y), 0.5, c, 1.0)
		&"redirect":
			var a := actor(e.from)
			var b := actor(e.to)
			if a and b and randf() < 0.5:
				fx.beam(a.center(), b.center(), Color("a8e07a"), 0.03, 0.2, 0.2)
		&"broken":
			pass
		&"stagger":
			var t := actor(e.target)
			if t:
				# Beben: Brocken spritzen rund um die Füße hoch
				fx.sparks(t.ground() + Vector3(0, 0.15, 0), _el_color(&"terra"), 16, 5.0, 0.17, Vector3.UP * 0.6, 0.5)
				fx.puff(t.ground() + Vector3(0, 0.15, 0), Color("d8c09a"), 5, 0.24, 1.2)
				_shake = maxf(_shake, 0.8)
		&"purge":
			_say(e.target, "Verstärkung weg", Color("e0b0ff"), 16)
		&"second_wind":
			var t := actor(e.unit)
			if t:
				_say(e.unit, "Zweite Luft!", Color("8df0a0"), 19)
				fx.bubble(t.center(), t.rig.model.height * t.scale * 0.65, Color("8df0a0"), 0.7)
				fx.rise(t.ground(), Color("8df0a0"), 10, 0.5)
		&"trait":
			pass
		&"edge":
			var mine: bool = e.side == 0
			banner.emit("%s schlägt %s" % [PlanData.FORMATION[e.formation].name, PlanData.FORMATION[e.against].name],
				"Deine Aufstellung ist im Vorteil" if mine else "Der Gegner ist im Vorteil", UI.PLAYER if mine else UI.ENEMY_INK)
		&"tactic":
			banner.emit("Taktik: " + PlanData.TACTIC[e.tactic].name, PlanData.TACTIC[e.tactic].text, UI.PLAYER if e.side == 0 else UI.ENEMY_INK)
			for a in actors:
				if a.side == e.side and a.unit.alive and a.unit.reserve_wave <= 0:
					a.rig.flash(SHOT[a.side], 0.9)
					fx.rise(a.ground(), SHOT[a.side].lightened(0.3), 5, 0.4)
		&"volley":
			banner.emit("Salve!", "%d Fähigkeiten auf einmal" % e.count, UI.PLAYER if e.side == 0 else UI.ENEMY_INK)
			_shake = maxf(_shake, 0.4)
		&"flank":
			_say(e.unit, "Im Rücken!", Color("ffe9a0"), 18)
		&"overheat":
			banner.emit("Überhitzung", "Alle machen immer mehr Schaden", UI.DANGER)
		&"wave_break":
			# next zählt ab 0, die erste Welle ist also 0
			banner.emit("Welle %d von %d" % [e.next + 1, e.total], "Gleich geht es weiter", UI.INK)
		&"wave":
			for a in actors:
				if a.unit.alive and not a.rig.visible and not a.gone:
					a.rig.visible = true
					a.ring.visible = true
					a.goal = to_world(a.unit.x, a.unit.y)
					a.from = a.goal
					a.pos = a.goal
					fx.puff(a.ground() + Vector3(0, 0.3, 0), Color.WHITE, 5, 0.3)
		&"capsule":
			_on_capsule(e)
		&"capsule_end":
			_on_capsule_end(e)
		&"death":
			var t := actor(e.unit)
			if t:
				fx.sparks(t.center(), Color("ffe0a0"), 14, 4.2, 0.10)
				fx.puff(t.center(), Color("8a8fa0"), 4, 0.26)
				if not t.unit.is_drone:
					_shake = maxf(_shake, 0.7)
					_sound("down")


func _on_fire(e: Dictionary) -> void:
	var a := actor(e.attacker)
	var t := actor(e.target)
	if a == null or t == null:
		return
	var s := a.rig.state
	var w := a.unit.weapon
	s.fire = 0.0
	a.mark = e.target
	a.last_action = battle.ms / 1000.0
	var from := a.rig.muzzle_point()
	var dir := (t.center() - from).normalized()
	var fly: float = (e.impact_ms - e.ms) / 1000.0
	if e.heal:
		fx.star(from, Color("8df0a0"), 0.26)
		fx.shot(from, t.center, maxf(0.12, fly), Color("6fe08a"), 0.14, 0.5, func(p: Vector3) -> void: fx.star(p, Color("8df0a0"), 0.34))
		return
	var kind: StringName = &"zap" if a.def.id == "flare" else w.delivery
	var look: Array = SHOTS.get(kind, SHOTS[&"bolt"])
	var col := GOLD if e.perfect else SHOT[a.side]
	var big := 1.45 if e.perfect else 1.0
	match kind:
		&"melee":
			_sound("hit_heavy" if a.unit.def.radius > 600 else "hit", randf_range(0.92, 1.08))
			return
		&"laser":
			# Erst glüht die Mündung, dann schneidet der Strahl durch die ganze Linie: genau dann, wenn er trifft
			s.fire = -fly
			fx.after(fly, func() -> void: _laser(a, t, col, look, big))
			return
		&"beam":
			if e.perfect:
				fx.star(t.center(), GOLD, 0.7, 0.16)
			_sound("laser", randf_range(1.25, 1.35), -12.0)
			return
		&"mortar":
			fx.shot(from, t.ground, maxf(0.2, fly), col, look[1] * big, 2.0, func(p: Vector3) -> void:
				fx.star(p + Vector3(0, 0.3, 0), col, look[3] * big, 0.16)
				fx.burst(p + Vector3(0, 0.2, 0), w.shape.get("radius", 800) / 1000.0, _tone(a.unit), 10)
				fx.puff(p + Vector3(0, 0.2, 0), _tone(a.unit).lightened(0.4), 3, 0.28)
				_sound("pop"), look[0])
		&"bullet":
			fx.shot(from, t.center, maxf(0.07, fly), col, look[1] * big, 0.0, Callable(), look[0])
			fx.puff(from + dir * 0.15, Color("fff2d8"), 2, 0.16, 0.3, 0.3)
			_sound("shot", randf_range(0.95, 1.05))
		_:
			fx.shot(from, t.center, maxf(0.07, fly), col, look[1] * big, 0.12, Callable(), look[0], kind == &"zap")
			_sound("pew", randf_range(0.92, 1.12), -5.0)
	# Mündungsfeuer: Man sieht, wer schießt
	fx.star(from + dir * 0.10, col, look[2] * big, 0.11)
	fx.sparks(from, Color("ffe9a8") if kind == &"bullet" else _tone(a.unit), 3, 2.6, 0.08, dir)


func _laser(a: Actor, t: Actor, col: Color, look: Array, big: float) -> void:
	if not a.unit.alive or not a.shown():
		return
	var from := a.rig.muzzle_point()
	fx.beam(from, _beyond(from, t.center(), a.unit.w_range), col, look[1] * big, 0.24)
	fx.star(from, col, look[2] * big, 0.14)
	_sound("laser", randf_range(0.95, 1.05))


## Einschlag: Stern und Funken an der Seite, von der es kommt. Das Ziel ruckt weg.
func _impact(a: Actor, t: Actor, size: float, col: Color) -> void:
	var d := t.center() - a.center()
	d.y = 0.0
	d = d.normalized() if d.length() > 0.01 else Vector3.FORWARD
	var p := t.center() - d * float(t.def.radius) / 1000.0 * 0.75 + Vector3(0, 0.12, 0)
	fx.star(p, col, size, 0.13)
	fx.sparks(p, _tone(a.unit).lerp(Color.WHITE, 0.3), 3 if size < 0.5 else 7, 3.4, 0.09, d)
	var s := t.rig.state
	s.hurt_dir = atan2(d.x, d.z) - t.yaw
	s.hurt_size = clampf(size * 2.0, 0.6, 2.0)


## Wer hilft wem? Kurze Linie vom Helfer zum Verbündeten, aber nur bei Fähigkeiten, nicht bei jedem Tropfen
func _link(from: Actor, to: Actor, col: Color) -> void:
	if from == null or to == null or from == to or battle.ms - from.cast_ms > 700 or battle.ms - to.words.get("link", -9999) < 500:
		return
	to.words.link = battle.ms
	fx.beam(from.center(), to.center(), col, 0.05, 0.45, 0.6)


static func _beyond(a: Vector3, b: Vector3, reach: int) -> Vector3:
	var d := b - a
	d.y *= 0.4
	return a + d.normalized() * maxf(d.length() + 0.4, reach / 1000.0)


func _on_hit(e: Dictionary) -> void:
	var a := actor(e.attacker)
	var t := actor(e.target)
	if t == null:
		return
	var total: int = e.shield + e.hp
	if total <= 0:
		return
	t.rig.state.hurt = 0.0 if t.rig.state.hurt > 0.12 else t.rig.state.hurt
	t.rig.flash(Color("bff4ff") if e.shield > e.hp else Color.WHITE, 0.7 if e.perfect or not e.basic else 0.45)
	if a and (e.basic or e.perfect):
		var look: Array = SHOTS.get(&"zap" if a.def.id == "flare" else a.unit.weapon.delivery, SHOTS[&"bolt"])
		if look[0] != "ball" or a.def.id == "flare":
			_impact(a, t, look[3] * (1.7 if e.perfect else 1.0), GOLD if e.perfect else SHOT[a.side])
	# Gewöhnliche Treffer sieht man an Leiste und Zucken. Zahlen gibt es nur für das, was zählt: Fähigkeiten und Volltreffer.
	if e.perfect:
		_add_sum(e.target, total, "crit", Color("ffd23a"))
		fx.sparks(t.center(), Color("ffe58a"), 9, 5.0, 0.11)
		_shake = maxf(_shake, 0.4)
		_sound("crit")
	elif not e.basic:
		_add_sum(e.target, total, "hit", Color.WHITE if t.side == 1 else Color("ffc2b5"))
		if a:
			_impact(a, t, 0.62, SHOT[a.side])


func _on_element(e: Dictionary) -> void:
	var t := actor(e.target)
	if t == null:
		return
	var col := _el_color(e.element)
	t.pops[e.element] = 0.45
	fx.star(t.center() + Vector3(0, 0.15, 0), col, 0.95, 0.22)
	fx.burst(t.center(), t.def.radius / 1000.0 * 1.9, col, 10, 0.12)
	var o := actor(e.owner)
	# Das Wort lernt man an den ersten Malen, danach reicht das platzende Sechseck. Die Schwächen des Chaos wechseln, sie rufen immer.
	var key := "%s%d" % [e.element, t.side]
	_shouts[key] = _shouts.get(key, 0) + 1
	if (_shouts[key] <= 3 or e.element == &"chaos") and battle.ms - t.words.get(e.element, -9999) > 2600:
		t.words[e.element] = battle.ms
		floating.emit(t.top(), ElementData.shout(e.element, t.unit.chaos_step - 1), col.lerp(Color.WHITE, 0.25), 17, "info")
	if o and o.side == 0:
		_sound("proc_" + String(e.element))


func _on_ability(e: Dictionary) -> void:
	var a := actor(e.unit)
	if a == null:
		return
	var u := a.unit
	var ab := u.ability
	var s := a.rig.state
	s.ability = 0.0
	s.ability_kind = e.kind
	s.ability_len = clampf(ab.get("duration_ms", ab.get("anim_ms", 700)) / 1000.0, 0.45, 3.0) if e.kind in [&"beam", &"fan_beam", &"root_down"] else clampf(ab.get("anim_ms", 700) / 1000.0, 0.45, 1.0)
	a.last_action = battle.ms / 1000.0
	a.cast_ms = battle.ms
	a.count_at_cast = u.attack_count
	var col := SHOT[a.side]
	var spark := _tone(u)
	if not u.is_drone and not a.called:
		called.emit(a, ab.name)
	a.called = false
	a.glow = 1.0
	var g := a.ground()
	var r: float = ab.get("radius", 0) / 1000.0
	var t := actor(u.target_id)
	var mouth := a.rig.muzzle_point()
	match e.kind:
		&"spin_attack":
			fx.burst(a.center(), r, spark, 14)
			_shake = maxf(_shake, 0.35)
			_sound("spin")
		&"punch_push", &"strike_vulnerable", &"stun_strike":
			if t:
				_impact(a, t, 0.95, GOLD)
				fx.puff(t.center(), Color("fff0d0"), 4, 0.24, 1.0)
			_shake = maxf(_shake, 0.5)
			_sound("slam")
		&"next_attack_perfect":
			fx.star(mouth, GOLD, 0.8, 0.3)
			fx.rise(g, Color("ffe58a"), 6, 0.4)
			_sound("charge")
		&"beam":
			fx.star(mouth, col, 0.8, 0.25)
			_sound("beam")
		&"seal_shield", &"self_shield":
			fx.star(mouth, Color("7fe6ff"), 0.5, 0.2)
			_sound("shield")
		&"lockout", &"infest":
			if t:
				fx.lightning(mouth, t.center(), col, 0.08, 0.45)
				fx.sparks(t.center(), Color("ff6a4a") if e.kind == &"lockout" else Color("c06ae0"), 10, 3.6, 0.11)
			_sound("jam")
		&"root_down":
			fx.burst(a.center(), ab.taunt_radius / 1000.0, spark, 14)
			fx.puff(g + Vector3(0, 0.15, 0), Color("c9b48c"), 5, 0.24, 1.2)
			_sound("root")
		&"reel_in":
			_sound("whip")
		&"focal_point":
			fx.star(mouth, GOLD, 0.9, 0.3)
			fx.rise(g, Color("ffe58a"), 8, 0.5)
			_sound("charge")
		&"sowing", &"burst_heal":
			var p := _heal_spot(u)
			if e.kind == &"sowing":
				# Ein Beet, das wirklich am Boden liegt: Wer darauf steht, wird repariert
				fx.zone(p, r, col, ab.duration_ms / 1000.0)
			fx.star(mouth, Color("8df0a0"), 0.5, 0.2)
			fx.shot(mouth, func() -> Vector3: return p, 0.28, Color("6fe08a"), 0.20, 1.6, func(q: Vector3) -> void: fx.burst(q + Vector3(0, 0.2, 0), r, Color("8df0a0"), 16), "ball")
			for i in 3:
				fx.rise(p, Color("a6f27c"), 5, r * 0.7)
			_sound("heal")
		&"pulsate":
			# Blütenstaub fliegt bis zu jedem, den es stärkt
			fx.burst(a.top(), minf(r, 3.5), Color("ffb0cc"), 22, 0.13, 0.6)
			for o in actors:
				if o != a and o.side == a.side and o.unit.alive and o.shown() and o.pos.distance_to(a.pos) <= r:
					fx.shot(mouth, o.center, 0.35, Color("ff9cc0"), 0.12, 0.9, func(q: Vector3) -> void: fx.star(q, Color("ffc0d8"), 0.5, 0.2), "ball")
			_sound("bloom")
		_:
			fx.star(mouth, col, 0.6, 0.2)
			_sound("charge")


func _heal_spot(u: Unit) -> Vector3:
	for z in battle.zones:
		if z.get("owner", -1) == u.id or z.get("owner_id", -1) == u.id:
			var p := to_world(z.x, z.y)
			return Vector3(p.x, 0, p.y)
	var best := actor(u.id)
	for a in actors:
		if a.side == best.side and a.unit.alive and a.unit.hp_pm() < best.unit.hp_pm():
			best = a
	return best.ground()


## Was über längere Zeit läuft: jedes Bild neu an der Figur
func _hold_channels() -> void:
	if battle == null or not running:
		return
	for a in actors:
		var u := a.unit
		if u == null or not u.alive:
			continue
		if u.root_mode != &"":
			# Dornenschild: Dornen kreisen um den Stamm, solange er verwurzelt ist
			fx.hold_thorns("d%d" % a.id, a.center(), a.def.radius / 1000.0 * 1.55, Color("8fd05a"))
		if u.channel_end_ms <= battle.ms:
			continue
		var dir := Vector2(u.channel_dx, -u.channel_dy).normalized()
		var d3 := Vector3(dir.x, 0, dir.y)
		var from := a.rig.muzzle_point()
		var col := SHOT[a.side]
		if u.ability.kind == &"beam":
			# Der Strahl reicht bis zum Rand der Kampffläche
			var far := minf((signf(dir.x) * arena.w / 2000.0 - a.pos.x) / dir.x if absf(dir.x) > 0.01 else 99.0, (signf(dir.y) * arena.h / 2000.0 - a.pos.y) / dir.y if absf(dir.y) > 0.01 else 99.0) + 0.4
			var end := Vector3(a.pos.x, 0.35, a.pos.y) + d3 * far
			fx.hold_beam("b%d" % a.id, from, end, col, 0.16)
			if randf() < 0.5:
				fx.sparks(end, col, 2, 3.0, 0.10)
			fx.hold_glow("g%d" % a.id, from, col, 0.55)
			if randf() < 0.6:
				fx.sparks(from.lerp(end, randf()), _tone(u), 2, 2.4, 0.10)


# ---------------------------------------------------------------- Kapsel

func _on_capsule(e: Dictionary) -> void:
	var t := actor(e.unit)
	if t == null:
		return
	var from := Vector3(0, 1.0, arena.h / 2000.0 + 3.0)
	fx.shot(from, t.center, 0.30, Color.WHITE, 1.0, 2.2, func(p: Vector3) -> void:
		fx.star(p, Color("8fe6ff"), 1.1, 0.25)
		fx.sparks(p, Color("bff4ff"), 14, 4.0, 0.1)
		_sound("capsule_hit"), "capsule")
	_sound("throw")
	var c := land.single(&"capsule", 0, 0, {y = 0.0, shadow = true})
	c.get_parent().remove_child(c)
	add_child(c)
	c.position = Vector3(t.pos.x, 0.7, t.pos.y)
	c.scale = Vector3.ONE * 1.25
	c.visible = false
	t.capsule = c
	t.capsule_t = 0.0
	t.goal = to_world(t.unit.x, t.unit.y)


func _on_capsule_end(e: Dictionary) -> void:
	var t := actor(e.unit)
	if t == null:
		return
	var p := t.ground() + Vector3(0, 0.4, 0)
	if e.success:
		fx.star(p, GOLD, 1.5, 0.35)
		fx.burst(p, 1.6, GOLD, 20, 0.13, 0.5)
		fx.sparks(p, Color("ffe58a"), 26, 5.5, 0.12)
		fx.rise(t.ground(), Color("fff0b0"), 12, 0.6)
		floating.emit(p + Vector3(0, 0.8, 0), "Gefangen!", Color("ffd23a"), 30, "big")
		t.gone = true
		t.rig.visible = false
		t.ring.visible = false
		if t.capsule and is_instance_valid(t.capsule):
			t.capsule.rotation = Vector3(0, 0.3, 0)
		_sound("caught")
	else:
		fx.sparks(p, Color("8fe6ff"), 18, 5.0, 0.11)
		fx.puff(p, Color.WHITE, 6, 0.3)
		floating.emit(p + Vector3(0, 0.8, 0), "Ausgebrochen!", Color("ffb08a"), 24, "big")
		if t.capsule and is_instance_valid(t.capsule):
			t.capsule.queue_free()
		t.capsule = null
		t.capsule_t = -1.0
		t.fade = 1.0
		t.rig.visible = true
		t.ring.visible = true
		_sound("escape")


# ---------------------------------------------------------------- Zahlen

func _say(id: int, text: String, col: Color, size: int) -> void:
	var a := actor(id)
	if a:
		floating.emit(a.top(), text, col, size, "info")


## Treffer, die zusammengehören, werden eine Zahl: so lange wird je Art gesammelt (ms)
const SUM_MS := {"hit": 250, "crit": 100, "heal": 1000, "shield": 700, "status": 1200}


func _add_sum(id: int, amount: int, kind: String, col: Color) -> void:
	var key := "%d/%s" % [id, kind]
	if not _sums.has(key):
		_sums[key] = {id = id, amount = 0, kind = kind, col = col, at = battle.ms}
	_sums[key].amount += amount


func _flush_sums(all: bool) -> void:
	for key: String in _sums.keys():
		var s: Dictionary = _sums[key]
		var wait: int = SUM_MS[s.kind]
		if not all and battle.ms - s.at < wait:
			continue
		_sums.erase(key)
		var a := actor(s.id)
		if a == null or s.amount <= 0 or a.gone:
			continue
		var share: float = s.amount / float(a.unit.max_hp + a.unit.max_sp)
		match s.kind:
			"hit", "crit":
				# Große Wirkung, große Zahl
				if share > 0.012:
					floating.emit(a.top(), str(s.amount), s.col, int(lerpf(19.0, 30.0, clampf(share / 0.22, 0.0, 1.0))), "big")
			"heal", "shield":
				if share > 0.03:
					floating.emit(a.top(), "+%d" % s.amount, s.col, 17, s.kind)
			"status":
				if share > 0.012:
					floating.emit(a.top(), str(s.amount), s.col, 15, "dmg")

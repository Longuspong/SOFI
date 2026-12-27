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
## Schüsse, Hiebe und Wirkflächen tragen die Farbe ihres Teams (Nutzer, 27.12.2026: „schlecht lesbar, wer was macht“).
## Das Element sieht man an Funken, Ladung und Auslösung.
const SHOT: Array[Color] = [Color("4c90ff"), Color("ff8f1f")]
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
	var m: ShaderMaterial = a.ring.material_override
	m.set_shader_parameter("yaw", a.yaw)
	m.set_shader_parameter("glow", a.glow)
	m.set_shader_parameter("charge", battle.pulse_fraction_pm(a.unit) / 1000.0 if a.unit and running and a.unit.pulse_max > 0 and not a.unit.is_drone else -1.0)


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
		else:
			s.windup = move_toward(s.windup, 0.0, dt * 9.0)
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
					fx.wave(t.ground(), t.def.radius / 1000.0 * 1.5, Color("4fd0ee"), 0.4, 0.15)
		&"push":
			var t := actor(e.target)
			if t:
				fx.puff(t.ground() + Vector3(0, 0.15, 0), Color("e6dcc6"), 4, 0.20, 0.9)
				_shake = maxf(_shake, 0.5)
		&"pull":
			var a := actor(e.source)
			var t := actor(e.target)
			if a and t:
				fx.beam(a.rig.muzzle_point(), t.center(), Color("5fbf5a"), 0.07, 0.45, 0.2)
		&"pounce":
			var a := actor(e.source)
			if a:
				fx.puff(a.ground() + Vector3(0, 0.15, 0), Color("ffd9a0"), 4, 0.2)
		&"bud":
			var p := to_world(e.x, e.y)
			var o := actor(e.owner)
			var c := Color("e07ae0") if o and o.def.id == "distolio" else Color("ffb0c8")
			if e.burst:
				fx.wave(Vector3(p.x, 0, p.y), 1.2, c, 0.4, 0.3)
				fx.sparks(Vector3(p.x, 0.3, p.y), c, 10, 3.0)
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
				fx.wave(t.ground(), 1.4, _el_color(&"terra"), 0.45, 0.25)
				fx.sparks(t.ground() + Vector3(0, 0.2, 0), _el_color(&"terra"), 12, 4.0, 0.12)
				_shake = maxf(_shake, 0.8)
		&"purge":
			_say(e.target, "Verstärkung weg", Color("e0b0ff"), 16)
		&"second_wind":
			var t := actor(e.unit)
			if t:
				_say(e.unit, "Zweite Luft!", Color("8df0a0"), 19)
				fx.wave(t.ground(), 1.4, Color("8df0a0"), 0.5)
		&"trait":
			pass
		&"edge":
			var mine: bool = e.side == 0
			banner.emit("%s schlägt %s" % [PlanData.FORMATION[e.formation].name, PlanData.FORMATION[e.against].name],
				"Deine Aufstellung ist im Vorteil" if mine else "Der Gegner ist im Vorteil", UI.PLAYER if mine else UI.ENEMY_INK)
		&"tactic":
			banner.emit("Taktik: " + PlanData.TACTIC[e.tactic].name, PlanData.TACTIC[e.tactic].text, UI.PLAYER if e.side == 0 else UI.ENEMY_INK)
			for a in actors:
				if a.side == e.side and a.unit.alive:
					fx.wave(a.ground(), 0.9, PLAYER if e.side == 0 else ENEMY, 0.4, 0.2)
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
	s.fire = 0.0
	s.hand = -s.hand
	a.last_action = battle.ms / 1000.0
	var col := SHOT[a.side]
	var from := a.rig.muzzle_point()
	var wait := maxf(0.0, (e.impact_ms - battle.ms) / 1000.0)
	if e.heal:
		fx.shot(from, t.center, maxf(0.12, wait), Color("8df0a0"), 0.13, 0.5)
		return
	var big: float = 1.5 if e.perfect else 1.0
	match a.unit.weapon.delivery:
		&"melee":
			var d := (t.center() - a.center()).normalized()
			var p: Vector3 = t.center() - d * float(t.def.radius) / 1000.0 * 0.8
			# Hieb: kurzer Kegel am Boden, vom Angreifer zum Ziel
			fx.cone(a.ground(), atan2(d.x, d.z), a.pos.distance_to(t.pos) + 0.15, 0.62, Color(col, 0.85), 0.20)
			fx.sparks(p, _tone(a.unit).lerp(Color.WHITE, 0.3), 4, 3.2 * big, 0.085, d)
			if a.def.id == "tendril":
				fx.beam(from, t.center(), Color("5fbf5a"), 0.05, 0.16, 0.15)
			_sound("hit_heavy" if a.unit.def.radius > 600 else "hit", randf_range(0.92, 1.08))
		&"bullet":
			fx.beam(from, t.center(), col, 0.055 * big, 0.20)
			fx.sparks(from, Color("ffe9a8"), 3, 2.4, 0.08, (t.center() - from).normalized())
			_sound("shot", randf_range(0.95, 1.05))
		&"laser":
			fx.beam(from, _beyond(from, t.center(), a.unit.w_range), col, 0.055 * big, 0.22)
			_sound("laser", randf_range(0.95, 1.05))
		&"beam":
			fx.beam(from, t.center(), col, 0.075 * big, 0.28)
			fx.sparks(t.center(), _tone(a.unit), 2, 2.0, 0.07)
		&"mortar":
			fx.shot(from, t.ground, maxf(0.2, wait), col, 0.17, 2.0, func(p: Vector3) -> void:
				fx.wave(p, a.unit.weapon.shape.get("radius", 800) / 1000.0, col, 0.35, 0.22)
				fx.sparks(p + Vector3(0, 0.2, 0), _tone(a.unit).lerp(Color.WHITE, 0.3), 5, 3.0)
				_sound("pop"))
		_:
			fx.shot(from, t.center, maxf(0.05, wait), col, 0.12 * big, 0.12)
			_sound("pew", randf_range(0.92, 1.12), -5.0)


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
	# Gewöhnliche Treffer sieht man an Leiste und Zucken. Zahlen gibt es nur für das, was zählt: Fähigkeiten und Volltreffer.
	if e.perfect:
		_add_sum(e.target, total, "crit", Color("ffd23a"))
		fx.sparks(t.center(), Color("ffe58a"), 9, 5.0, 0.11)
		_shake = maxf(_shake, 0.4)
		_sound("crit")
	elif not e.basic:
		_add_sum(e.target, total, "hit", Color.WHITE if t.side == 1 else Color("ffc2b5"))
		fx.sparks(t.center(), _tone(a.unit) if a else Color.WHITE, 5, 4.0, 0.09)
	elif a and a.unit.weapon.delivery == &"bolt":
		fx.sparks(t.center(), _tone(a.unit), 2, 2.2, 0.07)


func _on_element(e: Dictionary) -> void:
	var t := actor(e.target)
	if t == null:
		return
	var col := _el_color(e.element)
	t.pops[e.element] = 0.45
	fx.sparks(t.center(), col, 9, 4.0, 0.11)
	fx.wave(t.ground(), t.def.radius / 1000.0 * 1.9, col, 0.4, 0.30)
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
	var col := SHOT[a.side]
	var spark := _tone(u)
	if not u.is_drone and not a.called:
		called.emit(a, ab.name)
	a.called = false
	a.glow = 1.0
	var g := a.ground()
	var r: float = ab.get("radius", 0) / 1000.0
	var t := actor(u.target_id)
	match e.kind:
		&"wrecking_spin", &"spin_attack", &"spin_vulnerable", &"blade_spin", &"thorn_whip":
			fx.wave(g, r, col, 0.50, 0.34)
			fx.sparks(g + Vector3(0, 0.4, 0), spark, 10, 5.5, 0.10)
			_shake = maxf(_shake, 0.35)
			_sound("spin")
		&"punch_push", &"strike_vulnerable", &"stun_strike":
			if t:
				var d := (t.center() - a.center()).normalized()
				fx.sparks(t.center(), Color("fff0c0"), 10, 5.5, 0.12, d)
				fx.cone(g, atan2(d.x, d.z), a.pos.distance_to(t.pos) + 0.5, 0.8, col, 0.40)
				fx.wave(t.ground(), 1.0, col, 0.45, 0.32)
			_shake = maxf(_shake, 0.5)
			_sound("slam")
		&"next_attack_perfect":
			fx.wave(g, 0.8, Color("ffd23a"), 0.6, 0.2)
			fx.rise(g, Color("ffe58a"), 6, 0.4)
			_sound("charge")
		&"scatter_fire":
			fx.cone(g, a.yaw, u.w_range / 1000.0, 1.6, Color(col, 0.8), 0.5)
			_sound("charge")
		&"beam", &"fan_beam":
			fx.wave(g, 0.9, col, 0.4, 0.3)
			_sound("beam")
		&"seal_shield", &"self_shield":
			fx.wave(g, 0.8, Color("4fd0ee"), 0.4)
			_sound("shield")
		&"spark_screen":
			fx.wave(g, r, col, 0.6, 0.24)
			_sound("shield")
		&"radio_silence", &"mildew":
			var p: Vector3 = t.ground() if t else g
			if t:
				fx.beam(a.rig.muzzle_point(), t.center(), col, 0.07, 0.40)
			fx.wave(p, r, col, 0.65, 0.34)
			fx.sparks(p + Vector3(0, 0.3, 0), Color("c06ae0") if e.kind == &"mildew" else Color("ff6a4a"), 10, 3.5, 0.10)
			_sound("jam")
		&"lockout", &"infest", &"wither":
			if t:
				fx.lightning(a.rig.muzzle_point(), t.center(), col, 0.08, 0.45)
				fx.wave(t.ground(), 1.0, col, 0.5, 0.34)
				fx.sparks(t.center(), Color("ff6a4a") if e.kind == &"lockout" else Color("c06ae0"), 8, 3.2, 0.10)
			_sound("jam")
		&"root_down":
			fx.zone(g, ab.taunt_radius / 1000.0, col, ab.duration_ms / 1000.0)
			fx.wave(g, ab.taunt_radius / 1000.0, col, 0.5, 0.25)
			_sound("root")
		&"reel_in":
			fx.wave(g, 0.9, col, 0.4)
			_sound("whip")
		&"focal_point":
			fx.wave(g, 1.0, Color("ffd23a"), 0.6, 0.3)
			fx.rise(g, Color("ffe58a"), 8, 0.5)
			_sound("charge")
		&"sun_strike":
			if t:
				fx.beam(a.rig.muzzle_point(), t.center(), col, 0.24, 0.5)
				fx.beam(t.center() + Vector3(0, 7, 0), t.center(), Color("ffd23a"), 0.16, 0.45)
				fx.wave(t.ground(), 1.3, col, 0.55, 0.36)
			_shake = maxf(_shake, 0.6)
			_sound("slam")
		&"sowing", &"burst_heal":
			var p: Vector3 = _heal_spot(u)
			if e.kind == &"sowing":
				fx.zone(p, r, col, ab.duration_ms / 1000.0)
			else:
				fx.wave(p, r, col, 0.6, 0.35)
			fx.shot(a.rig.muzzle_point(), func() -> Vector3: return p, 0.28, Color("8df0a0"), 0.18, 1.6)
			for i in 3:
				fx.rise(p, Color("a6f27c"), 5, r * 0.7)
			_sound("heal")
		&"pulsate":
			fx.wave(g, r, col, 0.8, 0.22)
			fx.rise(g, Color("ffc0d8"), 8, 0.6)
			_sound("bloom")
		&"chain":
			_sound("charge")
		_:
			fx.wave(g, 0.9, col, 0.4)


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


## Kanalisierte Strahlen: jedes Bild neu von der Mündung aus
func _hold_channels() -> void:
	if battle == null or not running:
		return
	for a in actors:
		var u := a.unit
		if u == null or not u.alive or u.channel_end_ms <= battle.ms:
			continue
		var dir := Vector2(u.channel_dx, -u.channel_dy).normalized()
		var d3 := Vector3(dir.x, 0, dir.y)
		var from := a.rig.muzzle_point()
		var col := SHOT[a.side]
		if u.ability.kind == &"beam":
			fx.hold_mark("m%d" % a.id, 3, a.ground() + d3 * 6.5, atan2(dir.x, dir.y), Vector2(u.ability.width / 2000.0 * 1.7, 6.5), {radius = 1.0, fill = 0.22, thick = 0.07, color = Color(col, 0.7)})
			fx.hold_beam("b%d" % a.id, from, from + d3 * 13.0 + Vector3(0, -0.25, 0), col, 0.12)
			if randf() < 0.5:
				fx.sparks(from + d3 * randf_range(1.0, 9.0), _tone(u), 1, 2.0, 0.09)
		elif u.ability.kind == &"fan_beam":
			var r: float = u.ability.range / 1000.0
			fx.hold_mark("m%d" % a.id, 2, a.ground(), atan2(dir.x, dir.y), Vector2(r, r), {radius = r, fill = 0.26, thick = 0.07, angle = deg_to_rad(u.ability.angle_deg), color = Color(col, 0.85)})
			for i in 2:
				var an := randf_range(-0.7, 0.7)
				var d := d3.rotated(Vector3.UP, an)
				fx.puff(from + d * randf_range(0.6, 2.4), _tone(u).lerp(Color("ffd24a"), randf()), 1, 0.20, 0.6, 0.3)


# ---------------------------------------------------------------- Kapsel

func _on_capsule(e: Dictionary) -> void:
	var t := actor(e.unit)
	if t == null:
		return
	var from := Vector3(0, 1.0, arena.h / 2000.0 + 3.0)
	fx.shot(from, t.center, 0.30, Color.WHITE, 1.0, 2.2, func(p: Vector3) -> void:
		fx.wave(t.ground(), 1.1, Color("8fe6ff"), 0.45, 0.35)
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
		fx.wave(t.ground(), 1.6, Color("ffd23a"), 0.7, 0.35)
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

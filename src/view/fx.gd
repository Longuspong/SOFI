class_name Fx
extends Node3D
## Effekte für Kampf und Welt: Funken, Rauch, Strahlen, Blitze, Geschosse, Schlagspuren, Schildblasen, Bodenzeichen.
## Alles aus Vorräten, damit im Kampf nichts nachgeladen wird. Zeit läuft über advance(dt), also auch bei Pause und Tempo ×2.
## Schüsse und Schläge sieht man an der Figur, am Geschoss und am Einschlag, nie an Zeichen auf dem Boden (Nutzer, 28.12.2026).

const FX: Shader = preload("res://src/shader/fx.gdshader")
const MARK: Shader = preload("res://src/shader/mark.gdshader")
const STAR: Shader = preload("res://src/shader/star.gdshader")
const RIBBON: Shader = preload("res://src/shader/ribbon.gdshader")
const BUBBLE: Shader = preload("res://src/shader/bubble.gdshader")
const PROP: Shader = preload("res://src/shader/prop.gdshader")
const MAX_CHUNKS := 260
const MAX_PUFFS := 70
## So lange bleibt eine Schlagspur in der Luft stehen (s)
const TRAIL_S := 0.17
const VINE_PARTS := 7

static var _meshes := {}

## Teilchen: je Vorrat gleich lange Listen
class Swarm:
	extends RefCounted
	var mm := MultiMesh.new()
	var pos := PackedVector3Array()
	var vel := PackedVector3Array()
	var life := PackedFloat32Array()
	var full := PackedFloat32Array()
	var size := PackedFloat32Array()
	var grav := PackedFloat32Array()
	var spin := PackedFloat32Array()
	var next := 0
	var active := 0


var _chunks: Swarm
var _puffs: Swarm
var _streaks: Array[Dictionary] = []
var _shots: Array[Dictionary] = []
var _marks: Array[Dictionary] = []
var _free_streaks: Array[MeshInstance3D] = []
var _free_marks: Array[MeshInstance3D] = []
## Freie Körper je Form (Geschosse, Sterne, Dornen, Blasen)
var _free_bodies := {}
var _stars: Array[Dictionary] = []
var _bubbles: Array[Dictionary] = []
## Dauerhafte Dinge, die jedes Bild neu gesetzt werden: Schlüssel → {n: [Körper], t}
var _held := {}
## Schlagspuren: Schlüssel → {col, list: [[Zeit, innen, außen], …]}
var _trails := {}
var _ribbon: MeshInstance3D
## Was erst in ein paar Augenblicken passiert: {t, f}
var _due: Array[Dictionary] = []
var _warm: Array[MeshInstance3D] = []
var _warm_left := 0
var time := 0.0


func _init() -> void:
	_chunks = _swarm("chunk", MAX_CHUNKS)
	_puffs = _swarm("puff", MAX_PUFFS)
	_ribbon = MeshInstance3D.new()
	_ribbon.mesh = ImmediateMesh.new()
	var mat := ShaderMaterial.new()
	mat.shader = RIBBON
	_ribbon.material_override = mat
	_ribbon.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_ribbon.custom_aabb = AABB(Vector3(-200, -10, -200), Vector3(400, 40, 400))
	add_child(_ribbon)


## Jeden Effekt einmal winzig unter dem Boden zeichnen, solange noch geplant wird. Das Handy übersetzt einen Shader, wenn er zum
## ersten Mal gebraucht wird, und das hielt sonst mitten im Kampf das Bild an (die erste Schildblase: 0,3 s im Test).
func warm() -> void:
	for form: String in ["dart", "comet", "slug", "ball", "star", "bubble", "capsule", "tube"]:
		var mi := _take(form)
		mi.global_transform = Transform3D(Basis.from_scale(Vector3.ONE * 0.001), Vector3(0, -0.2, 0))
		_warm.append(mi)
	_warm_left = 4


func _step_warm() -> void:
	_warm_left -= 1
	if _warm_left <= 0:
		for mi in _warm:
			_give(mi)
		_warm.clear()


static func shape(name: String) -> Mesh:
	if _meshes.has(name):
		return _meshes[name]
	var m: Mesh
	match name:
		"quad":
			var a := []
			a.resize(Mesh.ARRAY_MAX)
			a[Mesh.ARRAY_VERTEX] = PackedVector3Array([Vector3(-1, 0, -1), Vector3(1, 0, -1), Vector3(1, 0, 1), Vector3(-1, 0, -1), Vector3(1, 0, 1), Vector3(-1, 0, 1)])
			var am := ArrayMesh.new()
			am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
			m = am
		"chunk":
			var b := BoxMesh.new()
			b.size = Vector3(1, 1, 1)
			m = b
		"puff":
			var s := SphereMesh.new()
			s.radius = 1.0
			s.height = 2.0
			s.radial_segments = 8
			s.rings = 4
			m = s
		"tube":
			# Achse z, Länge 1, Radius 1
			var c := CylinderMesh.new()
			c.top_radius = 1.0
			c.bottom_radius = 1.0
			c.height = 1.0
			c.radial_segments = 8
			c.rings = 0
			var arr := c.get_mesh_arrays()
			var v: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
			var n: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
			var r := Basis(Vector3.RIGHT, PI / 2)
			for i in v.size():
				v[i] = r * v[i]
				n[i] = r * n[i]
			arr[Mesh.ARRAY_VERTEX] = v
			arr[Mesh.ARRAY_NORMAL] = n
			var am := ArrayMesh.new()
			am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
			m = am
		# Geschosse: Spitze bei +z, der Schweif gehört zur Form
		"dart":
			m = _turned([Vector2(0.0, -1.6), Vector2(0.75, 0.2), Vector2(0.0, 1.0)])
		"comet":
			m = _turned([Vector2(0.0, -3.4), Vector2(0.52, -1.0), Vector2(0.95, -0.05), Vector2(0.74, 0.66), Vector2(0.0, 1.0)])
		"slug":
			m = _turned([Vector2(0.0, -7.5), Vector2(0.42, -2.6), Vector2(0.78, -0.7), Vector2(0.74, 0.7), Vector2(0.0, 1.9)])
		"ball":
			m = _turned([Vector2(0.0, -1.0), Vector2(0.72, -0.7), Vector2(1.0, 0.0), Vector2(0.72, 0.7), Vector2(0.0, 1.0)])
		"star":
			# Achtzackig, zeigt zur Kamera. uv.x läuft von der Mitte (0) zum Rand (1).
			var v := PackedVector3Array()
			var uv := PackedVector2Array()
			for i in 16:
				for q: int in [-1, i + 1, i]:
					var r: float = 0.0 if q < 0 else [1.0, 0.36, 0.70, 0.36][q % 4]
					v.append(Vector3(cos(TAU * q / 16.0), sin(TAU * q / 16.0), 0) * r)
					uv.append(Vector2(0.0 if q < 0 else 1.0, 0.0))
			var arr := []
			arr.resize(Mesh.ARRAY_MAX)
			arr[Mesh.ARRAY_VERTEX] = v
			arr[Mesh.ARRAY_TEX_UV] = uv
			var am := ArrayMesh.new()
			am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
			m = am
		"bubble":
			var s := SphereMesh.new()
			s.radius = 1.0
			s.height = 2.0
			s.radial_segments = 16
			s.rings = 8
			m = s
		"capsule":
			m = Props.mesh(&"capsule", 0, true)
	_meshes[name] = m
	return m


## Glatter Drehkörper um z. Profil: (Radius, z) von hinten nach vorn
static func _turned(profile: Array, n := 8) -> ArrayMesh:
	var v := PackedVector3Array()
	var nn := PackedVector3Array()
	var slope: Array[Vector2] = []
	for i in profile.size():
		var a: Vector2 = profile[maxi(0, i - 1)]
		var b: Vector2 = profile[mini(profile.size() - 1, i + 1)]
		slope.append(Vector2(b.y - a.y, a.x - b.x).normalized())
	for i in profile.size() - 1:
		for j in n:
			for q: Array in [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]:
				var an: float = TAU * q[1] / n
				var p: Vector2 = profile[q[0]]
				var g: Vector2 = slope[q[0]]
				v.append(Vector3(cos(an) * p.x, sin(an) * p.x, p.y))
				nn.append(Vector3(cos(an) * g.x, sin(an) * g.x, g.y).normalized())
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_NORMAL] = nn
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	return am


func _swarm(mesh_name: String, count: int) -> Swarm:
	var s := Swarm.new()
	s.mm.transform_format = MultiMesh.TRANSFORM_3D
	s.mm.use_colors = true
	s.mm.mesh = shape(mesh_name)
	s.mm.instance_count = count
	s.pos.resize(count)
	s.vel.resize(count)
	s.life.resize(count)
	s.full.resize(count)
	s.size.resize(count)
	s.grav.resize(count)
	s.spin.resize(count)
	var zero := Transform3D(Basis.from_scale(Vector3.ZERO), Vector3.ZERO)
	for i in count:
		s.mm.set_instance_transform(i, zero)
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = s.mm
	var mat := ShaderMaterial.new()
	mat.shader = FX
	mat.set_shader_parameter("instanced", true)
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.custom_aabb = AABB(Vector3(-200, -10, -200), Vector3(400, 40, 400))
	add_child(mi)
	return s


func _emit(s: Swarm, p: Vector3, v: Vector3, life: float, size: float, col: Color, grav := 0.0) -> void:
	var i := s.next
	s.next = (i + 1) % s.pos.size()
	s.pos[i] = p
	s.vel[i] = v
	s.life[i] = life
	s.full[i] = life
	s.size[i] = size
	s.grav[i] = grav
	s.spin[i] = randf_range(-9.0, 9.0)
	s.mm.set_instance_color(i, col)


## Funken in alle Richtungen (dir: bevorzugte Richtung)
func sparks(p: Vector3, col: Color, count := 6, speed := 3.2, size := 0.075, dir := Vector3.ZERO, life := 0.35) -> void:
	for i in count:
		var v := Vector3(randf_range(-1, 1), randf_range(0.1, 1.2), randf_range(-1, 1)).normalized() * speed * randf_range(0.5, 1.1) + dir * speed * 0.7
		_emit(_chunks, p, v, life * randf_range(0.7, 1.3), size * randf_range(0.6, 1.3), col if i % 3 != 0 else col.lerp(Color.WHITE, 0.55), 9.0)


func puff(p: Vector3, col: Color, count := 3, size := 0.22, spread := 0.5, life := 0.5) -> void:
	for i in count:
		var v := Vector3(randf_range(-1, 1) * spread, randf_range(0.3, 0.9), randf_range(-1, 1) * spread)
		_emit(_puffs, p + v * 0.15, v, life * randf_range(0.8, 1.3), size * randf_range(0.6, 1.2), col, -0.4)


## aufsteigende Kreuzchen/Funken (Reparatur, Verstärkung)
func rise(p: Vector3, col: Color, count := 4, radius := 0.4) -> void:
	for i in count:
		var a := randf() * TAU
		_emit(_chunks, p + Vector3(cos(a) * radius, randf() * 0.3, sin(a) * radius), Vector3(0, randf_range(1.0, 2.0), 0), randf_range(0.5, 0.8), 0.075, col, 0.0)


func _step_swarm(s: Swarm, dt: float) -> void:
	for i in s.pos.size():
		var l := s.life[i]
		if l <= 0.0:
			continue
		l -= dt
		s.life[i] = l
		if l <= 0.0:
			s.mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ZERO), Vector3.ZERO))
			continue
		var v := s.vel[i]
		v.y -= s.grav[i] * dt
		var p := s.pos[i] + v * dt
		if p.y < 0.03 and s.grav[i] > 0.0:
			p.y = 0.03
			v = Vector3(v.x * 0.5, -v.y * 0.3, v.z * 0.5)
		s.vel[i] = v
		s.pos[i] = p
		var k := l / s.full[i]
		var sz := s.size[i] * (minf(1.0, k * 2.2) if s.grav[i] >= 0.0 else sin(sqrt(k) * PI) * 1.2)
		var b := Basis(Vector3(0.6, 0.64, 0.48), s.spin[i] * k).scaled(Vector3(sz, sz, sz))
		s.mm.set_instance_transform(i, Transform3D(b, p))


# ---------------------------------------------------------------- Strahlen und Blitze

func _new_streak(col: Color, core: float) -> MeshInstance3D:
	var mi: MeshInstance3D
	if _free_streaks.is_empty():
		mi = MeshInstance3D.new()
		mi.mesh = shape("tube")
		var mat := ShaderMaterial.new()
		mat.shader = FX
		mi.material_override = mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)
	else:
		mi = _free_streaks.pop_back()
		mi.visible = true
	mi.material_override.set_shader_parameter("color", col)
	mi.material_override.set_shader_parameter("core", core)
	mi.material_override.set_shader_parameter("edge", 0.74)
	return mi


static func _place_tube(mi: Node3D, a: Vector3, b: Vector3, r: float) -> void:
	var d := b - a
	var len := maxf(0.01, d.length())
	var up := Vector3.UP if absf(d.y) < len * 0.98 else Vector3.RIGHT
	mi.global_transform = Transform3D(Basis.looking_at(d / len, up).scaled_local(Vector3(r, r, len)), (a + b) * 0.5)


## Strahl von a nach b, wird in life Sekunden dünner
func beam(a: Vector3, b: Vector3, col: Color, width := 0.06, life := 0.16, core := 1.0) -> void:
	var mi := _new_streak(col, core)
	_place_tube(mi, a, b, width)
	_streaks.append({n = mi, a = a, b = b, w = width, t = life, full = life})


## Gezackter Blitz
func lightning(a: Vector3, b: Vector3, col: Color, width := 0.05, life := 0.22) -> void:
	var n := clampi(int(a.distance_to(b) * 1.6), 2, 6)
	var last := a
	for i in range(1, n + 1):
		var p := a.lerp(b, float(i) / n)
		if i < n:
			p += Vector3(randf_range(-0.28, 0.28), randf_range(-0.2, 0.32), randf_range(-0.28, 0.28))
		beam(last, p, col, width * randf_range(0.8, 1.3), life * randf_range(0.8, 1.2))
		last = p


## Dauerhafter Strahl für einen Kanal: jedes Bild neu setzen, danach verlöscht er von selbst
func hold_beam(key: String, a: Vector3, b: Vector3, col: Color, width: float) -> void:
	for s in _streaks:
		if s.get("key", "") == key:
			s.a = a
			s.b = b
			s.t = 0.10
			s.w = width
			return
	var mi := _new_streak(col, 1.0)
	_streaks.append({n = mi, a = a, b = b, w = width, t = 0.10, full = 0.10, key = key})
	_place_tube(mi, a, b, width)


# ---------------------------------------------------------------- Körper aus dem Vorrat

func _take(form: String) -> MeshInstance3D:
	var list: Array = _free_bodies.get_or_add(form, [])
	if not list.is_empty():
		var old: MeshInstance3D = list.pop_back()
		old.visible = true
		return old
	var mi := MeshInstance3D.new()
	mi.mesh = shape(form)
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var mat := ShaderMaterial.new()
	mat.shader = PROP if form == "capsule" else BUBBLE if form == "bubble" else STAR if form == "star" else FX
	if form == "capsule":
		mat.set_shader_parameter("charge", 1.0)
	elif form == "star":
		mat.render_priority = 2
	mi.material_override = mat
	mi.set_meta("form", form)
	add_child(mi)
	return mi


func _give(mi: MeshInstance3D) -> void:
	mi.visible = false
	_free_bodies[mi.get_meta("form")].append(mi)


static func _paint(mi: MeshInstance3D, col: Color, core: float, line: float) -> void:
	var m: ShaderMaterial = mi.material_override
	m.set_shader_parameter("color", col)
	m.set_shader_parameter("core", core)
	m.set_shader_parameter("line", line)


# ---------------------------------------------------------------- Geschosse

## Geschoss von from zum Ziel. target: Callable, liefert die aktuelle Zielstelle. arc: Bogenhöhe. done: beim Einschlag.
## zap: zieht einen Blitz hinter sich her
func shot(from: Vector3, target: Callable, life: float, col: Color, size := 0.10, arc := 0.0, done := Callable(), form := "comet", zap := false) -> void:
	var mi := _take(form)
	if form != "capsule":
		_paint(mi, col, 0.8, 1.0)
	mi.global_transform = Transform3D(Basis.from_scale(Vector3.ONE * 0.001), from)
	_shots.append({n = mi, from = from, to = target, t = 0.0, life = maxf(0.03, life), size = size, arc = arc, done = done, last = from, spin = form == "capsule", zap = zap, col = col})


## Stern, der kurz aufplatzt: Mündungsfeuer und Einschlag. Zeigt immer zur Kamera.
func star(p: Vector3, col: Color, size := 0.35, life := 0.12) -> void:
	var mi := _take("star")
	mi.material_override.set_shader_parameter("color", col)
	_stars.append({n = mi, p = p, t = 0.0, life = life, size = size, roll = randf() * TAU})
	_place_star(_stars.back())


func _place_star(s: Dictionary) -> void:
	var k: float = s.t / s.life
	var sz: float = s.size * (0.55 + 0.45 * minf(1.0, k * 4.0)) * (1.0 - smoothstep(0.55, 1.0, k))
	s.n.global_transform = Transform3D((_facing() * Basis(Vector3(0, 0, 1), s.roll + k * 0.5)).scaled_local(Vector3.ONE * maxf(0.001, sz)), s.p)


func _facing() -> Basis:
	var c := get_viewport().get_camera_3d() if is_inside_tree() else null
	return c.global_basis if c else Basis.IDENTITY


## Schildblase um eine Figur
func bubble(center: Vector3, radius: float, col: Color, life := 0.55) -> void:
	var mi := _take("bubble")
	mi.material_override.set_shader_parameter("color", col)
	mi.material_override.set_shader_parameter("alpha", 0.0)
	mi.global_transform = Transform3D(Basis.from_scale(Vector3.ONE * radius), center)
	_bubbles.append({n = mi, p = center, r = radius, t = 0.0, life = life})


## Funken, die ringsum nach außen fliegen: So weit reicht es, ohne ein Zeichen auf dem Boden.
func burst(p: Vector3, radius: float, col: Color, count := 14, size := 0.10, life := 0.38) -> void:
	for i in count:
		var a := TAU * (i + randf() * 0.6) / count
		_emit(_chunks, p + Vector3(cos(a), 0, sin(a)) * radius * 0.25, Vector3(cos(a) * radius * 0.75 / life, randf_range(0.6, 1.6), sin(a) * radius * 0.75 / life), life * randf_range(0.9, 1.15), size * randf_range(0.8, 1.3), col if i % 3 != 0 else col.lerp(Color.WHITE, 0.5), 5.0)


# ---------------------------------------------------------------- Was jedes Bild neu gesetzt wird

func _hold(key: String, form: String, count: int) -> Array:
	var h: Dictionary = _held.get(key, {})
	if h.is_empty():
		var list: Array = []
		for i in count:
			list.append(_take(form))
		h = {n = list, t = 0.0}
		_held[key] = h
	h.t = 0.10
	return h.n


## Glut an der Mündung, die vor dem Schuss wächst (k 0 … 1)
func hold_glow(key: String, p: Vector3, col: Color, size: float) -> void:
	var mi: MeshInstance3D = _hold(key, "star", 1)[0]
	mi.material_override.set_shader_parameter("color", col)
	mi.global_transform = Transform3D((_facing() * Basis(Vector3(0, 0, 1), time * 7.0)).scaled_local(Vector3.ONE * maxf(0.001, size * (0.9 + 0.1 * sin(time * 40.0)))), p)


## Dornen, die um eine Figur kreisen
func hold_thorns(key: String, center: Vector3, radius: float, col: Color) -> void:
	var list := _hold(key, "dart", 7)
	for i in list.size():
		var a := TAU * i / list.size() + time * 1.6
		var d := Vector3(cos(a), 0, sin(a))
		_paint(list[i], col, 0.35, 1.0)
		list[i].global_transform = Transform3D(Basis.looking_at(-d, Vector3.UP).scaled_local(Vector3(0.16, 0.16, 0.22)), center + d * radius)


## Ranke von der Hand zum Ziel. reach: wie weit sie schon draußen ist (0 … 1), sway: seitlicher Bogen
func hold_vine(key: String, from: Vector3, to: Vector3, reach: float, sway: float, col: Color) -> void:
	var list := _hold(key, "tube", VINE_PARTS)
	var along := (to - from) * reach
	var side := along.cross(Vector3.UP).normalized() * sway if along.length() > 0.05 else Vector3.ZERO
	var last := from
	for i in VINE_PARTS:
		var u := float(i + 1) / VINE_PARTS
		var p := from + along * u + (side + Vector3(0, 0.22, 0)) * sin(u * PI)
		_paint(list[i], col, 0.25, 1.0)
		_place_tube(list[i], last, p, lerpf(0.085, 0.05, u))
		last = p


## Schlagspur: Kante der Waffe in diesem Bild. Aus den letzten Bildern entsteht eine Sichel in der Luft.
func trail(key: String, inner: Vector3, outer: Vector3, col: Color) -> void:
	var tr: Dictionary = _trails.get_or_add(key, {col = col, list = []})
	tr.col = col
	if not tr.list.is_empty() and time - tr.list.back()[0] > 0.12:
		tr.list.clear()
	tr.list.append([time, inner, outer])


## Etwas erst in sec Sekunden Kampfzeit tun
func after(sec: float, f: Callable) -> void:
	_due.append({t = sec, f = f})


func _draw_trails() -> void:
	var m: ImmediateMesh = _ribbon.mesh
	m.clear_surfaces()
	var open := false
	for key: String in _trails.keys():
		var tr: Dictionary = _trails[key]
		var list: Array = tr.list
		while not list.is_empty() and time - list[0][0] > TRAIL_S:
			list.pop_front()
		if list.is_empty():
			_trails.erase(key)
			continue
		if list.size() < 2:
			continue
		if not open:
			m.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
			open = true
		var hot := (tr.col as Color).lerp(Color.WHITE, 0.72)
		var last: Array = []
		for i in list.size() - 1:
			var a: Array = list[maxi(0, i - 1)]
			var b: Array = list[i]
			var c: Array = list[i + 1]
			var d: Array = list[mini(list.size() - 1, i + 2)]
			for k in 4:
				var u := k / 3.0
				if k == 0 and not last.is_empty():
					continue
				var age := clampf((time - lerpf(b[0], c[0], u)) / TRAIL_S, 0.0, 1.0)
				var o: Vector3 = (b[2] as Vector3).cubic_interpolate(c[2], a[2], d[2], u)
				var n: Vector3 = (b[1] as Vector3).cubic_interpolate(c[1], a[1], d[1], u)
				# Die Sichel läuft nach hinten spitz zu
				n = n.lerp(o, age)
				var row := [o, n.lerp(o, 0.62), n, 1.0 - age * age]
				if not last.is_empty():
					_strip(m, last[0], last[1], row[0], row[1], Color(hot, 0.95 * last[3]), Color(hot, 0.95 * row[3]))
					_strip(m, last[1], last[2], row[1], row[2], Color(tr.col, 0.80 * last[3]), Color(tr.col, 0.80 * row[3]))
				last = row
	if _warm_left > 0:
		if not open:
			m.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
			open = true
		_strip(m, Vector3(0, -0.2, 0), Vector3(0.001, -0.2, 0), Vector3(0, -0.2, 0.001), Vector3(0.001, -0.2, 0.001), Color.WHITE, Color.WHITE)
	if open:
		m.surface_end()


static func _strip(m: ImmediateMesh, a: Vector3, b: Vector3, c: Vector3, d: Vector3, ca: Color, cc: Color) -> void:
	for q: Array in [[a, ca], [b, ca], [c, cc], [b, ca], [d, cc], [c, cc]]:
		m.surface_set_color(q[1])
		m.surface_add_vertex(q[0])


# ---------------------------------------------------------------- Bodenzeichen

func _new_mark() -> MeshInstance3D:
	var mi: MeshInstance3D
	if _free_marks.is_empty():
		mi = MeshInstance3D.new()
		mi.mesh = shape("quad")
		var mat := ShaderMaterial.new()
		mat.shader = MARK
		mat.render_priority = -1
		mi.material_override = mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)
	else:
		mi = _free_marks.pop_back()
		mi.visible = true
	return mi


## Dauerhaftes Zeichen (Fußring, Aufstellungsplatz); der Aufrufer verwaltet es
func mark_node(kind: int, radius: float, col: Color, thick := 0.07, fill := 0.0) -> MeshInstance3D:
	var mi := _new_mark()
	var m: ShaderMaterial = mi.material_override
	m.set_shader_parameter("kind", kind)
	m.set_shader_parameter("radius", radius)
	m.set_shader_parameter("thick", thick)
	m.set_shader_parameter("fill", fill)
	m.set_shader_parameter("color", col)
	m.set_shader_parameter("alpha", 1.0)
	m.set_shader_parameter("grow", 1.0)
	# Fußring: Das Quadrat ist größer als der Ring, damit die Kerbe Platz hat
	var s := radius * (1.45 if kind == 4 else 1.0)
	mi.scale = Vector3(s, 1, s)
	return mi


## Welle: Ring wächst von innen auf den echten Radius
func wave(p: Vector3, radius: float, col: Color, life := 0.45, fill := 0.18) -> void:
	_mark_add(p, 0.0, Vector2(radius, radius), {kind = 0, radius = radius, thick = 0.10, fill = fill, color = col}, life, "wave")


## Fläche, die life Sekunden stehen bleibt
func zone(p: Vector3, radius: float, col: Color, life: float) -> void:
	_mark_add(p, 0.0, Vector2(radius, radius), {kind = 1, radius = radius, thick = 0.07, fill = 0.22, color = col}, life, "hold")


func _mark_add(p: Vector3, yaw: float, half: Vector2, params: Dictionary, life: float, mode: String) -> void:
	var mi := _new_mark()
	for k: String in params:
		mi.material_override.set_shader_parameter(k, params[k])
	mi.material_override.set_shader_parameter("grow", 0.0 if mode == "wave" else 1.0)
	mi.material_override.set_shader_parameter("alpha", 1.0)
	mi.global_transform = Transform3D(Basis(Vector3.UP, yaw).scaled_local(Vector3(half.x, 1.0, half.y)), p + Vector3(0, 0.03, 0))
	_marks.append({n = mi, t = life, full = life, mode = mode})


# ---------------------------------------------------------------- Lauf

func advance(dt: float) -> void:
	time += dt
	_step_swarm(_chunks, dt)
	_step_swarm(_puffs, dt)
	for i in range(_streaks.size() - 1, -1, -1):
		var s := _streaks[i]
		s.t -= dt
		if s.t <= 0.0:
			s.n.visible = false
			_free_streaks.append(s.n)
			_streaks.remove_at(i)
			continue
		var k: float = s.t / s.full
		_place_tube(s.n, s.a, s.b, s.w * (0.35 + 0.65 * k) if not s.has("key") else s.w * (0.85 + 0.15 * sin(time * 50.0)))
	for i in range(_due.size() - 1, -1, -1):
		_due[i].t -= dt
		if _due[i].t <= 0.0:
			var f: Callable = _due[i].f
			_due.remove_at(i)
			f.call()
	for i in range(_shots.size() - 1, -1, -1):
		var s := _shots[i]
		s.t += dt
		var k := minf(1.0, s.t / s.life)
		var to: Vector3 = s.to.call()
		var p: Vector3 = (s.from as Vector3).lerp(to, k)
		p.y += sin(k * PI) * s.arc
		var d: Vector3 = p - s.last
		var n: MeshInstance3D = s.n
		if s.spin:
			n.global_transform = Transform3D(Basis.from_euler(Vector3(s.t * 11.0, 0.4, 0)).scaled(Vector3.ONE * s.size), p)
		elif d.length() > 0.001:
			var up := Vector3.UP if absf(d.normalized().y) < 0.98 else Vector3.RIGHT
			# Der Schweif wächst erst aus der Mündung heraus
			var grown := minf(1.0, 0.35 + s.t / 0.07)
			n.global_transform = Transform3D(Basis.looking_at(-d.normalized(), up).scaled_local(Vector3(s.size, s.size, s.size * grown)), p)
			if s.zap:
				beam(s.last, p + Vector3(randf_range(-0.16, 0.16), randf_range(-0.10, 0.16), randf_range(-0.16, 0.16)), s.col, 0.045, 0.14)
		s.last = p
		if k >= 1.0:
			_give(n)
			_shots.remove_at(i)
			if s.done.is_valid():
				s.done.call(p)
	for i in range(_stars.size() - 1, -1, -1):
		var s := _stars[i]
		s.t += dt
		if s.t >= s.life:
			_give(s.n)
			_stars.remove_at(i)
		else:
			_place_star(s)
	for i in range(_bubbles.size() - 1, -1, -1):
		var s := _bubbles[i]
		s.t += dt
		var k: float = s.t / s.life
		if k >= 1.0:
			_give(s.n)
			_bubbles.remove_at(i)
			continue
		s.n.material_override.set_shader_parameter("alpha", minf(1.0, k * 6.0) * (1.0 - smoothstep(0.5, 1.0, k)))
		s.n.global_transform = Transform3D(Basis.from_scale(Vector3.ONE * s.r * (0.82 + 0.18 * minf(1.0, k * 4.0))), s.p)
	for key: String in _held.keys():
		var h: Dictionary = _held[key]
		h.t -= dt
		if h.t <= 0.0:
			for n: MeshInstance3D in h.n:
				_give(n)
			_held.erase(key)
	_draw_trails()
	if _warm_left > 0:
		_step_warm()
	for i in range(_marks.size() - 1, -1, -1):
		var m := _marks[i]
		m.t -= dt
		if m.t <= 0.0:
			m.n.visible = false
			_free_marks.append(m.n)
			_marks.remove_at(i)
			continue
		var k: float = 1.0 - m.t / m.full
		var mat: ShaderMaterial = m.n.material_override
		if m.mode == "wave":
			mat.set_shader_parameter("grow", 1.0 - pow(1.0 - minf(1.0, k * 1.6), 3.0))
			mat.set_shader_parameter("alpha", 1.0 - smoothstep(0.5, 1.0, k))
		else:
			mat.set_shader_parameter("alpha", smoothstep(0.0, 0.08, k) * (1.0 - smoothstep(0.85, 1.0, k)))


func clear_all() -> void:
	for list: Array in [_shots, _stars, _bubbles]:
		for s: Dictionary in list:
			_give(s.n)
		list.clear()
	for h: Dictionary in _held.values():
		for n: MeshInstance3D in h.n:
			_give(n)
	_held.clear()
	_trails.clear()
	_due.clear()
	(_ribbon.mesh as ImmediateMesh).clear_surfaces()
	for s in _streaks:
		s.n.visible = false
		_free_streaks.append(s.n)
	_streaks.clear()
	for m in _marks:
		m.n.visible = false
		_free_marks.append(m.n)
	_marks.clear()

class_name Fx
extends Node3D
## Effekte für Kampf und Welt: Funken, Rauch, Strahlen, Blitze, Geschosse, Bodenzeichen.
## Alles aus Vorräten, damit im Kampf nichts nachgeladen wird. Zeit läuft über advance(dt), also auch bei Pause und Tempo ×2.

const FX: Shader = preload("res://src/shader/fx.gdshader")
const MARK: Shader = preload("res://src/shader/mark.gdshader")
const MAX_CHUNKS := 260
const MAX_PUFFS := 70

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
var time := 0.0


func _init() -> void:
	_chunks = _swarm("chunk", MAX_CHUNKS)
	_puffs = _swarm("puff", MAX_PUFFS)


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
		"dart":
			var k := Kit.new(Kit.FIGHT)
			k.push(Vector3.ZERO, Vector3(PI / 2, 0, 0))
			k.lathe([Vector2(0.0, -1.6), Vector2(0.75, 0.2), Vector2(0.0, 1.0)], [Color.WHITE], {"n": 7})
			k.pop()
			m = k.finish(false)
		"capsule":
			m = Props.mesh(&"capsule", 0, true)
	_meshes[name] = m
	return m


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


# ---------------------------------------------------------------- Geschosse

## target: Callable, liefert die aktuelle Zielstelle. arc: Bogenhöhe. done: beim Einschlag
func shot(from: Vector3, target: Callable, life: float, col: Color, size := 0.10, arc := 0.0, done := Callable(), mesh := "dart") -> void:
	var mi := MeshInstance3D.new()
	mi.mesh = shape(mesh)
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	if mesh == "capsule":
		var pm := ShaderMaterial.new()
		pm.shader = load("res://src/shader/prop.gdshader")
		pm.set_shader_parameter("charge", 1.0)
		mi.material_override = pm
	else:
		var mat := ShaderMaterial.new()
		mat.shader = FX
		mat.set_shader_parameter("color", col)
		mat.set_shader_parameter("core", 0.75)
		mi.material_override = mat
	add_child(mi)
	mi.global_position = from
	_shots.append({n = mi, from = from, to = target, t = 0.0, life = maxf(0.03, life), size = size, arc = arc, done = done, last = from, col = col, trail = mesh == "dart", spin = mesh == "capsule"})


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
	var s := radius * (1.45 if kind == 4 else 1.0)
	m.set_shader_parameter("radius", s if kind != 4 else radius)
	mi.scale = Vector3(s, 1, s)
	if kind == 4:
		# Quadrat größer als der Ring, damit die Kerbe Platz hat: Maßstab im Shader ausgleichen
		m.set_shader_parameter("radius", radius)
		mi.mesh = shape("quad")
	return mi


## Welle: Ring wächst von innen auf den echten Radius
func wave(p: Vector3, radius: float, col: Color, life := 0.45, fill := 0.18) -> void:
	_mark_add(p, 0.0, Vector2(radius, radius), {kind = 0, radius = radius, thick = 0.10, fill = fill, color = col}, life, "wave")


## Fläche, die life Sekunden stehen bleibt
func zone(p: Vector3, radius: float, col: Color, life: float) -> void:
	_mark_add(p, 0.0, Vector2(radius, radius), {kind = 1, radius = radius, thick = 0.07, fill = 0.22, color = col}, life, "hold")


## Kegel in Blickrichtung yaw
func cone(p: Vector3, yaw: float, radius: float, angle: float, col: Color, life: float) -> void:
	_mark_add(p, yaw, Vector2(radius, radius), {kind = 2, radius = radius, thick = 0.07, fill = 0.26, angle = angle, color = col}, life, "hold")


## Schneise in Blickrichtung yaw
func lane(p: Vector3, yaw: float, length: float, width: float, col: Color, life: float) -> void:
	var dir := Vector3(sin(yaw), 0, cos(yaw))
	_mark_add(p + dir * length * 0.5, yaw, Vector2(width * 0.5, length * 0.5), {kind = 3, radius = 1.0, thick = 0.07, fill = 0.26, color = col}, life, "hold")


## Zeichen, das einem laufenden Kanal folgt: jedes Bild neu setzen, danach verschwindet es
func hold_mark(key: String, kind: int, p: Vector3, yaw: float, half: Vector2, params: Dictionary) -> void:
	var xf := Transform3D(Basis(Vector3.UP, yaw).scaled_local(Vector3(half.x, 1.0, half.y)), p + Vector3(0, 0.03, 0))
	for m in _marks:
		if m.get("key", "") == key:
			m.n.global_transform = xf
			m.t = 0.12
			return
	params.kind = kind
	_mark_add(p, yaw, half, params, 0.12, "live")
	_marks.back().key = key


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
			n.global_transform = Transform3D(Basis.looking_at(-d.normalized(), up).scaled(Vector3.ONE * s.size), p)
		s.last = p
		if k >= 1.0:
			if s.done.is_valid():
				s.done.call(p)
			n.queue_free()
			_shots.remove_at(i)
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
		if m.mode == "live":
			mat.set_shader_parameter("alpha", 1.0)
		elif m.mode == "wave":
			mat.set_shader_parameter("grow", 1.0 - pow(1.0 - minf(1.0, k * 1.6), 3.0))
			mat.set_shader_parameter("alpha", 1.0 - smoothstep(0.5, 1.0, k))
		else:
			mat.set_shader_parameter("alpha", smoothstep(0.0, 0.08, k) * (1.0 - smoothstep(0.85, 1.0, k)))


func clear_all() -> void:
	for s in _shots:
		s.n.queue_free()
	_shots.clear()
	for s in _streaks:
		s.n.visible = false
		_free_streaks.append(s.n)
	_streaks.clear()
	for m in _marks:
		m.n.visible = false
		_free_marks.append(m.n)
	_marks.clear()

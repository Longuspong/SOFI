class_name WorkshopStage
extends Node3D
## Bühne der Werkstatt: ein ARC auf dem Drehteller, das ganze Team nebeneinander oder das Schiff.
## Hier sieht man die Figuren so groß wie nirgends sonst, darum immer in der Detailstufe.

var cam: Camera3D
var fx: Fx
var rigs: Array[Rig] = []
## Vorführung eines Chargers statt des Drehtellers
var demo: ChargerDemo
## Drehung durch den Finger
var spin := 0.35
var drag := 0.0

## Alles, was zur Werkstatt selbst gehört
var _set := Node3D.new()
var _show := false
## Das Schiff auf der Schiffsseite, −1 = nicht zu sehen
var _ship: MeshInstance3D
var _ship_v := -1
var _mat: ShaderMaterial
var _podium: MeshInstance3D
var _wide: MeshInstance3D
var _arm: MeshInstance3D
var _ring: MeshInstance3D
var _uids: Array = []
var _solo := true
var _size := Vector2(540, 1170)
var _center := 0.27
var _span := 0.42
var _el := &""
var _t := 0.0
var _drop := 0.0
var _hold := 0.0
var _base_yaw: Array[float] = []


static func create() -> WorkshopStage:
	var s := WorkshopStage.new()
	s._mat = ShaderMaterial.new()
	s._mat.shader = load("res://src/shader/prop.gdshader")
	s._mat.set_shader_parameter("detail", 1.0)
	s._mat.set_shader_parameter("charge", 1.0)
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color("bfe3f2")
	s.add_child(env)
	s.cam = Camera3D.new()
	s.cam.fov = 24.0
	s.cam.near = 1.0
	s.cam.far = 80.0
	s.add_child(s.cam)
	s.fx = Fx.new()
	s.add_child(s.fx)
	s.add_child(s._set)
	s.demo = ChargerDemo.on_stage(s.cam)
	s.demo.visible = false
	s.demo.set_process(false)
	s.add_child(s.demo)
	s._thing(&"shop_floor", Vector3(0, 0, 0))
	s._thing(&"shop_wall", Vector3(0, 0, -3.3))
	s._thing(&"shop_shelf", Vector3(-2.35, 0, -2.6), 0.35)
	s._arm = s._thing(&"shop_arm", Vector3(2.05, 4.0, -1.5))
	s._podium = s._thing(&"podium", Vector3.ZERO)
	s._wide = s._thing(&"podium_wide", Vector3.ZERO)
	# Ausblick: ein Stück Solaria
	s._thing(&"tree_giant", Vector3(-3.4, -4.4, -22), 0.4, 1.25)
	for p: Array in [[1.6, -15.0, &"tree"], [3.4, -16.5, &"tree_blossom"], [-0.4, -18.0, &"tree"], [0.8, -21.0, &"tree_layer"], [-6.0, -17.0, &"tree"], [5.6, -19.0, &"tree"]]:
		s._thing(p[2], Vector3(p[0], -1.1, p[1]), p[0], 1.35)
	var hill := MeshInstance3D.new()
	var m := SphereMesh.new()
	m.radius = 16.0
	m.height = 32.0
	m.radial_segments = 28
	m.rings = 14
	hill.mesh = m
	var hm := StandardMaterial3D.new()
	hm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	hm.albedo_color = Color("93c987")
	hill.material_override = hm
	hill.position = Vector3(1.5, -16.4, -24)
	hill.scale = Vector3(1.6, 1.0, 1.0)
	s._set.add_child(hill)
	s._ship = MeshInstance3D.new()
	s._ship.material_override = s._mat
	s._ship.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	s._ship.scale = Vector3.ONE * 0.36
	s._ship.position = Vector3(0, 0.27, -0.15)
	s._ship.visible = false
	s._set.add_child(s._ship)
	s._ring = s.fx.mark_node(0, 1.05, Color("7fe6ff"), 0.085, 0.10)
	return s


func _thing(name: StringName, at: Vector3, rot := 0.0, s := 1.0) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = Props.mesh(name, 0, true)
	mi.material_override = _mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.position = at
	mi.rotation.y = rot
	mi.scale = Vector3.ONE * s
	_set.add_child(mi)
	return mi


## Welche ARCs stehen auf der Bühne? list: Einträge der Sammlung (null = leer)
func show_arcs(list: Array, solo: bool) -> void:
	if _ship_v >= 0:
		_ship_v = -1
		_ship.visible = false
		_uids = [-1]
	var uids: Array = list.map(func(a: Dictionary) -> int: return a.get("uid", -1))
	if uids == _uids and solo == _solo and not rigs.is_empty():
		return
	var fresh := uids != _uids
	_uids = uids
	_solo = solo
	for r in rigs:
		r.queue_free()
	rigs.clear()
	_base_yaw.clear()
	_podium.visible = solo
	_wide.visible = not solo
	_ring.visible = solo
	var n := list.size()
	for i in n:
		var a: Dictionary = list[i]
		if a.is_empty():
			continue
		var model := ModelLibrary.arc(StringName(a.arc))
		var r := Rig.create(model, Kit.NEAR, 1.2)
		r.set_charger(StringName(a.get("charger", "")))
		var k := 1.0
		var at := Vector3(0, 0.266, 0)
		if solo:
			k = clampf(1.42 / model.height, 0.75, 1.45)
			_base_yaw.append(0.0)
		else:
			k = clampf(1.05 / model.height, 0.7, 1.12)
			if n <= 3:
				at = Vector3((i - (n - 1) * 0.5) * 1.42, 0.262, -0.1 + (0.18 if i == 1 and n == 3 else 0.0))
				_base_yaw.append(-(i - (n - 1) * 0.5) * 0.22)
			else:
				var back := i >= 3
				at = Vector3((i - 1) * 1.45, 0.262, 0.35) if not back else Vector3((-0.75 if i == 3 else 0.75), 0.262, -0.85)
				_base_yaw.append(-at.x * 0.15)
		r.position = at
		r.scale = Vector3.ONE * k
		r.set_ground(at.y)
		add_child(r)
		rigs.append(r)
		if fresh and solo:
			_drop = 1.0
	if solo and not list.is_empty() and not list[0].is_empty():
		set_element(StringName(list[0].charger), false)
	_frame()


## Der Kiel mit so vielen Ausbauten, wie eingebaut sind
func show_ship(v: int) -> void:
	if v == _ship_v:
		return
	_ship_v = v
	_ship.mesh = Props.mesh(&"kiel", v, true)
	_ship.visible = true
	for r in rigs:
		r.queue_free()
	rigs.clear()
	_base_yaw.clear()
	_uids = []
	_podium.visible = false
	_ring.visible = false
	_wide.visible = true
	_el = &""
	_frame()


func set_element(el: StringName, burst := true) -> void:
	_el = el
	var col := ElementData.color(el).lightened(0.15) if el != &"" else Color("7fe6ff")
	(_ring.material_override as ShaderMaterial).set_shader_parameter("color", col)
	if not rigs.is_empty():
		rigs[0].set_charger(el)
	if burst and el != &"" and not rigs.is_empty():
		var p := rigs[0].position + Vector3(0, 0.7, 0)
		fx.sparks(p, col, 26, 3.6, 0.10)
		fx.wave(Vector3(0, 0.30, 0), 1.5, col, 0.6, 0.3)
		rigs[0].flash(col, 1.0)
		rigs[0].state.joy = 0.0


## Oberkante der breiten Bühne. Die Vorführung rechnet mit Boden auf Höhe 0, darum rutscht so lange alles andere nach unten.
const STAGE_TOP := 0.262


## Vorführung: Der ARC greift Übungsziele aus diesem Material an und zeigt, was der Charger bewirkt
func show_demo(a: Dictionary, el: StringName, faction: StringName) -> void:
	_show = true
	for r in rigs:
		r.visible = false
	_podium.visible = false
	_ring.visible = false
	_wide.visible = true
	_set.position.y = -STAGE_TOP
	fx.clear_all()
	demo.visible = true
	demo.set_process(true)
	demo.show_off(a, el, faction)
	_frame()


func end_demo() -> void:
	if not _show:
		return
	_show = false
	demo.reset()
	demo.visible = false
	demo.set_process(false)
	_set.position.y = 0.0
	for r in rigs:
		r.visible = true
	_podium.visible = _solo
	_ring.visible = _solo
	_wide.visible = not _solo
	_frame()


func cheer() -> void:
	for r in rigs:
		r.state.joy = -randf() * 0.2
	fx.sparks(Vector3(0, 1.2, 0.4), Color("ffd23f"), 22, 3.4, 0.09)
	fx.wave(Vector3(0, 0.30, 0), 1.6, Color("ffd23f"), 0.6, 0.3)


## Freier Bildteil für die Bühne: oben und unten als Anteil 0 … 1
func frame(size: Vector2, top: float, bottom: float) -> void:
	_size = size
	_center = (top + bottom) * 0.5
	_span = maxf(0.12, bottom - top)
	_frame()


func _frame() -> void:
	var aspect := _size.x / maxf(1.0, _size.y)
	var t := tan(deg_to_rad(cam.fov * 0.5))
	var ship := _ship_v >= 0
	var need_h := (2.9 if _show else (2.7 if ship else (2.15 if _solo else 2.2))) / _span
	var need_w := (4.8 if _show else (4.0 if ship else (2.9 if _solo else 4.9))) / aspect
	var d := maxf(need_h, need_w) * 0.5 / t
	var pitch := deg_to_rad(22.0 if _show else (17.0 if ship else 11.0))
	var target := Vector3(0, 0.55, 0) if _show else Vector3(0, 0.9 if ship else 0.86, 0)
	var h := 2.0 * d * t
	cam.position = target + Vector3(0, sin(pitch), cos(pitch)) * d
	cam.look_at_from_position(cam.position, target)
	cam.position -= cam.basis.y * (0.5 - _center) * h


func _process(dt: float) -> void:
	dt = minf(dt, 0.1)
	_t += dt
	if absf(drag) > 0.0:
		spin += drag * 0.011
		drag = 0.0
		_hold = 2.5
	_hold -= dt
	if _hold <= 0.0 and _ship_v >= 0:
		spin += dt * 0.35
	elif _hold <= 0.0 and _solo:
		spin = lerp_angle(spin, 0.42 * sin(_t * 0.5), minf(1.0, dt * 1.2))
	_drop = maxf(0.0, _drop - dt * 4.0)
	for i in rigs.size():
		var r := rigs[i]
		r.rotation.y = spin if _solo else _base_yaw[i] + 0.12 * sin(_t * 0.7 + i)
		if _solo:
			r.position.y = 0.266 + _drop * _drop * 0.5
		r.advance(dt)
	_podium.rotation.y = spin * 0.6
	_ship.rotation.y = spin + 0.7
	_arm.rotation.y = 0.25 * sin(_t * 0.6)
	_ring.position = Vector3(0, 0.285, 0)
	_ring.rotation.y = _t * 0.4
	if _el != &"" and _solo and not _show and randf() < dt * 5.0:
		fx.rise(Vector3(0, 0.35, 0), ElementData.color(_el).lightened(0.2), 1, 0.85)
	fx.advance(dt)

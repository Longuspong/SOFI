class_name TitleView
extends Node3D
## Hintergrund des Startbildschirms: der Monarc mit drei ARCs auf einer Anhöhe, dahinter Solaria.

var cam: Camera3D
var fx: Fx
var _rigs: Array[Rig] = []
var _yaws: Array[float] = []
var _t := 0.0
var _size := Vector2(540, 1170)


static func create(ids: Array) -> TitleView:
	var v := TitleView.new()
	var m := TerrainMap.create(34, 46, &"meadow", 11)
	m.hill(Vector2(17, 34), Vector2(9.0, 6.0), 1.0)
	m.hill(Vector2(17, 38), Vector2(16.0, 6.5), 1.0)
	m.hill(Vector2(4, 14), Vector2(6.0, 8.0), 2.0)
	m.hill(Vector2(30, 10), Vector2(6.0, 7.0), 2.0)
	m.river([Vector2(24, -2), Vector2(21, 8), Vector2(12, 16), Vector2(6, 26), Vector2(-2, 29)], 1.7)
	m.road([Vector2(17, 33), Vector2(20, 24), Vector2(17, 14), Vector2(19, 0)], 1.1)
	var land := Landscape.create(m, 7)
	land.put(&"tree_giant", 12.5, 9.0, {near = true, s = 1.35, layer = "low"})
	for p: Array in [[20.5, 13.0, 0.4, &"hut"], [23.2, 16.6, -0.5, &"hut"], [15.6, 16.8, 0.9, &"hut"], [25.6, 12.4, 0.0, &"beacon"], [24.0, 24.0, 0.5, &"statue"]]:
		land.put(p[3], p[0], p[1], {near = true, rot = p[2], layer = "low"})
	for p: Array in [[8.5, 31.5, &"tree_blossom"], [25.6, 31.0, &"tree"], [6.4, 28.0, &"tree"], [27.6, 27.0, &"tree_fan"], [9.8, 24.0, &"tree"]]:
		land.put(p[2], p[0], p[1], {near = true, rot = p[0], s = 1.2, layer = "low"})
	m.clear.append(Vector3(17, 33, 5.5))
	m.clear.append(Vector3(18, 26, 3.5))
	# vor der Gruppe nur niedriger Bewuchs, sonst verdecken Bäume das Team
	land.scatter(5, 1.0, func(x: float, z: float, need: float) -> bool: return need < 0.3 or z < 27.0 or absf(x - 17.0) > 7.5)
	land.flush()
	v.add_child(land)
	v.fx = Fx.new()
	v.add_child(v.fx)
	v.cam = Camera3D.new()
	v.cam.fov = 26.0
	v.cam.near = 1.0
	v.cam.far = 120.0
	v.add_child(v.cam)
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color("a9dcf2")
	v.add_child(env)
	land.set_haze(19.0, -10.4)
	# Reihenfolge: Monarc, dann die drei ARCs des Teams; alle nebeneinander, damit niemand jemanden verdeckt
	var spots := [[16.70, 31.7, 0.12], [15.15, 32.7, 0.42], [18.95, 32.9, -0.42], [17.82, 32.2, -0.12]]
	for i in mini(4, ids.size() + 1):
		var model := ModelLibrary.folk(&"monarc") if i == 0 else ModelLibrary.arc(StringName(ids[i - 1]))
		var r := Rig.create(model, Kit.NEAR, 1.3)
		var y := m.height_at(spots[i][0], spots[i][1])
		r.position = Vector3(spots[i][0], y, spots[i][1])
		r.set_ground(y)
		r.scale = Vector3.ONE * (1.15 if i == 0 else 1.05)
		v._yaws.append(spots[i][2])
		v.add_child(r)
		v._rigs.append(r)
	v.frame(Vector2(540, 1170))
	return v


func frame(size: Vector2) -> void:
	_size = size
	_place()


func _place() -> void:
	var aspect := _size.x / maxf(1.0, _size.y)
	var t := tan(deg_to_rad(cam.fov * 0.5))
	var d := maxf(5.7 / aspect, 11.0) * 0.5 / t
	var pitch := deg_to_rad(19.0)
	var sway := sin(_t * 0.12) * 0.9
	var target := Vector3(17.0 + sway * 0.3, 2.0, 32.4)
	var at := target + Vector3(sway, sin(pitch) * d, cos(pitch) * d)
	cam.look_at_from_position(at, target)
	# Gruppe liegt knapp über der Bildmitte, darunter ist Platz für die Spielstände
	cam.position -= cam.basis.y * 0.045 * 2.0 * d * t


func _process(dt: float) -> void:
	dt = minf(dt, 0.1)
	_t += dt
	for i in _rigs.size():
		_rigs[i].rotation.y = _yaws[i] + 0.10 * sin(_t * 0.6 + i * 1.7)
		_rigs[i].advance(dt)
	_place()
	fx.advance(dt)

class_name Walker
extends RefCounted
## Eine laufende Figur in der Welt: Monarc, Begleiter, wilde ARCs, Bewohner.

var rig: Rig
var map: TerrainMap
var pos := Vector2.ZERO
var y := 0.0
var yaw := 0.0
var want_yaw := 0.0
var top_speed := 4.6
var size := 1.0
var radius := TerrainMap.WALK_R
var path := PackedVector2Array()
var path_i := 0
var ghost := false     ## läuft durch Hindernisse (Begleiter auf der Spur des Monarc)
var moving := 0.0
var id := ""


static func create(m: ArcModel, tier: int, p_map: TerrainMap, p: Vector2, p_yaw := 0.0, p_size := 1.0, outline := 1.35) -> Walker:
	var w := Walker.new()
	w.rig = Rig.create(m, tier, outline)
	w.map = p_map
	w.size = p_size
	w.rig.scale = Vector3.ONE * p_size
	w.rig.state.t = randf() * 10.0
	w.place(p, p_yaw)
	return w


func place(p: Vector2, p_yaw: float) -> void:
	pos = p
	yaw = p_yaw
	want_yaw = p_yaw
	y = map.height_at(p.x, p.y)
	path = PackedVector2Array()
	moving = 0.0
	_apply()


func go(to: Vector2) -> bool:
	path = map.find_path(pos, to)
	# Wer neben der Mitte seiner Zelle steht, geht nur dann direkt los, wenn der Weg frei ist
	path_i = 1 if path.size() > 1 and map.clear_line(pos, path[1]) else 0
	return path.size() > 1


func stop() -> void:
	path = PackedVector2Array()


func walking() -> bool:
	return path_i < path.size()


## dir: gewünschte Richtung mit Länge 0 … 1. Liefert die zurückgelegte Strecke
func step(dir: Vector2, dt: float) -> float:
	var l := minf(1.0, dir.length())
	if l < 0.02:
		moving = move_toward(moving, 0.0, dt * 6.0)
		return 0.0
	var before := pos
	var d := dir / dir.length() * top_speed * l * dt
	pos = pos + d if ghost else map.slide(pos, d, radius)
	var dist := pos.distance_to(before)
	want_yaw = atan2(dir.x, dir.y)
	moving = lerpf(moving, clampf(dist / maxf(dt, 0.001) / 4.0, 0.0, 1.3), minf(1.0, dt * 10.0))
	return dist


## Folgt dem Weg; true, wenn angekommen. Läuft genau auf der geprüften Linie, damit niemand an Ecken hängen bleibt
func follow(dt: float) -> bool:
	if not walking():
		step(Vector2.ZERO, dt)
		return true
	var left := top_speed * dt
	var dir := Vector2.ZERO
	while left > 0.0 and walking():
		var d := path[path_i] - pos
		var l := d.length()
		if l > 0.001:
			dir = d
		if l <= left:
			pos = path[path_i]
			path_i += 1
			left -= l
		else:
			pos += d / l * left
			left = 0.0
	if dir != Vector2.ZERO:
		want_yaw = atan2(dir.x, dir.y)
	moving = lerpf(moving, clampf(top_speed / 4.0, 0.0, 1.3), minf(1.0, dt * 10.0))
	return not walking()


func face(p: Vector2) -> void:
	if p.distance_to(pos) > 0.05:
		want_yaw = atan2(p.x - pos.x, p.y - pos.y)


func update(dt: float) -> void:
	var turn := wrapf(want_yaw - yaw, -PI, PI) * minf(1.0, dt * 11.0)
	yaw = wrapf(yaw + turn, -PI, PI)
	y = lerpf(y, map.height_at(pos.x, pos.y), minf(1.0, dt * 14.0))
	var s := rig.state
	s.speed = moving if moving > 0.05 else 0.0
	s.stride += moving * 4.0 * dt * 3.4 / size
	s.turn = turn / maxf(dt, 0.001)
	_apply()
	rig.advance(dt)


func _apply() -> void:
	if rig == null:
		return   # Tests laufen ohne Figur
	rig.position = Vector3(pos.x, y, pos.y)
	rig.rotation.y = yaw
	rig.set_ground(y)


func head() -> Vector3:
	return Vector3(pos.x, y + rig.model.height * size + 0.15, pos.y)

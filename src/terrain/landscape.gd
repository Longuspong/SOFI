class_name Landscape
extends Node3D
## Eine fertige Landschaft: Boden, Wasser, Schatten, Pflanzen. Aus einer TerrainMap und einem Startwert, immer gleich.

const GROUND: Shader = preload("res://src/shader/ground.gdshader")
const WATER: Shader = preload("res://src/shader/water.gdshader")
const PROP: Shader = preload("res://src/shader/prop.gdshader")
const FLAT_SHADOW: Shader = preload("res://src/shader/flat_shadow.gdshader")
const CHUNK := 14

var map: TerrainMap
var ground_mat := ShaderMaterial.new()
var water_mat := ShaderMaterial.new()
## Requisiten: hohe Dinge bekommen ein Loch rund um die Spielfigur
var tall_mat := ShaderMaterial.new()
var low_mat := ShaderMaterial.new()
var near_mat := ShaderMaterial.new()
var shadow_mat := ShaderMaterial.new()
var pre_shadow_mat := ShaderMaterial.new()
var _batches := {}


static func create(m: TerrainMap, pad := 0) -> Landscape:
	var l := Landscape.new()
	l.map = m
	l._materials()
	l._ground(pad)
	return l


func _materials() -> void:
	var b: Dictionary = BiomeData.INFO[map.biome]
	ground_mat.shader = GROUND
	for k: String in ["base", "alt", "path", "tint", "cliff", "cliff2", "lip", "sky"]:
		var c := Color(b[k])
		ground_mat.set_shader_parameter("c_" + k, Vector3(c.r, c.g, c.b))
	ground_mat.set_shader_parameter("pattern", b.pattern)
	water_mat.shader = WATER
	var sky := Color(b.sky)
	water_mat.set_shader_parameter("c_sky", Vector3(sky.r, sky.g, sky.b))
	if map.biome == &"cave":
		water_mat.set_shader_parameter("c_water", Vector3(0.36, 0.78, 0.80))
		water_mat.set_shader_parameter("c_deep", Vector3(0.25, 0.60, 0.70))
	for mat: ShaderMaterial in [tall_mat, low_mat, near_mat]:
		mat.shader = PROP
		mat.set_shader_parameter("charge", 1.0)
		mat.set_shader_parameter("c_sky", Vector3(sky.r, sky.g, sky.b))
	tall_mat.set_shader_parameter("sway", 1.0)
	low_mat.set_shader_parameter("sway", 1.0)
	near_mat.set_shader_parameter("detail", 1.0)
	shadow_mat.shader = FLAT_SHADOW
	shadow_mat.render_priority = -1
	pre_shadow_mat.shader = FLAT_SHADOW
	pre_shadow_mat.render_priority = -1
	pre_shadow_mat.set_shader_parameter("pre", 1.0)


func _ground(pad: int) -> void:
	var parts := TerrainMesh.ground(map.padded(pad) if pad > 0 else map)
	var off := Vector3(-pad, 0, -pad)
	_add_mesh(parts.ground, ground_mat).position = off
	if parts.has("shadow"):
		_add_mesh(parts.shadow, pre_shadow_mat).position = off
	if parts.has("water"):
		_add_mesh(parts.water, water_mat).position = off
	for s in map.stairs:
		var mi := _add_mesh(TerrainMesh.stair_mesh(s, map.biome), low_mat)
		var dir: Vector2 = s.dir
		mi.position = Vector3(s.c.x, s.from * TerrainMap.STEP, s.c.y)
		# Treppennetz steigt entlang −z
		mi.rotation.y = atan2(-dir.x, -dir.y)


## Warnstreifen rund um eine Laufspur (Schiffsdeck). Eigenes Netz statt Bodenfarbe: Die Streifen folgen dem Weg sauber.
func lane(way: Array, half := 0.9, width := 0.30, stripe := 0.40) -> void:
	# Umriss: links vor, Halbkreis, rechts zurück, Halbkreis
	var left := PackedVector2Array()
	var right := PackedVector2Array()
	for i in way.size():
		var d: Vector2 = (way[mini(i + 1, way.size() - 1)] - way[maxi(i - 1, 0)]).normalized()
		var side := Vector2(-d.y, d.x) * half
		left.append(way[i] + side)
		right.append(way[i] - side)
	var out := left.duplicate()
	_cap(out, way[-1], (left[-1] - way[-1]).angle(), -1.0, half)
	right.reverse()
	out.append_array(right)
	_cap(out, way[0], (right[-1] - way[0]).angle(), -1.0, half)
	out.append(out[0])
	var total := 0.0
	for i in out.size() - 1:
		total += out[i].distance_to(out[i + 1])
	var n := int(total / stripe / 2.0) * 2
	var step := total / n
	# Punkte in gleichem Abstand auf dem Umriss, dazu die Richtung nach außen
	var at := PackedVector2Array()
	var nrm := PackedVector2Array()
	var seg := 0
	var gone := 0.0
	for k in n * 2:
		var want := k * step * 0.5
		while seg < out.size() - 2 and gone + out[seg].distance_to(out[seg + 1]) < want:
			gone += out[seg].distance_to(out[seg + 1])
			seg += 1
		var len := out[seg].distance_to(out[seg + 1])
		at.append(out[seg].lerp(out[seg + 1], (want - gone) / len if len > 0.0 else 0.0))
	for k in at.size():
		var d := (at[(k + 1) % at.size()] - at[k - 1]).normalized()
		nrm.append(Vector2(-d.y, d.x) * width * 0.5)
	var v := PackedVector3Array()
	var c := PackedColorArray()
	var m := at.size()
	for k in n:
		var a := k * 2
		var quad := [at[a] - nrm[a], at[(a + 2) % m] - nrm[(a + 2) % m], at[(a + 3) % m] + nrm[(a + 3) % m], at[(a + 1) % m] + nrm[(a + 1) % m]]
		var col: Color = Pal.YELLOW if k % 2 == 0 else Pal.BLACK
		for t: int in [0, 1, 2, 0, 2, 3]:
			var p: Vector2 = quad[t]
			v.append(Vector3(p.x, map.height_at(p.x, p.y) + 0.014, p.y))
			c.append(col)
	# Beide Umlaufrichtungen sind möglich: Dreiecke nach oben drehen
	for t in v.size() / 3:
		if (v[t * 3 + 1] - v[t * 3]).cross(v[t * 3 + 2] - v[t * 3]).y > 0.0:
			var h := v[t * 3 + 1]
			v[t * 3 + 1] = v[t * 3 + 2]
			v[t * 3 + 2] = h
	var up := PackedVector3Array()
	up.resize(v.size())
	up.fill(Vector3.UP)
	var uv := PackedVector2Array()
	uv.resize(v.size())
	uv.fill(Vector2(0, 1))
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_NORMAL] = up
	arr[Mesh.ARRAY_COLOR] = c
	arr[Mesh.ARRAY_TEX_UV] = uv
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	_add_mesh(mesh, low_mat)


static func _cap(out: PackedVector2Array, c: Vector2, a0: float, turn: float, r: float) -> void:
	for i in range(1, 6):
		out.append(c + Vector2.from_angle(a0 + turn * PI * i / 6.0) * r)


func _add_mesh(m: Mesh, mat: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = m
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	return mi


# ---------------------------------------------------------------- Requisiten

## Vormerken; flush() macht daraus wenige große Zeichenaufrufe.
func put(name: StringName, x: float, z: float, o := {}) -> void:
	var v: int = o.get("v", 0)
	var s: float = o.get("s", 1.0)
	var y: float = o.get("y", map.height_at(x, z))
	var near: bool = o.get("near", false)
	var layer: String = o.get("layer", "tall")
	var key := "%s/%d/%s/%s/%d/%d" % [name, v, near, layer, int(x / CHUNK), int(z / CHUNK)]
	if not _batches.has(key):
		_batches[key] = {name = name, v = v, near = near, layer = layer, list = [], shadow = o.get("shadow", true)}
	var b := Basis.from_euler(Vector3(0, o.get("rot", 0.0), 0)).scaled(Vector3(s, s * o.get("sy", 1.0), s))
	_batches[key].list.append(Transform3D(b, Vector3(x, y, z)))
	if o.has("block"):
		map.blocks.append(Vector3(x, z, o.block))


## Einzelnes Ding als eigener Knoten (Tore, Kisten, Schiffe: können sich ändern)
func single(name: StringName, x: float, z: float, o := {}) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = Props.mesh(name, o.get("v", 0), o.get("near", true))
	mi.material_override = o.get("mat", near_mat)
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.position = Vector3(x, o.get("y", map.height_at(x, z)), z)
	mi.rotation.y = o.get("rot", 0.0)
	mi.scale = Vector3.ONE * float(o.get("s", 1.0))
	if o.get("shadow", true):
		var sh := MeshInstance3D.new()
		sh.mesh = mi.mesh
		sh.material_override = shadow_mat
		sh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		sh.extra_cull_margin = 4.0
		mi.add_child(sh)
	add_child(mi)
	if o.has("block"):
		map.blocks.append(Vector3(x, z, o.block))
	return mi


## Streut Bewuchs nach Landschaft. dichte 1 = normal. Wege, Treppen und freigehaltene Flächen bleiben frei.
func scatter(p_seed: int, density := 1.0, keep := Callable()) -> void:
	var r := RandomNumberGenerator.new()
	r.seed = p_seed
	var info: Dictionary = BiomeData.INFO[map.biome]
	var placed: Array[Vector3] = []
	for b in map.blocks:
		placed.append(b)
	var area := map.w * map.h
	# [Tabelle, Anzahl je Fläche, Platzbedarf, Ebene]
	for step: Array in [[info.tall, 0.040, 1.25, "tall"], [info.low, 0.050, 0.60, "low"], [info.tiny, 0.22, 0.0, "low"]]:
		var table: Dictionary = step[0]
		if table.is_empty():
			continue
		var n := int(area * step[1] * density)
		for t in n * 2:
			if n <= 0:
				break
			var x := r.randf_range(0.6, map.w - 0.6)
			var z := r.randf_range(0.6, map.h - 0.6)
			var name := BiomeData.pick(table, r.randf())
			var need: float = step[2]
			var l := map.level_at(x, z)
			if l < 0 or map.path_at(x, z) > (0.12 if need > 0.0 else 0.35):
				continue
			# Bäume stehen lieber in Gruppen
			if need > 1.0 and map.noise.get_noise_2d(x * 0.7 + 50.0, z * 0.7) < -0.12:
				continue
			if need > 0.0:
				var q := minf(0.8, need * 0.6)
				if map.level_at(x + q, z) != l or map.level_at(x - q, z) != l or map.level_at(x, z + q) != l or map.level_at(x, z - q) != l:
					continue
			var bad := false
			for c in map.clear:
				if Vector2(x - c.x, z - c.y).length() < c.z + need * 0.6:
					bad = true
					break
			if not bad:
				for c in placed:
					if Vector2(x - c.x, z - c.y).length() < c.z + need:
						bad = true
						break
			if bad or (keep.is_valid() and not keep.call(x, z, need)):
				continue
			n -= 1
			var o := {v = r.randi() % 3, rot = r.randf() * TAU, s = r.randf_range(0.88, 1.18), layer = step[3], shadow = name != &"grass" and name != &"pebbles"}
			if need > 0.0:
				var br := need * (0.42 if need > 1.0 else 0.55)
				if not (name in [&"fern", &"flower", &"big_leaf"]):
					o.block = br
				placed.append(Vector3(x, z, need * 0.72))
			put(name, x, z, o)


func flush() -> void:
	for key: String in _batches:
		var b: Dictionary = _batches[key]
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = Props.mesh(b.name, b.v, b.near)
		mm.instance_count = b.list.size()
		for i in b.list.size():
			mm.set_instance_transform(i, b.list[i])
		var mi := MultiMeshInstance3D.new()
		mi.multimesh = mm
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.material_override = near_mat if b.near else (tall_mat if b.layer == "tall" else low_mat)
		add_child(mi)
		if b.shadow:
			var sh := MultiMeshInstance3D.new()
			sh.multimesh = mm
			sh.material_override = shadow_mat
			sh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			sh.extra_cull_margin = 3.0
			add_child(sh)
	_batches.clear()


## Loch in hohen Dingen vor der Spielfigur
func set_focus(p: Vector3, radius := 1.5) -> void:
	for mat: ShaderMaterial in [tall_mat, near_mat]:
		mat.set_shader_parameter("focus", p)
		mat.set_shader_parameter("focus_radius", radius)


func set_haze(from: float, to: float) -> void:
	for mat: ShaderMaterial in [ground_mat, water_mat, tall_mat, low_mat, near_mat, shadow_mat, pre_shadow_mat]:
		mat.set_shader_parameter("haze", Vector2(from, to))

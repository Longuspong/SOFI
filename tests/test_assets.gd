extends RefCounted
## Modelle, Porträts und Töne: Was das Spiel verlangt, muss da sein.
## Größenregel (docs/tech-and-style.md): Die große Fassung hat Kleinteile, die kleine kommt mit wenigen großen Formen aus.

const DRONES := ["f10_melee", "f10_ranged", "f10_guard", "f10_repair", "sol_melee", "sol_ranged", "sol_guard", "sol_repair"]

var t: SceneTree


static func tris(m: ArcModel, tier: int) -> int:
	var mesh := m.mesh(tier)
	var n := 0
	for i in mesh.get_surface_count():
		var a := mesh.surface_get_arrays(i)
		n += (a[Mesh.ARRAY_INDEX].size() if a[Mesh.ARRAY_INDEX] else a[Mesh.ARRAY_VERTEX].size()) / 3
	return n


func _check(kind: String, id: String, m: ArcModel) -> void:
	var near := tris(m, Kit.NEAR)
	var fight := tris(m, Kit.FIGHT)
	print("     %-18s groß %5d   klein %5d Dreiecke" % [id, near, fight])
	t.ok(fight > 60 and near > fight, "%s: große Fassung (%d) ist feiner als die kleine (%d)" % [id, near, fight])
	t.ok(m.parents.size() <= ArcModel.MAX_SEGMENTS, "%s passt in den Shader" % id)
	t.ok(ResourceLoader.exists("res://assets/portraits/%s.png" % id), "%s %s hat ein Porträt" % [kind, id])
	for tier in [Kit.NEAR, Kit.FIGHT]:
		var r := Rig.create(m, tier)
		for i in 30:
			r.advance(0.05)
		t.ok(r.world.all(func(x: Transform3D) -> bool: return x.origin.is_finite() and x.origin.length() < 20.0), "%s bewegt sich in Grenzen" % id)
		r.free()


func test_arcs() -> void:
	for id: String in ArcData.ids():
		t.ok(ModelLibrary.has_arc(id), "%s hat ein Modell" % id)
		_check("ARC", id, ModelLibrary.arc(id))


func test_drones() -> void:
	for id: String in DRONES:
		_check("Drohne", "drone_" + id, ModelLibrary.unit("drone_" + id))


func test_folks() -> void:
	for f in DirAccess.get_files_at("res://src/model/folks"):
		if f.ends_with(".gd"):
			_check("Figur", f.get_basename(), ModelLibrary.folk(f.get_basename()))


func test_sounds() -> void:
	var names := {}
	for el: StringName in ElementData.KEYS:
		names["proc_" + String(el)] = "Element"
	var re := RegEx.create_from_string("(?:Sound\\.(?:play|ui)|\\b_sound)\\(([^\\n]*)")
	var word := RegEx.create_from_string("(?:^|[^&])\"([a-z_]+)\"")   # &"…" ist kein Tonname
	for f: String in _scripts("res://src"):
		if f.ends_with("sound.gd"):
			continue
		for m in re.search_all(FileAccess.get_file_as_string(f)):
			for w in word.search_all(m.get_string(1).get_slice("randf", 0)):
				if not w.get_string(1) in ["proc_", "capsule"]:
					names[w.get_string(1)] = f
	t.ok(names.size() > 40, "Töne im Code gefunden (%d)" % names.size())
	for n: String in names:
		t.ok(ResourceLoader.exists(Sound.DIR + n + ".wav"), "Ton %s gibt es (%s)" % [n, names[n]])
	for i in 4:
		t.ok(ResourceLoader.exists(Sound.DIR + "voice_%d.wav" % i), "Silbe %d" % i)
	for i in 3:
		t.ok(ResourceLoader.exists(Sound.DIR + "voice_ai_%d.wav" % i), "Computersilbe %d" % i)
	Game.write = false
	Game.start_new(1)
	for id: String in ZoneData.INFO:
		var b := ZoneData.build(id).biome
		t.ok(Sound.AMBIENT.has(b) and ResourceLoader.exists(Sound.DIR + Sound.AMBIENT[b] + ".ogg"), "%s hat Umgebungsgeräusche" % id)


static func _scripts(dir: String) -> Array:
	var out: Array = []
	for d in DirAccess.get_directories_at(dir):
		out.append_array(_scripts(dir + "/" + d))
	for f in DirAccess.get_files_at(dir):
		if f.ends_with(".gd"):
			out.append(dir + "/" + f)
	return out

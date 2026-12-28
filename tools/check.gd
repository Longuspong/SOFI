extends SceneTree
## Lädt jedes Skript und jeden Shader einmal, damit Tippfehler in Sekunden auffallen. Aufruf: tools/check.sh


func _initialize() -> void:
	var bad := 0
	var count := 0
	for dir: String in ["res://src", "res://tools", "res://tests"]:
		for f in _files(dir):
			count += 1
			var s: Resource = load(f)
			if s == null or (s is GDScript and not (s as GDScript).can_instantiate() and not (s as GDScript).is_abstract()):
				bad += 1
				print("FEHLER ", f)
	print("%d Dateien geprüft, %d fehlerhaft" % [count, bad])
	quit(1 if bad > 0 else 0)


func _files(dir: String) -> Array[String]:
	var out: Array[String] = []
	for f in DirAccess.get_files_at(dir):
		if f.get_extension() in ["gd", "gdshader"] and f != "check.gd":
			out.append(dir + "/" + f)
	for d in DirAccess.get_directories_at(dir):
		out.append_array(_files(dir + "/" + d))
	return out

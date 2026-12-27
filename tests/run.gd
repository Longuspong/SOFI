extends SceneTree
## Testlauf ohne Fenster:  godot --headless --path . -s tests/run.gd -- [Teil des Dateinamens]
## Führt alle Funktionen test_* aus tests/test_*.gd aus. Rückgabewert 1, wenn etwas fehlschlägt.
## Alles auf einmal und parallel: bash tests/run.sh
## Lange Tests lassen sich aufteilen (SHARD=0/4): Sie fragen mine(i), ob Fall i zu diesem Teil gehört.

var failed: Array[String] = []
var checks := 0
var shard := 0
var shards := 1


func mine(i: int) -> bool:
	return i % shards == shard


func _initialize() -> void:
	# Erst wenn der Baum steht, damit Tests auch ganze Bildschirme hineinhängen können
	_run.call_deferred()


func _run() -> void:
	var part := OS.get_environment("SHARD")
	if part.contains("/"):
		shard = int(part.get_slice("/", 0))
		shards = maxi(1, int(part.get_slice("/", 1)))
	var args := OS.get_cmdline_user_args()
	var only := args[0] if args.size() > 0 else ""
	var files: Array[String] = []
	for f in DirAccess.get_files_at("res://tests"):
		if f.begins_with("test_") and f.ends_with(".gd") and (only == "" or f.contains(only)):
			files.append(f)
	files.sort()
	var t0 := Time.get_ticks_msec()
	var count := 0
	for f in files:
		var script: GDScript = load("res://tests/" + f)
		if script == null or not script.can_instantiate():
			failed.append(f + ": lässt sich nicht laden")
			continue
		var obj: RefCounted = script.new()
		obj.t = self
		for m in script.get_script_method_list():
			if not m.name.begins_with("test_"):
				continue
			count += 1
			var before := failed.size()
			var t1 := Time.get_ticks_msec()
			await obj.call(m.name)
			print("%s %s.%s (%d ms)" % ["ok  " if failed.size() == before else "FEHL", f.get_basename(), m.name, Time.get_ticks_msec() - t1])
	print("%d Tests, %d Prüfungen, %d Fehler, %d ms" % [count, checks, failed.size(), Time.get_ticks_msec() - t0])
	for e in failed:
		printerr("  - " + e)
	quit(1 if not failed.is_empty() or count == 0 else 0)


func ok(cond: bool, what: String) -> bool:
	checks += 1
	if not cond:
		failed.append(what)
	return cond


func eq(got: Variant, want: Variant, what: String) -> bool:
	return ok(got == want, "%s: erwartet %s, bekommen %s" % [what, want, got])

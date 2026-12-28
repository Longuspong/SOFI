class_name Sound
extends RefCounted
## Geräusche, Umgebung und Musik.
## Geräusche und Umgebung liegen fertig gerechnet in assets/audio (erzeugt von tools/ton.py).
## Musik: Sobald assets/audio/music/{title,world,battle,boss}.ogg existieren, laufen sie von selbst.
## Ohne setup() bleibt alles stumm, das ist in Tests und Bildwerkzeugen so gewollt.

const DIR := "res://assets/audio/"
const VOICES := 16
## Mindestabstand gleicher Töne in ms: In einem 5 gegen 5 fallen sonst zwanzig Treffer pro Sekunde
const GAP := {"hit": 95, "hit_heavy": 120, "shot": 95, "laser": 110, "pew": 120, "pop": 100, "crit": 130, "step": 160, "step_metal": 160, "slam": 140, "down": 150}
const GAP_DEFAULT := 60
## Diese Töne dürfen verdrängt werden, wenn alle Stimmen belegt sind
const MINOR := ["hit", "hit_heavy", "shot", "laser", "pew", "pop", "step", "step_metal", "voice_0", "voice_1", "voice_2", "voice_3"]
## Tonlage der Sprecher in der Funkbox
const PITCH := {"monarc": 1.0, "nila": 1.32, "oren": 0.82, "tavi": 1.6, "rahrion": 0.72, "thessa": 1.18, "rusk": 0.64, "nadir": 0.9, "villager_a": 1.28, "villager_b": 0.86}
const AMBIENT := {&"wreck": "amb_wreck", &"meadow": "amb_forest", &"forest": "amb_forest", &"field": "amb_field", &"sun": "amb_sun", &"ruins": "amb_ruins", &"cave": "amb_cave", &"deck": "amb_ship"}

static var _box: Node
static var _pool: Array[AudioStreamPlayer] = []
static var _loops := {}          ## "music" | "ambient" → {name, player}
static var _streams := {}
static var _last := {}
static var _hide_call: JavaScriptObject


## Einmal beim Start, mit einem Knoten, der immer im Baum bleibt
static func setup(root: Node) -> void:
	if is_instance_valid(_box):
		return
	for bus: String in ["Sound", "Music"]:
		if AudioServer.get_bus_index(bus) < 0:
			AudioServer.add_bus()
			AudioServer.set_bus_name(AudioServer.bus_count - 1, bus)
	_box = Node.new()
	_box.name = "Sound"
	_box.process_mode = Node.PROCESS_MODE_ALWAYS
	root.add_child(_box)
	_pool.clear()
	_loops.clear()
	_last.clear()
	for i in VOICES:
		var p := AudioStreamPlayer.new()
		p.bus = &"Sound"
		_box.add_child(p)
		_pool.append(p)
	if OS.has_feature("web"):
		# Im Browser läuft der Ton weiter, wenn man den Tab wechselt: dort selbst stumm schalten
		_hide_call = JavaScriptBridge.create_callback(func(_a: Array) -> void:
			AudioServer.set_bus_mute(0, bool(JavaScriptBridge.eval("document.hidden", true))))
		JavaScriptBridge.get_interface("document").addEventListener("visibilitychange", _hide_call)


## Töne laden, bevor sie gebraucht werden, damit der erste Schlag nicht hakt
static func warm(names: Array) -> void:
	if is_instance_valid(_box):
		for name: String in names:
			_stream(name)


static func ui(name: String) -> void:
	play(name)


static func play(name: String, pitch := 1.0, volume := 0.0) -> void:
	if not is_instance_valid(_box):
		return
	var now := Time.get_ticks_msec()
	if now - int(_last.get(name, -9999)) < int(GAP.get(name, GAP_DEFAULT)):
		return
	var s := _stream(name)
	if s == null:
		return
	var p := _voice(MINOR.has(name))
	if p == null:
		return
	_last[name] = now
	p.set_meta("minor", MINOR.has(name))
	p.stream = s
	p.pitch_scale = pitch
	p.volume_db = volume
	p.play()


## Eine Silbe in der Funkbox
static func voice(who: String) -> void:
	if who == "freighter":
		play("voice_ai_%d" % (randi() % 3), 1.0, -2.0)
	else:
		play("voice_%d" % (randi() % 4), float(PITCH.get(who, 1.0)) * randf_range(0.94, 1.08))


static func has_music() -> bool:
	return ResourceLoader.exists(DIR + "music/world.ogg") or ResourceLoader.exists(DIR + "music/title.ogg")


static func music(name: String) -> void:
	_loop("music", "music/" + name, &"Music", 0.0)


## Umgebung einer Landschaft. quiet = im Kampf, dann tritt sie zurück
static func ambient(biome: StringName, quiet := false) -> void:
	_loop("ambient", AMBIENT.get(biome, ""), &"Sound", -7.0 if quiet else 0.0)


static func volumes(sound: float, music_v: float) -> void:
	for e: Array in [["Sound", sound], ["Music", music_v]]:
		var i := AudioServer.get_bus_index(e[0])
		if i >= 0:
			AudioServer.set_bus_mute(i, e[1] <= 0.01)
			AudioServer.set_bus_volume_db(i, linear_to_db(maxf(0.001, pow(e[1], 1.5))))


# ---------------------------------------------------------------- Innenleben

static func _stream(name: String) -> AudioStream:
	if not _streams.has(name):
		var path := DIR + name + (".ogg" if name.begins_with("amb_") or name.begins_with("music/") else ".wav")
		_streams[name] = load(path) if ResourceLoader.exists(path) else null
	return _streams[name]


## Freie Stimme. Sind alle belegt, weicht ein nebensächlicher Ton, aber nur für einen wichtigen
static func _voice(minor: bool) -> AudioStreamPlayer:
	for p in _pool:
		if not p.playing:
			return p
	if not minor:
		for p in _pool:
			if p.get_meta("minor", false):
				return p
	return null


## Schleife mit weichem Übergang
static func _loop(slot: String, name: String, bus: StringName, volume: float) -> void:
	if not is_instance_valid(_box):
		return
	var now: Dictionary = _loops.get(slot, {})
	if now.get("name", "") == name:
		if now.has("player") and is_instance_valid(now.player):
			_box.create_tween().tween_property(now.player, "volume_db", volume, 0.8)
		return
	if now.has("player") and is_instance_valid(now.player):
		var old: AudioStreamPlayer = now.player
		var t := _box.create_tween()
		t.tween_property(old, "volume_db", -50.0, 0.9)
		t.tween_callback(old.queue_free)
	_loops[slot] = {name = name}
	var s := _stream(name) if name != "" else null
	if s == null:
		return
	if s is AudioStreamOggVorbis:
		s.loop = true
	var p := AudioStreamPlayer.new()
	p.bus = bus
	p.stream = s
	p.volume_db = -40.0
	_box.add_child(p)
	p.play()
	_box.create_tween().tween_property(p, "volume_db", volume, 1.2)
	_loops[slot].player = p

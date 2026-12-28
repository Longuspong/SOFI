class_name Main
extends Control
## Regie: Startbildschirm, Welt, Kampf, Werkstatt, Rätsel. Es ist immer nur ein großer Bildschirm im Baum.
## Die Welt bleibt während eines Kampfes erhalten, sie wird nur aus dem Baum genommen.

static var it: Main

var world: WorldScreen
var current: Control
var wipe: Wipe


func _init() -> void:
	it = self


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	theme = UI.theme()
	var top := CanvasLayer.new()
	top.layer = 20
	add_child(top)
	wipe = Wipe.new()
	wipe.theme = UI.theme()
	top.add_child(wipe)
	get_tree().auto_accept_quit = true
	add_child(Updater.new())
	Sound.setup(self)
	Settings.apply(get_viewport())
	if _wants_start():
		show_start()


## Bildskripte setzen das auf false und bestimmen selbst, was zu sehen ist
var autostart := true


func _wants_start() -> bool:
	return autostart


## Spielzeit läuft überall mit, auch im Kampf und in der Werkstatt
func _process(dt: float) -> void:
	if world and is_instance_valid(world):
		Game.s.play_ms += int(dt * 1000.0)


func _notification(what: int) -> void:
	match what:
		NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_WM_CLOSE_REQUEST, NOTIFICATION_APPLICATION_FOCUS_OUT:
			if world and is_instance_valid(world):
				world.keep()
		NOTIFICATION_WM_GO_BACK_REQUEST:
			_back()


## Zurück-Taste am Handy: oberstes Fenster schließen, sonst eins zurück, in der Welt das Menü
func _back() -> void:
	if current == null or wipe.amount > 0.0:
		return
	for i in range(current.get_child_count() - 1, -1, -1):
		var c := current.get_child(i)
		if c is Modal:
			if c.closable:
				c.close()
			return
		if c is MapScreen:
			c.close()
			return
	if current is Workshop:
		current.back()
	elif current == world:
		world.open_menu()
	elif current is BattleScreen:
		current.back()


# ---------------------------------------------------------------- Bildschirme tauschen

## keep: Der bisherige Bildschirm kommt gleich wieder (Werkstatt aus dem Kampfplan heraus)
func _show(c: Control, keep := false) -> void:
	if current and is_instance_valid(current):
		remove_child(current)
		if current != world and not keep:
			current.queue_free()
	current = c
	add_child(c)
	move_child(c, 0)


func close_wipe(text := "", hot := false) -> void:
	await wipe.shut(text, hot)
	await get_tree().process_frame


func open_wipe() -> void:
	# ein Bild lang aufbauen lassen, dann öffnen
	await get_tree().process_frame
	await get_tree().process_frame
	wipe.reveal()


func show_start() -> void:
	if world and is_instance_valid(world):
		if current != world:
			world.queue_free()
		world = null
	_show(StartScreen.new())
	Sound.music("title")
	Sound.ambient(&"forest")


## Spielstand n weiterspielen (oder neu beginnen)
func play(n: int) -> void:
	await close_wipe("")
	if not Game.load_slot(n):
		Game.start_new(n)
	enter_world()
	await open_wipe()


func enter_world() -> void:
	world = WorldScreen.new()
	_show(world)
	Sound.music("world")


func to_title() -> void:
	world.keep()
	await close_wipe("")
	show_start()
	await open_wipe()


# ---------------------------------------------------------------- Von der Welt aufgerufen

func fight(req: Dictionary) -> Dictionary:
	await close_wipe(req.get("title", "Kampf"), true)
	var b := BattleScreen.create(req)
	_show(b)
	Sound.music("boss" if req.get("kind", "") in ["rival", "wave"] else "battle")
	Sound.ambient(StringName(req.get("biome", "forest")), true)
	await open_wipe()
	var r: Dictionary = await b.finished
	await close_wipe()
	_show(world)
	Sound.music("world")
	Sound.ambient(world.view.zone.biome)
	await open_wipe()
	return r


func puzzle(shape: String, level: int, biome: StringName) -> bool:
	await close_wipe("")
	var p := ConduitScreen.create(shape, level, biome)
	_show(p)
	await open_wipe()
	var ok: bool = await p.finished
	await close_wipe("")
	_show(world)
	await open_wipe()
	return ok


## at_ship: am Kiel, dann ist auch das Lager offen. Ergebnis: true = danach die Karte zeigen, es geht auf Reisen
func workshop(uid: int, tab: String, count := 3, at_ship := false) -> bool:
	var back := current
	await close_wipe("")
	var w := Workshop.create(uid, tab, at_ship)
	w.count = count
	_show(w, true)
	await open_wipe()
	await w.finished
	var fly := w.fly
	await close_wipe("")
	_show(back)
	await open_wipe()
	return fly


## Karte über der Welt. Ergebnis: Ziel der Schnellreise oder ""
func map() -> String:
	var m := MapScreen.new()
	current.add_child(m)
	return await m.finished


func menu() -> void:
	var m := Modal.open(current, Game.s.name if Game.s.name != "" else "Pause")
	m.body.add_child(UI.button("Weiter", m.close, "Primary", &"play", 54))
	m.body.add_child(UI.button("ARC-Lexikon", func() -> void: Dex.open(current), "", &"star", 54))
	m.body.add_child(UI.button("So geht das", func() -> void: Help.open(current), "", &"info", 54))
	m.body.add_child(UI.button("Einstellungen", func() -> void: Settings.open(current), "", &"gear", 54))
	m.body.add_child(UI.button("Zum Startbildschirm", func() -> void:
		m.close()
		to_title.call_deferred(), "", &"back", 54))
	await m.closed


## Schwarzblende mit einer Zeile
func black(text: String) -> void:
	await wipe.shut(text, false, 0.5)
	await get_tree().create_timer(1.6).timeout


func act_end() -> void:
	var m := Modal.open(current, "Akt 1 geschafft", false)
	m.body.add_child(EndCard.build())
	m.body.add_child(UI.button("Weiterspielen", m.close, "Primary", &"play", 56))
	await m.closed

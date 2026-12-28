extends SceneTree
## Standbilder der Bildschirme (Entwicklung). -- <out.png> <Ablauf> [Zusatz …]
## Abläufe: battle [3|5] [win|lose] · land <ort@stelle> … · foe · fit · shop <seite>[5][@uid[/charger oder knoten[/sekunden]]] … · start · map · pages · world <ort@stelle> · puzzle <quad|hex> <stufe> <gegend>
## Bildgröße über die Umgebung: SIZE=540x1170 SCALE=1

var W := 540
var H := 1170
var shots: Array[Image] = []


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var a := OS.get_cmdline_user_args()
	Game.write = false
	Game.s = Game.fresh()
	var want := OS.get_environment("SIZE")
	if want != "":
		W = int(want.get_slice("x", 0))
		H = int(want.get_slice("x", 1))
	root.size = Vector2i(W, H)
	await call("_" + a[1], a.slice(2))
	var img := Image.create(W * shots.size(), H, false, Image.FORMAT_RGBA8)
	for i in shots.size():
		img.blit_rect(shots[i], Rect2i(0, 0, W, H), Vector2i(i * W, 0))
	img.save_png(a[0])
	quit()


func snap(wait := 4) -> void:
	RenderingServer.render_loop_enabled = true
	for i in wait:
		await process_frame
	await RenderingServer.frame_post_draw
	var im := root.get_texture().get_image()
	im.convert(Image.FORMAT_RGBA8)
	shots.append(im)
	RenderingServer.render_loop_enabled = false


func skip(sec: float) -> void:
	RenderingServer.render_loop_enabled = false
	var t := 0.0
	while t < sec:
		await process_frame
		t += 1.0 / 60.0


func demo_team(lv := 4) -> void:
	for id: String in ["kingx", "chlora", "zenith", "molok", "flare", "tendril"]:
		var a := Game.add_arc(id, lv, QuirkData.ids()[Game.arcs().size() % 9])
		a.xp = 20
	Game.s.capsules = 4
	Game.s.formations = ["wall", "wedge", "fan"]
	Game.s.tactics = ["instinct", "focus", "hunt"]
	for el: String in ["fire", "electro", "terra", "chaos"]:
		Game.add_charger(el, 2)
	Game.set_charger(Game.arcs()[0], "fire")
	Game.set_charger(Game.arcs()[1], "chaos")
	# Der erste Weg, so weit die Punkte reichen, zwei bleiben frei
	for id: String in SkillData.path(0, maxi(0, lv - 3)):
		Game.take_node(Game.arcs()[0], id)


func _battle(a: PackedStringArray) -> void:
	# LEVEL=8 FULL=1: Team an der Stufengrenze, Trupp voll
	var lv := int(OS.get_environment("LEVEL")) if OS.get_environment("LEVEL") != "" else (4 if a[1] == "win" else 1)
	demo_team(lv)
	if OS.get_environment("FULL") != "":
		for id: String in ["kaliber", "rotor"]:
			Game.add_arc(id, lv, "fair")
	var foe_lv := maxi(3, lv - 1)
	var foes: Array = [{arc = "baobab", level = foe_lv, quirk = "stur"}, {drone = "ranged", level = foe_lv}, {drone = "repair", level = foe_lv}]
	var req := {kind = "wild", title = "Wildes Rudel", biome = "forest", seed = 3, count = 3, foes = foes, plan = {formation = "wedge", tactic = "hunt"}, can_catch = true}
	if a[0] == "5":
		foes = []
		for id: String in ["kingx", "kaliber", "hysterio", "trombus", "saboto"]:
			foes.append({arc = id, level = foe_lv, quirk = "fair", charger = "fire"})
		req.merge({kind = "rival", title = "Kapitän Rusk", who = "rusk", biome = "meadow", count = 5, foes = foes, can_catch = false, reward = {cores = 1, charger = "electro", tactic = "hunt"}}, true)
	var b := BattleScreen.create(req)
	root.add_child(b)
	await skip(1.2)
	await snap()
	if a[1] == "win":
		b._set_formation(&"wall")
	b._begin()
	b.view.speed = 4.0
	await skip(2.6)
	b.view.speed = 1.0
	await snap()
	b.view.speed = 6.0
	var n := 0
	while b.mode == "fight" and n < 4000:
		await process_frame
		n += 1
		if b.battle.can_throw_capsule():
			b.view.speed = 1.0
			await skip(0.2)
			await snap()
			b._throw()
			await skip(1.0)
			await snap()
			b.view.speed = 6.0
	await skip(2.6)
	await snap()


## Steckbrief eines Gegners mit Skilltree und Charger
func _foe(_a: PackedStringArray) -> void:
	demo_team(4)
	Game.s.step = "alpha"
	var foes: Array = [Zone.foe("kingx:0:fire", 4, 4), Zone.foe("flare:1:chaos", 4, 2)]
	var b := BattleScreen.create({kind = "wild", title = "Wildes Rudel", biome = "forest", seed = 3, count = 3, foes = foes, plan = {formation = "wedge", tactic = "hunt"}, can_catch = true})
	root.add_child(b)
	await skip(0.8)
	for i in 2:
		b._foe_tile(i, 54.0).pressed.emit()
		await skip(0.5)
		await snap()
		for c in b.get_children():
			if c is Modal:
				c.free()


## Hinweise, wenn das Team nicht zum Plan passt, und die Teamseite der Werkstatt dazu
func _fit(_a: PackedStringArray) -> void:
	Game.s.formations = ["wall", "wedge", "fan", "pincer"]
	for id: String in ["kingx", "chlora", "molok", "trombus", "rotor", "zenith"]:
		Game.add_arc(id, 5, "fair")
	Game.s.step = "alpha"
	var foes: Array = ["baobab", "zenith", "chlora", "bloom", "flare"].map(func(x: String) -> Dictionary: return Zone.foe(x + ":0", 6, 2))
	var b := BattleScreen.create({kind = "rival", title = "Thessa", who = "thessa", biome = "sun", seed = 3, count = 5, foes = foes, plan = {formation = "fan", tactic = "guard"}})
	root.add_child(b)
	await skip(0.6)
	b._set_formation(&"wall")
	await snap()
	b._set_formation(&"pincer")
	await snap()
	b.queue_free()
	var w := Workshop.create(6, "team")
	w.count = 5
	root.add_child(w)
	await skip(0.6)
	await snap()


## Orte der Welt ohne Bedienung: land crash@start outpost@26,30 …
func _land(a: PackedStringArray) -> void:
	demo_team(3)
	Game.s.step = "catch"
	for w in a:
		var id := w.get_slice("@", 0)
		var at: Variant = w.get_slice("@", 1)
		if at.contains(","):
			at = Vector2(float(at.get_slice(",", 0)), float(at.get_slice(",", 1)))
		if id == "freighter":
			Game.s.step = "wake"
		var v := WorldView.create(id, at)
		root.add_child(v)
		v.frame(Vector2(W, H))
		v.input = Vector2(0.25, -0.6)
		await skip(1.0)
		v.input = Vector2.ZERO
		v.busy = true
		await skip(0.5)
		await snap()
		root.remove_child(v)
		v.free()


## Hauptszene ohne Startbildschirm; danach entscheidet der Ablauf, was zu sehen ist
func main_scene() -> Main:
	var m: Main = load("res://src/main/main.tscn").instantiate()
	m.autostart = false
	root.add_child(m)
	return m


func _start(_a: PackedStringArray) -> void:
	main_scene()
	Main.it.show_start()
	await skip(1.0)
	await snap()
	(Main.it.current as StartScreen)._new(1)
	await skip(0.5)
	await snap()


## Seiten der Werkstatt: team team5 box ship skill charger stats. Dahinter @uid/Auswahl/Sekunden, z. B. skill@1/0.2/0.5 oder team@1/in
## FULL=1 füllt Trupp und Lager, LEVEL und SHIP setzen Stufe und Ausbauten
func _shop(a: PackedStringArray) -> void:
	var lv := int(OS.get_environment("LEVEL")) if OS.has_environment("LEVEL") else 10
	demo_team(lv)
	Game.s.step = "free"
	Game.s.scrap = 130
	Game.s.cores = 1
	Game.s.ship = int(OS.get_environment("SHIP")) if OS.has_environment("SHIP") else 1
	Game.s.parts = mini(4, Game.s.ship + 1)
	if OS.has_environment("FULL"):
		for i in 12:
			var ids := ArcData.ids()
			Game.add_arc(ids[(i * 5) % ids.size()], maxi(1, lv - i % 5), QuirkData.ids()[i % 9], "Großer Wald")
	for p in a:
		var page := p.get_slice("@", 0)
		var more := p.get_slice("@", 1).split("/") if p.contains("@") else PackedStringArray(["1"])
		var w := Workshop.create(int(more[0]), page.trim_suffix("5"), true)
		w.count = 5 if page.contains("5") else 3
		if more.size() > 1:
			w.set({"skill": "_node", "team": "_swap", "team5": "_swap", "box": "_swap"}.get(page, "_el"), more[1])
		root.add_child(w)
		await skip(float(more[2]) if more.size() > 2 else 1.6)
		await snap()
		root.remove_child(w)
		w.queue_free()


func _map(a: PackedStringArray) -> void:
	demo_team(4)
	Game.s.step = "wood" if a.is_empty() else a[0]
	for z: String in ["crash", "outpost"] + Array(a.slice(1)):
		Game.zone(z).seen = true
		Game.s.beacons.append(z)
		Game.s.zone = z
	for id: String in ["rotor", "saboto", "bloom"]:
		Game.see(id)
	if not a.is_empty():
		Game.set_flag("kiel_ready")
	var m := MapScreen.new()
	root.add_child(m)
	await skip(0.6)
	await snap()
	m._map.sel = "forest"
	m._show("forest")
	await skip(0.2)
	await snap()


## Fenster: Sammlung, Hilfe, Einstellungen, Abschluss
func _pages(a: PackedStringArray) -> void:
	demo_team(4)
	Game.s.step = "wood"
	for id: String in ["rotor", "saboto", "bloom", "baobab"]:
		Game.see(id)
	main_scene()
	Main.it.show_start()
	var c := Main.it.current
	for p in a:
		var m: Modal
		match p:
			"dex": m = Dex.open(c)
			"settings": m = Settings.open(c)
			"end":
				m = Modal.open(c, "Akt 1 geschafft", false)
				m.body.add_child(EndCard.build())
				m.body.add_child(UI.button("Weiterspielen", m.close, "Primary", &"play", 56))
			_: m = Help.open(c, p)
		await skip(0.4)
		await snap()
		m.free()


## Aktualisieren: Startbildschirm, dann das Fenster in jedem Zustand
func _update(_a: PackedStringArray) -> void:
	demo_team(4)
	Updater.force = true
	main_scene()
	var u := Updater.it
	u.source = "http://127.0.0.1:9/"
	Main.it.show_start()
	await skip(0.5)
	await snap()
	u.next = {version = "9.9.9", notes = "**Neu in dieser Version**\n- ARCs gehen rückwärts, statt sich umzudrehen\n- In jeder Reihe des Skilltrees lernt ein ARC genau einen von drei Knoten", url = "", size = 32900000, digest = ""}
	u._to(Updater.State.NEWER)
	await skip(0.2)
	await snap()
	var m := UpdateBox.open(Main.it.current)
	for s: int in [Updater.State.NEWER, Updater.State.LOADING, Updater.State.READY, Updater.State.CURRENT, Updater.State.FAILED]:
		u.error = "Die Verbindung ist abgerissen."
		u._to(s)
		await skip(0.3)
		await snap()
	m.free()
	Settings.open(Main.it.current)
	await skip(0.3)
	await snap()


## Unterwegs mit allen Anzeigen: world outpost@beacon forest@20,30
func _world(a: PackedStringArray) -> void:
	demo_team(3)
	main_scene()
	for w in a:
		Game.s.step = "wake" if w.begins_with("freighter") else "wood"
		Game.s.zone = w.get_slice("@", 0)
		var at := w.get_slice("@", 1)
		Game.s.x = float(at.get_slice(",", 0))
		Game.s.z = float(at.get_slice(",", 1))
		Main.it.enter_world()
		await skip(1.2)
		await snap()


func _puzzle(a: PackedStringArray) -> void:
	var p := ConduitScreen.create(a[0], int(a[1]), StringName(a[2]))
	root.add_child(p)
	await skip(0.5)
	await snap()


## Alles lange laufen lassen, Fehler beim Zeichnen fallen dann auf: Logo, Bildschirmwechsel, Karte
func _soak(_a: PackedStringArray) -> void:
	main_scene()
	Main.it.show_start()
	RenderingServer.render_loop_enabled = true
	for i in 240:
		await process_frame
	Game.start_new(0, "lab")
	Main.it.enter_world()
	for i in 40:
		await process_frame
	await Main.it.close_wipe("Kampf", true)
	await Main.it.open_wipe()
	var m := MapScreen.new()
	root.add_child(m)
	for i in 60:
		await process_frame
	await snap()

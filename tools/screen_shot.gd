extends SceneTree
## Standbilder der Bildschirme (Entwicklung). -- <out.png> <Ablauf> [Zusatz …]
## Abläufe: battle [3|5] [win|lose] …

const W := 540
const H := 1170
var shots: Array[Image] = []


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var a := OS.get_cmdline_user_args()
	Game.write = false
	Game.s = Game.fresh()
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
	Game.take_node(Game.arcs()[0], "0.0")
	Game.take_node(Game.arcs()[0], "0.1")


func _battle(a: PackedStringArray) -> void:
	demo_team(4 if a[1] == "win" else 1)
	var foes: Array = [{arc = "baobab", level = 3, quirk = "stur"}, {drone = "ranged", level = 3}, {drone = "repair", level = 3}]
	var req := {kind = "wild", title = "Wildes Rudel", biome = "forest", seed = 3, count = 3, foes = foes, plan = {formation = "wedge", tactic = "hunt"}, can_catch = true}
	if a[0] == "5":
		foes = []
		for id: String in ["kingx", "kaliber", "hysterio", "trombus", "saboto"]:
			foes.append({arc = id, level = 4, quirk = "fair", charger = "fire"})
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

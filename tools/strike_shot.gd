extends SceneTree
## Bildstreifen eines Angriffs in Kampfgröße: Ist der Schlag oder Schuss an der Figur zu erkennen?
## -- <out.png> <arc[:n],…> [Zeiten um den Treffer in ms, …] [Gegner]
## n = der wievielte Angriff (1 = erster) oder „ability“. Eine Zeile je Eintrag. Beispiel: out.png kingx:1,kingx:2,kingx:3,kingx:ability

const CROP := Vector2i(230, 200)
var _times: Array = [-260, -120, -50, 0, 60, 130, 260]


func _initialize() -> void:
	_run.call_deferred()


func _battle(id: String, foe: String) -> Battle:
	var ar := PlanData.arena_for(3)
	var sides: Array = []
	for side in 2:
		var u: Dictionary = Build.compile(id if side == 0 else foe, {level = 6})
		sides.append(PlanData.placements([{def = u, level = 6}], &"wedge", side, ar, 3))
	var setup := {seed = 5, wild = true, arena = ar, plans = [{formation = &"wedge", tactic = &"instinct"}, {formation = &"wedge", tactic = &"instinct"}], sides = sides}
	setup.merge(PlanData.RULES)
	return Battle.create(setup)


## Kampfzeit des gesuchten Angriffs oder der ersten Fähigkeit
func _when(id: String, foe: String, want: String) -> int:
	var b := _battle(id, foe)
	var n := 0
	while b.outcome == &"" and b.ms < 60000:
		b.step()
		for i in range(n, b.events.size()):
			var e := b.events[i]
			if want == "ability" and e.t == &"ability" and e.unit == 0:
				return e.ms
			if want != "ability" and e.t == &"fire" and e.attacker == 0 and not e.heal:
				if int(want) <= 1:
					return e.ms
				want = str(int(want) - 1)
		n = b.events.size()
	return -1


func _run() -> void:
	var a := OS.get_cmdline_user_args()
	var ids := a[1].split(",")
	if a.size() > 2:
		_times = Array(a[2].split(",")).map(func(x: String) -> int: return int(x))
	var foe := a[3] if a.size() > 3 else "molok"
	root.size = Vector2i(540, 1170)
	var img := Image.create(CROP.x * _times.size(), CROP.y * ids.size(), false, Image.FORMAT_RGBA8)
	for row in ids.size():
		var id := ids[row].get_slice(":", 0)
		var at := _when(id, foe, ids[row].get_slice(":", 1) if ids[row].contains(":") else "1")
		if at < 0:
			print(ids[row], ": kein Angriff gefunden")
			continue
		var v := BattleView.create(&"meadow", 3, 7)
		v.quiet = true
		root.add_child(v)
		v.frame(Vector2(540, 1170), 0.10, 0.24)
		var o := UnitOverlay.new()
		o.view = v
		o.theme = UI.theme()
		root.add_child(o)
		o.size = Vector2(540, 1170)
		v.floating.connect(o.add_text)
		v.called.connect(o.add_call)
		v.start(_battle(id, foe))
		v.set_process(false)
		o.set_process(false)
		RenderingServer.render_loop_enabled = false
		for i in 30:
			v._place_cam(1.0)
		var clock := 0.0
		var where := Vector2.INF
		for col in _times.size():
			# Das Ereignis der Zeit at sieht man, sobald der Schritt gerechnet ist: 50 ms später
			var goal: float = (at + 50.0 + _times[col]) / 1000.0
			while clock < goal - 0.0001:
				var dt := minf(1.0 / 60.0, goal - clock)
				v._process(dt)
				o._process(dt)
				clock += dt
			var mid := v.cam.unproject_position((v.actors[0].center() + v.actors[1].center()) * 0.5)
			if where == Vector2.INF:
				where = mid
			RenderingServer.render_loop_enabled = true
			await process_frame
			await RenderingServer.frame_post_draw
			var im := root.get_texture().get_image()
			im.convert(Image.FORMAT_RGBA8)
			RenderingServer.render_loop_enabled = false
			img.blit_rect(im, Rect2i(Vector2i(where) - CROP / 2, CROP - Vector2i(3, 3)), Vector2i(col * CROP.x, row * CROP.y))
		v.free()
		o.free()
	img.save_png(a[0])
	quit()

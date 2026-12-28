extends SceneTree
## Standbilder aus einem Kampf. -- <out.png> <biom> <3|5> <Zeiten s,…> <eigene;gegner> [aufst,takt;aufst,takt] [charger;charger]


func _initialize() -> void:
	_run.call_deferred()


func _team(ids: PackedStringArray, side: int, f: StringName, count: int, ch: String) -> Array:
	var defs: Array = []
	for i in ids:
		if i.begins_with("drone_"):
			var p := i.split("_")
			defs.append(ArcData.make_drone(StringName(p[2]), &"solaris" if p[1] == "sol" else &"factory10", ArcData.arc("molok")))
		else:
			defs.append(Build.compile(i, {level = 3, charger = ch}))
	var out: Array = []
	for i in PlanData.auto_assign(defs, f, count):
		out.append({def = defs[i], level = 3} if i >= 0 else {})
	return out


func _run() -> void:
	var a := OS.get_cmdline_user_args()
	var count := int(a[2])
	var times := a[3].split(",")
	var teams := a[4].split(";")
	var plans := (a[5] if a.size() > 5 else "wall,instinct;wedge,instinct").split(";")
	var chs := (a[6] if a.size() > 6 else "fire;").split(";")
	var pl: Array = []
	var sides: Array = []
	var ar := PlanData.arena_for(count)
	for s in 2:
		var p := plans[s].split(",")
		pl.append({formation = StringName(p[0]), tactic = StringName(p[1])})
		sides.append(_team(teams[s].split(","), s, StringName(p[0]), count, chs[s]))
	root.size = Vector2i(540, 1170)
	var v := BattleView.create(StringName(a[1]), count, 7)
	root.add_child(v)
	v.frame(Vector2(540, 1170), 0.10, 0.24)
	var o := UnitOverlay.new()
	o.view = v
	o.theme = UI.theme()
	root.add_child(o)
	o.size = Vector2(540, 1170)
	v.floating.connect(o.add_text)
	v.called.connect(o.add_call)
	v.banner.connect(func(t: String, s: String, _c: Color) -> void: print("[%5d] %s – %s" % [v.battle.ms if v.battle else 0, t, s]))
	v.preview(sides, [pl[0].formation, pl[1].formation])
	var img := Image.create(540 * times.size(), 1170, false, Image.FORMAT_RGBA8)
	var setup := {seed = 5, wild = true, arena = ar, capsules = 3, plans = pl, sides = [PlanData.placements(sides[0], pl[0].formation, 0, ar, count), PlanData.placements(sides[1], pl[1].formation, 1, ar, count)]}
	setup.merge(PlanData.RULES)
	for i in 12:
		v._process(0.05)
	var spent := 0
	var frames := 0
	for i in times.size():
		# Beim Vorspulen nichts zeichnen (braucht --fixed-fps nur, wenn in Bildern gewartet wird)
		RenderingServer.render_loop_enabled = false
		var at := float(times[i])
		if at <= 0.0:
			pass
		else:
			if v.battle == null:
				v.start(Battle.create(setup))
			var t0 := Time.get_ticks_usec()
			while v.battle.ms / 1000.0 < at and v.battle.outcome == &"":
				v._process(0.025)
				o._process(0.025)
				frames += 1
				if v.battle.can_throw_capsule() and a.size() > 7:
					v.battle.throw_capsule(-1, 0)
			spent += Time.get_ticks_usec() - t0
		v.set_process(false)
		RenderingServer.render_loop_enabled = true
		for k in 3:
			await process_frame
		await RenderingServer.frame_post_draw
		var im := root.get_texture().get_image()
		im.convert(Image.FORMAT_RGBA8)
		img.blit_rect(im, Rect2i(0, 0, 540, 1170), Vector2i(i * 540, 0))
	if frames > 0:
		print("%.2f ms je Bild (nur Rechnung)" % (spent / 1000.0 / frames))
	print(v.battle.outcome if v.battle else "", " ", v.battle.ms if v.battle else 0)
	img.save_png(a[0])
	quit()

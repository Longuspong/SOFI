extends SceneTree
## Zeichen und Knöpfe auf einem Blatt. -- <out.png>


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	root.size = Vector2i(1080, 1400)
	var bg := ColorRect.new()
	bg.color = UI.GROUND
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.add_child(bg)
	var c := UI.col(14)
	c.theme = UI.theme()
	c.position = Vector2(24, 24)
	c.size = Vector2(1030, 1300)
	root.add_child(c)
	var g := UI.grid(11, 10)
	for n: StringName in Glyph.SHAPES:
		var v := UI.col(2)
		v.custom_minimum_size = Vector2(82, 74)
		v.add_child(Glyph.create(n, 44, UI.PLAYER if Glyph.SHAPES.keys().find(n) % 2 == 0 else UI.INK, Color("ffc21a")))
		var l := UI.label(n, 13, UI.MUTED)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		v.add_child(l)
		g.add_child(v)
	c.add_child(g)
	var r := UI.row(12)
	for k: Array in [["Kampf!", "Primary", &"sword"], ["Tauschen", "", &"swap"], ["Fangen", "Gold", &"capsule"], ["Verlassen", "Quiet", &""], ["Gegner", "Danger", &"skull"], ["Gewählt", "On", &"check"]]:
		r.add_child(UI.button(k[0], Callable(), k[1], k[2]))
	c.add_child(r)
	var r2 := UI.row(12)
	for k in ["card", "sunk", "player", "enemy", "gold", "plate", "good", "bad"]:
		r2.add_child(UI.card(k, UI.label("Karte „%s“ äöüß" % k, 17)))
	c.add_child(r2)
	c.add_child(UI.head("Überschrift: Der bessere Plan gewinnt"))
	c.add_child(UI.rich("Text mit [b]Fettdruck[/b] und [color=#1f56c2]Farbe[/color], 25 % mehr Schaden – ganz normal lesbar."))
	for i in 4:
		await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(OS.get_cmdline_user_args()[0])
	quit()

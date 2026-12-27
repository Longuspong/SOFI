class_name Settings
extends RefCounted
## Einstellungen, für alle Spielstände gemeinsam (user://einstellungen.json).

const PATH := "user://einstellungen.json"
static var v := {sound = 0.8, music = 0.5, smooth = true, shake = true, fps = false}
static var _loaded := false


static func read() -> void:
	if _loaded:
		return
	_loaded = true
	if FileAccess.file_exists(PATH):
		var d: Variant = JSON.parse_string(FileAccess.get_file_as_string(PATH))
		if d is Dictionary:
			for k: String in v:
				if d.has(k):
					v[k] = d[k]


static func apply(view: Viewport) -> void:
	read()
	view.msaa_3d = Viewport.MSAA_2X if v.smooth else Viewport.MSAA_DISABLED
	Sound.volumes(v.sound, v.music)
	FpsMeter.toggle(v.fps, view.get_tree())


static func save() -> void:
	if not Game.write:
		return
	var f := FileAccess.open(PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(v))


static func open(parent: Control) -> Modal:
	var m := Modal.open(parent, "Einstellungen")
	for e: Array in [["sound", "Töne", &"sound"], ["music", "Musik", &"sound"]]:
		if e[0] == "music" and not Sound.has_music():
			continue
		var r := UI.row(10)
		r.add_child(Glyph.create(e[2], 24, UI.INK))
		var l := UI.label(e[1], 18, UI.INK, "bold")
		l.custom_minimum_size.x = 80
		r.add_child(l)
		var g := UI.row(4)
		g.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var bars: Array[Button] = []
		var fill := func() -> void:
			for i in bars.size():
				bars[i].add_theme_stylebox_override("normal", UI.box(UI.PLAYER if v[e[0]] >= i * 0.2 - 0.01 and i > 0 else UI.SUNK, UI.INK, 2, 5))
		for i in 6:
			var b := UI.button("0" if i == 0 else "", func() -> void:
				v[e[0]] = i * 0.2
				fill.call()
				apply(parent.get_viewport())
				save(), "", &"", 40)
			b.custom_minimum_size.x = 30
			b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			bars.append(b)
			g.add_child(b)
		fill.call()
		r.add_child(g)
		m.body.add_child(r)
	for e: Array in [["smooth", "Kanten glätten", "Aus = schneller auf älteren Handys"], ["shake", "Bild wackelt bei Treffern", ""], ["fps", "Bildrate anzeigen", "Zum Testen, klein am unteren Rand"]]:
		var r := UI.row(10)
		var c := UI.col(-2)
		c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		c.add_child(UI.label(e[1], 18, UI.INK, "bold"))
		if e[2] != "":
			c.add_child(UI.label(e[2], 14, UI.MUTED))
		r.add_child(c)
		var b := UI.button("An" if v[e[0]] else "Aus", Callable(), "On" if v[e[0]] else "", &"", 44)
		b.custom_minimum_size.x = 74
		b.pressed.connect(func() -> void:
			Sound.ui("tap")
			v[e[0]] = not v[e[0]]
			b.text = "An" if v[e[0]] else "Aus"
			b.theme_type_variation = "On" if v[e[0]] else ""
			apply(parent.get_viewport())
			save())
		r.add_child(b)
		m.body.add_child(r)
	if Updater.it and Updater.usable():
		m.body.add_child(UI.line())
		var r := UI.row(10)
		var l := UI.label("Version %s" % Updater.version(), 18, UI.INK, "bold")
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		r.add_child(l)
		r.add_child(UpdateBox.button(parent, 44))
		m.body.add_child(r)
	return m

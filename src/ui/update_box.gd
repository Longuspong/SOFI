class_name UpdateBox
extends VBoxContainer
## Der Knopf „Aktualisieren“ und das Fenster dahinter.


## Knopf für Startbildschirm und Einstellungen. Wird golden, sobald es etwas Neues gibt.
static func button(parent: Node, px := 44) -> Control:
	var host := UI.row(0)
	host.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var u := Updater.it
	var dress := func() -> void:
		var hot := u.state in [Updater.State.NEWER, Updater.State.LOADING, Updater.State.READY]
		UI.clear(host)
		host.add_child(UI.button("Version %s laden" % u.next.version if hot else "Aktualisieren", func() -> void: open(parent), "Gold" if hot else "", &"rotate", px))
	dress.call()
	u.changed.connect(dress)
	host.tree_exiting.connect(func() -> void:
		if u.changed.is_connected(dress):
			u.changed.disconnect(dress))
	return host


static func open(parent: Node) -> Modal:
	var m := Modal.open(parent, "Aktualisieren")
	var box := UpdateBox.new()
	box.add_theme_constant_override("separation", 10)
	m.body.add_child(box)
	if Updater.it.state in [Updater.State.IDLE, Updater.State.CURRENT, Updater.State.FAILED]:
		Updater.it.check()
	return m


var _bar: ProgressBar
var _count: Label


func _ready() -> void:
	Updater.it.changed.connect(_fill)
	_fill()


func _exit_tree() -> void:
	if Updater.it and Updater.it.changed.is_connected(_fill):
		Updater.it.changed.disconnect(_fill)


func _process(_dt: float) -> void:
	if _bar and is_instance_valid(_bar):
		_bar.value = Updater.it.progress()
		_count.text = "%s von %s MB" % [_mb(Updater.it.got()), _mb(Updater.it.next.size)]


static func _mb(bytes: int) -> String:
	return ("%.1f" % (bytes / 1048576.0)).replace(".", ",")


func _fill() -> void:
	UI.clear(self)
	_bar = null
	var u := Updater.it
	match u.state:
		Updater.State.IDLE, Updater.State.CHECKING:
			_say("Ich sehe nach, ob es etwas Neues gibt …")
		Updater.State.CURRENT:
			_say("Du hast die neueste Version: [b]%s[/b]." % Updater.version())
		Updater.State.NEWER:
			_say("[b]Version %s[/b] ist da. Du spielst %s." % [u.next.version, Updater.version()])
			_news()
			add_child(UI.button("Aktualisieren (%s MB)" % _mb(u.next.size), u.download, "Gold", &"rotate", 56))
			_say("Deine Spielstände bleiben erhalten.", 15)
		Updater.State.LOADING:
			_say("Version %s wird geladen." % u.next.version)
			_bar = ProgressBar.new()
			_bar.max_value = 1.0
			_bar.step = 0.0
			_bar.show_percentage = false
			_bar.custom_minimum_size.y = 20
			_bar.add_theme_stylebox_override("background", UI.box(UI.SUNK, UI.INK, 2, 5, Vector4.ZERO))
			_bar.add_theme_stylebox_override("fill", UI.box(UI.PERFECT, UI.INK, 2, 5, Vector4.ZERO))
			add_child(_bar)
			_count = UI.label("", 15, UI.MUTED, "bold")
			add_child(_count)
			add_child(UI.button("Abbrechen", u.cancel, "", &"close", 48))
		Updater.State.READY:
			_say("Geladen. Android fragt dich jetzt, ob es die App aktualisieren soll.")
			_say("Beim ersten Mal will Android wissen, ob xARC das darf: Schalter an, dann zurück.", 15)
			add_child(UI.button("Installieren", u.install, "Primary", &"check", 56))
		Updater.State.FAILED:
			_say(u.error)
			add_child(UI.button("Noch einmal", u.download if not u.next.is_empty() else u.check, "Primary", &"rotate", 52))
			add_child(UI.button("Im Browser öffnen", func() -> void: OS.shell_open(Updater.PAGE), "", &"next", 48))


func _say(text: String, px := 17) -> void:
	add_child(UI.rich(text, px, UI.INK if px > 15 else UI.MUTED))


## Was ist neu? Der Text der Veröffentlichung, höchstens ein paar Zeilen
func _news() -> void:
	var lines: PackedStringArray = []
	for l in String(Updater.it.next.notes).replace("\r", "").split("\n"):
		l = l.strip_edges().replace("**", "").replace("`", "").replace("[", "[lb]").trim_prefix("#").trim_prefix("#").trim_prefix("#").strip_edges()
		if l != "" and lines.size() < 8:
			lines.append("•  " + l.substr(2) if l.begins_with("- ") or l.begins_with("* ") else l)
	if lines.is_empty():
		return
	var card := UI.card("sunk")
	card.add_child(UI.rich("\n".join(lines), 15, UI.INK))
	add_child(card)

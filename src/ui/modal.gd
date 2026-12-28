class_name Modal
extends Control
## Fenster über allem: dunkler Grund, Karte in der Mitte. Tippen daneben schließt (wenn erlaubt).

signal closed

var closable := true
var card: PanelContainer
var body: VBoxContainer


static func open(parent: Node, title := "", p_closable := true, width := 500.0) -> Modal:
	var m := Modal.new()
	m.closable = p_closable
	m.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	m.theme = UI.theme()
	var shade := ColorRect.new()
	shade.color = Color(0.07, 0.09, 0.17, 0.62)
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	shade.gui_input.connect(func(e: InputEvent) -> void:
		if m.closable and e is InputEventMouseButton and e.pressed:
			m.close())
	m.add_child(shade)
	var col := Column.create(width)
	col.margin = Vector4(18, 26, 18, 26)
	m.add_child(col)
	var mid := CenterContainer.new()
	mid.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mid.use_top_left = false
	col.add_child(mid)
	m.card = UI.card("card")
	mid.add_child(m.card)
	m.body = UI.col(10)
	m.card.add_child(m.body)
	mid.resized.connect(func() -> void: m.card.custom_minimum_size.x = mid.size.x)
	if title != "":
		var r := UI.row(8)
		var h := UI.head(title, 23)
		h.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		r.add_child(h)
		if p_closable:
			r.add_child(UI.button("", m.close, "Quiet", &"close", 42))
		m.body.add_child(r)
	parent.add_child(m)
	m.modulate.a = 0.0
	m.create_tween().tween_property(m, "modulate:a", 1.0, 0.12)
	Sound.ui("open")
	return m


func close() -> void:
	if is_queued_for_deletion():
		return
	Sound.ui("close")
	closed.emit()
	queue_free()


## Kurze Frage mit zwei Antworten
static func ask(parent: Node, title: String, text: String, yes: String, cb: Callable, no := "Zurück", kind := "Primary") -> Modal:
	var m := open(parent, title)
	m.body.add_child(UI.rich(text, 17, UI.MUTED))
	var r := UI.row(10)
	var b := UI.button(no, m.close)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	r.add_child(b)
	var y := UI.button(yes, func() -> void:
		m.close()
		cb.call(), kind)
	y.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	r.add_child(y)
	m.body.add_child(r)
	return m

class_name FpsMeter
extends CanvasLayer
## Kleine Anzeige der Bildrate zum Testen auf dem Handy (Einstellungen → „Bildrate anzeigen“).
## Links der Schnitt der letzten Sekunde, rechts der schlechteste Moment der letzten fünf Sekunden.

const KEEP_MS := 5000

var _label: Label
var _frames: Array[Vector2i] = []   ## (Zeitpunkt in ms, Dauer in µs)
var _last := 0
var _next := 0


static func toggle(on: bool, tree: SceneTree) -> void:
	var old := tree.root.get_node_or_null("FpsMeter")
	if on and old == null:
		var m := FpsMeter.new()
		m.name = "FpsMeter"
		tree.root.add_child.call_deferred(m)
	elif not on and old != null:
		old.queue_free()


func _ready() -> void:
	layer = 120
	process_mode = Node.PROCESS_MODE_ALWAYS
	_label = UI.label("", 14, Color.WHITE, "bold")
	_label.add_theme_stylebox_override("normal", UI.box(Color(UI.INK, 0.86), Color.TRANSPARENT, 0, 4, Vector4(7, 2, 7, 3)))
	_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_label)


func _process(_dt: float) -> void:
	var now := Time.get_ticks_usec()
	if _last > 0:
		_frames.append(Vector2i(now / 1000, now - _last))
	_last = now
	var ms := now / 1000
	while not _frames.is_empty() and ms - _frames[0].x > KEEP_MS:
		_frames.pop_front()
	if ms < _next or _frames.is_empty():
		return
	_next = ms + 500
	var n := 0
	var sum := 0
	var worst := 0
	for f in _frames:
		worst = maxi(worst, f.y)
		if ms - f.x <= 1000:
			n += 1
			sum += f.y
	_label.text = "%d fps, tief %d" % [roundi(n * 1000000.0 / maxi(1, sum)), roundi(1000000.0 / maxi(1, worst))]
	var view := get_viewport().get_visible_rect().size
	_label.reset_size()
	_label.position = Vector2((view.x - _label.size.x) * 0.5, view.y - _label.size.y)

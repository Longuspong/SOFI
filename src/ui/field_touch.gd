class_name FieldTouch
extends Control
## Der Finger auf der Kampffläche, solange geplant wird (Nutzer, 27.12.2026: „direkt auf dem Feld wechseln“).
## Ziehen stellt eine Figur auf einen anderen Platz, wer dort steht, tauscht. Antippen meldet den Platz oder den Gegner.

signal picked(place: int)
signal foe_picked(index: int)
signal swapped(from: int, to: int)

## Ab dieser Strecke ist es Ziehen und kein Antippen mehr
const DRAG_FROM := 12.0

var view: BattleView
var active := false
## Namen der Plätze in Platz-Reihenfolge
var names: Array[String] = []
var _from := -1
var _foe := -1
var _to := -1
var _start := Vector2.ZERO
var _moving := false


static func create(p_view: BattleView) -> FieldTouch:
	var f := FieldTouch.new()
	f.view = p_view
	f.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	return f


func set_active(on: bool) -> void:
	active = on
	mouse_filter = MOUSE_FILTER_STOP if on else MOUSE_FILTER_IGNORE
	_let_go()


func _gui_input(e: InputEvent) -> void:
	if not active:
		return
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		if e.pressed:
			_start = e.position
			_from = view.place_at(e.position)
			_foe = view.foe_at(e.position) if _from < 0 else -1
			if _from >= 0:
				view.mark_place(_from, true)
			accept_event()
		elif _from >= 0 or _foe >= 0:
			_drop()
			accept_event()
	elif e is InputEventMouseMotion and _from >= 0:
		if not _moving and e.position.distance_to(_start) > DRAG_FROM and view.grab(_from, _start):
			_moving = true
			Sound.ui("tap")
		if _moving:
			var to := view.drag(e.position)
			if to != _to:
				if _to >= 0:
					view.mark_place(_to, false)
				_to = to
				if _to >= 0:
					view.mark_place(_to, true)
			queue_redraw()


func _drop() -> void:
	var from := _from
	var to := _to
	var foe := _foe
	var moved := _moving
	_let_go()
	if foe >= 0:
		foe_picked.emit(foe)
	elif not moved:
		picked.emit(from)
	elif to >= 0 and to != from:
		Sound.ui("tap")
		swapped.emit(from, to)


func _let_go() -> void:
	if view:
		if _from >= 0:
			view.mark_place(_from, false)
		if _to >= 0:
			view.mark_place(_to, false)
		view.let_go()
	_from = -1
	_foe = -1
	_to = -1
	_moving = false
	queue_redraw()


## Beim Ziehen steht an jedem Platz, was er bedeutet
func _draw() -> void:
	if not _moving:
		return
	var f := UI.font("head")
	for i in names.size():
		var p := view.place_on_screen(i) + Vector2(0, 34)
		var w := f.get_string_size(names[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x
		var on := i == _to
		draw_colored_polygon(ArcTile._cut(Rect2(p.x - w * 0.5 - 8, p.y - 11, w + 16, 22), 5), UI.PERFECT if on else Color(UI.INK, 0.85))
		draw_string(f, Vector2(p.x - w * 0.5, p.y + 6), names[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 16, UI.INK if on else Color.WHITE)

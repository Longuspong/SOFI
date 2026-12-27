class_name TouchPad
extends Control
## Unsichtbare Fläche unter den Anzeigen: Ziehen = laufen (Steuerkreis erscheint unter dem Finger), Tippen = hingehen.

signal tapped(p: Vector2)

const DEAD := 12.0
const REACH := 58.0

## Richtung mit Länge 0 … 1
var dir := Vector2.ZERO
var from := Vector2.ZERO
var to := Vector2.ZERO
var held := false
var dragged := false


static func create() -> TouchPad:
	var t := TouchPad.new()
	t.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	return t


func release() -> void:
	held = false
	dragged = false
	dir = Vector2.ZERO


func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		if e.pressed:
			held = true
			dragged = false
			from = e.position
			to = e.position
		elif held:
			if not dragged:
				tapped.emit(e.position)
			release()
	elif e is InputEventMouseMotion and held:
		to = e.position
		var d := to - from
		if d.length() > DEAD:
			dragged = true
		if dragged:
			dir = d.limit_length(REACH) / REACH
			# Der Kreis zieht nach, wenn der Finger weit wegwandert
			if d.length() > REACH * 1.6:
				from = to - d.limit_length(REACH * 1.6)


## Tasten für den Rechner
static func keys() -> Vector2:
	var v := Vector2.ZERO
	if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT): v.x -= 1
	if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT): v.x += 1
	if Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP): v.y -= 1
	if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN): v.y += 1
	return v.limit_length(1.0)

class_name Column
extends Container
## Spalte in der Bildmitte: höchstens max_width breit, mit Rand und Aussparung oben. Kinder liegen übereinander.

var max_width := 620.0
var margin := Vector4(10, 8, 10, 10)


static func create(width := 620.0) -> Column:
	var c := Column.new()
	c.max_width = width
	c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c


func _notification(what: int) -> void:
	if what == NOTIFICATION_SORT_CHILDREN:
		var top := maxf(margin.y, UI.safe_top(get_viewport()))
		var w := minf(size.x - margin.x - margin.z, max_width)
		for c in get_children():
			if c is Control and c.visible:
				fit_child_in_rect(c, Rect2((size.x - w) * 0.5, top, w, size.y - top - margin.w))

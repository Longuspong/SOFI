class_name SkillTree
extends Control
## Der Skilltree: drei Wege nebeneinander, von oben nach unten. Auf jedem wechseln sich zwei kleine Werte-Knoten und ein großer ab,
## unten steht die goldene Fähigkeit. Die Linie leuchtet, so weit der ARC auf dem Weg gekommen ist.

signal picked(id: String)

const HEAD := 32.0
## Höhe der Zeile mit den kleinen Knoten und der mit dem großen
const SMALL := 43.0
const BIG := 52.0
const GAP := 6.0

var arc := {}
var sel := ""
var _nodes := {}


static func create(a: Dictionary, p_sel: String) -> SkillTree:
	var t := SkillTree.new()
	t.arc = a
	t.sel = p_sel
	t.custom_minimum_size.y = HEAD + (SMALL + BIG) * SkillData.STAGES
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for b in SkillData.BRANCHES:
		for id: String in SkillData.way(b):
			var n := SkillNode.create(a.arc, id)
			n.pressed.connect(func() -> void:
				Sound.ui("tap")
				t.sel = id
				t.refresh()
				t.picked.emit(id))
			t._nodes[id] = n
			t.add_child(n)
	t.resized.connect(t._place)
	t.refresh()
	return t


func refresh() -> void:
	var way := Game.way_to(arc, sel) if sel != "" else []
	for id: String in _nodes:
		var n: SkillNode = _nodes[id]
		n.learned = arc.nodes.has(id)
		n.ready_ = Game.node_block(arc, id) == ""
		n.next = Game.node_next(arc, id)
		n.on = id == sel
		n.ahead = not n.on and way.has(id)
		n.queue_redraw()
	queue_redraw()


func _column(b: int) -> Rect2:
	var w := (size.x - GAP * 2.0) / 3.0
	return Rect2((w + GAP) * b, 0, w, size.y)


func _cell(id: String) -> Rect2:
	var c := _column(SkillData.branch_of(id))
	var y := HEAD + (SMALL + BIG) * SkillData.stage_of(id)
	if not SkillData.is_small(id):
		return Rect2(c.position.x + 5.0, y + SMALL, c.size.x - 10.0, BIG)
	var k := int(id.get_slice(".", 2)) - 1
	return Rect2(c.position.x + c.size.x * 0.5 * k, y, c.size.x * 0.5, SMALL)


func _place() -> void:
	for id: String in _nodes:
		var r := _cell(id)
		_nodes[id].position = r.position
		_nodes[id].size = r.size
	queue_redraw()


## Mitte eines Knotens, so wie man ihn sieht
func _dot(id: String) -> Vector2:
	return _cell(id).get_center() - Vector2(0, 0.0 if SkillData.is_small(id) else 1.0)


func _draw() -> void:
	var tree := SkillData.tree(arc.arc)
	var main := Game.character(arc)
	var f := UI.font("head")
	var ahead := Game.way_to(arc, sel) if sel != "" else []
	for b in SkillData.BRANCHES:
		var c := _column(b)
		var hot: bool = tree[b].name == main
		# Spalte, damit man die drei Wege auf einen Blick trennt
		draw_colored_polygon(ArcTile._cut(Rect2(c.position + Vector2(0, 8), c.size - Vector2(0, 8)), 10), Color(UI.PLAYER_SOFT, 0.75) if hot else UI.SUNK)
		draw_colored_polygon(ArcTile._cut(Rect2(c.position.x, 0, c.size.x, HEAD - 5.0), 8), UI.PLAYER if hot else UI.INK)
		var fs := 16
		while f.get_string_size(tree[b].name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > c.size.x - 10.0 and fs > 11:
			fs -= 1
		var tw := f.get_string_size(tree[b].name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		draw_string(f, Vector2(c.position.x + (c.size.x - tw) * 0.5, 19.5), tree[b].name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color.WHITE)
		# Der Weg: vom großen Knoten zu beiden kleinen, von dort zum nächsten großen. Gelernt = golden, bis zum ausgewählten = dünn golden
		var from := Vector2(c.get_center().x, HEAD - 5.0)
		for g in SkillData.STAGES:
			var big := SkillData.node_id(b, g)
			for k in SkillData.PAIR:
				var id := SkillData.small_id(b, g, k + 1)
				_link(from, _dot(id), arc.nodes.has(id), ahead.has(id))
				_link(_dot(id), _dot(big), arc.nodes.has(id) and arc.nodes.has(big), ahead.has(big))
			from = _dot(big)


func _link(from: Vector2, to: Vector2, done: bool, ahead: bool) -> void:
	draw_line(from, to, UI.INK if done else UI.LINE_STRONG, 8.0 if done else 5.0, true)
	if done or ahead:
		draw_line(from, to, UI.PERFECT, 4.0 if done else 3.0, true)

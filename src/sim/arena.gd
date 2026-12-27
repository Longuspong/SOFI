class_name Arena
extends RefCounted
## Kampffläche: Form, Größe, Hindernisse. Längen in Milli-Feldern (1 Feld = 1000). Keine Grafik.
## Seite 0 = Spieler (unten, Blick nach +y), Seite 1 = Gegner (oben).

const SQRT3_2 := 0.8660254037844386
## Kantennormalen des Sechsecks (flache Kante oben und unten).
const HEX_X: Array[float] = [0.0, SQRT3_2, SQRT3_2, 0.0, -SQRT3_2, -SQRT3_2]
const HEX_Y: Array[float] = [1.0, 0.5, -0.5, -1.0, -0.5, 0.5]

var shape: StringName = &"rect"
var w: int = 10500
var h: int = 21000
## Hindernisse: Vector3i(x, y, Radius).
var obstacles: Array[Vector3i] = []
## Rand mit Zaun: gegen den Rand geschobene ARCs sind Gebrochen.
var fence: bool = false


static func rect(width: int, height: int, with_fence := false) -> Arena:
	var a := Arena.new()
	a.w = width
	a.h = height
	a.fence = with_fence
	return a


static func round_arena(kind: StringName, size: int, with_fence := true) -> Arena:
	var a := Arena.new()
	a.shape = kind
	a.w = int(size / SQRT3_2) if kind == &"hex" else size
	a.h = size
	a.fence = with_fence
	return a


func inner_radius() -> float:
	return minf(w, h) / 2.0


## Hält einen Kreis (Radius r) innerhalb der Fläche.
func contain(x: float, y: float, r: float) -> Vector2i:
	if shape == &"rect":
		return Vector2i(int(clampf(x, r, w - r)), int(clampf(y, r, h - r)))
	var cx := w / 2.0
	var cy := h / 2.0
	var lim := h / 2.0 - r
	if shape == &"circle":
		var dx := x - cx
		var dy := y - cy
		var d := sqrt(dx * dx + dy * dy)
		if d <= lim:
			return Vector2i(int(x), int(y))
		return Vector2i(int(cx + (dx * lim) / d), int(cy + (dy * lim) / d))
	# Sechseck: zweimal über alle Kanten zurückschieben (64-Bit rechnen, Vector2 wäre zu ungenau)
	var px := x - cx
	var py := y - cy
	for pass_i in 2:
		for i in 6:
			var over := px * HEX_X[i] + py * HEX_Y[i] - lim
			if over > 0:
				px -= HEX_X[i] * over
				py -= HEX_Y[i] * over
	return Vector2i(int(cx + px), int(cy + py))


## Abstand eines Punkts zum Rand (positiv = innen).
func edge_clearance(x: float, y: float) -> float:
	if shape == &"rect":
		return minf(minf(x, y), minf(w - x, h - y))
	var px := x - w / 2.0
	var py := y - h / 2.0
	if shape == &"circle":
		return h / 2.0 - sqrt(px * px + py * py)
	var worst := INF
	for i in 6:
		worst = minf(worst, h / 2.0 - (px * HEX_X[i] + py * HEX_Y[i]))
	return worst


## Abstand Punkt–Strecke.
static func seg_dist(ax: float, ay: float, bx: float, by: float, px: float, py: float) -> float:
	var dx := bx - ax
	var dy := by - ay
	var l2 := dx * dx + dy * dy
	var t := ((px - ax) * dx + (py - ay) * dy) / l2 if l2 > 0 else 0.0
	t = clampf(t, 0, 1)
	var qx := ax + dx * t - px
	var qy := ay + dy * t - py
	return sqrt(qx * qx + qy * qy)


## Liegt ein Hindernis zwischen zwei Punkten? (Sichtlinie für Fernkampf)
func los_blocked(ax: float, ay: float, bx: float, by: float) -> bool:
	for o in obstacles:
		if seg_dist(ax, ay, bx, by, o.x, o.y) < o.z:
			return true
	return false

class_name Conduit
extends RefCounted
## Leitungs-Rätsel: Von der Quelle aus sollen alle Ziele versorgt sein. Kacheln drehen, Lücken füllen.
## Regeln wie im Web-Stand vom 15.12.2026 (Entscheidungen des Nutzers): ausprobieren kostet nichts, nur die Zeit läuft.
## - Sechseck = große Aufgabe, Quadrat = zwischendurch (verschlüsselte Kiste, Tor).
## - Factory 10 (Strom): fehlende Stücke liegen in der Ablage, dazu ein Köder. Zahnrad-Ketten drehen ihre Partner mit.
## - Solaris (Saft): Lücken sind Samen. Sie wachsen, sobald eine versorgte Leitung in sie zeigt, und welken ohne Saft.

const TIME_S := {"hex": 300, "quad": 150}
const TILE := {"hex": 34.0, "quad": 60.0}

class Cell extends RefCounted:
	var key := Vector2i.ZERO
	var at := Vector2.ZERO
	var kind := &"block"   ## src, tgt, pipe, slot, decoy, block
	var sol := 0           ## Anschlüsse der Lösung (Bit d = Richtung d)
	var base := 0          ## Anschlüsse des liegenden Stücks, −1 = Lücke
	var rot := 0
	var par := -1          ## Richtung zur Quelle
	var grows := false     ## Samen (Solaris)
	var from := -1         ## Richtung des Stamms, wenn gewachsen
	var chain := -1
	var links: Array[Vector2i] = []

var shape: String
var n := 4
var size := 4
var faction: StringName
var cells := {}
var src: Vector2i
var targets: Array[Vector2i] = []
var tray: Array[int] = []
var chains: Array = []
var seeds := 0
var best := 0
var moves := 0
var time_ms := 0
var used_ms := 0

const DIR4: Array[Vector2i] = [Vector2i(0, -1), Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 0)]
const DIR6: Array[Vector2i] = [Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 1), Vector2i(-1, 0), Vector2i(0, -1), Vector2i(1, -1)]


static func turn(m: int, k: int, count: int) -> int:
	k = posmod(k, count)
	var r := 0
	for d in count:
		if (m >> d) & 1:
			r |= 1 << ((d + k) % count)
	return r


static func bits(m: int) -> int:
	var c := 0
	while m > 0:
		c += m & 1
		m >>= 1
	return c


static func min_turn(cur: int, sol: int, count: int) -> int:
	for k in count:
		if turn(cur, k, count) == sol:
			return k
	return 0


func opp(d: int) -> int:
	return (d + n / 2) % n


func cell(k: Vector2i) -> Cell:
	return cells.get(k)


func nb(c: Cell, d: int) -> Cell:
	return cells.get(c.key + (DIR4[d] if n == 4 else DIR6[d]))


func _grid() -> void:
	cells.clear()
	if shape == "quad":
		n = 4
		var s: float = TILE.quad
		for y in size:
			for x in size:
				_cell(Vector2i(x, y), Vector2((x + 0.5) * s, (y + 0.5) * s))
	else:
		n = 6
		var s: float = TILE.hex
		for r in range(-size, size + 1):
			for q in range(-size, size + 1):
				if absi(q + r) <= size:
					_cell(Vector2i(q, r), Vector2(s * sqrt(3.0) * (q + r / 2.0), s * 1.5 * r))


func _cell(k: Vector2i, at: Vector2) -> void:
	var c := Cell.new()
	c.key = k
	c.at = at
	cells[k] = c


static func _shuffle(a: Array, rng: Rng) -> Array:
	for i in range(a.size() - 1, 0, -1):
		var j := rng.int_below(i + 1)
		var x: Variant = a[i]
		a[i] = a[j]
		a[j] = x
	return a


static func create(p_shape: String, p_size: int, seed_value: int, p_faction: StringName) -> Conduit:
	for tries in 120:
		var p := Conduit.new()
		p.shape = p_shape
		p.size = p_size
		p.faction = p_faction
		if p._generate(Rng.new((seed_value * 7919 + tries) & 0x7fffffff)):
			p.time_ms = TIME_S[p_shape] * 1000
			return p
	push_error("Leitungs-Rätsel: kein lösbares Raster (%s %d, %d)" % [p_shape, p_size, seed_value])
	return null


func _generate(rng: Rng) -> bool:
	_grid()
	var all: Array = cells.values()
	var free := {}
	for c: Cell in all:
		free[c.key] = true
	if shape == "quad":
		src = Vector2i(0, size / 2)
		var count := 3 if size >= 6 else 2
		for i in count:
			targets.append(Vector2i(size - 1, roundi((i + 0.5) * size / count - 0.5)))
	else:
		src = Vector2i(-roundi(size / 2.0), size)
		var ring: Array = all.filter(func(c: Cell) -> bool: return maxi(maxi(absi(c.key.x), absi(c.key.y)), absi(c.key.x + c.key.y)) == size and c.at.y < -0.01)
		ring.sort_custom(func(a: Cell, b: Cell) -> bool: return a.at.angle() < b.at.angle())
		var count := 5 if size >= 4 else (4 if size == 3 else 3)
		for i in count:
			var k: Vector2i = ring[roundi(i * (ring.size() - 1.0) / (count - 1))].key
			if not targets.has(k):
				targets.append(k)
	cell(src).kind = &"src"
	free.erase(src)
	for k in targets:
		cell(k).kind = &"tgt"
		free.erase(k)
	# Zufälliger Baum ab der Quelle: höchstens drei Anschlüsse je Kachel, Ziele verzweigen nicht
	var tree := {src: true}
	var front: Array = []
	var grow_from := func(c: Cell) -> void:
		for d in n:
			var b := nb(c, d)
			if b and not tree.has(b.key):
				front.append([c, d, b])
	grow_from.call(cell(src))
	while not front.is_empty():
		var i := rng.int_below(front.size())
		var e: Array = front[i]
		front[i] = front[-1]
		front.pop_back()
		var a: Cell = e[0]
		var b: Cell = e[2]
		if tree.has(b.key) or bits(a.sol) >= 3:
			continue
		tree[b.key] = true
		a.sol |= 1 << int(e[1])
		b.sol |= 1 << opp(e[1])
		if b.kind != &"tgt":
			grow_from.call(b)
	for k in targets:
		if not tree.has(k):
			return false
	# Sackgassen abschneiden
	var cut := true
	while cut:
		cut = false
		for k: Vector2i in tree.keys():
			var c := cell(k)
			if c.kind == &"src" or c.kind == &"tgt" or bits(c.sol) > 1:
				continue
			for d in n:
				if (c.sol >> d) & 1:
					nb(c, d).sol &= ~(1 << opp(d))
			c.sol = 0
			tree.erase(k)
			cut = true
	# Richtung zur Quelle
	var seen := {src: true}
	var queue: Array = [cell(src)]
	while not queue.is_empty():
		var c: Cell = queue.pop_front()
		for d in n:
			if (c.sol >> d) & 1:
				var b := nb(c, d)
				if b and not seen.has(b.key):
					seen[b.key] = true
					b.par = opp(d)
					queue.append(b)
	for c: Cell in all:
		if free.has(c.key) and tree.has(c.key):
			c.kind = &"pipe"
			free.erase(c.key)
		if c.kind in [&"pipe", &"tgt", &"src"]:
			c.base = c.sol
	# Freie Felder: gesperrt oder Köder
	for c: Cell in all:
		if free.has(c.key):
			if rng.int_below(1000) < 300:
				c.kind = &"block"
			else:
				c.kind = &"decoy"
				c.base = 1 | (1 << (1 + rng.int_below(n / 2)))
	# Fehlende Stücke
	var want := (2 if size >= 6 else 1) if shape == "quad" else (3 if size >= 4 else 2)
	var cand: Array = _shuffle(all.filter(func(c: Cell) -> bool: return c.kind == &"pipe" and bits(c.sol) >= 2), rng).slice(0, want)
	if cand.is_empty():
		return false
	var plant := faction == &"solaris"
	for c: Cell in cand:
		c.kind = &"slot"
		c.base = -1
		if plant:
			c.grows = true
			seeds += 1
		else:
			tray.append(turn(c.sol, rng.int_below(n), n))
	if not plant:
		tray.append(1 | (1 << (1 + rng.int_below(n / 2))) if rng.int_below(2) == 0 else 1 | 2 | (1 << (2 + rng.int_below(n - 3))))
		_shuffle(tray, rng)
		best += assignment(cand, tray, n).moves
	for c: Cell in all:
		if c.kind in [&"pipe", &"tgt", &"decoy"]:
			c.rot = rng.int_below(n)
	if not plant:
		_make_chains(all, rng)
	for c: Cell in all:
		if c.kind in [&"pipe", &"tgt"] and c.links.is_empty():
			best += min_turn(turn(c.base, c.rot, n), c.sol, n)
	for ch: Array in chains:
		best += chain_best(ch).moves
	return best > 0


## Zahnrad-Ketten aus zwei bis drei benachbarten Kacheln. Verdreht wird mit Kettenzügen, also bleibt alles lösbar.
func _make_chains(all: Array, rng: Rng) -> void:
	var want := (3 if size >= 6 else 2) if shape == "quad" else (4 if size >= 4 else (3 if size == 3 else 2))
	var fits := func(c: Cell) -> bool: return c != null and c.kind in [&"pipe", &"tgt"] and c.links.is_empty()
	for first: Cell in _shuffle(all.filter(fits), rng):
		if chains.size() >= want:
			return
		if not fits.call(first):
			continue
		var ch: Array = [first]
		var length := 2 + rng.int_below(2)
		while ch.size() < length:
			var opts: Array = []
			for d in n:
				var b := nb(ch[-1], d)
				if fits.call(b) and not ch.has(b):
					opts.append(b)
			if opts.is_empty():
				break
			ch.append(opts[rng.int_below(opts.size())])
		if ch.size() < 2:
			continue
		for i in ch.size() - 1:
			ch[i].links.append(ch[i + 1].key)
			ch[i + 1].links.append(ch[i].key)
		for c: Cell in ch:
			c.chain = chains.size()
			c.rot = 0
		for c: Cell in ch:
			var k := rng.int_below(n)
			c.rot += k
			for o in c.links:
				cell(o).rot += k
		chains.append(ch.map(func(c: Cell) -> Vector2i: return c.key))


## Beste Zuordnung der Ablage zu den Lücken: {moves, pieces: Ablage-Index je Lücke}
static func assignment(slots: Array, pieces: Array, count: int) -> Dictionary:
	var out := {moves = 9999, pieces = []}
	_assign(slots, pieces, count, 0, 0, [], out)
	return out


static func _assign(slots: Array, pieces: Array, count: int, i: int, sum: int, pick: Array, out: Dictionary) -> void:
	if sum >= out.moves:
		return
	if i == slots.size():
		out.moves = sum
		out.pieces = pick.duplicate()
		return
	for j in pieces.size():
		if pick.has(j):
			continue
		var k := -1
		for r in count:
			if turn(pieces[j], r, count) == slots[i].sol:
				k = r
				break
		if k < 0:
			continue
		pick.append(j)
		_assign(slots, pieces, count, i + 1, sum + 1 + k, pick, out)
		pick.pop_back()


## Kürzeste Lösung einer Kette durch Ausprobieren: {moves, turns}
func chain_best(ch: Array) -> Dictionary:
	var m := ch.size()
	var out := {moves = 99, turns = []}
	var total := 1
	for i in m:
		total *= n
	for v in total:
		var t: Array[int] = []
		var x := v
		var sum := 0
		for i in m:
			t.append(x % n)
			sum += x % n
			x /= n
		if sum >= out.moves:
			continue
		var ok := true
		for i in m:
			var c := cell(ch[i])
			var k := c.rot + t[i]
			for o in c.links:
				k += t[ch.find(o)]
			if turn(c.base, k, n) != c.sol:
				ok = false
				break
		if ok:
			out.moves = sum
			out.turns = t
	return out


# ---------------------------------------------------------------- Spielen

## Aktuelle Anschlüsse
func mask(c: Cell) -> int:
	if c.kind == &"src":
		return c.sol
	if c.kind == &"block" or c.base < 0:
		return 0
	return turn(c.base, c.rot, n)


## Versorgte Kacheln mit Abstand zur Quelle
func powered() -> Dictionary:
	var on := {src: 0}
	var queue: Array = [cell(src)]
	while not queue.is_empty():
		var c: Cell = queue.pop_front()
		var m := mask(c)
		for d in n:
			if (m >> d) & 1:
				var b := nb(c, d)
				if b and not on.has(b.key) and (mask(b) >> opp(d)) & 1:
					on[b.key] = on[c.key] + 1
					queue.append(b)
	return on


## Solaris: Samen wachsen oder welken. Liefert die frisch gewachsenen Kacheln.
func grow() -> Array[Vector2i]:
	var fresh: Array[Vector2i] = []
	if faction != &"solaris":
		return fresh
	for it in 30:
		var changed := false
		var on := powered()
		for c: Cell in cells.values():
			if not c.grows:
				continue
			if c.base >= 0:
				var b := nb(c, c.from)
				if not (b and on.has(b.key) and (mask(b) >> opp(c.from)) & 1):
					c.base = -1
					c.from = -1
					fresh.erase(c.key)
					changed = true
			else:
				for d in n:
					var b := nb(c, d)
					if b and on.has(b.key) and (mask(b) >> opp(d)) & 1:
						c.base = turn(c.sol, d - c.par, n)
						c.rot = 0
						c.from = d
						fresh.append(c.key)
						changed = true
						break
		if not changed:
			break
	return fresh


func can_turn(c: Cell) -> bool:
	return c.kind in [&"pipe", &"tgt", &"decoy"] or (c.kind == &"slot" and c.base >= 0 and not c.grows)


## Dreht eine Kachel samt Kettenpartnern. Liefert die gedrehten Kacheln.
func turn_cell(k: Vector2i) -> Array[Vector2i]:
	var c := cell(k)
	var out: Array[Vector2i] = []
	if c == null or status() != "playing" or not can_turn(c):
		return out
	moves += 1
	out.append(k)
	out.append_array(c.links)
	for o in out:
		cell(o).rot += 1
	return out


## Stück aus der Ablage in eine Lücke legen. Was dort lag, geht zurück in die Ablage.
func place(i: int, k: Vector2i) -> bool:
	var c := cell(k)
	if status() != "playing" or c == null or c.kind != &"slot" or c.grows or i < 0 or i >= tray.size():
		return false
	var piece := tray[i]
	tray.remove_at(i)
	if c.base >= 0:
		tray.append(turn(c.base, c.rot, n))
	c.base = piece
	c.rot = 0
	moves += 1
	return true


func targets_on() -> int:
	var on := powered()
	var c := 0
	for k in targets:
		c += 1 if on.has(k) else 0
	return c


func status() -> String:
	if targets_on() == targets.size():
		return "won"
	return "lost" if used_ms >= time_ms else "playing"


func tick(ms: int) -> void:
	if used_ms < time_ms:
		used_ms = mini(time_ms, used_ms + maxi(0, ms))


func seconds_left() -> int:
	return maxi(0, ceili((time_ms - used_ms) / 1000.0))


## Kürzeste Lösung ausführen (Tests, Vorführung)
func solve() -> void:
	var slots: Array = cells.values().filter(func(c: Cell) -> bool: return c.kind == &"slot" and not c.grows)
	var fit := assignment(slots, tray, n)
	var pieces: Array = fit.pieces.map(func(j: int) -> int: return tray[j])
	for i in slots.size():
		place(tray.find(pieces[i]), slots[i].key)
	for c: Cell in cells.values():
		if (c.kind in [&"pipe", &"tgt"] or (c.kind == &"slot" and not c.grows)) and c.links.is_empty():
			for i in min_turn(turn(c.base, c.rot, n), c.sol, n):
				turn_cell(c.key)
	for ch: Array in chains:
		var b := chain_best(ch)
		for i in ch.size():
			for j in b.turns[i]:
				turn_cell(ch[i])
	grow()

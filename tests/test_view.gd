extends RefCounted
## Die Anzeige zeigt, was wirklich passiert. Jeder Kampf aus Akt 1 läuft hier einmal mit dem echten Kampfbildschirm.
## Der Automat (tools/bot.gd) spielt ohne Bild und merkt nicht, wenn jemand unsichtbar kämpft.

const Fights := preload("res://tools/fights.gd")
## So lange darf ein Besiegter höchstens liegen bleiben (Sekunden im Kampf)
const FADE_MAX := 3.0

var t: SceneTree


## Was an einer Figur nicht zu ihrer Einheit passt, sonst ""
func _wrong(v: BattleView, a: Actor, down: Dictionary) -> String:
	var u := a.unit
	if u.reserve_wave > 0:
		return "wartet auf seine Welle, ist aber zu sehen" if a.rig.visible or a.ring.visible else ""
	if u.captured or u.capsule_end_ms >= 0:
		return ""
	if u.alive:
		if not a.shown() or not a.ring.visible or a.rig.scale.y < a.scale * 0.95:
			return "kämpft, ist aber nicht zu sehen"
		if a.goal.distance_to(v.to_world(u.x, u.y)) > 0.01:
			return "steht woanders als gezeigt"
		return ""
	if not down.has(u.id):
		down[u.id] = v.battle.ms
	elif v.battle.ms - down[u.id] > FADE_MAX * 1000.0 and a.rig.visible:
		return "ist besiegt, liegt aber noch da"
	return ""


## Wer zurückweicht, behält sein Ziel im Blick und geht rückwärts (Nutzer, 27.12.2026)
func _turns_back(v: BattleView, a: Actor, before: Vector2) -> bool:
	var tgt := v.actor(a.unit.target_id)
	var go := a.pos - before
	if not a.unit.alive or tgt == null or not tgt.unit.alive or go.length() < 0.06 or a.unit.stun_until_ms > v.battle.ms:
		return false
	var look := atan2(tgt.pos.x - a.pos.x, tgt.pos.y - a.pos.y)
	return absf(wrapf(atan2(go.x, go.y) - look, -PI, PI)) > 2.2 and absf(wrapf(a.yaw - look, -PI, PI)) > 1.6


func test_everyone_in_a_fight_is_seen() -> void:
	Game.write = false
	var list: Array = await Fights.collect()
	var waves := 0
	var turned := 0
	var steps := 0
	for i in list.size():
		if not t.mine(i):
			continue
		var f: Dictionary = list[i]
		Game.s = Game.fresh()
		Game.s.capsules = 3
		# Stark genug, damit auch die letzte Welle drankommt
		for id: String in ["molok", "kaliber", "chlora", "kingx", "rotor"]:
			Game.add_arc(id, mini(Build.MAX_LEVEL, f.lv + 4), "fair")
		var req: Dictionary = f.req.duplicate()
		req.can_catch = req.get("kind", "wild") == "wild"
		var b := BattleScreen.create(req)
		t.root.add_child(b)
		for n: Node in [b, b.view, b.overlay]:
			n.set_process(false)
		b.view.ended.disconnect(b._on_ended)
		var said: Array = []
		b.view.banner.connect(func(text: String, _sub: String, _col: Color) -> void:
			if text.begins_with("Welle"):
				said.append(text))
		b._begin()
		b.view.speed = 3.0
		var down := {}
		var bad := ""
		var n := 0
		while b.battle.outcome == &"" and n < 2000 and bad == "":
			n += 1
			if b.battle.can_throw_capsule():
				b._throw()
			var before := b.view.actors.map(func(a: Actor) -> Vector2: return a.pos)
			b.view._process(0.1)
			b._process(0.1)
			for k in b.view.actors.size():
				var a := b.view.actors[k]
				steps += 1
				turned += 1 if _turns_back(b.view, a, before[k]) else 0
				var w := _wrong(b.view, a, down)
				if w != "" and bad == "":
					bad = "%s: %s %s (Welle %d, %.1f s)" % [f.key, a.def.name, w, b.battle.wave + 1, b.battle.ms / 1000.0]
		t.ok(bad == "", bad)
		if bad == "":
			t.ok(b.battle.wave == b.battle.waves - 1, "%s: alle %d Wellen waren dran" % [f.key, b.battle.waves])
			t.eq(said, range(2, b.battle.waves + 1).map(func(w: int) -> String: return "Welle %d von %d" % [w, b.battle.waves]), "%s: Ansage der Wellen" % f.key)
			b._report(b.battle.outcome)
			# „Neuer Plan“: Beim zweiten Versuch stehen alle wieder da, auch wer besiegt oder gefangen war
			b._restart()
			for k in 3:
				b.view._process(0.1)
			for a in b.view.actors:
				t.ok(a.shown() and a.ring.visible and a.rig.scale.y > a.scale * 0.95, "%s, zweiter Versuch: %s steht im Plan" % [f.key, a.def.name])
			b._begin()
			down.clear()
			for k in 5:
				b.view._process(0.1)
			for a in b.view.actors:
				var w := _wrong(b.view, a, down)
				t.ok(w == "", "%s, zweiter Versuch: %s %s" % [f.key, a.def.name, w])
		waves += 1 if b.battle.waves > 1 else 0
		b.free()
	t.ok(turned <= steps / 500, "Beim Zurückweichen dreht keiner dem Ziel den Rücken zu (%d von %d Bildern)" % [turned, steps])
	# Godot räumt am Ende eines Bildes auf
	await t.process_frame
	await t.process_frame
	t.eq(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)), 0, "Kein Kampf lässt Bauteile zurück")
	if t.shards == 1:
		t.ok(waves == 2, "Zwei Kämpfe mit Wellen: Reaktor und Nordtor")

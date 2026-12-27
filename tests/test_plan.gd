extends RefCounted
## Aufstellung, Taktik, Fang: Regeln des Plans.

var t: SceneTree


static func fight(seed_value: int, a: Array, b: Array, plan_a: Dictionary, plan_b: Dictionary, extra := {}) -> Battle:
	var n := maxi(a.size(), b.size())
	var ar := PlanData.arena_for(n)
	var ea: Array = a.map(func(x): return {def = x} if x is Dictionary else {def = Build.compile(x)})
	var eb: Array = b.map(func(x): return {def = x} if x is Dictionary else {def = Build.compile(x)})
	var s := PlanData.RULES.duplicate()
	s.merge({
		seed = seed_value, arena = ar, plans = [plan_a, plan_b],
		sides = [PlanData.placements(ea, plan_a.formation, 0, ar, n), PlanData.placements(eb, plan_b.formation, 1, ar, n)],
	})
	s.merge(extra, true)
	return Battle.create(s)


func test_cycle_is_closed() -> void:
	for f in PlanData.FORMATIONS:
		var wins := 0
		var loses := 0
		for g in PlanData.FORMATIONS:
			wins += 1 if PlanData.matchup(f, g) > 0 else 0
			loses += 1 if PlanData.matchup(f, g) < 0 else 0
		t.ok(wins == 1 and loses == 1, "%s schlägt genau eine und verliert gegen genau eine" % f)
		t.eq(PlanData.matchup(PlanData.counter_of(f), f), 1, "Konter von %s stimmt" % f)


func test_slots_fit_into_arena() -> void:
	for n in [3, 5]:
		var ar := PlanData.arena_for(n)
		for f in PlanData.FORMATIONS:
			var s := PlanData.slots(f, n)
			t.eq(s.size(), n, "%s hat %d Plätze" % [f, n])
			for i in n:
				t.ok(absi(s[i][1]) < ar.w / 2 - 300 and s[i][2] > 1000 and s[i][2] < ar.h / 2 - 300, "%s %d Platz %d liegt im Feld" % [f, n, i])


func test_auto_assign_uses_everyone() -> void:
	var defs := ["kaliber", "molok", "chlora", "kingx", "zenith"].map(func(x): return ArcData.arc(x))
	for f in PlanData.FORMATIONS:
		for n in [3, 5]:
			var got := PlanData.auto_assign(defs.slice(0, n), f, n)
			var sorted := got.duplicate()
			sorted.sort()
			t.eq(sorted, range(n), "%s %d: jeder bekommt genau einen Platz" % [f, n])
	var w := PlanData.auto_assign(defs.slice(0, 3), &"wall", 3)
	t.ok(w[0] == 1 or w[1] == 1, "Molok steht im Wall vorn")


func test_same_seed_same_fight() -> void:
	var a := fight(7, ["kingx", "kaliber", "chlora"], ["baobab", "flare", "bloom"], {formation = &"wedge", tactic = &"volley"}, {formation = &"fan", tactic = &"hunt"})
	var b := fight(7, ["kingx", "kaliber", "chlora"], ["baobab", "flare", "bloom"], {formation = &"wedge", tactic = &"volley"}, {formation = &"fan", tactic = &"hunt"})
	a.run_to_end()
	b.run_to_end()
	t.eq([a.outcome, a.ms, a.units.map(func(u): return u.hp)], [b.outcome, b.ms, b.units.map(func(u): return u.hp)], "Gleicher Startwert, gleicher Kampf")


## Mit einem Plan gilt immer die Plan-KI. Und: Niemand steht lange untätig herum, solange ein Gegner lebt.
func test_nobody_idles() -> void:
	var forced := fight(1, ["molok"], ["kingx"], {formation = &"wall", tactic = &"focus"}, {formation = &"wedge", tactic = &"hunt"}, {ai = &"natural"})
	t.eq(forced.ai, &"plan", "Ein Plan erzwingt die Plan-KI")
	var teams := [["hysterio", "kingx", "rotor"], ["kaliber", "molok", "trombus"], ["zenith", "baobab", "chlora"], ["flare", "tendril", "bloom"], ["saboto", "distolio", "kaliber"]]
	for i in 20:
		var fa: StringName = PlanData.FORMATIONS[i % 4]
		var fb: StringName = PlanData.FORMATIONS[(i / 4) % 4]
		var b := fight(40 + i, teams[i % 5], teams[(i + 1 + i / 5) % 5], {formation = fa, tactic = PlanData.TACTICS[i % 5]}, {formation = fb, tactic = PlanData.TACTICS[(i + 2) % 5]})
		var last := {}
		var worst := 0
		var who := ""
		while b.outcome == &"":
			var before: Array = b.units.map(func(u: Unit) -> Array: return [u.x, u.y, u.damage_dealt, u.ability_ready])
			b.step()
			for u in b.units:
				var was: Array = before[u.id]
				if not u.alive or absi(u.x - was[0]) + absi(u.y - was[1]) > 8 or u.damage_dealt != was[2] or u.windup_end_ms >= 0 or b.ms < u.stun_until_ms or u.channel_end_ms >= 0:
					last[u.id] = b.ms
				var idle: int = b.ms - last.get(u.id, 0)
				if idle > worst:
					worst = idle
					who = "%s auf Seite %d" % [u.def.id, u.side]
		t.ok(worst <= 13000, "Kampf %d (%s gegen %s): %s steht %.1f s untätig" % [i, fa, fb, who, worst / 1000.0])
		t.ok(b.ms < PlanData.RULES.time_limit_ms, "Kampf %d endet vor dem Zeitlimit" % i)


func test_edge_goes_to_better_formation() -> void:
	var b := fight(1, ["molok", "kingx", "kaliber"], ["molok", "kingx", "kaliber"], {formation = &"wall", tactic = &"instinct"}, {formation = &"wedge", tactic = &"instinct"})
	t.eq(b.edge_side, 0, "Wall ist gegen Keil im Vorteil")
	var c := fight(1, ["molok", "kingx", "kaliber"], ["molok", "kingx", "kaliber"], {formation = &"wall", tactic = &"instinct"}, {formation = &"pincer", tactic = &"instinct"})
	t.eq(c.edge_side, -1, "Wall gegen Zange ist ausgeglichen")


func test_tactic_switch_has_cooldown() -> void:
	var b := fight(3, ["molok", "kingx", "kaliber"], ["baobab", "tendril", "zenith"], {formation = &"wall", tactic = &"instinct"}, {formation = &"wall", tactic = &"instinct"})
	b.step()
	t.ok(b.switch_tactic(0, &"focus"), "Wechsel ist erlaubt")
	b.step()
	t.eq(b.tactic[0], &"focus", "Taktik ist gewechselt")
	t.ok(not b.switch_tactic(0, &"hunt"), "Zweiter Wechsel muss warten")
	for i in Battle.TACTIC_COOLDOWN_MS / Battle.TICK_MS:
		b.step()
	t.ok(b.outcome != &"" or b.can_switch_tactic(0), "Nach der Wartezeit geht es wieder")


func test_focus_hits_one_target() -> void:
	var b := fight(3, ["molok", "kingx", "kaliber"], ["baobab", "tendril", "zenith"], {formation = &"wedge", tactic = &"focus"}, {formation = &"wall", tactic = &"instinct"})
	for i in 200:
		b.step()
	var targets := {}
	for u in b.units:
		# Wen die gegnerische Front gestellt hat, der kämpft erst gegen sie
		if u.side == 0 and u.alive and u.taunt_by < 0 and u.held_by < 0:
			targets[u.target_id] = true
	t.ok(targets.size() <= 1, "Fokus: alle auf ein Ziel (%s)" % [targets.keys()])


## Front bindet: Kingx will mit dem Keil zur hinteren Reihe und bleibt an Molok hängen.
func test_front_holds_the_line() -> void:
	var b := fight(3, ["molok", "zenith", "chlora"], ["tendril", "saboto", "rotor"], {formation = &"wall", tactic = &"instinct"}, {formation = &"wedge", tactic = &"hunt"})
	var held := 0
	var most := 0
	while b.outcome == &"" and b.ms < 60000:
		b.step()
		var load := {}
		for u in b.units:
			if u.alive and u.held_by >= 0 and b.unit(u.held_by) != null:
				held += 1
				load[u.held_by] = load.get(u.held_by, 0) + 1
				most = maxi(most, load[u.held_by])
				t.ok(b.units[u.held_by].arc_class == &"frontliner" and not b.units[u.held_by].is_drone, "nur Frontkämpfer halten auf")
	t.ok(held > 0, "die Front hält jemanden auf")
	t.ok(most <= Battle.HOLD_MAX, "höchstens %d gleichzeitig (%d)" % [Battle.HOLD_MAX, most])


## Satz zurück: weit genug, um lesbar zu sein, und nicht öfter als erlaubt.
func test_shooters_hop_once_not_shuffle() -> void:
	var hops := 0
	for s in 6:
		var b := fight(s, ["molok", "zenith", "kaliber"], ["kingx", "hysterio", "rotor"], {formation = &"wall", tactic = &"instinct"}, {formation = &"wedge", tactic = &"hunt"})
		var last := {}
		var from := {}
		while b.outcome == &"" and b.ms < 60000:
			var seen := b.events.size()
			var at := {}
			for u in b.units:
				at[u.id] = Vector2(u.x, u.y)
			b.step()
			for i in range(seen, b.events.size()):
				var e: Dictionary = b.events[i]
				if e.t == &"hop":
					hops += 1
					t.ok(not last.has(e.unit) or e.ms - last[e.unit] >= Battle.HOP_COOLDOWN_FAN_MS, "Abklingzeit eingehalten")
					last[e.unit] = e.ms
					from[e.unit] = at[e.unit]
			for id: int in from.keys():
				var u := b.units[id]
				if not u.alive or u.hop_until_ms <= 0:
					from.erase(id)
				elif b.ms >= u.hop_until_ms:
					t.ok(Vector2(u.x, u.y).distance_to(from[id]) > 800, "ein Satz ist weit (%d)" % int(Vector2(u.x, u.y).distance_to(from[id])))
					from.erase(id)
	t.ok(hops > 0, "es gab Sätze zurück")


## Drohnen im Keil stürmen nicht mehr an der Front vorbei zur hinteren Reihe.
func test_drones_take_the_nearest() -> void:
	var drone := ArcData.make_drone(&"melee", &"solaris", ArcData.arc("tendril"))
	var b := fight(5, ["molok", "zenith", "chlora"], ["tendril", drone, drone], {formation = &"wall", tactic = &"instinct"}, {formation = &"wedge", tactic = &"instinct"})
	b.step()
	for u in b.units:
		if u.is_drone:
			var near: Unit = null
			for e in b.units:
				if e.side != u.side and (near == null or b.edge_dist(u, e) < b.edge_dist(u, near)):
					near = e
			t.eq(u.target_id, near.id, "Drohne nimmt das nächste Ziel")


func test_volley_fires_together() -> void:
	var b := fight(5, ["kingx", "rotor", "saboto"], ["baobab", "molok", "tendril"], {formation = &"wall", tactic = &"volley"}, {formation = &"wall", tactic = &"instinct"})
	b.run_to_end()
	t.ok(b.stat_volleys[0] >= 2, "Salve wurde mehrfach gezündet (%d)" % b.stat_volleys[0])


func test_capsule_catches_or_breaks() -> void:
	var caught := 0
	var broke := 0
	for s in 40:
		var b := fight(s, ["molok", "kingx", "kaliber"], ["tendril"], {formation = &"wall", tactic = &"instinct"}, {formation = &"wedge", tactic = &"instinct"}, {wild = true, capsules = 3})
		while b.outcome == &"":
			if b.can_throw_capsule():
				var u := b.capsule_target()
				t.ok(b.catch_chance_pm(u) >= Battle.CAPSULE_BASE_PM, "Chance hat einen Sockel")
				b.throw_capsule()
			b.step()
		for e in b.events:
			if e.t == &"capsule_end":
				caught += 1 if e.success else 0
				broke += 0 if e.success else 1
		if b.units[3].captured:
			t.eq(b.outcome, &"victory", "Letzter Gegner gefangen: Sieg")
	t.ok(caught > 8 and broke > 3, "Kapseln gelingen und platzen (%d / %d)" % [caught, broke])


func test_every_arc_counts_once() -> void:
	# Zwei F10 + ein Solaris: Serienfertigung ja, Solaris Unite nein (die alte Adapter-Regel ist im Spiel aus)
	var b := fight(3, ["molok", "kaliber", "chlora"], ["molok", "kaliber", "chlora"], {formation = &"wall", tactic = &"instinct"}, {formation = &"wall", tactic = &"instinct"}, {traits = [true, true]})
	t.eq(Traits.stage_of(b.traits[0], &"factory10"), 1, "zwei F10-ARCs geben Stufe 1")
	t.eq(Traits.stage_of(b.traits[0], &"solaris"), 0, "ein einzelner Solaris-ARC gibt keinen Verbund")
	var shown := Traits.side_traits([{def = Build.compile("molok"), faction = &"factory10"}, {def = Build.compile("kaliber"), faction = &"factory10"}, {def = Build.compile("chlora"), faction = &"solaris"}])
	t.eq(shown[&"solaris"].effective, 1, "die Anzeige zählt genauso")

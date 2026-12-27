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
		if u.side == 0 and u.alive and u.taunt_by < 0:
			targets[u.target_id] = true
	t.ok(targets.size() <= 1, "Fokus: alle auf ein Ziel (%s)" % [targets.keys()])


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

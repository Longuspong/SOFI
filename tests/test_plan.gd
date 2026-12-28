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


## Nutzer, 28.12.2026, nach einem Kampf gegen Tendril und Distolio: „er schlägt zu aber bekommt keinen attackpuls gutgeschrieben“
## Jeder Schlag füllt genau ein Feld, egal was der Gegner tut. Blockiert ist nur die Fähigkeit, nicht das Laden.
func test_every_strike_counts() -> void:
	var foes: Array = ["saboto", "rotor", "flare", "distolio", "tendril"].map(func(x: String) -> Dictionary: return Build.compile(x, {level = 12, charger = "chaos", nodes = SkillData.path(0, 8)}))
	for k in 8:
		for id: String in ["kingx", "rotor", "saboto", "distolio", "flare", "tendril", "kaliber"]:
			if not t.mine(k):
				continue
			var mine: Array = [id] + ["baobab", "trombus", "bloom", "zenith"]
			var b := fight(70 + k, mine, foes, {formation = PlanData.FORMATIONS[k % 4], tactic = &"instinct"}, {formation = &"pincer", tactic = PlanData.TACTICS[k % 5]})
			var u: Unit = b.units.filter(func(x: Unit) -> bool: return x.side == 0 and x.def.id == id)[0]
			var ok := true
			var blocked := true
			var strikes := 0
			while b.outcome == &"" and u.alive and b.ms < 60000:
				var before := u.pulse_max if u.ability_ready else u.pulse
				b.events.clear()
				var landed: Array = b.impacts.filter(func(x: Dictionary) -> bool: return x.attacker == u.id and x.heal < 0 and not x.no_pulse and x.at_ms <= b.ms and b.unit(x.target) != null)
				var held := u.pulse_hold_until_ms > b.ms
				b.step()
				if not u.alive or b.outcome != &"":
					break
				if b.events.any(func(e: Dictionary) -> bool: return e.t == &"ability" and e.unit == u.id and not e.get("echo", false)):
					blocked = blocked and not held
					continue
				var hits := landed.size() + (b.events.filter(func(e: Dictionary) -> bool: return e.t == &"fire" and e.attacker == u.id and not e.heal and e.impact_ms <= b.ms - Battle.TICK_MS).size())
				var after := u.pulse_max if u.ability_ready else u.pulse
				strikes += hits
				if hits > 0 and after < mini(u.pulse_max, before + hits * 1000):
					ok = false
			t.ok(ok, "%s, Kampf %d: Jeder Treffer lädt den Puls (%d Treffer)" % [id, k, strikes])
			t.ok(blocked, "%s, Kampf %d: Blockiert heißt, er setzt die Fähigkeit nicht ein" % [id, k])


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


## Niemand steht am Anfang herum (Nutzer, 28.12.2026: „Kingx und Rotor haben erstmal am Anfang rumgestanden“).
## Wer weder läuft noch kämpft noch zielt, steht. Höchstens zwei Sekunden am Stück sind erlaubt.
func test_nobody_stands_around() -> void:
	var teams := {
		3: [["molok", "rotor", "kingx"], ["baobab", "kingx", "tendril"], ["kaliber", "rotor", "bloom"], ["saboto", "tendril", "chlora"]],
		5: [["molok", "rotor", "kingx", "kaliber", "chlora"], ["baobab", "tendril", "kingx", "zenith", "flare"]],
	}
	for n: int in teams:
		for f in PlanData.FORMATIONS:
			for g in PlanData.FORMATIONS:
				for i in teams[n].size():
					var b := fight(5 + i, teams[n][i], teams[n][(i + 1) % teams[n].size()], {formation = f, tactic = &"instinct"}, {formation = g, tactic = &"focus"})
					var still := {}
					var worst := [0, ""]
					while b.outcome == &"" and b.ms < 12000:
						var was := b.units.map(func(u: Unit) -> Vector2: return Vector2(u.x, u.y))
						b.step()
						for u in b.units:
							var foe := b.unit(u.target_id)
							var busy: bool = u.windup_end_ms >= 0 or u.channel_end_ms >= 0 or b.ms < u.ability_anim_until_ms or b.ms < u.stun_until_ms or u.ability_pause_until_ms > 0 or not u.burst_ids.is_empty()
							var idle: bool = u.alive and not busy and not (foe != null and b.in_reach(u, foe)) and was[u.id].distance_to(Vector2(u.x, u.y)) < 12.0
							still[u.id] = still.get(u.id, 0) + 50 if idle else 0
							if still[u.id] > worst[0]:
								worst = [still[u.id], u.def.name]
					t.ok(worst[0] <= 2000, "%s gegen %s, %d gegen %d: %s steht %.1f s herum" % [f, g, n, n, worst[1], worst[0] / 1000.0])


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


func test_every_arc_counts_once() -> void:
	# Zwei F10 + ein Solaris: Serienfertigung ja, Solaris Unite nein (die alte Adapter-Regel ist im Spiel aus)
	var b := fight(3, ["molok", "kaliber", "chlora"], ["molok", "kaliber", "chlora"], {formation = &"wall", tactic = &"instinct"}, {formation = &"wall", tactic = &"instinct"}, {traits = [true, true]})
	t.eq(Traits.stage_of(b.traits[0], &"factory10"), 1, "zwei F10-ARCs geben Stufe 1")
	t.eq(Traits.stage_of(b.traits[0], &"solaris"), 0, "ein einzelner Solaris-ARC gibt keinen Verbund")
	var shown := Traits.side_traits([{def = Build.compile("molok"), faction = &"factory10"}, {def = Build.compile("kaliber"), faction = &"factory10"}, {def = Build.compile("chlora"), faction = &"solaris"}])
	t.eq(shown[&"solaris"].effective, 1, "die Anzeige zählt genauso")


## Der Bericht sagt, was der Charger gebracht hat, und ob er zum Material passte (Nutzer, 27.12.2026: „Es ist unklar was Charger machen“)
func test_report_tells_what_the_charger_did() -> void:
	Game.write = false
	Game.s = Game.fresh()
	var plan := {formation = &"wall", tactic = &"instinct"}
	var steel := ["molok", "kingx", "saboto"]
	var wood := ["baobab", "chlora", "tendril"]
	for el: StringName in ElementData.KEYS:
		for foes: Array in [steel, wood]:
			var own := ["kingx", "hysterio", "rotor"].map(func(id: String) -> Dictionary: return Build.compile(id, {level = 5, charger = String(el)}))
			var b := fight(11, own, foes, plan, plan)
			while b.outcome == &"" and b.ms < 120000:
				b.step()
			var name := "%s gegen %s" % [el, "Stahl" if foes == steel else "Holz"]
			var s := Insight.charge_sum(b, el)
			t.ok(s.n > 0, "%s: hat ausgelöst (%d-mal, %d Schaden)" % [name, s.n, s.damage])
			t.eq(s.damage > 0, el != &"chaos", "%s: macht Schaden, nur Chaos nicht" % name)
			var fit := ElementData.eff_pm(ElementData.KEYS.find(el), &"factory10" if foes == steel else &"solaris")
			t.eq([s.strong > 0, s.tough > 0], [fit > 1000, fit < 1000], "%s: Material stimmt" % name)
			t.eq(Insight.charge_sum(b, el, 1).n, 0, "%s: Die Gegner haben keinen Charger" % name)
			if s.n >= 3:
				var said: Array = Insight.of(b).filter(func(l: Dictionary) -> bool: return l.glyph == el and l.tone != 0)
				t.eq(said.size(), 1, "%s: steht genau einmal im Bericht" % name)
				var text: String = said[0].text if not said.is_empty() else ""
				t.ok(text.contains("%d-mal" % s.n), "%s: „%s“" % [name, text])
				t.eq(text.contains("Genau richtig"), s.strong >= 3, "%s: Lob nur beim richtigen Material" % name)
				t.eq(text.contains("langsam"), s.tough >= 3, "%s: Hinweis nur beim falschen Material" % name)

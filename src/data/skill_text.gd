class_name SkillText
extends RefCounted
## Sätze zu den Knoten im Skilltree. Sie entstehen aus den Änderungen und nennen den echten Wert:
## „Einholen zieht 4,5 statt 3 Felder weit.“ So laufen Text und Wirkung nie auseinander, und niemand muss Fachwörter kennen.

## Pfad → [Satz, Einheit]. Heißt derselbe Wert je nach Passive oder Fähigkeit etwas anderes, steht deren Art davor.
## {n} neu, {a} alt, {p} Unterschied in Prozent, {d} Unterschied als Zahl, {x} das Wievielfache, {f} Name der Fähigkeit.
## Einheit: pm = Promille, gezeigt als Prozent · ms = Sekunden · field = Felder · "" = Zahl. [] = steht schon im Satz eines anderen Werts.
const VALUES := {
	"stats.integrity": ["{p} Integrität.", ""],
	"stats.armor": ["{d} Panzerung.", ""],
	"stats.speed": ["{p} Lauftempo.", ""],
	"stats.power": ["{p} auf alles, was er austeilt: Schaden, Reparatur, Schild und Verstärkung.", ""],
	"weapon.damage": ["{p} Schaden.", ""],
	"weapon.attack_speed": ["{p} Angriffstempo.", ""],
	"weapon.range": ["Schießt {n} statt {a} Felder weit.", "field"],
	"weapon.penetration": ["Ignoriert {n} statt {a} Panzerung.", ""],
	"weapon.shieldbreaker": ["Ignoriert {n} statt {a} Schildabwehr.", ""],
	"weapon.shape.width": ["Der Strahl ist {x} so breit.", ""],
	"weapon.shape.radius": ["Einschläge treffen {n} statt {a} Felder weit.", "field"],
	"weapon.ability.damage": ["{f}: {p} Schaden.", ""],
	"seal_shield.amount": ["{f} gibt {q} mehr Schild.", ""],
	"sowing.amount": ["{f} repariert {q} mehr.", ""],
	"weapon.ability.radius": ["{f} wirkt {n} statt {a} Felder weit.", "field"],
	"weapon.ability.width": [],
	"weapon.ability.duration_ms": ["{f} wirkt {n} statt {a} lang.", "ms"],
	"weapon.ability.repair_lock_ms": ["{f} sperrt die Reparatur {n} statt {a} lang.", "ms"],
	"weapon.ability.share_pm": ["{f} gibt {n} statt {a} des Schadens zurück.", "pm"],
	"weapon.ability.taunt_radius": ["{f} provoziert {n} statt {a} Felder weit.", "field"],
	"weapon.ability.pull_distance": ["{f} zieht {n} statt {a} Felder weit.", "field"],
	"weapon.ability.jumps": ["{f} springt auf {n} statt {a} weitere Gegner.", ""],
	"weapon.ability.jump_range": ["{f} springt {n} statt {a} Felder weit.", "field"],
	"weapon.ability.power_pm": ["{f} macht Verbündete {n} statt {a} stärker.", "pm"],
	"hardening.decay_ms": ["Seine Verhärtung hält ohne neue Treffer {n} statt {a}.", "ms"],
	"bloodrush.max_damage_pm": ["Blutrausch wirkt {q} stärker.", ""],
	"bloodrush.max_attack_speed_pm": [],
	"focusing.per_extra_pm": ["+{n} statt +{a} Schaden für jeden weiteren Gegner im Strahl.", "pm"],
	"focusing.max_pm": [],
	"field_care.share_pm": ["Versorgt Verbündete mit {n} statt {a} seines Waffenschadens.", "pm"],
	"shield_wall.share_pm": ["Übernimmt {n} statt {a} des Schadens von Verbündeten in der Nähe.", "pm"],
	"shield_wall.radius": ["Schützt Verbündete {n} statt {a} Felder weit.", "field"],
	"binding.boost_pm": ["Sein Partner macht +{n} statt +{a} Schaden gegen alle, die ihn angreifen.", "pm"],
	"heat_up.per_second_pm": ["Heizt {x} so schnell auf.", ""],
	"heat_up.max_pm": ["Heizt bis +{n} statt +{a} Schaden auf.", "pm"],
	"load_sharing.max_boost_pm": ["Lastverteilung: bis +{n} statt +{a} Schaden.", "pm"],
	"hedge_sniper.stack_ms": ["Steht er still, wird er alle {n} statt {a} stärker.", "ms"],
	"cut_open.corrosion_per_tick": ["Jeder Schnitt zersetzt {x} so viel Panzerung.", ""],
	"shield_by_need.max_bonus_pm": ["Je schlechter es dem Verbündeten geht, desto größer der Schild: bis +{n} statt +{a}.", "pm"],
	"attack_speed_aura.radius": ["Seine Schwungaura reicht {n} statt {a} Felder weit.", "field"],
	"attack_speed_aura.value_pm": ["Verbündete in der Nähe greifen {n} statt {a} schneller an.", "pm"],
	"short_circuit.slow_pm": ["Wessen Reparatur gesperrt ist, der lädt seine Fähigkeit {n} statt {a} langsamer.", "pm"],
	"hold_fast.ms": ["Wen {f} trifft, der kann {n} statt {a} lang seine Fähigkeit nicht einsetzen.", "ms"],
	"trefoil.every": ["Jedes zweite Mal wirkt {f} doppelt statt jedes dritte.", ""],
	"pulse_charge.interval_ms": ["Puls-Ladung wirkt alle {n} statt alle {a}.", "ms"],
	"pulse_charge.time_ms": ["Puls-Ladung lädt {x} so viel auf.", ""],
	"pulse_charge.combat": [],
	"pulse_charge.attack": [],
	"thistle_bud.damage": ["Seine Knospen machen {p} Schaden.", ""],
	"thistle_bud.radius": ["Seine Knospen treffen {n} statt {a} Felder weit.", "field"],
}


static func node(arc_id: String, id: String) -> String:
	return line(arc_id, SkillData.node(arc_id, id)[1])


## Ein kleiner Knoten für genau diesen ARC, mit seinen echten Werten: „+4 % Integrität: 2333 statt 2244.“
## a: Eintrag der Sammlung. Gezählt wird, was bis zu diesem Knoten gelernt ist.
static func small(a: Dictionary, id: String) -> String:
	var ops: Array = SkillData.node(a.arc, id)[1]
	var path: String = ops[0][1]
	if path == "stats.power":
		return node(a.arc, id)
	var old: Array = (a.nodes + SkillData.missing(a.nodes, id)).filter(func(n: String) -> bool: return n != id)
	var b := a.duplicate()
	b.nodes = old
	var was := Build.compile(a.arc, b)
	b.nodes = old + [id]
	var now := Build.compile(a.arc, b)
	match path:
		"weapon.damage":
			var hit := func(d: Dictionary) -> int: return d.weapon.damage * d.stats.power / 1000
			return "%s Schaden%s: %d statt %d je Treffer." % [_change(ops[0][2]), " (auch mit %s)" % now.weapon.ability.name if ops.size() > 1 else "", hit.call(now), hit.call(was)]
		"weapon.attack_speed":
			return "%s Angriffstempo: %s statt %s Angriffe je Sekunde." % [_change(ops[0][2]), _two(now.weapon.attack_speed), _two(was.weapon.attack_speed)]
	var keys := path.split(".")
	return "%s: %d statt %d." % [node(a.arc, id).trim_suffix("."), _at(now, keys), _at(was, keys)]


## Hundertstel mit zwei Stellen: 88 → „0,88“
static func _two(v: int) -> String:
	return ("%.2f" % (v / 100.0)).replace(".", ",")


## Alle Änderungen zusammen. Was zusammengehört, wird ein Satz. f: so heißt die Fähigkeit im Text, sonst ihr Name
static func line(arc_id: String, ops: Array, f := "") -> String:
	var d := ArcData.arc(arc_id)
	if f == "":
		f = d.weapon.ability.name
	var out: PackedStringArray = []
	var perks := {}
	var both := 0
	for o: Array in ops:
		if o[0] == "perk":
			perks[o[1]] = o[2]
		elif o[0] == "mul" and o[1] == "weapon.damage":
			both = o[2]
	for o: Array in ops:
		var t := ""
		if o[0] != "perk":
			if o[1] == "weapon.damage" and ops.any(func(x: Array) -> bool: return x[1] == "weapon.ability.damage" and x[2] == both):
				t = "%s Schaden, auch mit %s." % [_change(both), f]
			elif o[1] != "weapon.ability.damage" or o[2] != both:
				t = value(d, o, f)
		elif String(o[1]).begins_with("team_"):
			t = _team(perks, f)
			perks = perks.duplicate()
			for k: String in ["team_heal_pm", "team_shield", "team_power_pm", "team_speed_pm"]:
				perks.erase(k)
		elif String(o[1]).begins_with("kill_"):
			t = _kill(perks, f)
			perks = perks.duplicate()
			for k: String in ["kill_heal_pm", "kill_pulse", "kill_speed_pm"]:
				perks.erase(k)
		elif o[1] == "cast_vuln" and d.weapon.ability.get("vuln_stacks", 0) > 0:
			var old: int = d.weapon.ability.vuln_stacks
			t = "%s macht noch verwundbarer: +%d %% Schaden von allen statt +%d %%." % [f, (old + o[2]) * 10, old * 10]
		else:
			t = perk(o[1], o[2], f)
		if t != "":
			out.append(t)
	return " ".join(out)


## Ein geänderter Wert, vorher und nachher ausgerechnet
static func value(d: Dictionary, o: Array, f: String) -> String:
	var path: PackedStringArray = o[1].split(".")
	var after := d.duplicate(true)
	after.perks = {}
	Build.apply(after, o)
	var name: String = o[1]
	var kind: String = d.weapon.ability.kind if name.begins_with("weapon.ability.") else (d[path[0]].kind if path[0].ends_with("passive") else &"")
	var row: Array = VALUES.get("%s.%s" % [kind, path[-1]], VALUES.get(name, [name + ": {n}", ""]))
	if row.is_empty():
		return ""
	var a := _at(d, path)
	var n := _at(after, path)
	var pm: int = o[2] if o[0] == "mul" else roundi(1000.0 * n / maxi(1, a))
	return row[0].replace("{n} statt {a}", "{n}" if a == 0 else "{n} statt {a}").format({n = _unit(n, row[1]), a = _unit(a, row[1]), p = _change(pm), q = _pm(absi(pm - 1000)), x = _times(pm),
		d = "%s%d" % ["+" if n >= a else "−", absi(n - a)], f = f})


static func _at(d: Dictionary, path: PackedStringArray) -> int:
	var box: Variant = d
	for k in path:
		box = box[k]
	return int(box)


static func _unit(v: int, unit: String) -> String:
	match unit:
		"pm": return _pm(v)
		"ms": return _num(v / 1000.0) + " s"
		"field": return _num(v / 1000.0)
	return str(v)


## 4,5 · 3 · 0,3
static func _num(v: float) -> String:
	return ("%.1f" % v).trim_suffix(".0").replace(".", ",")


static func _pm(v: int) -> String:
	return _num(v / 10.0) + " %"


static func _change(pm: int) -> String:
	return ("+" if pm >= 1000 else "−") + _pm(absi(pm - 1000))


static func _times(pm: int) -> String:
	return {2000: "doppelt", 3000: "dreimal"}.get(pm, _num(pm / 1000.0) + "-mal")


## Was die Fähigkeit dem Team schenkt: „repariert alle Verbündeten um 10 % und macht sie 4 s lang 30 % stärker“
static func _team(p: Dictionary, f: String) -> String:
	var out: PackedStringArray = []
	for e: Array in [["team_heal_pm", "repariert {wen} um {n}"], ["team_shield", "gibt {wem} {n} Schild"],
			["team_power_pm", "macht {wen} 4 s lang {n} stärker"], ["team_speed_pm", "gibt {wem} 4 s lang +{n} Angriffstempo"]]:
		if p.has(e[0]):
			out.append(e[1].format({n = str(p[e[0]]) if e[0] == "team_shield" else _pm(p[e[0]]),
				wen = "alle Verbündeten" if out.is_empty() else "sie", wem = "allen Verbündeten" if out.is_empty() else "ihnen"}))
	return "%s %s." % [f, " und ".join(out)] if not out.is_empty() else ""


static func _kill(p: Dictionary, f: String) -> String:
	var ready := p.has("kill_pulse")
	if p.has("kill_heal_pm"):
		return "Fällt einer seiner Gegner, repariert er sich um %s%s." % [_pm(p.kill_heal_pm), " und %s ist sofort bereit" % f if ready else ""]
	if p.has("kill_speed_pm"):
		var fast := "5 s lang %s schneller" % _pm(p.kill_speed_pm)
		return "Fällt einer seiner Gegner, ist %s." % ("%s sofort bereit und er selbst %s" % [f, fast] if ready else "er " + fast)
	return "Fällt einer seiner Gegner, ist %s sofort bereit." % f if ready else ""


static func perk(p: String, v: int, f: String) -> String:
	match p:
		"start_shield_pm": return "Startet mit %s Extraschild." % _pm(v)
		"start_pulse_pm": return "%s ist zu Kampfbeginn schon zu %s geladen." % [f, _pm(v)]
		"second_wind_pm": return "Fällt er zum ersten Mal, steht er mit %s Leben wieder auf." % _pm(v)
		"lifesteal_pm": return "Repariert sich um %s des angerichteten Schadens." % _pm(v)
		"thorns_pm": return "Nahkämpfer bekommen %s ihres Schadens zurück." % _pm(v)
		"last_stand_pm": return "Unter 40 %% Integrität nimmt er %s weniger Schaden." % _pm(v)
		"splash_pm": return "Treffer streuen: Gegner daneben bekommen %s des Schadens." % _pm(v)
		"execute_pm": return "+%s Schaden gegen Ziele unter 35 %% Integrität." % _pm(v)
		"opener_pm": return "+%s Schaden, solange das Ziel über 80 %% Integrität hat." % _pm(v)
		"hunter_pm": return "+%s Schaden gegen Schützen und Unterstützer." % _pm(v)
		"breaker_pm": return "+%s Schaden gegen Frontliner." % _pm(v)
		"vs_status_pm": return "+%s Schaden gegen Ziele, die brennen oder geschwächt sind." % _pm(v)
		"perfect_every": return "Jeder %d. Schuss ist ein Volltreffer." % v
		"corrode_hit": return "Jeder Treffer zersetzt %d Panzerung." % (v * 5)
		"vuln_every": return "Jeder %d. Treffer macht verwundbar: +10 %% Schaden von allen, 4 s lang." % v
		"slow_hit_pm": return "Wen er trifft, der schlägt und läuft 2 s lang %s langsamer." % _pm(v)
		"lock_hit_ms": return "Wen er trifft, der kann sich %s lang nicht reparieren." % _unit(v, "ms")
		"buildup_pm": return "Sein Charger lädt Gegner %s schneller auf." % _pm(v)
		"status_pm": return "Brand, Beben und Blitz machen %s mehr Schaden." % _pm(v)
		"cast_vuln": return "%s macht verwundbar: +%d %% Schaden von allen, 4 s lang." % [f, v * 10]
		"cast_shield_pm": return "%s gibt ihm selbst %s Schild." % [f, _pm(v)]
		"cast_heal_pm": return "%s repariert ihn selbst um %s." % [f, _pm(v)]
		"cast_speed_pm": return "Nach %s 4 s lang +%s Angriffstempo." % [f, _pm(v)]
		"double_cast_every": return "%s wirkt %s gleich noch einmal." % [f, "jedes Mal" if v == 1 else ("jedes zweite Mal" if v == 2 else "jedes %d. Mal" % v)]
		"regen_pm": return "Repariert sich um %s je Sekunde." % _pm(v)
		"sweep_pm": return "%s trifft auch alle direkt neben dem Ziel%s und stößt sie weg." % [f, " mit %s Schaden" % _pm(v) if v < 1000 else ""]
		"leech_status_pm": return "Repariert sich um %s des Schadens an Zielen, die brennen oder geschwächt sind." % _pm(v)
		"repeat_every": return "Nach jedem %d. Schuss schießt er sofort noch einmal." % v
		"beam_ramp_pm": return "%s macht mit jedem Schnitt %s mehr Schaden." % [f, _pm(v)]
		"seal_second_pm": return "%s schützt auch den Zweitschwächsten, mit %s der Wirkung." % [f, _pm(v)]
		"leak_every": return "Jeder %d. Treffer schlitzt auf: Das Ziel verliert 3 s lang Öl, noch einmal der halbe Schaden." % v
		"lock_spread": return "%s springt auf die %d nächsten Gegner über, mit halbem Schaden." % [f, v]
		"ring_dr_pm": return "Jedes Mal, wenn er %s einsetzt, wird seine Rinde härter: %s weniger Schaden, bis viermal." % [f, _pm(v)]
		"pull_more": return "%s zieht %d Gegner auf einmal heran." % [f, v + 1]
		"heat_crit_every": return "Voll aufgeheizt ist jeder %d. Treffer ein Volltreffer." % v
		"bed_guard_pm": return "Wer im Beet steht, nimmt %s weniger Schaden." % _pm(v)
		"ally_cast_pulse_pm": return "Zündet ein Verbündeter seine Fähigkeit, lädt sich %s um %s auf." % [f, _pm(v)]
		"shield_steal_pm": return "%s des Schilds, den %s herunterreißt, bekommt der schwächste Verbündete." % [_pm(v), f]
	return p

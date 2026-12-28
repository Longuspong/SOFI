class_name Insight
extends RefCounted
## Warum ging der Kampf so aus? Höchstens vier kurze Sätze aus dem, was wirklich passiert ist.
## Das ist der Lernteil der Schleife: sehen, woran es lag, und beim nächsten Mal anders entscheiden.

const EDGE_WIN := {
	&"wall": "Dein Wall hat den Keil auflaufen lassen.",
	&"wedge": "Dein Keil brach mitten durch die Zange.",
	&"pincer": "Deine Zange fiel dem Fächer in den Rücken.",
	&"fan": "Dein Fächer hat den Wall aus der Ferne zerlegt.",
}
const EDGE_LOSE := {
	&"wall": "Dein Keil lief sich an ihrem Wall fest.",
	&"wedge": "Ihr Keil brach mitten durch deine Zange.",
	&"pincer": "Ihre Zange fiel deinem Fächer in den Rücken.",
	&"fan": "Ihr Fächer hat deinen Wall aus der Ferne zerlegt.",
}


## Liste {glyph, text, tone}: tone 1 = gut, −1 = schlecht, 0 = Tipp
static func of(b: Battle) -> Array:
	var win := b.outcome == &"victory"
	var good: Array = []
	var bad: Array = []
	var tips: Array = []
	var own: Array[Unit] = []
	var foe: Array[Unit] = []
	for u in b.units:
		(own if u.side == 0 else foe).append(u)
	# 1. Aufstellung
	var mine := b.formation[0]
	var theirs := b.formation[1]
	if b.edge_side == 0:
		good.append({glyph = mine, text = EDGE_WIN[mine], tone = 1})
	elif b.edge_side == 1:
		bad.append({glyph = theirs, text = EDGE_LOSE[theirs], tone = -1})
		var c := PlanData.counter_of(theirs)
		tips.append({glyph = c, text = "Gegen %s hilft %s." % [PlanData.FORMATION[theirs].name, PlanData.FORMATION[c].name] if Game.s.get("formations", []).has(String(c)) else "Eine Aufstellung gegen %s lernst du noch." % PlanData.FORMATION[theirs].name, tone = 0})
	# 2. Schadensart
	var el := _main_element(own)
	if el != &"":
		var s := charge_sum(b, el)
		var said := _charge_text(el, s)
		if s.tough >= 3 and s.tough > s.strong:
			var w := _weakness(foe)
			bad.append({glyph = el, text = "%s Gegen %s lädt %s langsam." % [said, _material(foe), ElementData.INFO[el].name], tone = -1})
			if w != &"":
				tips.append({glyph = w, text = "Gegen %s hilft %s." % [_material(foe), ElementData.INFO[w].name], tone = 0})
		elif s.n >= 3:
			good.append({glyph = el, text = said + (" Genau richtig gegen %s." % _material(foe) if s.strong >= 3 else ""), tone = 1})
	elif not win:
		var w := _weakness(foe)
		if w != &"" and Game.s.get("chargers", {}).get(String(w), 0) > 0:
			tips.append({glyph = w, text = "Du hast einen %s-Charger. Genau der hilft hier." % ElementData.INFO[w].name, tone = 0})
	# 3. Wer fiel zuerst?
	var first: Unit = null
	for u in own:
		if not u.alive and (first == null or u.died_ms < first.died_ms):
			first = u
	if first and (not win or first.died_ms < 15000):
		bad.append({glyph = &"skull", text = "%s fiel zuerst, nach %d s." % [_name(first), first.died_ms / 1000], tone = -1})
		if first.arc_class != &"frontliner" and b.tactic[0] != &"guard":
			tips.append({glyph = &"guard", text = "Leibwache schützt deinen zerbrechlichsten ARC." if Game.s.get("tactics", []).has("guard") else "Stell %s weiter nach hinten." % _name(first), tone = 0})
	# 4. Unterstützer des Gegners
	var their_fix := 0
	var my_damage := 0
	for u in foe:
		their_fix += u.repair_done + u.shield_given
	for u in own:
		my_damage += u.damage_dealt
	if not win and my_damage > 0 and their_fix * 100 / my_damage > 30:
		bad.append({glyph = &"heart", text = "Der Gegner hat ein Drittel deines Schadens repariert.", tone = -1})
		tips.append({glyph = &"hunt", text = "Jagd oder Fokus schaltet Unterstützer zuerst aus.", tone = 0})
	# 5. Bester ARC
	var best: Unit = null
	for u in own:
		if best == null or u.damage_dealt + u.repair_done + u.shield_given > best.damage_dealt + best.repair_done + best.shield_given:
			best = u
	if best and win and own.size() > 1:
		var all := 0
		for u in own:
			all += u.damage_dealt
		if best.damage_dealt * 100 > all * 45:
			good.append({glyph = &"star", text = "%s machte %d %% eures Schadens." % [_name(best), best.damage_dealt * 100 / maxi(1, all)], tone = 1})
		elif best.repair_done + best.shield_given > best.damage_dealt:
			good.append({glyph = &"heart", text = "%s hielt alle zusammen." % _name(best), tone = 1})
	if b.stat_volleys[0] >= 1 and win:
		good.append({glyph = &"volley", text = "%s saß." % ("Die Salve" if b.stat_volleys[0] == 1 else "%d Salven: Alles auf einmal" % b.stat_volleys[0]), tone = 1})
	if b.outcome == &"retreat":
		bad.append({glyph = &"clock", text = "Keiner kam durch. Dir fehlte Schaden.", tone = -1})
	if win and good.is_empty():
		good.append({glyph = &"check", text = "Sauber gespielt, ohne Vorteil in der Aufstellung.", tone = 1})
	if not win and bad.is_empty():
		bad.append({glyph = &"skull", text = "Es war knapp. Ein anderer Plan kann reichen.", tone = -1})
	var out: Array = (good + bad if win else bad + good).slice(0, 3)
	if not tips.is_empty() and (not win or b.edge_side == 1):
		out.append(tips[0])
	return out


static func _class(a: Dictionary) -> StringName:
	return ArcData.arc(a.arc).arc_class


## Zu wenige Schadens-ARCs? Gemessen (tools/teams.sh): Im 5 gegen 5 gewinnt man knappe Kämpfe ohne zu 10 bis 25 %,
## mit einem etwa zur Hälfte, mit zweien zu 50 bis 80 %.
static func lacks_damage(team: Array, count: int) -> bool:
	return team.size() >= 3 and team.filter(func(a: Dictionary) -> bool: return _class(a) == &"dps").size() < (2 if count > 3 else 1)


## Der stärkste Schadens-ARC im Trupp, der noch nicht im Team steht (auch kein gleicher Typ)
static func spare_damage(team: Array) -> Dictionary:
	var best := {}
	for a: Dictionary in Game.crew():
		if _class(a) == &"dps" and not team.any(func(o: Dictionary) -> bool: return o.arc == a.arc) and (best.is_empty() or a.level > best.level):
			best = a
	return best


## Fehlt Schaden, und im Trupp hilft niemand aus? Dann weiß der Bericht, wer im Lager wartet.
static func box_tip(team: Array, count: int) -> Dictionary:
	if not lacks_damage(team, count) or not spare_damage(team).is_empty():
		return {}
	for a: Dictionary in Game.box():
		if _class(a) == &"dps" and not team.any(func(o: Dictionary) -> bool: return o.arc == a.arc):
			return {glyph = &"box", tone = 0, text = "Euch fehlte Schaden. Im Lager am Kiel wartet %s." % a.name}
	return {}


## Passt die Besetzung zum Plan? "" = alles gut
static func plan_note(slots: Array, f: StringName, count: int) -> String:
	var team := slots.filter(func(a: Dictionary) -> bool: return not a.is_empty())
	if f == &"pincer" and team.size() >= 3:
		var roles := PlanData.slots(f, count)
		var strong := 0
		for i in slots.size():
			if slots[i].is_empty() or not String(roles[i][0]).begins_with("flank"):
				continue
			var c := _class(slots[i])
			if c != &"dps" and c != &"frontliner":
				return "%s geht auf der Flanke unter." % slots[i].name
			strong += 1 if c == &"dps" else 0
		if strong == 0:
			return "Auf deinen Flanken macht niemand richtig Schaden."
	if lacks_damage(team, count) and not spare_damage(team).is_empty():
		return "Wenig Schaden im Team. %s könnte helfen." % spare_damage(team).name
	return ""


## Was am Team selbst noch brachliegt: zu wenig Schaden, freie Punkte, leere Fassungen. {} = nichts.
## tab = Seite in der Werkstatt, uid = wer
static func build_tip(team: Array, count := 3) -> Dictionary:
	if lacks_damage(team, count):
		var d := spare_damage(team)
		if not d.is_empty():
			return {glyph = &"dps", tone = 0, tab = "team", uid = d.uid, text = "Euch fehlte Schaden. Nimm %s mit." % d.name}
	if Workshop.open_tab("skill"):
		var open := team.filter(func(a: Dictionary) -> bool: return Game.points(a) > 0)
		if not open.is_empty():
			var n := 0
			for a: Dictionary in open:
				n += Game.points(a)
			var who := String(open[0].name) if open.size() == 1 else "Deine ARCs"
			return {glyph = &"star", tone = 0, tab = "skill", uid = open[0].uid,
				text = "%s: noch %s im Skilltree frei." % [who, "ein Punkt" if n == 1 else "%d Punkte" % n]}
	if Workshop.open_tab("charger"):
		var bare := team.filter(func(a: Dictionary) -> bool: return a.charger == "")
		var stock := 0
		for k: String in Game.s.chargers:
			stock += int(Game.s.chargers[k])
		if not bare.is_empty() and (stock > 0 or (Workshop.can_craft() and Game.s.scrap >= Game.CHARGER_COST)):
			return {glyph = &"charger", tone = 0, tab = "charger", uid = bare[0].uid,
				text = "%s kämpft ohne Charger. %s" % [bare[0].name, "Du hast noch welche." if stock > 0 else "Du hast genug Schrott für einen."]}
	return {}


static func best_unit(b: Battle) -> Unit:
	var best: Unit = null
	for u in b.units:
		if u.side == 0 and (best == null or u.damage_dealt + u.repair_done + u.shield_given > best.damage_dealt + best.repair_done + best.shield_given):
			best = u
	return best


static func _name(u: Unit) -> String:
	return u.def.get("nick", u.def.name)


## Was hat dieses Element der eigenen Seite gebracht?
## {n = Auslösungen, damage = Schaden dadurch, strong / tough = davon an anfälligem / zähem Material}
static func charge_sum(b: Battle, el: StringName, side := 0) -> Dictionary:
	var kind: StringName = {&"fire": &"burnout", &"terra": &"quake", &"electro": &"overload"}.get(el, &"")
	var out := {n = 0, damage = 0, strong = 0, tough = 0}
	for e in b.events:
		if e.t == &"element" and e.element == el and b.units[e.owner].side == side:
			out.n += 1
			out.strong += 1 if e.eff > 0 else 0
			out.tough += 1 if e.eff < 0 else 0
		elif e.t == &"status" and e.kind == kind and b.units[e.target].side != side:
			out.damage += e.amount
	return out


static func _charge_text(el: StringName, s: Dictionary) -> String:
	var times := "einmal" if s.n == 1 else "%d-mal" % s.n
	match el:
		&"fire": return "Feuer hat %s gezündet: %d Schaden." % [times, s.damage]
		&"terra": return "Der Boden hat %s gebebt: %d Schaden." % [times, s.damage]
		&"electro": return "Der Blitz schlug %s ein: %d Schaden." % [times, s.damage]
	return "Chaos hat sie %s geschwächt." % times


## Woraus sind die meisten Gegner?
static func _material(list: Array[Unit]) -> String:
	var n := {}
	for u in list:
		var m: String = ElementData.MATERIAL.get(u.faction, {}).get("name", "")
		if m != "":
			n[m] = n.get(m, 0) + (1 if u.is_drone else 3)
	var best := ""
	for k: String in n:
		if best == "" or n[k] > n[best]:
			best = k
	return best


static func _main_element(list: Array[Unit]) -> StringName:
	var n := {}
	for u in list:
		var el: StringName = u.weapon.element.get("element", &"")
		if el != &"" and u.element_procs > 0:
			n[el] = n.get(el, 0) + u.element_procs
	var best := &""
	for k: StringName in n:
		if best == &"" or n[k] > n[best]:
			best = k
	return best


## Wogegen sind die meisten Gegner schwach?
static func _weakness(list: Array[Unit]) -> StringName:
	var n := {}
	for u in list:
		var w: StringName = ElementData.MATERIAL.get(u.faction, {}).get("weak", &"")
		if w != &"":
			n[w] = n.get(w, 0) + (1 if u.is_drone else 3)
	var best := &""
	for k: StringName in n:
		if best == &"" or n[k] > n[best]:
			best = k
	return best

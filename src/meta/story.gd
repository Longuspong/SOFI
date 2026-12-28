class_name Story
extends RefCounted
## Akt 1 als Ablauf: Schritte, Ziele, Gespräche, Kämpfe. Grundlage: docs/story.md (Skizze des Nutzers).
## Eine „Bühne“ (stage) führt aus, was hier steht: im Spiel der WorldScreen, im Test eine Attrappe.
## Texte sind Arbeitsfassung. Namen von Rusk, Nadir, Thessa, Nila, Oren, Tavi sind Platzhalter.

const STEPS: Array[String] = ["wake", "pick1", "gate1", "pick2", "gate2", "pick3", "gate3", "cargo", "saboto", "cut",
	"radio", "charge", "north", "meet", "antenna", "catch", "tree", "wood", "back", "five", "rusk",
	"field", "hegra", "thessa", "errands", "theory", "alpha", "cave", "crates", "farewell", "free"]

const PICKS := {"dps": ["kaliber", "hysterio"], "frontliner": ["molok", "kingx"], "support": ["trombus", "rotor"]}
const ROLES := ["dps", "frontliner", "support"]

const WHO := {
	"monarc": {name = "", color = "2563d9"},
	"freighter": {name = "Frachter · Bordcomputer", color = "e8b923"},
	"nila": {name = "Nila · Technik", color = "3a9e63"},
	"oren": {name = "Oren · Außenposten", color = "3a9e63"},
	"tavi": {name = "Tavi", color = "3a9e63"},
	"rahrion": {name = "Rahrion · Vorsteher", color = "c9a227"},
	"thessa": {name = "Thessa · Wache", color = "c9a227"},
	"rusk": {name = "Kapitän Rusk", color = "a8443c"},
	"nadir": {name = "Nadir · Söldner", color = "6a4fb0"},
	"villager_a": {name = "Bewohnerin", color = "3a9e63"},
	"villager_b": {name = "Bewohner", color = "3a9e63"},
}


static func index(step: String) -> int:
	return STEPS.find(step)


static func step() -> String:
	return Game.s.get("step", "wake")


static func reached(id: String) -> bool:
	return index(step()) >= index(id)


static func unpicked(role: String) -> String:
	for id: String in PICKS[role]:
		if not Game.flag("picked_" + id):
			return id
	return PICKS[role][1]


## Wie viele verschiedene ARCs gehören dir, wie viele davon laufen mit?
static func kinds(list: Array) -> int:
	var seen := {}
	for a: Dictionary in list:
		seen[a.arc] = true
	return seen.size()


static func samples() -> int:
	var n := 0
	for i in 3:
		if Game.done("ruins", "sample%d" % (i + 1)):
			n += 1
	return n


## Ziel des aktuellen Schritts: {text, zone, mark}
static func goal() -> Dictionary:
	match step():
		"wake": return {text = "Wach auf.", zone = "freighter", mark = ""}
		"pick1": return {text = "Such dir einen ARC aus.", zone = "freighter", mark = "station_dps"}
		"gate1": return {text = "Räum die Security-Drohne aus dem Weg.", zone = "freighter", mark = "sec1"}
		"pick2": return {text = "Du brauchst jemanden, der vorn steht.", zone = "freighter", mark = "station_frontliner"}
		"gate2": return {text = "Räum die Drohnen aus dem Weg.", zone = "freighter", mark = "sec2"}
		"pick3": return {text = "Hol dir einen Unterstützer.", zone = "freighter", mark = "station_support"}
		"gate3": return {text = "Schlag dich zum Frachtraum durch.", zone = "freighter", mark = "sec3"}
		"cargo": return {text = "Beruhige die Fracht-ARCs.", zone = "freighter", mark = "cargo2" if _gone("freighter", "cargo1") else "cargo1"}
		"saboto": return {text = "Geh in den Kernsektor.", zone = "freighter", mark = "saboto"}
		"cut": return {text = "Kapp die Energieleitung.", zone = "freighter", mark = "core_line"}
		"radio": return {text = "Geh zum Funkmast auf dem Hügel.", zone = "crash", mark = "radio"}
		"charge": return {text = "Öffne die Kiste am Funkmast.", zone = "crash", mark = "charger_box"}
		"north": return {text = "Schlag dich nach Norden zum Außenposten durch.", zone = "outpost", mark = "oren"}
		"meet": return {text = "Sprich mit Oren.", zone = "outpost", mark = "oren"}
		"antenna": return {text = "Sprich mit Nila.", zone = "outpost", mark = "nila"}
		"catch": return {text = "Fang einen wilden ARC.", zone = "outpost", mark = "chlora"}
		"tree": return {text = "Zeig Nila deinen Fang.", zone = "outpost", mark = "nila"}
		"wood": return {text = "Such Tavi im Wurzelhain.", zone = "forest", mark = "nest"}
		"back": return {text = "Bring Oren die gute Nachricht.", zone = "outpost", mark = "oren"}
		"five":
			var n := mini(5, kinds(Game.arcs()))
			if n < 5:
				return {text = "Fang fünf verschiedene ARCs (%d/5)." % n, zone = "outpost", mark = ""}
			if kinds(Game.crew()) < 5:
				return {text = "Hol am Kiel fünf verschiedene ARCs in deinen Trupp (%d/5)." % kinds(Game.crew()), zone = "outpost", mark = "kiel"}
			return {text = "Melde dich bei Oren.", zone = "outpost", mark = "oren"}
		"rusk": return {text = "Stell dich den Piraten. Sprich mit Oren.", zone = "outpost", mark = "oren"}
		"field": return {text = "Geh durchs Nordtor nach Hegrakolios.", zone = "field", mark = "nadir"}
		"hegra": return {text = "Sprich mit Rahrion in Hegrakolios.", zone = "sun", mark = "rahrion"}
		"thessa": return {text = "Zeig Thessa, was deine ARCs können.", zone = "sun", mark = "thessa"}
		"errands":
			if samples() < 3:
				var m := "lab_console" if not Game.done("ruins", "lab") else "sample1" if not Game.done("ruins", "sample1") else "sample2" if not Game.done("ruins", "sample2") else "sample3"
				return {text = "Hol drei Proben aus dem alten Labor (%d/3)." % samples(), zone = "ruins", mark = m}
			return {text = "Hol die Daten vom Radar im Westen.", zone = "sun", mark = "radar"}
		"theory": return {text = "Bring alles zu Rahrion.", zone = "sun", mark = "rahrion"}
		"alpha": return {text = "Sieh am alten Labor nach.", zone = "ruins", mark = "north"}
		"cave": return {text = "Folge dem Alpha-Rudel in die Höhle.", zone = "cave", mark = "alpha"}
		"crates": return {text = "Was steht da in der Ecke?", zone = "cave", mark = "crates"}
		"farewell": return {text = "Verabschiede dich von Rahrion.", zone = "sun", mark = "rahrion"}
	return {text = "Akt 1 geschafft. Fang, forme, probier aus.", zone = "", mark = ""}


static func _gone(zone_id: String, pack_id: String) -> bool:
	return Game.zone(zone_id).packs.has(pack_id)


static func to_step(id: String) -> void:
	if index(id) > index(step()):
		Game.s.step = id
		Game.save()


# ================================================================ Ankommen

static func arrive(stage: Object) -> void:
	var z: String = Game.s.zone
	match [z, step()]:
		["freighter", "wake"]:
			await _wake(stage)
		["crash", "radio"]:
			if not Game.flag("crash_intro"):
				Game.set_flag("crash_intro")
				await stage.say([["monarc", "Systeme laufen. Beine sind dran. Und wo ist das Schiff? … Ah. Überall."],
					["monarc", "Auf dem Hügel steht noch der Funkmast. Vielleicht hört mich jemand."]])
		["outpost", "north"]:
			to_step("meet")
			await stage.say([["oren", "Halt! Stehen bleiben! … Moment. Ein Cyborg? Mit ARCs, die ihm nachlaufen?"], ["oren", "Komm her. Langsam. Und die mit den Sägen auch langsam."]])
		["forest", "wood"]:
			if not Game.flag("forest_intro"):
				Game.set_flag("forest_intro")
				await stage.say([["monarc", "Überall Wurzeln. Und es raschelt. Alles."], ["monarc", "Tavis Spuren führen nach Westen, über den Bach."]])
		["field", "field"]:
			if not Game.flag("field_intro"):
				Game.set_flag("field_intro")
				await stage.say([["monarc", "Hier haben sie gekämpft. Stahl und Holz, alles durcheinander."], ["monarc", "Das hat niemand gewonnen."]])
		["sun", "hegra"]:
			if not Game.flag("sun_intro"):
				Game.set_flag("sun_intro")
				await stage.say([["monarc", "Hegrakolios. So viele Menschen. Und alle schauen mich an."]])
		["ruins", "alpha"]:
			await stage.say([["monarc", "Da oben am Tor stehen drei. Sie rennen nicht weg. Sie warten auf mich."], ["monarc", "Jetzt drehen sie um. Alle gleichzeitig. Zur Höhle!"]])
			stage.open_gate("north")
			to_step("cave")
	stage.goal_changed()


static func _wake(stage: Object) -> void:
	await stage.say([["monarc", "… Startprotokoll … Fehler. Wer bin ich? … Egal. Ich gebe mir selbst einen Namen."]])
	await stage.ask_name()
	await stage.check_list("Systemcheck", [
		{ok = true, text = "Beine", sub = "zwei, beide links und rechts"},
		{ok = true, text = "Visier", sub = "sauber"},
		{ok = false, text = "ARC-Verbindungen", sub = "0 von 3"},
		{ok = false, text = "Rebond-Antenne", sub = "offline"},
		{ok = false, text = "Startfreigabe", sub = "verweigert"},
	])
	await stage.say([["monarc", "Keine ARCs. Dann muss ich mir welche suchen."],
		["freighter", "Ungewöhnliche Aktivität auf Ladedeck C. Security-Einheit wird entsandt."],
		["monarc", "Ladedeck C … da bin ja ich. Security-Einheit – das muss ich sein. Na dann los."]])
	to_step("pick1")
	stage.hint("Zieh mit dem Finger, um zu laufen. Oder tippe dorthin, wo du hinwillst.")


# ================================================================ Dinge benutzen

## true = hier erledigt, false = der WorldScreen macht das Übliche
static func use(stage: Object, t: Dictionary) -> bool:
	match t.id:
		"station_dps", "station_frontliner", "station_support":
			await _station(stage, t)
			return true
		"core_line":
			if step() != "cut":
				await stage.say([["monarc", "Eine dicke Leitung. Summt. Die lasse ich lieber in Ruhe."]])
				return true
			await _crash(stage, t)
			return true
		"radio":
			if step() == "radio":
				await stage.say([
					["monarc", "Hallo? Hier spricht … ein Reisender. Mein Schiff ist ein bisschen abgestürzt."],
					["nila", "Ein bisschen? Wir haben es bis hierher gehört! Hier ist Nila, Außenposten der Solaris. Bist du verletzt?"],
					["monarc", "Eine Schraube locker. Könnt ihr mich abholen?"],
					["nila", "Würde ich gern. Aber seit ein paar Wochen drehen hier die ARCs durch. Es kommt keiner mehr durch. Du müsstest zu Fuß nach Norden."],
					["nila", "In den Trümmern liegen sicher noch Charger. Nimm einen Blitz-Charger. Was bei dir rumläuft, ist aus Stahl, und Stahl leitet."],
				])
				to_step("charge")
				if Game.done("crash", "charger_box"):
					await _charger_lesson(stage)
				stage.goal_changed()
			else:
				await stage.say([["monarc", "Nur Rauschen."]])
			return true
		"radar":
			if not reached("errands"):
				await stage.say([["monarc", t.why]])
				return true
			if t.done:
				await stage.say([["monarc", "Die Daten habe ich schon."]])
				return true
			if await stage.puzzle(t.shape, t.level):
				stage.finish_thing(t)
				await stage.say([["monarc", "Lauter Punkte. Sie ziehen Kreise. Und in der Mitte … ist nichts."]])
				await _errands_check(stage)
			return true
		"sample1", "sample2", "sample3":
			if not reached("errands"):
				await stage.say([["monarc", t.why]])
				return true
			stage.finish_thing(t)
			stage.toast("Laborprobe %d von 3" % samples(), &"hand")
			if samples() == 3:
				await stage.say([["monarc", "Drei Proben. In den Geräten klebt altes Harz. Und ein Stück Code."]])
			await _errands_check(stage)
			return true
		"crates":
			if step() == "crates":
				await stage.say([["monarc", "Kisten. Leer. Und auf jeder dasselbe Zeichen."], ["monarc", "Factory 10. … Da komme ich her."]])
				to_step("farewell")
				stage.goal_changed()
			else:
				await stage.say([["monarc", "Kisten von Factory 10. Hier unten. Warum?"]])
			return true
	return false


## Nach dem Üblichen (Kiste offen, Konsole an): Wie geht es weiter?
static func after_use(stage: Object, t: Dictionary) -> void:
	if t.id == "charger_box" and t.done and step() == "charge":
		await _charger_lesson(stage)
	stage.goal_changed()


## Der erste Charger: Nila erklärt über Funk, dann geht die Werkstatt auf
static func _charger_lesson(stage: Object) -> void:
	await stage.say([["nila", "Hast du ihn? Dann steck ihn in den ARC, der am meisten austeilt. Jeder Treffer lädt den Gegner dann ein Stück auf."],
		["nila", "Ist die Ladung voll, springt ein Blitz über. Auf alle, die nah dabeistehen! Bei Stahl geht das besonders schnell."]])
	var best: Dictionary = Game.team_arcs(3)[0]
	for a: Dictionary in Game.team_arcs(3):
		if ArcData.arc(a.arc).arc_class == &"dps":
			best = a
	await stage.workshop(best.uid, "charger")
	await stage.say([["monarc", "Es kribbelt schon beim Zusehen. Und jetzt nach Norden."]])
	to_step("north")


static func _errands_check(stage: Object) -> void:
	if step() == "errands" and samples() >= 3 and Game.done("sun", "radar"):
		to_step("theory")
	stage.goal_changed()


static func _station(stage: Object, t: Dictionary) -> void:
	var role: String = t.role
	var n := ROLES.find(role) + 1
	if t.done:
		await stage.say([["monarc", "Die andere Kapsel lasse ich zu. Einer reicht mir von der Sorte."]])
		return
	var id: String = await stage.pick(role, PICKS[role])
	if id == "":
		return
	Game.set_flag("picked_" + id)
	Game.set_flag("pick_" + role)
	Game.add_arc(id, 1, "fair", "Frachter")
	stage.finish_thing(t)
	stage.refresh_party()
	var talk := {
		"dps": [["freighter", "Alarm: Fracht-ARC ohne Freigabe aktiviert. Security-Einheit, bitte melden."], ["monarc", "Da macht sich jemand an der Ladung zu schaffen? Gut, dass ich jetzt Feuerkraft habe."]],
		"frontliner": [["freighter", "Eindringling hat Fracht-ARCs übernommen. Security-Einheit, neutralisieren."], ["monarc", "Ein Eindringling? Auf diesem Schiff? Den finden wir."]],
		"support": [["freighter", "Security-Einheit im Einsatz. Eindringling weiterhin aktiv."], ["monarc", "Immer noch aktiv? Das wollen wir doch mal sehen."]],
	}
	await stage.say(talk[role])
	stage.open_gate("gate%d" % n)
	to_step("gate%d" % n)
	stage.goal_changed()


static func _crash(stage: Object, line: Dictionary) -> void:
	# Die Leitung reißt sichtbar, der Kern geht aus
	stage.view.zone.swap_mesh(line, &"power_line_cut")
	line.core.mesh = Props.mesh(&"reactor", 1, true)
	line.done = true
	var at := Vector3(line.at.x, 0.8, line.at.y - 0.8)
	stage.view.fx.sparks(at, Color("9be8ff"), 26, 5.0, 0.10)
	stage.view.fx.puff(at, Color("cfd6e6"), 10, 0.5)
	stage.shake(1.2)
	await stage.say([["freighter", "Kernausfall. Notabstieg eingeleitet."], ["monarc", "Eindringling erledigt. Gern geschehen."]])
	stage.shake(2.5)
	await stage.black("Bruchlandung auf Solaria")
	to_step("radio")
	Game.s.home = "crash"
	await stage.travel("crash", "start")


# ================================================================ Kämpfe

## Zusätze zum Kampf gegen ein Rudel (Tipps im Tutorial, Sätze davor)
static func before_pack(stage: Object, p: Dictionary, req: Dictionary) -> void:
	match p.id:
		"sec1":
			req.simple = 1
			req.tip = "Deine ARCs kämpfen von allein. Du entscheidest vorher, wer kämpft und wie."
		"sec2":
			req.simple = 2
			req.tip = "Neu: [b]Aufstellung.[/b] Die Drohnen stürmen im Keil. Ein [b]Wall[/b] lässt sie auflaufen."
		"sec3":
			req.simple = 2
			req.tip = "Sie kommen in der [b]Zange[/b]. In der Mitte ist sie dünn: Dort bricht der [b]Keil[/b] durch."
		"cargo1":
			Game.learn_tactic("focus")
			req.simple = 3
			req.tip = "Neu: [b]Taktik.[/b] Mit [b]Fokus[/b] gehen alle auf denselben Gegner. Du kannst sie auch im Kampf wechseln."
			if not Game.flag("cargo_line"):
				Game.set_flag("cargo_line")
				await stage.say([["monarc", "Verstärkung! Hierher, ihr beiden … … oder auch nicht."]])
		"nest":
			if not Game.flag("nest_line"):
				Game.set_flag("nest_line")
				await stage.say([["tavi", "Geh weg, du großer Baum! Ich schmecke nicht!"], ["monarc", "Tavi? Bleib hinter mir."]])
		"alpha":
			if not Game.flag("alpha_line"):
				Game.set_flag("alpha_line")
				await stage.say([["monarc", "Ihr seid keine Wilden. Ihr steht wie auf einem Plan. Wer schickt euch?"], ["monarc", "Keine Antwort. Also gut."]])
	if step() == "catch":
		req.tip = "Bring den ARC unter 35 % und wirf dann eine [b]Kapsel[/b]. Je schwächer er ist, desto besser die Chance."


static func after_pack(stage: Object, p: Dictionary) -> void:
	match p.id:
		"sec1", "sec2", "sec3":
			var n := int(p.id.right(1))
			stage.open_gate("lock%d" % n)
			if n < 3:
				to_step("pick%d" % (n + 1))
			else:
				to_step("cargo")
				await stage.say([["freighter", "Fracht-Einheiten werden zur Unterstützung der Security geweckt."], ["monarc", "Unterstützung! Endlich denkt hier mal einer mit."]])
		"cargo1", "cargo2":
			if _gone("freighter", "cargo1") and _gone("freighter", "cargo2") and step() == "cargo":
				await stage.say([["freighter", "Eindringling nähert sich dem Kernsektor. Security-Einheit S-10 wird eingesetzt."], ["monarc", "Noch eine Security-Einheit? Sehr gut. Dann sind wir zu zweit."]])
				stage.open_gate("gate_core")
				to_step("saboto")
		"saboto":
			await stage.say([["monarc", "Die war ja völlig gestört. Wie alles auf diesem Schiff."],
				["freighter", "An Security: Eindringling im Kernsektor. Energieleitung kappen."],
				["monarc", "Der Eindringling zapft also den Kern an. Dann kappen wir die Leitung."]])
			to_step("cut")
		"nest":
			await stage.say([["tavi", "Das war der HAMMER! Dein ARC hat so – und dann der andere – und der Baum: RUMMS!"],
				["tavi", "Ich wollte auch einen. Aber die hören nicht auf mich. Auf dich hören sie einfach. Wie machst du das?"],
				["monarc", "Ich weiß es nicht. Ich frage sie, glaube ich."],
				["tavi", "Komisch. Ich kenn den Weg zurück. Wer zuerst da ist!"]])
			to_step("back")
			stage.refresh_zone()
		"alpha":
			await stage.say([["monarc", "Sie hatten eine Taktik. Aber kein Ziel. Als hätte ihnen jemand nur die Hälfte gesagt."], ["monarc", "Und was steht da hinten in der Ecke?"]])
			to_step("crates")
	if step() == "catch" and Game.s.catches > 0:
		await stage.say([["monarc", "Er ist einfach … mitgekommen."]])
		to_step("tree")
	stage.goal_changed()


# ================================================================ Gespräche

static func talk(stage: Object, key: String) -> void:
	var now := step()
	match key:
		"oren": await _oren(stage, now)
		"nila": await _nila(stage, now)
		"tavi": await _tavi(stage, now)
		"nadir": await _nadir(stage, now)
		"rahrion": await _rahrion(stage, now)
		"thessa": await _thessa(stage, now)
		_: await stage.say([[_model(key), _chatter(key)]])
	stage.goal_changed()


static func _model(key: String) -> String:
	return "villager_b" if key.ends_with("2") else "villager_a"


static func _chatter(key: String) -> String:
	var early := {
		"bewohner1": ["Früher haben die ARCs uns beim Ernten geholfen. Jetzt ernten sie uns.", "Dein Kingx hat meinen Zaun angeknabbert. War das ein Kompliment?", "Solaris-ARCs sind aus Holz. Halt bloß das Feuer fern. Außer du willst gewinnen."],
		"bewohner2": ["Das Nordtor hält. Sagt Oren. Oren sagt viel.", "Chlora hat mir mal eine Schnittwunde zugeblüht. Kein Witz.", "Ein Wall gegen einen Keil, das ist wie Regen gegen ein Dach."],
		"buerger1": ["Der Cyborg aus den Trümmern! Du bist kleiner als in der Geschichte.", "Rahrion spricht mit den Bäumen. Die Bäume antworten kürzer als er.", "Zenith steht am liebsten in der Sonne. Da haben wir viel gemeinsam."],
		"buerger2": ["Thessa hat noch nie einen Übungskampf verloren. Sagt Thessa.", "Im alten Labor brennt nachts Licht. Da wohnt aber niemand.", "Erde-Charger! Damit fallen auch die ganz Dicken."],
		"buerger3": ["Mein Rotor ist weggelaufen. Wenn du ihn triffst: Er mag Musik.", "Natürliche Selektion, sagt der Vorsteher. Ich sag: Heimweh."],
	}
	var l: Array = early.get(key, ["Schöner Tag."])
	return l[randi() % l.size()]


static func _oren(stage: Object, now: String) -> void:
	match now:
		"meet":
			await stage.say([["oren", "Du bist also der vom Himmel. Ich bin Oren. Mir gehört hier der Ärger."],
				["monarc", "%s. Ich bin … auf der Durchreise." % Game.s.name],
				["oren", "Alles kehrt zum Kern der Natur zurück, wenn es sich nicht zum Besseren entwickelt. Unsere ARCs entwickeln sich gerade nicht zum Besseren."],
				["oren", "Wir fangen sie, bevor sie sich selbst zerlegen. Geh zu Nila. Die kümmert sich um deine Antenne."]])
			to_step("antenna")
			Game.s.home = "outpost"
		"back":
			await stage.say([["oren", "Tavi ist wieder da. Laut wie immer. Danke. Das vergesse ich dir nicht."],
				["oren", "Aber da kommt etwas auf uns zu. Meine Späher melden eine Armee. Wilde. In Formation. So etwas gab es noch nie."],
				["oren", "Gegen einen ganzen Trupp kämpft man hier fünf gegen fünf. Bring fünf verschiedene ARCs mit, dann halten wir das Nordtor."]])
			to_step("five")
		"five":
			if kinds(Game.arcs()) < 5:
				await stage.say([["oren", "Fünf verschiedene ARCs. Du hast %d. Auf der Wiese und im Wurzelhain laufen genug herum." % kinds(Game.arcs())]])
				return
			if kinds(Game.crew()) < 5:
				await stage.say([["oren", "Fünf hast du. Aber die liegen in deinem Kiel und schlafen. Weck sie auf und bring sie her."]])
				return
			if not await stage.ask("Das Nordtor", "Drei Wellen wilder ARCs, ohne Pause zum Reparieren. Danach wird es ruhig. Hoffentlich.\n\nBereit?", "Tor halten"):
				return
			await stage.say([["oren", "Fünf. Gut. … Hörst du das? Sie sind da."]])
			var r: Dictionary = await stage.fight({
				kind = "wave", title = "Angriff aufs Nordtor", biome = "meadow", seed = 77, count = 5, can_catch = false, plan = {formation = "wedge", tactic = "instinct"},
				xp_pm = 600, foes = _foes(7, "molok melee melee ranged ranged") + _foes(7, "kingx tendril melee ranged", 0, 1) + _foes(7, "baobab kingx kaliber chlora", 0, 2),
				reward = {scrap = 30, cores = 1}, tip = "Drei Wellen. Deine ARCs behalten ihren Schaden, bis alles vorbei ist. Unterstützer sind hier Gold wert.",
			})
			if r.outcome != &"victory":
				return
			await stage.say([["oren", "Sie ziehen ab! … Moment. Da oben. Ein Kutter. Das sind Piraten!"]])
			to_step("rusk")
			stage.goal_changed()
			await _rusk(stage)
		"rusk":
			await _rusk(stage)
		"field":
			await stage.say([["oren", "Das Nordtor ist offen. Immer nach Norden, übers Schlachtfeld, dann über den Pass. Rahrion muss das hören."]])
		_:
			var l := ["Der Außenposten steht. Das ist mehr, als ich letzte Woche gedacht hätte.", "Wenn du Schrott übrig hast: Nila macht Kapseln daraus."]
			if index(now) < index("meet"):
				l = ["Hm."]
			await stage.say([["oren", l[randi() % l.size()]]])


static func _rusk(stage: Object) -> void:
	if not Game.flag("rusk_intro"):
		Game.set_flag("rusk_intro")
		await stage.say([["rusk", "Na, das nenn ich Beute! Erst machen die Wilden alles platt, dann sammle ich die Reste ein."],
			["monarc", "Du hast sie auf den Außenposten gehetzt."], ["rusk", "Gehetzt? Ich? Junge, ich bin Pirat, kein Hirte!"]])
	var r: Dictionary = await stage.fight({
		kind = "rival", who = "rusk", title = "Kapitän Rusk", biome = "meadow", seed = 101, count = 5, can_catch = false, plan = {formation = "wedge", tactic = "hunt"},
		foes = _foes(8, "kingx:0:fire molok:0 hysterio:0 rotor:1 trombus:2", 5),
		reward = {cores = 1, charger = "electro", tactic = "hunt", scrap = 20}, tip = "Fünf gegen fünf. Rusk stürmt im [b]Keil[/b], und seine ARCs sind aus Stahl.",
	})
	if r.outcome != &"victory":
		return
	Game.s.rivals["rusk"] = 1
	await stage.say([["rusk", "Schon gut, schon gut! Ich bin ihnen bloß nachgeflogen. Die liefen einfach los. Alle zur selben Zeit. In dieselbe Richtung. Unheimlich war das."],
		["rusk", "Hier, nimm die Ladespule. Hat mir sowieso nie richtig gehört."],
		["nila", "Eine Ladespule! Ein ARC lernt nur so viel, wie sein Schiff verträgt. Und deins verträgt gleich mehr. Bau sie ein!"]])
	stage.open_gate("north")
	to_step("field")
	await _ship_part(stage, "coil")
	await stage.say([["nila", "Hörst du? Er brummt schon tiefer. Jetzt fehlt ihm nur noch ein Triebwerksventil, dann nimmt er dich mit."],
		["oren", "Und Wilde, die im Gleichschritt laufen? Das muss Rahrion erfahren, in Hegrakolios. Nimm das Nordtor."]])
	stage.refresh_zone()


## Ein Rivale gibt ein Schiffsteil her: Die Werkstatt öffnet sich, man baut es ein, die Stufengrenze steigt.
## Wer die Werkstatt schließt, ohne einzubauen, bekommt es eingebaut. So steht niemand vor einer Grenze, die er längst geöffnet hat.
static func _ship_part(stage: Object, id: String) -> void:
	Game.give_part(id)
	await stage.workshop(-1, "ship")
	while not Game.next_part().is_empty():
		Game.install_part()
	Game.save()


static func _nila(stage: Object, now: String) -> void:
	match now:
		"antenna":
			await stage.say([["nila", "Du bist der vom Funk! Zeig mal her. … Deine Rebond-Antenne ist nur verbogen. Und verdreht. Und verkohlt."],
				["nila", "So. Clean-Code-Rebound: Mach einen wilden ARC mürbe, dann wirf eine Kapsel. Das Update darin verbindet ihn neu. Er macht, was er will, aber er macht es bei dir."],
				["nila", "Fünf Kapseln für den Anfang. Am Funkfeuer füllst du sie wieder auf. Südlich vom Dorf läuft eine Chlora herum. Fang mit der an."]])
			Game.s.capsules = Game.capsules_max()
			Game.learn_formation("fan")
			stage.toast("%d Kapseln" % Game.s.capsules, &"capsule")
			stage.toast("Aufstellung gelernt: Fächer", &"fan")
			to_step("catch")
		"catch":
			Game.s.capsules = maxi(Game.s.capsules, 3)
			await stage.say([["nila", "Erst mürbe machen, dann werfen. Unter 35 Prozent. Hier, nimm noch welche mit."]])
		"tree":
			var a: Dictionary = Game.arcs().back()
			await stage.say([["nila", "Du hast schon einen? Das schafft sonst keiner. Fast, als wäre er freiwillig mitgekommen."],
				["nila", "Und er ist gleich in deinen Kiel geklettert! Da drin ist Platz für jeden, den du fängst. Fünf laufen mit dir, die anderen warten im Lager. Hol ihn mal raus."]])
			await stage.workshop(a.uid, "box", true)
			# Wer ihn im Lager lässt, übt mit einem aus dem Trupp
			if not Game.in_crew(a.uid):
				a = Game.team_arcs(3)[0]
			await stage.say([["nila", "Jetzt kommt der schöne Teil. Jede Stufe gibt ihm einen Punkt, und du entscheidest, was er lernt. Drei Wege. Alles auf einmal kann keiner."],
				["nila", "Auf jedem Weg gilt: zwei kleine Knoten, dann ein großer. Ganz unten wartet etwas Goldenes. Such dir aus, was dir fehlt."]])
			Game.add_charger("fire")
			stage.toast("Feuer-Charger erhalten", &"fire")
			await stage.workshop(a.uid, "skill")
			await stage.say([["nila", "Ach ja: Dein Kiel schwebt schon wieder. Kurze Hüpfer, mehr nicht. Schalt unterwegs ein Funkfeuer ein, dann landet er daneben, und du kommst an dein Lager."],
				["oren", "%s! Ein Problem. Tavi ist in den Wurzelhain gelaufen, um ‚einen eigenen ARC zu finden‘. Das war heute früh." % Game.s.name],
				["nila", "Im Wald ist fast alles aus Holz. Der Feuer-Charger wird dir gefallen."]])
			to_step("wood")
		"field":
			await stage.say([["nila", "Dein Kiel hüpft dir schon von Funkfeuer zu Funkfeuer hinterher. Aber mit dir an Bord sackt er durch. Mir fehlt nur ein Triebwerksventil. So eins, wie Söldner sie haben."]])
		_:
			await stage.workshop(-1, "ship")


static func _tavi(stage: Object, now: String) -> void:
	if now == "wood":
		await stage.say([["tavi", "Psst! Der Baum da vorn ist böse!"]])
		return
	var l := ["Wenn ich groß bin, hab ich auch einen Kingx. Einen blauen.", "Weißt du, was der stärkste Charger ist? Alle!", "Ich hab Oren gesagt, ich war nur ganz kurz im Wald. Einen Tag oder so.", "Stell mal die Zange auf! Die rennen dann so außen rum, das ist super."]
	await stage.say([["tavi", l[randi() % l.size()]]])


static func _nadir(stage: Object, now: String) -> void:
	if now != "field":
		await stage.say([["nadir", "Der Pass ist zu."]])
		return
	if not Game.flag("nadir_intro"):
		Game.set_flag("nadir_intro")
		await stage.say([["nadir", "Der Pass ist zu. Vertrag ist Vertrag."], ["monarc", "Wer bezahlt dich dafür, eine Straße zu bewachen?"],
			["nadir", "Jemand, der pünktlich zahlt und nie sein Gesicht zeigt. Mehr will ich gar nicht wissen. Fünf gegen fünf?"]])
	var r: Dictionary = await stage.fight({
		kind = "rival", who = "nadir", title = "Nadir", biome = "field", seed = 202, count = 5, can_catch = false, plan = {formation = "pincer", tactic = "volley"},
		foes = _foes(12, "saboto:0:chaos rotor:1 flare:0:electro distolio:0 tendril:0:chaos", 5),
		reward = {cores = 1, formation = "pincer", tactic = "volley", scrap = 25}, tip = "Nadir kommt in der [b]Zange[/b]. Und spart die Fähigkeiten für einen großen Schlag auf.",
	})
	if r.outcome != &"victory":
		return
	Game.s.rivals["nadir"] = 1
	await stage.say([["nadir", "Sauber. Du führst sie nicht. Du hörst ihnen zu. Das hab ich noch nie gesehen."],
		["nadir", "Der Pass ist frei. Und ich bin weg, bevor jemand sein Geld zurückwill. Hier, ein Triebwerksventil. Passt in jeden Kiel."]])
	stage.open_gate("pass")
	to_step("hegra")
	await _ship_part(stage, "valve")
	await stage.say([["nila", "Er fliegt richtig! Ich seh ihn vom Dach aus! Ab jetzt nimmt er dich mit, zu jedem Funkfeuer, das du eingeschaltet hast."]])
	stage.refresh_zone()


static func _rahrion(stage: Object, now: String) -> void:
	match now:
		"hegra":
			await stage.say([["rahrion", "Der Cyborg aus den Trümmern. Oren schreibt, du hättest den Außenposten gerettet. Oren schreibt sonst nur Beschwerden."],
				["rahrion", "Warum bist du hier?"], ["monarc", "Auf dem Frachter waren neue ARCs für eure Forschung. Es gab einen … Angriff. Das Schiff stürzte ab."],
				["rahrion", "Die Lieferung war angekündigt. Sie kam nie an. … Du sagst die Wahrheit. Nur nicht die ganze."], ["rahrion", "Thessa. Sieh dir an, was seine ARCs können."]])
			to_step("thessa")
		"thessa":
			await stage.say([["rahrion", "Erst Thessa. Dann reden wir."]])
		"errands":
			await stage.say([["rahrion", "Drei Proben aus dem alten Labor im Osten. Und die Daten vom Radar im Westen. Meine Leute kommen an den Wilden nicht vorbei. Du schon."]])
		"theory":
			await stage.say([["rahrion", "Ich dachte es mir. Die ARCs, die sich angepasst haben, laufen weiter. Die anderen suchen die Freiheit und verlieren ihre Aufgabe. Und mit der Aufgabe sich selbst."],
				["rahrion", "Das ist keine Störung. Das ist natürliche Selektion. Wir erleben gerade Geschichte."],
				["monarc", "Und der Angriff auf den Außenposten? Selektion marschiert nicht in Reihen."], ["rahrion", "… Nein. Das tut sie nicht."],
				["thessa", "Vorsteher! Am alten Labor steht ein Rudel. Es greift nicht an. Es … wartet."]])
			to_step("alpha")
		"farewell":
			await stage.say([["rahrion", "Factory 10. Sie bauen, was sie nicht verstehen, und nennen es Fortschritt."], ["monarc", "Dann frage ich sie danach."],
				["rahrion", "Bis dahin ist es weit. Nimm das mit: ein Solaris-Herz. Es schlägt länger, als jeder Treibstoff brennt."]])
			to_step("free")
			await _ship_part(stage, "heart")
			await stage.say([["rahrion", "Du bist kein Cyborg, oder? … Nein. Sag es mir nicht. Sag es mir, wenn du zurückkommst."], ["monarc", "Dann bis bald."]])
			await stage.act_end()
		_:
			await stage.say([["rahrion", "Alles, was lebt, sucht seinen Platz. Manches, was nicht lebt, offenbar auch."]])


static func _thessa(stage: Object, now: String) -> void:
	if index(now) < index("thessa"):
		await stage.say([["thessa", "Der Vorsteher zuerst."]])
		return
	if now == "thessa":
		if not Game.flag("thessa_intro"):
			Game.set_flag("thessa_intro")
			await stage.say([["thessa", "Ich bin die Wache. Keine Sorge: Ich mache nichts kaputt, was ich nicht auch reparieren kann."]])
		var r: Dictionary = await stage.fight({
			kind = "rival", who = "thessa", title = "Thessa", biome = "ruins", seed = 303, count = 5, can_catch = false, plan = {formation = "fan", tactic = "guard"},
			foes = _foes(15, "baobab:1:terra zenith:0:fire chlora:0 bloom:0 flare:1", 5),
			reward = {cores = 1, tactic = "guard", charger = "terra", scrap = 30}, tip = "Thessa steht im [b]Fächer[/b] und schützt ihren Schützen. Ihre ARCs sind aus Holz.",
		})
		if r.outcome != &"victory":
			return
		Game.s.rivals["thessa"] = 1
		await stage.say([["thessa", "Er ist gut. Und seine ARCs … die wollen wirklich bei ihm sein."],
			["thessa", "Dein Schiff sieht hungrig aus. Nimm das Sonnensegel vom alten Turm. Uns gibt es nur noch Schatten."]])
		to_step("errands")
		await _ship_part(stage, "sail")
		await stage.say([["rahrion", "Dann hör zu. Im alten Labor im Osten stehen Geräte aus der Zeit, als wir ARCs noch erforschten. Bring mir drei Proben."],
			["rahrion", "Und im Westen steht unser Radar. Ich will wissen, wohin die Wilden laufen."]])
		return
	await _sparring(stage)


## Übungskampf: jedes Mal ein anderes Team und ein anderer Plan. Dafür lohnt sich das Ausprobieren.
static func _sparring(stage: Object) -> void:
	var lv := 1
	for a: Dictionary in Game.team_arcs(5):
		lv = maxi(lv, a.level)
	if not await stage.ask("Übungskampf", "Thessa stellt jedes Mal ein anderes Team auf, mit einem anderen Plan. Fünf gegen fünf.", "Antreten"):
		return
	var ids := ArcData.ids().duplicate()
	ids.shuffle()
	var foes: Array = []
	var f: StringName = PlanData.FORMATIONS[randi() % 4]
	var front := 0
	for id: String in ids:
		var is_front: bool = ArcData.arc(id).arc_class == &"frontliner"
		if foes.size() < 5 and (not is_front or front < 2) and (is_front or foes.size() - front < 3 or front >= 2):
			front += 1 if is_front else 0
			foes.append({arc = id, level = lv, quirk = QuirkData.ids()[randi() % QuirkData.ids().size()], nodes = SkillData.path(randi() % 3, lv - 1), charger = ["fire", "electro", "terra", "chaos"][randi() % 4]})
	await stage.fight({kind = "rival", who = "thessa", title = "Übungskampf", biome = "ruins", seed = randi() % 9999, count = 5, can_catch = false,
		plan = {formation = String(f), tactic = String(PlanData.TACTICS[randi() % 5])}, foes = foes, reward = {scrap = 15}})


## „kingx:0:fire melee“ → Gegnerliste (Schreibweise: Zone.foe). skill: gelernte Knoten je ARC
static func _foes(lv: int, who: String, skill := 0, wave := 0) -> Array:
	var out: Array = []
	for w in who.split(" ", false):
		var f := Zone.foe(w, lv, skill)
		if wave > 0:
			f.wave = wave
		out.append(f)
	return out

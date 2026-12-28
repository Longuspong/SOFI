class_name ArcData
extends RefCounted
## Spieldaten aller 14 ARCs (Akt 1). Zahlen aus dem Web-Stand vom 17.12.2026, am 28.12.2026 auf Wunsch des Nutzers angepasst
## (Kaliber etwas schwächer, alle anderen wirksamer in ihrer Aufgabe). Alt und neu nebeneinander: docs/messungen.md.
## Die alten Werte stehen noch in tests/test_parity.gd.
##
## Einheiten: Längen in Milli-Feldern (1 Feld = 1000), Zeiten in ms, Anteile in Promille (1000 = 100 %).
## Aufbau eines ARCs: Klasse + Typ mit Typ-Passive, eigene ARC-Passive, feste Waffe mit einer Fähigkeit.
## "alt" ist die verworfene zweite Waffe (Nutzer, 13. und 27.12.2026). Im Spiel kommt sie nirgends vor,
## nur der Vergleich mit der Web-Fassung (tests/test_parity.gd) rechnet noch damit.

## Globaler Schadensfaktor (5.12.2026: +20 % auf die Werteblätter).
const DAMAGE_SCALE_PM := 1200

static var _arcs: Dictionary = {}


static func dmg(n: int) -> int:
	return roundi(n * DAMAGE_SCALE_PM / 1000.0)


static func all() -> Dictionary:
	if _arcs.is_empty():
		_build()
	return _arcs


static func arc(id: String) -> Dictionary:
	var a: Dictionary = all().get(id, {})
	assert(not a.is_empty(), "Unbekannter ARC: " + id)
	return a


## Was er im Kampf tut, in einem Satz (Auswahl, Sammlung)
const PITCH := {
	"kaliber": "Schießt langsam, weit und hart. Steht gern still und hinten.",
	"hysterio": "Sucht den Platz, von dem aus sein Strahl durch möglichst viele schneidet.",
	"molok": "Eine Wand aus Stahl. Lenkt Angriffe auf sich und wird dabei härter.",
	"kingx": "Springt mitten hinein und wird mit jedem Schlag schneller.",
	"trombus": "Gibt dem Schwächsten im Team einen dicken Schild.",
	"rotor": "Macht alle in seiner Nähe schneller.",
	"saboto": "Sucht sich Unterstützer und sperrt ihre Reparatur.",
	"chlora": "Repariert alle, die in ihrem Beet stehen.",
	"zenith": "Sein Strahl wird heißer, je länger er auf dasselbe Ziel hält.",
	"flare": "Sein Blitz springt von Gegner zu Gegner.",
	"baobab": "Zieht Angriffe auf sich und gibt den Schaden zurück.",
	"tendril": "Zieht Gegner aus der hinteren Reihe nach vorn.",
	"bloom": "Lädt die Fähigkeiten der anderen schneller auf.",
	"distolio": "Frisst Schilde und hinterlässt Dornenknospen.",
}


static func pitch(id: String) -> String:
	return PITCH.get(id, "")


static func ids() -> Array:
	return all().keys()


# ---------- Typen ----------

static func types() -> Dictionary:
	return {
		"bulwark": {
			name = "Bulwark", arc_class = &"frontliner", radius = 675,
			passive = {kind = &"hardening", per_hit_pm = 40, max_pm = 450, decay_ms = 2500},
			passive_name = "Verhärtung", passive_text = "Jeder Treffer macht ihn zäher: bis zu 45 % weniger Schaden. Verfällt nach 2,5 s Ruhe.",
			targeting = {kind = &"nearest"}, movement = &"hold_no_yield",
		},
		"berserker": {
			name = "Berserker", arc_class = &"frontliner", radius = 570,
			passive = {kind = &"bloodrush", max_damage_pm = 265, max_attack_speed_pm = 265},
			passive_name = "Blutrausch", passive_text = "Je weniger Leben, desto mehr Schaden und Angriffstempo (bis zusammen +60 %).",
			targeting = {kind = &"nearest"}, movement = &"advance",
		},
		"sniper": {
			name = "Sniper", arc_class = &"dps", radius = 495,
			passive = {kind = &"first_shot_perfect"},
			passive_name = "Zielerfassung", passive_text = "Der erste Schuss auf jedes neue Ziel ist ein Volltreffer (doppelter Schaden).",
			targeting = {kind = &"class_priority", order = [&"support", &"specialist", &"dps", &"frontliner"]}, movement = &"max_range",
		},
		"lancer": {
			name = "Lancer", arc_class = &"dps", radius = 495,
			passive = {kind = &"focusing", per_extra_pm = 100, max_pm = 400},
			passive_name = "Bündelung", passive_text = "Trifft in einer Linie: +10 % Schaden je weiterem getroffenen Gegner.",
			targeting = {kind = &"line_up"}, movement = &"line_up",
		},
		"sustainer": {
			name = "Sustainer", arc_class = &"support", radius = 525,
			passive = {kind = &"field_care", share_pm = 500},
			passive_name = "Feldversorgung", passive_text = "Schießt auf verletzte Verbündete statt auf Gegner und versorgt sie mit dem halben Schaden der Waffe.",
			targeting = {kind = &"nearest"}, movement = &"behind_front",
		},
		"enhancer": {
			name = "Enhancer", arc_class = &"support", radius = 495,
			passive = {kind = &"team_spirit", self_share_pm = 500},
			passive_name = "Teamgeist", passive_text = "Verstärkt er andere, bekommt er selbst die Hälfte davon.",
			targeting = {kind = &"nearest"}, movement = &"near_allies",
		},
		"suppressor": {
			name = "Suppressor", arc_class = &"support", radius = 510,
			passive = {kind = &"aftermath", remaining_pm = 500},
			passive_name = "Nachwirkung", passive_text = "Fällt ein Gegner, springen seine Schwächungen mit halber Restzeit auf den nächsten.",
			targeting = {kind = &"nearest"}, movement = &"behind_front",
		},
		"bastion": {
			name = "Bastion", arc_class = &"frontliner", radius = 690,
			passive = {kind = &"shield_wall", radius = 2500, share_pm = 300},
			passive_name = "Schutzwall", passive_text = "Übernimmt 30 % des Schadens von Verbündeten in der Nähe.",
			targeting = {kind = &"nearest"}, movement = &"advance",
		},
		"warden": {
			name = "Warden", arc_class = &"frontliner", radius = 570,
			passive = {kind = &"binding", boost_pm = 200},
			passive_name = "Bindung", passive_text = "Der Partner neben ihm macht +20 % Schaden an allem, was ihn angreift.",
			targeting = {kind = &"dangerous_melee"}, movement = &"advance",
		},
		"heliostat": {
			name = "Heliostat", arc_class = &"dps", radius = 510,
			passive = {kind = &"heat_up", per_second_pm = 70, max_pm = 400},
			passive_name = "Aufheizen", passive_text = "Bleibt er auf einem Ziel, steigt der Schaden: +7 % je Sekunde, bis +40 %.",
			targeting = {kind = &"most_integrity"}, movement = &"max_range",
		},
		"conduit": {
			name = "Conduit", arc_class = &"dps", radius = 480,
			passive = {kind = &"conduction", per_status = 1, max_extra = 3},
			passive_name = "Leitung", passive_text = "Seine Ketten springen für jeden geschwächten Gegner einmal weiter (bis +3).",
			targeting = {kind = &"most_clustered", radius = 2000}, movement = &"max_range",
		},
	}


## Integrität, Schild-Anteil (%), Panzerung, Erholung, Tempo, Power (Promille).
static func _stats(integrity: int, sp_pct: int, armor: int, recovery: int, speed: int, power := 1000) -> Dictionary:
	return {integrity = integrity, sp_share = sp_pct * 10, armor = armor, recovery = recovery, speed = speed, power = power}


static func _weapon(o: Dictionary) -> Dictionary:
	var w := {
		id = "", name = "", damage_type = &"kinetic", delivery = &"melee", range = 1000, attack_speed = 50, damage = 0,
		hits = 1, penetration = 0, shieldbreaker = 0, windup_ms = 0, projectile_speed = 0, buildup_ms = 0,
		shape = {kind = &"single"}, element = {}, pulse = {}, ability = {}, kill_assist_repair = 0, keep_heat = false,
	}
	w.merge(o, true)
	return w


static func _add(id: String, o: Dictionary) -> void:
	var t: Dictionary = types()[o.type]
	var a := {
		id = id, name = o.name, faction = o.faction, type_id = o.type, type = t, arc_class = t.arc_class, radius = t.radius,
		stats = o.stats, passive = t.passive, arc_passive = o.arc_passive, arc_passive_name = o.arc_passive_name,
		arc_passive_text = o.arc_passive_text, weapon = _weapon(o.weapon), alt = _weapon(o.alt),
		targeting = t.targeting, movement = o.get("movement", t.movement), ability_target = o.get("ability_target", &""),
		drone = &"", perks = {}, motto = o.motto,
	}
	_arcs[id] = a


static func _build() -> void:
	# ---------- Factory 10 (Stahl) ----------
	_add("molok", {
		name = "Molok", faction = &"factory10", type = "bulwark", stats = _stats(3200, 20, 45, 65, 90),
		motto = "Eine Presse auf Beinen. Steht, schlägt, schiebt.",
		arc_passive = {kind = &"load_sharing", max_boost_pm = 250, range = 3000},
		arc_passive_name = "Lastverteilung", arc_passive_text = "Je härter er wird, desto stärker schlagen er und sein Nachbar zu (bis +25 % kinetisch).",
		weapon = {
			id = "stanzhammer", name = "Stanzhammer", attack_speed = 40, damage = dmg(25), windup_ms = 300,
			pulse = {kind = &"combat", per_hit_dealt = 10, per_hit_taken = 8, trigger = 100},
			ability = {kind = &"punch_push", name = "Stanzschlag", text = "Schwerer Schlag, der das Ziel wegstößt. Danach greifen es und alle in Moloks Nähe nur noch ihn an.", damage = dmg(60), push_distance = 1250, taunt_ms = 3000, taunt_radius = 2000, anim_ms = 1500},
		},
		alt = {
			id = "abrissbirne", name = "Abrissbirne", attack_speed = 40, damage = dmg(25), windup_ms = 300,
			pulse = {kind = &"combat", per_hit_dealt = 10, per_hit_taken = 5, trigger = 100},
			ability = {kind = &"wrecking_spin", name = "Abrissbirne", text = "Rundumschlag, der alle Getroffenen provoziert.", radius = 1500, damage = dmg(40), taunt_ms = 2000, anim_ms = 1500},
		},
	})
	_add("kingx", {
		name = "Kingx", faction = &"factory10", type = "berserker", stats = _stats(2650, 25, 30, 75, 110),
		motto = "Springt hinein und hört nicht mehr auf.",
		arc_passive = {kind = &"pounce", range = 5000, speed_pm = 4000, duration_ms = 1200, self_damage_pm = 50},
		arc_passive_name = "Anspringen", arc_passive_text = "Wird ein Gegner verschoben, springt Kingx ihn sofort an.",
		weapon = {
			id = "trennschleifer", name = "Trennschleifer", attack_speed = 75, damage = dmg(32), windup_ms = 200,
			pulse = {kind = &"attack", n = 3}, kill_assist_repair = 200,
			ability = {kind = &"spin_attack", name = "Drehangriff", text = "Rundumschlag. Jeder weitere auf dasselbe Ziel wird 15 % stärker.", radius = 1500, damage = dmg(48), series_pm = 150, series_max = 5, series_decay_ms = 4000, anim_ms = 400},
		},
		alt = {
			id = "poliermaschine", name = "Poliermaschine", attack_speed = 75, damage = dmg(20), windup_ms = 200,
			pulse = {kind = &"attack", n = 3},
			ability = {kind = &"spin_vulnerable", name = "Rundumschlag", text = "Macht alle Getroffenen verwundbar und repariert Kingx je Treffer.", radius = 1500, damage = dmg(15), vuln_stacks = 1, repair_per_hit = 30, anim_ms = 400},
		},
	})
	_add("kaliber", {
		name = "Kaliber", faction = &"factory10", type = "sniper", stats = _stats(800, 30, 15, 80, 110),
		motto = "Ein Schuss, ein Ziel. Braucht Ruhe.",
		arc_passive = {kind = &"hedge_sniper", stack_ms = 2000, max_stacks = 3, kinetic_pm = 100, attack_speed_flat = 10},
		arc_passive_name = "Heckenschütze", arc_passive_text = "Alle 2 s ohne Bewegung: mehr Schaden und Tempo, bis dreimal.",
		weapon = {
			id = "bolzengewehr", name = "Bolzengewehr", delivery = &"bullet", range = 7000, attack_speed = 30, damage = dmg(135),
			penetration = 20, windup_ms = 400, projectile_speed = 30000, pulse = {kind = &"attack", n = 4},
			ability = {kind = &"next_attack_perfect", name = "Präzisionsschuss", text = "Der nächste Schuss ist ein Volltreffer (doppelter Schaden).", anim_ms = 900},
		},
		alt = {
			id = "repetiergewehr", name = "Repetiergewehr", delivery = &"bullet", range = 7000, attack_speed = 60, damage = dmg(80),
			windup_ms = 250, projectile_speed = 30000, pulse = {kind = &"attack", n = 6},
			ability = {kind = &"scatter_fire", name = "Streufeuer", text = "Je ein Schuss auf jeden Gegner in Reichweite.", shot_gap_ms = 150, anim_ms = 900},
		},
	})
	_add("hysterio", {
		name = "Hysterio", faction = &"factory10", type = "lancer", stats = _stats(1000, 35, 15, 90, 115),
		motto = "Schneidskorpion. Liebt Gegner in einer Reihe.",
		arc_passive = {kind = &"cut_open", corrosion_per_tick = 1},
		arc_passive_name = "Aufschneiden", arc_passive_text = "Jeder Schnitt der Fähigkeit zersetzt die Panzerung.",
		weapon = {
			id = "schneidlaser", name = "Schneidlaser", damage_type = &"energy", delivery = &"laser", range = 5000, attack_speed = 50,
			damage = dmg(36), buildup_ms = 400, shape = {kind = &"line", width = 400}, element = {element = &"fire", power = 25},
			pulse = {kind = &"time", ms = 8000},
			ability = {kind = &"beam", name = "Dauerschnitt", text = "3 s lang ein Strahl durch alle Gegner in der Linie.", duration_ms = 3000, tick_ms = 500, damage = dmg(48), width = 400, length = 16000},
		},
		alt = {
			id = "plasmabrenner", name = "Plasmabrenner", damage_type = &"energy", delivery = &"laser", range = 3000, attack_speed = 50,
			damage = dmg(30), buildup_ms = 300, shape = {kind = &"cone", angle_deg = 60}, element = {element = &"fire", power = 25},
			pulse = {kind = &"time", ms = 8000},
			ability = {kind = &"fan_beam", name = "Brennfächer", text = "3 s lang ein breiter Flammenkegel.", duration_ms = 3000, tick_ms = 500, damage = dmg(35), range = 3000, angle_deg = 90},
		},
	})
	_add("trombus", {
		name = "Trombus", faction = &"factory10", type = "sustainer", stats = _stats(1800, 50, 20, 150, 110),
		motto = "Schildwagen. Dichtet ab, was leckt.",
		arc_passive = {kind = &"shield_by_need", threshold_pm = 500, max_bonus_pm = 500},
		arc_passive_name = "Schild nach Bedarf", arc_passive_text = "Je schlechter es dem Verbündeten geht, desto größer der Schild (bis +50 %).",
		weapon = {
			id = "photonenpistole", name = "Photonenpistole", damage_type = &"energy", delivery = &"bolt", range = 3000, attack_speed = 100,
			damage = dmg(30), windup_ms = 150, projectile_speed = 12000, pulse = {kind = &"time", ms = 10000},
			ability = {kind = &"seal_shield", name = "Abdichten", text = "Großer Schild für den schwächsten Verbündeten.", amount = 200, shieldgate = 20, duration_ms = 4000, anim_ms = 1200},
		},
		alt = {
			id = "phasenschweisser", name = "Phasenschweißer", damage_type = &"energy", delivery = &"bolt", range = 3000, attack_speed = 100,
			damage = dmg(20), windup_ms = 150, projectile_speed = 12000, shape = {kind = &"circle", radius = 1000}, pulse = {kind = &"time", ms = 10000},
			ability = {kind = &"spark_screen", name = "Funkenschirm", text = "Kleiner Schild und mehr Tempo für alle um ihn herum.", radius = 2500, amount = 80, move_speed_pm = 300, duration_ms = 4000, anim_ms = 1200},
		},
	})
	_add("rotor", {
		name = "Rotor", faction = &"factory10", type = "enhancer", stats = _stats(2100, 35, 25, 90, 130), movement = &"advance",
		motto = "Kreisel. Wer neben ihm steht, wird schneller.",
		arc_passive = {kind = &"attack_speed_aura", radius = 3000, value_pm = 220},
		arc_passive_name = "Schwungaura", arc_passive_text = "Verbündete in der Nähe greifen 22 % schneller an.",
		weapon = {
			id = "schwungrad", name = "Schwungrad", attack_speed = 80, damage = dmg(25), windup_ms = 200, pulse = {kind = &"attack", n = 6},
			ability = {kind = &"strike_vulnerable", name = "Zentrifugalschlag", text = "Schwerer Schlag, macht das Ziel verwundbar.", damage = dmg(45), vuln_stacks = 1, anim_ms = 400},
		},
		alt = {
			id = "klingenrad", name = "Klingenrad", attack_speed = 80, damage = dmg(22), windup_ms = 200, pulse = {kind = &"attack", n = 6},
			ability = {kind = &"blade_spin", name = "Klingenwirbel", text = "Rundumschlag, alle Getroffenen lecken Öl (Schaden über Zeit).", radius = 1500, damage = dmg(30), anim_ms = 400},
		},
	})
	_add("saboto", {
		name = "Saboto", faction = &"factory10", type = "suppressor", stats = _stats(1750, 30, 25, 90, 110),
		motto = "Einrad-Saboteur. Schaltet Heiler ab.",
		arc_passive = {kind = &"short_circuit", slow_pm = 300},
		arc_passive_name = "Kurzschluss", arc_passive_text = "Gegner mit Reparatursperre laden ihre Fähigkeit 30 % langsamer. Wer dafür Schläge zählt, greift 15 % langsamer an.",
		ability_target = &"last_repaired",
		weapon = {
			id = "sperrnieter", name = "Sperrnieter", delivery = &"bolt", range = 3000, attack_speed = 100, damage = dmg(28), windup_ms = 150,
			projectile_speed = 12000, pulse = {kind = &"attack", n = 4},
			ability = {kind = &"lockout", name = "Lockout", text = "Sperrt Reparatur und Schild des Ziels, macht es verwundbar.", damage = dmg(30), repair_lock_ms = 5000, vuln_stacks = 2, anim_ms = 600},
		},
		alt = {
			id = "stoersender", name = "Störsender", delivery = &"bolt", range = 3000, attack_speed = 100, damage = dmg(25), windup_ms = 150,
			projectile_speed = 12000, pulse = {kind = &"time", ms = 8000},
			ability = {kind = &"radio_silence", name = "Funkstille", text = "Reparatursperre für alle in einer Fläche.", radius = 2000, damage = dmg(15), repair_lock_ms = 2500, anim_ms = 600},
		},
	})
	# ---------- Solaris (Holz und Pflanze) ----------
	_add("baobab", {
		name = "Baobab", faction = &"solaris", type = "bastion", stats = _stats(2700, 50, 30, 150, 90),
		motto = "Wandernder Baum. Alles prallt an ihm ab.",
		arc_passive = {kind = &"root_net", radius = 3000},
		arc_passive_name = "Wurzelnetz", arc_passive_text = "Während seiner Fähigkeit zieht er alle Angriffe auf Verbündete in der Nähe auf sich.",
		weapon = {
			id = "dornenschild", name = "Dornenschild", damage_type = &"energy", attack_speed = 40, damage = dmg(25), windup_ms = 300,
			pulse = {kind = &"time", ms = 10000},
			ability = {kind = &"root_down", name = "Dornenschild", text = "Verwurzelt sich, provoziert und gibt 50 % des Schadens zurück.", duration_ms = 4000, taunt_radius = 2000, mode = &"reflect", share_pm = 500, anim_ms = 400},
		},
		alt = {
			id = "blattschild", name = "Blattschild", damage_type = &"energy", attack_speed = 40, damage = dmg(25), windup_ms = 300,
			pulse = {kind = &"time", ms = 10000},
			ability = {kind = &"root_down", name = "Wurzeln schlagen", text = "Verwurzelt sich, provoziert und repariert danach 50 % des erlittenen Schadens.", duration_ms = 4000, taunt_radius = 1500, mode = &"store", share_pm = 500, anim_ms = 400},
		},
	})
	_add("tendril", {
		name = "Tendril", faction = &"solaris", type = "warden", stats = _stats(2600, 40, 25, 100, 115),
		motto = "Rankenjäger. Holt sich, was sich versteckt.",
		arc_passive = {kind = &"hold_fast", ms = 4000},
		arc_passive_name = "Festhalten", arc_passive_text = "Von der Fähigkeit getroffene Gegner können 4 s lang ihre Fähigkeit nicht einsetzen.",
		weapon = {
			id = "rankenhaken", name = "Rankenhaken", range = 2000, attack_speed = 50, damage = dmg(26), windup_ms = 250, pulse = {kind = &"attack", n = 3},
			ability = {kind = &"reel_in", name = "Einholen", text = "Zieht den gefährlichsten Gegner aus der hinteren Reihe heran und provoziert ihn.", back_row = true, pull_distance = 3000, taunt_ms = 3000, anim_ms = 1300},
		},
		alt = {
			id = "dornenpeitsche", name = "Dornenpeitsche", range = 2000, attack_speed = 50, damage = dmg(20), windup_ms = 250, pulse = {kind = &"attack", n = 4},
			ability = {kind = &"thorn_whip", name = "Dornenpeitsche", text = "Trifft alle im weiten Umkreis und macht sie verwundbar.", radius = 3000, damage = dmg(25), vuln_stacks = 1, anim_ms = 1300},
		},
	})
	_add("zenith", {
		name = "Zenith", faction = &"solaris", type = "heliostat", stats = _stats(1000, 50, 10, 150, 120),
		motto = "Laufgeschütz. Brennt sich durch die Dicken.",
		arc_passive = {kind = &"ember_core", multiplier_pm = 2000},
		arc_passive_name = "Glutkern", arc_passive_text = "Voll aufgeheizt lädt er sein Element doppelt so schnell auf.",
		weapon = {
			id = "sonnenstrahl", name = "Sonnenstrahl", damage_type = &"energy", delivery = &"beam", range = 5000, attack_speed = 150, damage = dmg(31),
			element = {element = &"fire", power = 15}, pulse = {kind = &"time", ms = 10000},
			ability = {kind = &"focal_point", name = "Brennpunkt", text = "Sofort voll aufgeheizt und 3 s lang +50 % Angriffstempo.", duration_ms = 3000, attack_speed_pm = 500, anim_ms = 550},
		},
		alt = {
			id = "brennglas", name = "Brennglas", damage_type = &"energy", delivery = &"beam", range = 5000, attack_speed = 50, damage = dmg(70),
			element = {element = &"fire", power = 15}, pulse = {kind = &"time", ms = 10000}, keep_heat = true,
			ability = {kind = &"sun_strike", name = "Sonnenschlag", text = "Verbraucht die ganze Hitze für einen Schlag auf das schwächste Ziel.", damage = dmg(80), per_heat_pm = 5000, anim_ms = 550},
		},
	})
	_add("flare", {
		name = "Flare", faction = &"solaris", type = "conduit", stats = _stats(1050, 55, 5, 175, 125, 1050),
		motto = "Blitzblume. Je enger der Gegner steht, desto besser.",
		arc_passive = {kind = &"charging", extra_buildup = 40},
		arc_passive_name = "Aufladung", arc_passive_text = "Jeder Kettentreffer lädt das Element zusätzlich auf.",
		weapon = {
			id = "lichtbogenwerfer", name = "Lichtbogenwerfer", damage_type = &"energy", delivery = &"bolt", range = 5000, attack_speed = 75, damage = dmg(42),
			windup_ms = 150, projectile_speed = 14000, element = {element = &"electro", power = 0}, pulse = {kind = &"attack", n = 4},
			ability = {kind = &"chain", name = "Sonnenkette", text = "Ein Blitz, der auf nahe Gegner überspringt.", damage = dmg(135), jumps = 2, jump_range = 2000, first_buildup = 100, anim_ms = 1000},
		},
		alt = {
			id = "erdungsstab", name = "Erdungsstab", damage_type = &"energy", delivery = &"bolt", range = 5000, attack_speed = 60, damage = dmg(30),
			windup_ms = 150, projectile_speed = 14000, element = {element = &"terra", power = 0}, pulse = {kind = &"attack", n = 4},
			ability = {kind = &"chain", name = "Erdkette", text = "Eine Kette, die Beben auslöst.", damage = dmg(80), jumps = 2, jump_range = 2000, first_buildup = 100, anim_ms = 1000},
		},
	})
	_add("chlora", {
		name = "Chlora", faction = &"solaris", type = "sustainer", stats = _stats(1750, 50, 15, 150, 115),
		motto = "Fächerkopf. Sät Heilung aus.",
		arc_passive = {kind = &"trefoil", every = 3},
		arc_passive_name = "Dreiblatt", arc_passive_text = "Jede dritte Fähigkeit wirkt doppelt.",
		weapon = {
			id = "samenschleuder", name = "Samenschleuder", delivery = &"bolt", range = 2000, attack_speed = 100, damage = dmg(25), windup_ms = 150,
			projectile_speed = 12000, pulse = {kind = &"time", ms = 5000},
			ability = {kind = &"sowing", name = "Aussaat", text = "Heilende Fläche unter dem schwächsten Verbündeten.", radius = 2000, duration_ms = 4000, tick_ms = 500, amount = 28, anim_ms = 1000},
		},
		alt = {
			id = "kapselwerfer", name = "Kapselwerfer", delivery = &"mortar", range = 2000, attack_speed = 100, damage = dmg(25), windup_ms = 150,
			projectile_speed = 9000, pulse = {kind = &"time", ms = 5000},
			ability = {kind = &"burst_heal", name = "Aufplatzen", text = "Sofortige Heilung für alle in der Fläche.", radius = 2000, amount = 130, anim_ms = 1000},
		},
	})
	_add("bloom", {
		name = "Bloom", faction = &"solaris", type = "enhancer", stats = _stats(1700, 55, 15, 175, 115),
		motto = "Blütenknolle. Bringt andere zum Aufblühen.",
		arc_passive = {kind = &"pulse_charge", interval_ms = 6000, radius = 3000, attack = 1, time_ms = 1000, combat = 10},
		arc_passive_name = "Puls-Ladung", arc_passive_text = "Alle 6 s laden die Fähigkeiten der Verbündeten ein Stück auf.",
		weapon = {
			id = "knollenmoerser", name = "Knollenmörser", delivery = &"mortar", range = 3000, attack_speed = 60, damage = dmg(35), windup_ms = 200,
			projectile_speed = 7000, shape = {kind = &"circle", radius = 1000}, pulse = {kind = &"time", ms = 10000},
			ability = {kind = &"pulsate", name = "Pulsieren", text = "Verbündete: Fähigkeit halb geladen und 5 s lang 50 % stärker.", radius = 5000, pulse_pm = 500, power_pm = 500, duration_ms = 5000, anim_ms = 800},
		},
		alt = {
			id = "pollenwerfer", name = "Pollenwerfer", delivery = &"bolt", range = 3000, attack_speed = 120, damage = dmg(25), windup_ms = 150,
			projectile_speed = 12000, pulse = {kind = &"time", ms = 10000},
			ability = {kind = &"wither", name = "Verwelken", text = "Nimmt dem Ziel die halbe Ladung und sperrt Reparatur.", damage = dmg(40), pulse_take_pm = 500, repair_lock_ms = 4000, anim_ms = 800},
		},
	})
	_add("distolio", {
		name = "Distolio", faction = &"solaris", type = "suppressor", stats = _stats(1650, 50, 15, 150, 115),
		motto = "Distelkugel. Saugt Schilde leer.",
		arc_passive = {kind = &"thistle_bud", delay_ms = 1500, radius = 1000, damage = dmg(65), terra = 40},
		arc_passive_name = "Distelknospe", arc_passive_text = "Endet eine seiner Schwächungen, platzt dort eine Knospe (Schaden + Erde).",
		ability_target = &"most_shield",
		weapon = {
			id = "saugdorn", name = "Saugdorn", damage_type = &"energy", delivery = &"bolt", range = 3000, attack_speed = 100, damage = dmg(25), windup_ms = 150,
			projectile_speed = 12000, pulse = {kind = &"attack", n = 5},
			ability = {kind = &"infest", name = "Befall", text = "Reißt den Schild des Ziels herunter und sperrt ihn 7 s.", damage = dmg(45), anim_ms = 600},
		},
		alt = {
			id = "sporenwolke", name = "Sporenwolke", damage_type = &"energy", delivery = &"bolt", range = 3000, attack_speed = 100, damage = dmg(25), windup_ms = 150,
			projectile_speed = 12000, pulse = {kind = &"time", ms = 8000},
			ability = {kind = &"mildew", name = "Mehltau", text = "Entfernt alle Verstärkungen in einer Fläche.", radius = 2000, damage = dmg(15), anim_ms = 600},
		},
	})


# ---------- Drohnen ----------
# Vier Arten je Fraktion. Werte sind ein Anteil des ARCs, den sie begleiten (Nutzer 13.12.2026: 35 %).

const DRONE_SHARE_PM := 350
const DRONE_KINDS: Array[StringName] = [&"melee", &"ranged", &"guard", &"repair"]
const DRONE_SCALE := {&"melee": [1000, 1000], &"ranged": [850, 1000], &"guard": [1400, 600], &"repair": [900, 500]}
const DRONE_CLASS := {&"melee": &"dps", &"ranged": &"dps", &"guard": &"frontliner", &"repair": &"support"}
const DRONE_MOVE := {&"melee": &"advance", &"ranged": &"max_range", &"guard": &"advance", &"repair": &"behind_front"}
const DRONE_SPEED := {&"melee": 130, &"ranged": 110, &"guard": 100, &"repair": 110}
const DRONE_ATTACK_SPEED := {&"melee": 80, &"ranged": 60, &"guard": 50, &"repair": 60}
const DRONE_RANGE := {&"melee": 1000, &"ranged": 4000, &"guard": 1000, &"repair": 3000}
const DRONE_NAMES := {
	&"factory10": {&"melee": "Sägekrabbler", &"ranged": "Rotorschütze", &"guard": "Rammbock", &"repair": "Schweißhelfer"},
	&"solaris": {&"melee": "Dornkäfer", &"ranged": "Samenkapsel", &"guard": "Borkenpanzer", &"repair": "Pollenknolle"},
}


static func drone_id(kind: StringName, faction: StringName) -> String:
	return "drone_%s_%s" % ["sol" if faction == &"solaris" else "f10", kind]


## Drohne zu einem ARC. wear_pm = Verschleiß des ARCs; share_pm = Anteil an dessen Werten.
static func make_drone(kind: StringName, faction: StringName, base: Dictionary, wear_pm := 0, share_pm := DRONE_SHARE_PM) -> Dictionary:
	var keep := 1000 - clampi(wear_pm, 0, 900)
	var scale: Array = DRONE_SCALE[kind]
	var integrity := maxi(100, roundi(base.stats.integrity * keep * share_pm * scale[0] / 1e9))
	var bw: Dictionary = base.weapon
	var base_dps: float = (bw.damage * bw.hits * bw.attack_speed / 100.0) * keep / 1000.0
	var my_dps: float = base_dps * share_pm * scale[1] / 1e6
	var speed: int = DRONE_ATTACK_SPEED[kind]
	var damage := maxi(1, roundi(my_dps * 100 / speed))
	var sol := faction == &"solaris"
	var ability := {}
	match kind:
		&"melee", &"ranged":
			ability = {kind = &"strike_vulnerable", name = "Schwerer Treffer", text = "", damage = damage * 3, vuln_stacks = 0, anim_ms = 500}
		&"guard":
			if sol:
				ability = {kind = &"self_shield", name = "Eigenschild", text = "", amount = roundi(integrity * 0.15), anim_ms = 400}
			else:
				ability = {kind = &"stun_strike", name = "Rammstoß", text = "", damage = damage * 2, stun_ms = 1000, anim_ms = 500}
		_:
			if sol:
				ability = {kind = &"seal_shield", name = "Schildflicken", text = "", amount = roundi(integrity * 0.3), shieldgate = 0, duration_ms = 0, anim_ms = 500}
			else:
				ability = {kind = &"burst_heal", name = "Schweißnaht", text = "", radius = 2500, amount = roundi(integrity * 0.25), anim_ms = 500}
	var far := kind == &"ranged" or kind == &"repair"
	var weapon := _weapon({
		id = "drone_" + kind, name = DRONE_NAMES[faction][kind], damage_type = &"energy" if sol else &"kinetic", delivery = &"bolt" if far else &"melee",
		range = DRONE_RANGE[kind], attack_speed = speed, damage = damage, windup_ms = 200, projectile_speed = 11000 if far else 0,
		pulse = {kind = &"time", ms = 8000}, ability = ability,
	})
	return {
		id = drone_id(kind, faction), name = DRONE_NAMES[faction][kind], faction = faction, type_id = "drone", type = {name = "Drohne"},
		arc_class = DRONE_CLASS[kind], radius = 380,
		stats = {integrity = integrity, sp_share = 500 if sol else 300, armor = roundi(base.stats.armor / 2.0), recovery = 100, speed = DRONE_SPEED[kind], power = 1000},
		passive = {kind = &"none"}, arc_passive = {kind = &"none"}, arc_passive_name = "", arc_passive_text = "",
		weapon = weapon, alt = weapon, targeting = {kind = &"nearest"}, movement = DRONE_MOVE[kind], ability_target = &"",
		drone = kind, perks = {}, motto = "",
	}


## Drohnen, die einem wilden ARC fehlen: Sie füllen seine Lücken (Nutzer 13.12.2026).
static func drone_core(arc_id: String) -> Array:
	match arc(arc_id).type_id:
		"bulwark", "berserker", "warden", "bastion": return [&"ranged", &"repair"]
		"enhancer": return [&"melee", &"ranged"]
		"suppressor": return [&"guard", &"ranged"]
	return [&"melee", &"guard"]

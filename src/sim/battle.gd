class_name Battle
extends RefCounted
## Kampf-Simulation: deterministisch, fester Zeitschritt, ohne Grafik.
## Ganzzahlige Rechnung, Leben und Schild in Milli-Punkten.
##
## Portiert aus dem Web-Stand (src/sim/battle.ts, 17.12.2026) und dagegen geprüft (tests/test_parity.gd).
## Neu in Godot: Plan (Aufstellung + Taktik), Material gegen Element, Chaos-Element, Perks aus dem Skilltree,
## mehrere Fangkapseln je Kampf. Ohne diese Angaben rechnet der Kampf genau wie früher.

const TICK_MS := 50
const MELTDOWN_START_MS := 120000
const TIME_LIMIT_AFTER_MELTDOWN_MS := 180000
const PACK_TIME_LIMIT_MS := 240000
const WAVE_BREAK_MS := 4000
const NEVER := 0x7fffffffffff

const CAP_ARMOR := 50
const CAP_SHIELDGATE := 50
const CAP_DR_PM := 500
const CAP_ATTACK_SPEED := 300
const CAP_SLOW_PM := -500
const OVERSHIELD_PM := 500
const CONTROL_IMMUNITY_MS := 5000
const ABILITY_PAUSE_MS := 400
const BUILDUP_DECAY_DELAY_MS := 3000

const E_FIRE := 0
const E_TERRA := 1
const E_ELECTRO := 2
const E_CHAOS := 3

const BURNOUT_TICK_MS := 250
const BURNOUT_TICK_DAMAGE := 4
const BURNOUT_ADD_MS := 4000
const BURNOUT_MAX_MS := 8000
const BURNOUT_FIRE_BOOST_PM := 200
const TERRA_STACKS_FOR_QUAKE := 3
const TERRA_STACK_MS := 4000
const TERRA_QUAKE_PM := 80
const TERRA_IMMUNE_MS := 5000
const TERRA_PUSH := 500
const OVERLOAD_PM_PER_STACK := 30
const OVERLOAD_MAX_CONSUME := 5
const OVERLOAD_COOLDOWN_MS := 1000
const OVERLOAD_JUMPS := 3
const OVERLOAD_JUMP_RANGE := 2000
const OVERLOAD_CHAIN_BUILDUP := 20
const OVERLOAD_STACK_MS := 4000
const VULN_PM_PER_STACK := 100
const VULN_MAX := 5
const VULN_MS := 4000
const CORROSION_PER_STACK := 5
const CORROSION_MAX := 10
const CORROSION_DECAY_MS := 4000
const LEAKAGE_SHARE_PM := 500
const LEAKAGE_MS := 3000
const LEAKAGE_TICK_MS := 500
const EMP_MS := 7000
const EMP_LOSS_PM := 500
const EMP_LOSS_MIN := 50
const ASSIST_WINDOW_MS := 3000
const ASSIST_SHARE_PM := 250
const BROKEN_MS := 4000
const REGEN_DELAY_CONST := 800000
const REGEN_RATE_PM := 30

## Skilltree: So weit neben dem Ziel treffen gestreute Schüsse noch (PH)
const SPLASH_RANGE := 1500
## Schlüsselknoten: Reichweite von Dampframme und Dominoeffekt, Abstand beim Doppellader, Zahl der Jahresringe (PH)
const SWEEP_RANGE := 1500
const SPREAD_RANGE := 2500
const REPEAT_MS := 300
const RINGS_MAX := 4

## Raum zwischen Gegnern (Promille der Körpergrößen) und höchste Ausweichstrecke je Schritt in Milli-Feldern (PH)
const SPACE_FOE_PM := 1650
const SPACE_STEP := 45
## Umgehen: so weit voraus schaut jemand, so breit gilt ein anderer als Hindernis, so lange bleibt er auf derselben Seite (PH)
const DETOUR_LOOK := 2600.0
const DETOUR_WIDE_PM := 1250
const DETOUR_KEEP_MS := 900

const DANGER_DIST := 2000
const RETREAT_SPEED_PM := 500
const RETARGET_EVERY_MS := 500
const PRESS_DIST := 1200
const KITE_SPEED_PM := 750
## Strahl sucht sich einen besseren Platz: wie oft, wie weit, in welche Richtungen, wie viel Abstand zu Gegnern (PH)
const SPOT_EVERY_MS := 500
const SPOT_STEPS: Array[int] = [600, 1200, 1800, 2400]
const SPOT_DIRS: Array[Vector2i] = [Vector2i(1000, 0), Vector2i(-1000, 0), Vector2i(707, 707), Vector2i(-707, 707), Vector2i(707, -707), Vector2i(-707, -707), Vector2i(0, 1000), Vector2i(0, -1000)]
const SPOT_SAFE := 1500

# Fangkapsel (Werte PH)
const CATCH_THRESHOLD_PM := 350
const CAPSULE_BASE_PM := 300
const CAPSULE_LIFE_PM := 500
const CAPSULE_STATUS_PM := 200
const CAPSULE_SHAKES := 3
const CAPSULE_SHAKE_MS := 600
const CAPSULE_RECOVER_MS := 700

# Plan (Werte PH)
## Vorteil der besseren Aufstellung: den ganzen Kampf über mehr Schaden (wie viel, steht je Aufstellung in PlanData).
const EDGE_MS := NEVER
const TACTIC_COOLDOWN_MS := 8000
const VOLLEY_WAIT_MS := 5000
const VOLLEY_OPEN_MS := 1600
const VOLLEY_POWER_PM := 400
## Niemand steht nur herum (Nutzer, 28.12.2026: „Kingx und Rotor haben erstmal am Anfang rumgestanden“):
## Wer nicht stürmen soll, rückt langsam vor. Wall: Die ganze Linie schiebt sich nach vorn, bis der Gegner da ist.
const MARCH_PM := 550
const WALL_LINE := 1300
const WALL_MARCH := 25
const WALL_REAR := 1400
const WALL_RELEASE_MS := 11000
const WALL_CONTACT := 2600
## So lange nach dem ersten Kontakt hält der Rest des Walls noch die Linie, dann kämpft jeder
const WALL_CLASH_MS := 1500
const WEDGE_RUSH_MS := 3000
const WEDGE_SPEED_PM := 1300
const PINCER_SPEED_PM := 1750
const PINCER_WAY_MS := 6000
## Zange: Wer im Rücken ankommt, schlägt so lange härter zu.
const PINCER_SURPRISE_PM := 450
const PINCER_SURPRISE_MS := 8000
## Zange: Flanken treffen Schützen und Unterstützer den ganzen Kampf über härter.
const PINCER_PREY_PM := 250
## Zange: So viel weniger Schaden nehmen die Flanken auf dem Weg und solange die Überraschung wirkt.
const PINCER_DODGE_PM := 400
const GUARD_LEASH := 3200
const FAN_SCREEN_MS := 9000
## Instinkt: kleiner fester Bonus. Jagd: mehr Schaden an Schützen und Unterstützern, dafür offene Deckung. Leibwache: Schutz und Vergeltung.
const INSTINCT_POWER_PM := 80
const HUNT_EXPOSED_PM := 60
const HUNT_PREY_PM := 180
const GUARD_DR_PM := 250
const GUARD_NEAR := 3000
const GUARD_ALERT := 3500
const GUARD_WARD_PM := 80
const GUARD_AVENGE_PM := 200
## Überhitzung: Ab overheat_ms steigt der Schaden für alle, damit jeder Kampf ein Ende findet.
const OVERHEAT_PM_PER_S := 50

# Chaos: reihum ausgelöste Schwächen (Werte PH)
const CHAOS_VULN := 3
const CHAOS_VULN_MS := 6000
const CHAOS_CORROSION := 5
const CHAOS_LOCK_MS := 6000
const CHAOS_HOLD_MS := 5000
# Elementschaden mit Materialregel (matchups): eigene Werte, damit kein Charger alles schlägt (PH)
const CH_BURN_FLAT := 3
const CH_BURN_HP_PM := 1
const CH_FIRE_BOOST_PM := 110
const CH_QUAKE_PM := 45
## So lange steht ein Ziel nach einem Beben fest (nur mit quake_stacks = 1)
const QUAKE_GUARD_MS := 3000
const CH_OVERLOAD_PM := 22


class Hit:
	extends RefCounted
	var attacker: Unit
	var target: Unit
	var damage: int
	var energy: bool
	var boost_pm: int
	var perfect_pm: int
	var penetration: int
	var shieldbreaker: int
	var el: int = -1
	var load: int = 0
	var basic: bool
	var fx: Dictionary
	var raw_np: int = 0
	var eff_boost: int = 0


var ms: int = 0
var rng: Rng
var units: Array[Unit] = []
var impacts: Array[Dictionary] = []
var zones: Array[Dictionary] = []
var buds: Array[Dictionary] = []
## Ereignisse für die Darstellung: {t, ms, …}. Die Anzeige liest sie der Reihe nach.
var events: Array[Dictionary] = []
## "" (läuft), victory, defeat, retreat (Zeitlimit).
var outcome: StringName = &""
var wild: bool = false
var inputs: Array = []
var meltdown_start_ms: int
var arena: Arena
var ai: StringName = &"classic"
var damage_pm: int = 1000
var wave: int = 0
var waves: int = 1
var pause_left_ms: int = 0
var wave_break_ms: int = WAVE_BREAK_MS
var meltdown_delay_ms: int
var meltdown: bool = true
var time_limit_ms: int = PACK_TIME_LIMIT_MS
var overheat_ms: int = NEVER
## Lesbarkeit: Abstand, den ARCs von allein halten (Promille ihrer Körpergröße, 0 = aus), und Pause zwischen zwei Fähigkeiten
var space_pm: int = 0
var cast_gap_ms: int = 0
## Jeder Schlag zählt: Er lädt den Puls immer. „Fähigkeit blockiert“ hält nur die Fähigkeit zurück, nicht das Laden.
var strikes_count: bool = false
## So viele volle Erde-Ladungen braucht ein Beben. In der Web-Fassung drei, im Spiel eine: voll = Wirkung, wie bei allen.
var quake_stacks: int = TERRA_STACKS_FOR_QUAKE
var charge_hold_ms: int = BUILDUP_DECAY_DELAY_MS
var limit_at_ms: int
var traits: Array = [{}, {}]
var capsules: int = 0

# Plan
var formation: Array[StringName] = [&"", &""]
var tactic: Array[StringName] = [&"", &""]
## Seite mit Aufstellungs-Vorteil (-1 = keine).
var edge_side: int = -1
var edge_until_ms: int = 0
var edge_pm: int = 0
var edge_dr_pm: int = 0
var ward_id: Array[int] = [-1, -1]
var focus_id: Array[int] = [-1, -1]
var wall_released: Array[bool] = [false, false]
## Wo die Linie des Walls gerade ist und wann sie auf den Gegner traf (-1 = noch nicht)
var wall_line: Array[int] = [0, 0]
var wall_clash_ms: Array[int] = [-1, -1]
var volley_open_until: Array[int] = [0, 0]
var tactic_ready_ms: Array[int] = [0, 0]
var tactic_switches: Array[int] = [0, 0]
var matchups: bool = false

# Auswertung für den Kampfbericht
var stat_volleys: Array[int] = [0, 0]

var _overheat_delay: int = NEVER
## Ab wann die nächste Fähigkeit starten darf: je Seite und für alle
var _cast_free: Array[int] = [0, 0]
var _cast_any: int = 0
var _hits: Array[Hit] = []
var _displaced: Array[Unit] = []
var _deferred: Array[Callable] = []
var _gx: float
var _gy: float
var _gstop: float
var _gspeed: int


# ---------- Aufbau ----------

## setup: {seed, wild, arena, ai, damage_pm, overheat_ms, meltdown, meltdown_start_ms, time_limit_ms, wave_break_ms,
##  traits: [bool, bool], adapter, plans: [{formation, tactic}, …], matchups, capsules, inputs, sides: [[…], […]]}
## Einheit: {def, x, y, faction, wear_pm, hp_pm, wave, slot_role, level, tag, weapon: "alt" (nur Tests)}
static func create(setup: Dictionary) -> Battle:
	var b := Battle.new()
	b._setup(setup)
	return b


func _setup(s: Dictionary) -> void:
	arena = s.get("arena", null)
	if arena == null:
		arena = Arena.new()
	rng = Rng.new(s.get("seed", 1))
	wild = s.get("wild", false)
	ai = s.get("ai", &"classic")
	damage_pm = s.get("damage_pm", 1000)
	wave_break_ms = s.get("wave_break_ms", WAVE_BREAK_MS)
	meltdown = s.get("meltdown", true)
	meltdown_delay_ms = s.get("meltdown_start_ms", MELTDOWN_START_MS)
	meltdown_start_ms = meltdown_delay_ms if meltdown else NEVER
	time_limit_ms = s.get("time_limit_ms", PACK_TIME_LIMIT_MS)
	overheat_ms = s.get("overheat_ms", NEVER)
	_overheat_delay = overheat_ms
	limit_at_ms = NEVER if meltdown else time_limit_ms
	matchups = s.get("matchups", false)
	space_pm = s.get("space_pm", 0)
	cast_gap_ms = s.get("cast_gap_ms", 0)
	strikes_count = s.get("strikes_count", false)
	quake_stacks = s.get("quake_stacks", TERRA_STACKS_FOR_QUAKE)
	charge_hold_ms = s.get("charge_hold_ms", BUILDUP_DECAY_DELAY_MS)
	# Wer zuerst darf, entscheidet der Startwert, sonst hätte immer die eigene Seite den Vortritt
	_cast_free[int(s.get("seed", 1)) & 1] = cast_gap_ms / 2
	capsules = s.get("capsules", 0)
	inputs = s.get("inputs", []).duplicate()
	var plans: Array = s.get("plans", [{}, {}])
	var with_traits: Array = s.get("traits", [false, false])
	for side in 2:
		var list: Array = s.sides[side]
		var members: Array = []
		for p in list:
			members.append({def = p.def, faction = p.get("faction", p.def.faction)})
		traits[side] = Traits.side_traits(members, s.get("adapter", true)) if with_traits[side] else {}
		var series: int = Traits.SERIES_BONUS_PM[Traits.stage_of(traits[side], &"factory10")]
		for p in list:
			_add_unit(p, side, series)
		formation[side] = plans[side].get("formation", &"")
		tactic[side] = plans[side].get("tactic", &"")
	# Ein Plan braucht die Plan-KI: Nur sie löst den Wall auf und lenkt Fokus, Jagd und Leibwache.
	if formation[0] != &"" or formation[1] != &"":
		ai = &"plan"
	waves = 1
	for u in units:
		waves = maxi(waves, 1 + u.reserve_wave)
	_bind_wardens()
	for side in 2:
		_solaris_unite(side)
	_start_perks()
	_setup_plans()


func _add_unit(p: Dictionary, side: int, series_pm: int) -> void:
	var d: Dictionary = p.def
	var u := Unit.new()
	u.id = units.size()
	u.side = side
	u.def = d
	u.faction = p.get("faction", d.faction)
	u.tag = p.get("tag", null)
	u.level = p.get("level", 1)
	u.is_drone = d.drone != &""
	var wear := clampi(p.get("wear_pm", 0), 0, 900)
	var bonus := series_pm if u.faction == &"factory10" and not u.is_drone else 0
	var integrity: int = (d.stats.integrity * (1000 - wear) / 1000) * (1000 + bonus) / 1000
	u.max_sp = integrity * d.stats.sp_share / 1000
	u.max_hp = integrity - u.max_sp
	u.power = d.stats.power
	u.armor = d.stats.armor
	u.recovery = d.stats.recovery
	u.speed = d.stats.speed
	u.weapon = d.alt if p.get("weapon", "") == "alt" else d.weapon
	u.ability = u.weapon.ability
	u.passive = d.passive
	u.passive_kind = d.passive.kind
	u.arc_passive = d.arc_passive
	u.arc_kind = d.arc_passive.kind
	u.perks = d.get("perks", {})
	u.arc_class = d.arc_class
	u.movement = d.movement
	u.radius = d.radius
	u.w_range = u.weapon.range
	u.melee = u.weapon.delivery == &"melee"
	u.pulse_kind = u.weapon.pulse.kind
	u.pulse_max = pulse_max_of(u.weapon)
	var pos := arena.contain(p.x, p.y, u.radius)
	u.x = pos.x
	u.y = pos.y
	u.hp = maxi(1000, u.max_hp * 1000 * mini(1000, p.get("hp_pm", 1000)) / 1000)
	u.sp = u.max_sp * 1000
	u.reserve_wave = p.get("wave", 0)
	u.alive = u.reserve_wave <= 0
	u.dmg_pm = (1000 - wear) * (1000 + bonus) / 1000
	u.periodic_ms = u.arc_passive.interval_ms if u.arc_kind == &"pulse_charge" else 0
	u.slot_role = p.get("slot_role", &"")
	if p.get("ward", false):
		ward_id[side] = u.id
	units.append(u)


static func pulse_max_of(w: Dictionary) -> int:
	match w.pulse.kind:
		&"attack": return w.pulse.n * 1000
		&"time": return w.pulse.ms
	return w.pulse.trigger * 1000


## Bindung (Warden): nächster ARC bei der Aufstellung, bei Gleichstand der weiter vorne.
func _bind_wardens() -> void:
	for w in units:
		if w.passive_kind != &"binding":
			continue
		var best: Unit = null
		var key: Array = []
		for a in units:
			if a.side != w.side or a.id == w.id or a.reserve_wave > 0:
				continue
			var k := [int(dist(a.x, a.y, w.x, w.y)), -a.y if w.side == 0 else a.y, a.id]
			if best == null or lex_less(k, key):
				best = a
				key = k
		w.bind_partner_id = best.id if best else -1


func _solaris_unite(side: int) -> void:
	var st := Traits.stage_of(traits[side], &"solaris")
	if st == 0:
		return
	var list: Array = []
	for u in units:
		if u.side != side or not u.alive or u.faction != &"solaris" or u.is_drone:
			continue
		var near := 9007199254740991
		for f in units:
			if f.side != side and f.alive:
				near = mini(near, int(dist(u.x, u.y, f.x, f.y)))
		list.append([u.hp, -near, u.id])
	list.sort_custom(lex_less)
	var ids: Array[int] = []
	var total := 0
	for k in list.slice(0, Traits.SOLARIS_TARGETS[st]):
		var u := units[k[2]]
		var amount: int = (u.max_hp + u.max_sp) * Traits.SOLARIS_SHIELD_PM[st] / 1000
		var before := u.sp
		u.sp = mini(u.max_sp * (1000 + OVERSHIELD_PM), u.sp + amount * 1000)
		var given := (u.sp - before) / 1000
		ids.append(u.id)
		total += given
		events.append({t = &"shield", ms = 0, source = u.id, target = u.id, amount = given})
	if not ids.is_empty():
		events.append({t = &"trait", ms = 0, side = side, faction = &"solaris", targets = ids, amount = total})


func _start_perks() -> void:
	for u in units:
		if u.perks.is_empty():
			continue
		if u.perks.has("start_shield_pm"):
			u.sp = mini(u.max_sp * (1000 + OVERSHIELD_PM), u.sp + (u.max_hp + u.max_sp) * int(u.perks.start_shield_pm))
		if u.perks.has("start_pulse_pm"):
			u.pulse = mini(u.pulse_max - 1, u.pulse_max * int(u.perks.start_pulse_pm) / 1000)


# ---------- Hilfen ----------

static func dist(ax: float, ay: float, bx: float, by: float) -> float:
	return sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by))


static func edge_dist(a: Unit, b: Unit) -> float:
	var dx: float = a.x - b.x
	var dy: float = a.y - b.y
	return sqrt(dx * dx + dy * dy) - a.radius - b.radius


static func lex_less(a: Array, b: Array) -> bool:
	for i in a.size():
		if a[i] != b[i]:
			return a[i] < b[i]
	return false


## Lebende Einheit zu einer ID, sonst null.
func unit(id: int) -> Unit:
	if id < 0 or id >= units.size():
		return null
	var u := units[id]
	return u if u.alive else null


func in_reach(u: Unit, t: Unit) -> bool:
	if edge_dist(u, t) > u.w_range:
		return false
	if u.melee or arena.obstacles.is_empty():
		return true
	return not arena.los_blocked(u.x, u.y, t.x, t.y)


func _confine(u: Unit) -> void:
	for o in arena.obstacles:
		var need := o.z + u.radius
		var dx: float = u.x - o.x
		var dy: float = u.y - o.y
		var d := sqrt(dx * dx + dy * dy)
		if d >= need:
			continue
		if d == 0:
			u.x = o.x + need
			continue
		u.x = o.x + ceili((dx * need) / d)
		u.y = o.y + ceili((dy * need) / d)
	var p := arena.contain(u.x, u.y, u.radius)
	u.x = p.x
	u.y = p.y


## Summe eines Buff-Werts. Gleicher Schlüssel: nur der stärkste wirkt.
static func buff_sum(u: Unit, stat: StringName) -> int:
	if u.buffs.is_empty():
		return 0
	var best := {}
	for b in u.buffs:
		if b.stat != stat:
			continue
		if not best.has(b.key) or b.value > best[b.key]:
			best[b.key] = b.value
	var s := 0
	for v in best.values():
		s += v
	return s


static func add_buff(u: Unit, key: StringName, stat: StringName, value: int, until_ms: int) -> void:
	for i in range(u.buffs.size() - 1, -1, -1):
		if u.buffs[i].key == key and u.buffs[i].stat == stat:
			u.buffs.remove_at(i)
	u.buffs.append({key = key, stat = stat, value = value, until_ms = until_ms})


static func power_of(u: Unit) -> int:
	return maxi(0, u.power + buff_sum(u, &"power"))


static func by_power(u: Unit, v: int) -> int:
	return v * power_of(u) / 1000


static func _spirit_pm(u: Unit) -> int:
	return u.passive.self_share_pm if u.passive_kind == &"team_spirit" else 0


static func _hedge_stacks(u: Unit, now: int) -> int:
	if u.arc_kind != &"hedge_sniper":
		return 0
	return mini(u.arc_passive.max_stacks, (now - u.still_since_ms) / u.arc_passive.stack_ms)


static func attack_speed_of(u: Unit, now: int) -> int:
	var pct := buff_sum(u, &"attack_speed") + u.aura_attack_speed_pm
	if u.passive_kind == &"bloodrush":
		pct += u.passive.max_attack_speed_pm * u.missing_hp_pm() / 1000
	pct = maxi(pct, CAP_SLOW_PM)
	var flat: int = _hedge_stacks(u, now) * u.arc_passive.attack_speed_flat if u.arc_kind == &"hedge_sniper" else 0
	return mini(CAP_ATTACK_SPEED, (u.weapon.attack_speed + flat) * (1000 + pct) / 1000)


static func move_speed_of(u: Unit) -> int:
	return u.speed * (1000 + maxi(buff_sum(u, &"move_speed"), CAP_SLOW_PM)) / 1000


static func pulse_fraction_pm(u: Unit) -> int:
	if u.ability_ready:
		return 1000
	return mini(1000, u.pulse * 1000 / u.pulse_max)


func _short_circuit_pm(u: Unit, now: int) -> int:
	if u.lock_until_ms <= now:
		return 0
	var slow := 0
	for s in units:
		if s.alive and s.side != u.side and s.arc_kind == &"short_circuit":
			slow = maxi(slow, s.arc_passive.slow_pm)
	return slow


## strike: ein eigener Treffer mit der Waffe
func _add_pulse(u: Unit, amount: int, now: int, strike := false) -> void:
	if not u.alive or u.ability_ready or amount <= 0:
		return
	if not (strike and strikes_count) and (now < u.ability_anim_until_ms or u.channel_end_ms >= 0 or now < u.stun_until_ms):
		return
	if not strikes_count and now < u.pulse_hold_until_ms:
		return
	# Ein Schlag füllt immer ein ganzes Feld. Wer Schläge zählt, wird stattdessen langsamer (_phase_attacks)
	var slow := 0 if strikes_count and u.pulse_kind == &"attack" else _short_circuit_pm(u, now)
	u.pulse += amount * (1000 - slow) / 1000 if slow > 0 else amount
	if u.pulse >= u.pulse_max:
		u.pulse = 0
		u.ability_ready = true
		u.ability_ready_since_ms = now


func _take_pulse(u: Unit, share_pm: int) -> void:
	var cur := u.pulse_max if u.ability_ready else u.pulse
	u.ability_ready = false
	u.ability_pause_until_ms = 0
	if u.pulse_kind == &"attack":
		cur -= ceili((cur / 1000) * share_pm / 1000.0) * 1000
	else:
		cur -= ceili(cur * share_pm / 1000.0)
	u.pulse = maxi(0, cur)


func _touch(t: Unit, a: Unit, now: int, damage := 0) -> void:
	if a.side == t.side:
		return
	var c: Array = t.contrib.get(a.id, [now, 0])
	c[0] = now
	c[1] += damage
	t.contrib[a.id] = c


static func _repair_blocked(u: Unit, now: int) -> bool:
	return u.lock_until_ms > now


static func _emp_active(u: Unit, now: int) -> bool:
	return u.emp_until_ms > now


func _give_shield(u: Unit, amount: int, now: int) -> int:
	if amount <= 0 or _emp_active(u, now) or _repair_blocked(u, now):
		return 0
	var before := u.sp
	u.sp = mini(u.max_sp * (1000 + OVERSHIELD_PM), u.sp + amount * 1000)
	return (u.sp - before) / 1000


func _repair(u: Unit, amount: int, now: int) -> int:
	if amount <= 0 or _repair_blocked(u, now) or not u.alive or u.hp <= 0:
		return 0
	var heal := mini(amount * 1000, u.max_hp * 1000 - u.hp)
	u.hp += heal
	if heal > 0:
		u.last_repaired_ms = now
	return heal / 1000


func _omni_repair(u: Unit, amount: int, now: int) -> int:
	if amount <= 0 or _repair_blocked(u, now):
		return 0
	var rest := amount * 1000
	var h := mini(rest, u.max_hp * 1000 - u.hp)
	u.hp += h
	rest -= h
	var s := 0
	if not _emp_active(u, now):
		s = maxi(0, mini(rest, u.max_sp * 1000 - u.sp))
		u.sp += s
	if h > 0:
		u.last_repaired_ms = now
	return (h + s) / 1000


## Reparatur mit Auswertung und Anzeige.
func _heal(src: Unit, t: Unit, amount: int, now: int) -> int:
	var done := _repair(t, amount, now)
	src.repair_done += done
	if done > 0:
		events.append({t = &"repair", ms = now, source = src.id, target = t.id, amount = done})
	return done


func _shield_event(src: Unit, t: Unit, amount: int, now: int, always := false) -> int:
	var given := _give_shield(t, amount, now)
	src.shield_given += given
	if given > 0 or always:
		events.append({t = &"shield", ms = now, source = src.id, target = t.id, amount = given})
	return given


func _shield_amount(giver: Unit, target: Unit, base: int) -> int:
	var v := by_power(giver, base)
	if giver.arc_kind != &"shield_by_need":
		return v
	var integ := target.integrity_pm()
	var th: int = giver.arc_passive.threshold_pm
	if integ >= th:
		return v
	return v * (1000 + int(giver.arc_passive.max_bonus_pm) * (th - integ) / th) / 1000


# ---------- Plan: Aufstellung und Taktik ----------

func _setup_plans() -> void:
	var m := PlanData.matchup(formation[0], formation[1])
	if m != 0:
		edge_side = 0 if m > 0 else 1
		edge_until_ms = EDGE_MS
		var own := 0
		for u in units:
			if u.side == edge_side and not u.is_drone:
				own += 1
		edge_pm = PlanData.FORMATION[formation[edge_side]].edge_pm[0 if own <= 3 else 1]
		edge_dr_pm = PlanData.FORMATION[formation[edge_side]].edge_dr_pm[0 if own <= 3 else 1]
		events.append({t = &"edge", ms = 0, side = edge_side, formation = formation[edge_side], against = formation[1 - edge_side]})
	for side in 2:
		wall_line[side] = arena.h / 2 - (WALL_LINE if side == 0 else -WALL_LINE)
		if ward_id[side] < 0:
			ward_id[side] = _weakest_ally(side)
		if formation[side] == &"pincer":
			for u in units:
				if u.side == side and (u.slot_role == &"flank_l" or u.slot_role == &"flank_r"):
					var left := u.x < arena.w / 2
					u.way_active = true
					u.way_x = u.radius + 350 if left else arena.w - u.radius - 350
					var deep := mini(4700, arena.h * 34 / 100 - 1100)
					u.way_y = arena.h / 2 + (deep if side == 0 else -deep)


func _weakest_ally(side: int) -> int:
	var best := -1
	var low := NEVER
	for u in units:
		if u.side == side and u.alive and not u.is_drone and u.arc_class != &"frontliner" and u.max_hp + u.max_sp < low:
			low = u.max_hp + u.max_sp
			best = u.id
	if best < 0:
		for u in units:
			if u.side == side and u.alive and u.max_hp + u.max_sp < low:
				low = u.max_hp + u.max_sp
				best = u.id
	return best


func can_switch_tactic(side: int) -> bool:
	return outcome == &"" and ms >= tactic_ready_ms[side] and tactic[side] != &""


## Taktik während des Kampfes wechseln (mit Abklingzeit). Wirkt zu Beginn des nächsten Schritts.
func switch_tactic(side: int, to: StringName) -> bool:
	if not can_switch_tactic(side) or to == tactic[side]:
		return false
	inputs.append({ms = ms, kind = &"tactic", side = side, tactic = to})
	return true


func _apply_tactic(side: int, to: StringName, now: int) -> void:
	tactic[side] = to
	tactic_ready_ms[side] = now + TACTIC_COOLDOWN_MS
	tactic_switches[side] += 1
	focus_id[side] = -1
	volley_open_until[side] = 0
	for u in units:
		if u.alive and u.side == side and u.taunt_by < 0 and u.windup_end_ms < 0 and u.channel_end_ms < 0:
			u.target_id = -1
	events.append({t = &"tactic", ms = now, side = side, tactic = to})


## Zielwahl der Taktik. -1 = Taktik hat keine Meinung (Instinkt).
func _tactic_target(u: Unit) -> int:
	match tactic[u.side]:
		&"focus":
			return _focus_target(u.side)
		&"hunt":
			var best: Unit = null
			var key: Array = []
			for e in units:
				if not e.alive or e.side == u.side:
					continue
				var rank := 0 if e.arc_class == &"support" else 1 if e.arc_class == &"dps" else 2
				# Nahkämpfer laufen nicht quer durchs Feld, wenn direkt vor ihnen jemand steht
				var d := edge_dist(u, e)
				var k := [rank + (1 if u.melee and d > 6500 else 0), int(d), e.id]
				if best == null or lex_less(k, key):
					best = e
					key = k
			return best.id if best else -1
		&"guard":
			var w := unit(ward_id[u.side])
			if w == null:
				ward_id[u.side] = _weakest_ally(u.side)
				w = unit(ward_id[u.side])
			if w == null or w.id == u.id:
				return -1
			# Nur wer den Schützling wirklich bedrängt, holt die Leibwache herbei
			var best2: Unit = null
			var key2: Array = []
			for e in units:
				if not e.alive or e.side == u.side or e.target_id != w.id or edge_dist(w, e) > GUARD_ALERT:
					continue
				var k2 := [int(edge_dist(w, e)), e.id]
				if best2 == null or lex_less(k2, key2):
					best2 = e
					key2 = k2
			return best2.id if best2 else -1
	return -1


func _focus_target(side: int) -> int:
	var cur := unit(focus_id[side])
	if cur != null:
		return cur.id
	var cx := 0.0
	var cy := 0.0
	var n := 0
	for a in units:
		if a.alive and a.side == side:
			cx += a.x
			cy += a.y
			n += 1
	if n == 0:
		return -1
	cx /= n
	cy /= n
	var best: Unit = null
	var key: Array = []
	for e in units:
		if not e.alive or e.side == side:
			continue
		var reach := 1
		for a in units:
			if a.alive and a.side == side and edge_dist(a, e) <= a.w_range + 800:
				reach = 0
				break
		var k := [reach, (e.hp + e.sp) / 1000 if reach == 0 else 0, int(dist(cx, cy, e.x, e.y)), e.id]
		if best == null or lex_less(k, key):
			best = e
			key = k
	focus_id[side] = best.id if best else -1
	return focus_id[side]


## Darf die Fähigkeit jetzt ausgelöst werden? Bei „Salve“ wartet das Team aufeinander.
func _volley_allows(u: Unit, now: int) -> bool:
	if tactic[u.side] != &"volley" or u.is_drone:
		return true
	if now < volley_open_until[u.side]:
		return true
	var ready := 0
	var total := 0
	var oldest := now
	for a in units:
		if not a.alive or a.side != u.side or a.is_drone:
			continue
		total += 1
		if a.ability_ready:
			ready += 1
			oldest = mini(oldest, a.ability_ready_since_ms)
	if ready >= total or (ready >= 1 and now - oldest >= VOLLEY_WAIT_MS):
		volley_open_until[u.side] = now + VOLLEY_OPEN_MS
		stat_volleys[u.side] += 1
		for a in units:
			if a.alive and a.side == u.side and not a.is_drone:
				add_buff(a, &"volley", &"power", VOLLEY_POWER_PM, now + VOLLEY_OPEN_MS + 1400)
		events.append({t = &"volley", ms = now, side = u.side, count = ready})
		return true
	return false


## Eine Fähigkeit nach der anderen, damit man sieht, wer was macht (Nutzer, 27.12.2026). Die Salve ist die Ausnahme: Sie ist gerade das Gemeinsame.
func _cast_turn(u: Unit, now: int) -> bool:
	if cast_gap_ms <= 0 or now < volley_open_until[u.side]:
		return true
	if now < _cast_free[u.side] or now < _cast_any:
		return false
	_cast_free[u.side] = now + cast_gap_ms
	_cast_any = now + cast_gap_ms / 2
	return true


## Bewegungsziel aus der Aufstellung. 0 = keine Vorgabe, 1 = stehen bleiben, 2 = Ziel gesetzt (_gx …).
func _formation_goal(u: Unit, t: Unit, now: int) -> int:
	var side := u.side
	match formation[side]:
		&"wall":
			if wall_released[side] or u.taunt_by >= 0 or u.pounce_target >= 0:
				return 0
			var dir := 1 if side == 0 else -1
			if _holds_line(u):
				if _in_contact(u):
					return 0
				return _goal(u.x, wall_line[side], 0, 1000) if (wall_line[side] - u.y) * dir > 0 else 1
			# Hintere Reihe: folgt der Linie, bis das Ziel in Reichweite ist
			if t != null and in_reach(u, t):
				return 0
			var rear := wall_line[side] - dir * WALL_REAR
			return _goal(u.x, rear, 0, 1000) if (rear - u.y) * dir > 0 else 1
		&"wedge":
			if now < WEDGE_RUSH_MS and t != null and not in_reach(u, t):
				return _goal(t.x, t.y, u.w_range - 100 + u.radius + t.radius, WEDGE_SPEED_PM)
		&"pincer":
			if u.way_active:
				var close := false
				var there := dist(u.x, u.y, u.way_x, u.way_y) < 900
				for e in units:
					if not e.alive or e.side == side:
						continue
					var ed := edge_dist(u, e)
					# Beute in Reichweite: ein Schütze oder Unterstützer steht am Weg
					if ed <= 1300 and e.arc_class != &"frontliner" and not e.is_drone:
						there = true
					elif ed <= 900 and e.target_id == u.id and e.melee:
						close = true
				if now > PINCER_WAY_MS or close or u.taunt_by >= 0 or there:
					u.way_active = false
					u.target_id = -1
					if there:
						add_buff(u, &"surprise", &"power", PINCER_SURPRISE_PM, now + PINCER_SURPRISE_MS)
						events.append({t = &"flank", ms = now, unit = u.id})
				else:
					# erst zur Seite, dann nach vorn: ein Bogen statt einer Geraden
					var half := absi(u.x - u.way_x) > 900
					var gy := u.y + (900 if side == 0 else -900) if half else u.way_y
					return _goal(u.way_x, gy, 100, PINCER_SPEED_PM)
			elif now < PINCER_WAY_MS and t != null and _flankers_out(side):
				# Die Mitte lockt: Sie geht langsam, bis die Flanken angekommen sind
				return 0 if in_reach(u, t) else _goal(t.x, t.y, u.w_range - 100 + u.radius + t.radius, MARCH_PM)
		&"fan":
			if not u.melee and _kite_goal(u):
				return 2
			if u.melee and t != null and now < FAN_SCREEN_MS and u.taunt_by < 0 and edge_dist(u, t) > GUARD_LEASH and _has_shooters(side):
				# Nahkämpfer schirmen ihre Schützen ab: langsam vor. Ohne Schützen gibt es nichts abzuschirmen
				return _goal(t.x, t.y, u.w_range - 100 + u.radius + t.radius, MARCH_PM)
	return 0


## Wall: Diese Einheit steht in der Linie. Auch Nahkämpfer von hinten, die dort nichts zu tun hätten
static func _holds_line(u: Unit) -> bool:
	return u.melee or u.slot_role == &"front" or u.slot_role == &"tip"


func _in_contact(u: Unit) -> bool:
	for e in units:
		if e.alive and e.side != u.side and edge_dist(u, e) <= WALL_CONTACT:
			return true
	return false


func _has_shooters(side: int) -> bool:
	for a in units:
		if a.alive and a.side == side and not a.melee:
			return true
	return false


## Schiebt die Linie eines Walls vor. Sobald einer Kontakt hat, hält sie, und kurz darauf kämpft jeder, wie er will.
func _march_walls(now: int) -> void:
	for side in 2:
		if formation[side] != &"wall" or wall_released[side]:
			continue
		var front := false
		for u in units:
			if u.alive and u.side == side and _holds_line(u):
				front = true
				if wall_clash_ms[side] < 0 and _in_contact(u):
					wall_clash_ms[side] = now
		if not front or now >= WALL_RELEASE_MS or (wall_clash_ms[side] >= 0 and now >= wall_clash_ms[side] + WALL_CLASH_MS):
			wall_released[side] = true
		elif wall_clash_ms[side] < 0:
			wall_line[side] += WALL_MARCH if side == 0 else -WALL_MARCH


static func _surprising(u: Unit) -> bool:
	for b in u.buffs:
		if b.key == &"surprise":
			return true
	return false


func _flankers_out(side: int) -> bool:
	for u in units:
		if u.alive and u.side == side and u.way_active:
			return true
	return false


## Anteil des Plans an der Schadensreduktion (negativ = offene Deckung).
func _plan_dr(u: Unit) -> int:
	var dr := PINCER_DODGE_PM if u.way_active or (formation[u.side] == &"pincer" and _surprising(u)) else 0
	if u.side == edge_side:
		dr += edge_dr_pm
	match tactic[u.side]:
		&"hunt":
			if not u.is_drone:
				dr -= HUNT_EXPOSED_PM
		&"guard":
			if u.id == ward_id[u.side]:
				for a in units:
					if a.alive and a.side == u.side and a.id != u.id and edge_dist(a, u) <= GUARD_NEAR:
						return dr + GUARD_DR_PM
	return dr


# ---------- Schritt ----------

func step() -> void:
	if outcome != &"":
		return
	if pause_left_ms > 0:
		pause_left_ms -= TICK_MS
		if pause_left_ms <= 0:
			pause_left_ms = 0
			_start_next_wave()
		return
	var now := ms
	_hits.clear()
	_displaced.clear()
	if now == overheat_ms:
		events.append({t = &"overheat", ms = now})
	_apply_inputs(now)
	_expire_and_auras(now)
	_phase_targets_and_move(now)
	_phase_attacks(now)
	_phase_buds(now)
	_phase_impacts(now)
	_apply_hits(now)
	_apply_hit_effects(now)
	_phase_statuses(now)
	_flush_displaced(now)
	_phase_support(now)
	_phase_deaths(now)
	ms += TICK_MS
	var alive0 := false
	var alive1 := false
	var reserve := false
	for u in units:
		if u.side == 0:
			alive0 = alive0 or u.alive
		else:
			alive1 = alive1 or u.alive or u.capsule_end_ms >= 0
			reserve = reserve or u.reserve_wave > 0
	if not alive1 and alive0 and reserve:
		pause_left_ms = wave_break_ms
		events.append({t = &"wave_break", ms = ms, next = wave + 1, total = waves, pause_ms = wave_break_ms})
		if wave_break_ms <= 0:
			_start_next_wave()
	elif not alive1 and alive0:
		outcome = &"victory"
	elif not alive0:
		outcome = &"defeat"
	elif meltdown and ms >= meltdown_start_ms + TIME_LIMIT_AFTER_MELTDOWN_MS:
		outcome = &"defeat"
	elif not meltdown and ms >= limit_at_ms:
		outcome = &"retreat"
	if outcome != &"":
		_resolve_capsules(ms, true)


func run_to_end() -> StringName:
	while outcome == &"":
		step()
	return outcome


func _start_next_wave() -> void:
	var next := NEVER
	for u in units:
		if u.reserve_wave > 0:
			next = mini(next, u.reserve_wave)
	if next == NEVER:
		return
	for u in units:
		if u.reserve_wave == next:
			u.reserve_wave = 0
			u.alive = true
	wave = next
	if overheat_ms < NEVER:
		overheat_ms = ms + _overheat_delay
	if meltdown:
		meltdown_start_ms = ms + meltdown_delay_ms
	else:
		limit_at_ms = ms + time_limit_ms
	events.append({t = &"wave", ms = ms, index = next, total = waves})


# ---------- Fang ----------

## Wilder ARC (keine Drohne) unter der Schwelle.
func catchable(u: Unit) -> bool:
	return wild and u.alive and u.side == 1 and not u.is_drone and (u.hp + u.sp) <= (u.max_hp + u.max_sp) * CATCH_THRESHOLD_PM


## Fangchance in Promille: Grund + fehlendes Leben unter der Schwelle + wie gut dein Team dasteht.
func catch_chance_pm(u: Unit, bonus_pm := 0) -> int:
	var pm := u.integrity_pm()
	var life := clampi((CATCH_THRESHOLD_PM - pm) * 1000 / CATCH_THRESHOLD_PM, 0, 1000)
	var own := 0
	var total := 0
	for x in units:
		if not x.alive:
			continue
		var i := maxi(0, x.hp) + maxi(0, x.sp)
		total += i
		if x.side == 0:
			own += i
	var status := own * 1000 / total if total > 0 else 0
	return mini(1000, CAPSULE_BASE_PM + CAPSULE_LIFE_PM * life / 1000 + CAPSULE_STATUS_PM * status / 1000 + bonus_pm)


## Bestes Ziel für eine Kapsel: der fangbare ARC mit der höchsten Chance.
func capsule_target() -> Unit:
	var best: Unit = null
	for u in units:
		if catchable(u) and (best == null or u.integrity_pm() < best.integrity_pm()):
			best = u
	return best


func can_throw_capsule() -> bool:
	if capsules <= 0 or outcome != &"":
		return false
	for u in units:
		if u.capsule_end_ms >= 0:
			return false
	return capsule_target() != null


func throw_capsule(target := -1, bonus_pm := 0) -> bool:
	if not can_throw_capsule():
		return false
	if target < 0:
		target = capsule_target().id
	inputs.append({ms = ms, kind = &"capsule", target = target, bonus_pm = bonus_pm})
	return true


func _apply_inputs(now: int) -> void:
	for inp in inputs:
		if inp.ms != now:
			continue
		if inp.kind == &"tactic":
			_apply_tactic(inp.side, inp.tactic, now)
		elif inp.kind == &"capsule" and capsules > 0:
			var u := unit(inp.target)
			if u == null or not catchable(u):
				continue
			capsules -= 1
			var chance := catch_chance_pm(u, inp.get("bonus_pm", 0))
			# Drei Ruckler, jeder mit der dritten Wurzel der Chance: So stimmt die angezeigte Zahl.
			var per_shake := roundi(pow(chance / 1000.0, 1.0 / 3.0) * 1000)
			var shakes := 0
			while shakes < CAPSULE_SHAKES and rng.int_below(1000) < per_shake:
				shakes += 1
			u.capsule_success = shakes == CAPSULE_SHAKES
			u.capsule_end_ms = now + CAPSULE_SHAKE_MS * (CAPSULE_SHAKES if u.capsule_success else shakes + 1)
			u.alive = false
			u.windup_end_ms = -1
			u.channel_end_ms = -1
			u.burst_ids.clear()
			events.append({t = &"capsule", ms = now, unit = u.id, chance_pm = chance, shakes = shakes, success = u.capsule_success, resolve_ms = u.capsule_end_ms})
	_resolve_capsules(now, false)


func _resolve_capsules(now: int, force: bool) -> void:
	for u in units:
		if u.capsule_end_ms < 0 or (not force and now < u.capsule_end_ms):
			continue
		u.capsule_end_ms = -1
		if u.capsule_success:
			u.captured = true
		else:
			u.alive = true
			u.stun_until_ms = maxi(u.stun_until_ms, now + CAPSULE_RECOVER_MS)
			u.target_id = -1
			u.attack_progress = 0
		events.append({t = &"capsule_end", ms = now, unit = u.id, success = u.capsule_success})


# ---------- Zielwahl ----------

func _choose_target(u: Unit) -> int:
	if u.taunt_by >= 0:
		var tb := unit(u.taunt_by)
		if tb:
			return tb.id
	if tactic[u.side] != &"" and not u.is_drone:
		var pick := _tactic_target(u)
		if pick >= 0:
			return pick
	if formation[u.side] == &"wedge" and ms < WEDGE_RUSH_MS:
		# Durchbrechen: gleich auf die hintere Reihe
		var bk: Unit = null
		var bkey: Array = []
		for e in units:
			if e.alive and e.side != u.side:
				var k0 := [0 if e.slot_role == &"back" else 1, int(edge_dist(u, e)), e.id]
				if bk == null or lex_less(k0, bkey):
					bk = e
					bkey = k0
		if bk:
			return bk.id
	var best: Unit = null
	var key: Array = []
	for e in units:
		if not e.alive or e.side == u.side:
			continue
		var k := _target_priority(u, u.def.targeting, e) if ai != &"natural" else []
		k.append(int(edge_dist(u, e)))
		k.append(e.hp_pm())
		k.append(e.id)
		if best == null or lex_less(k, key):
			best = e
			key = k
	return best.id if best else -1


static func _danger(u: Unit) -> int:
	return u.weapon.damage * u.weapon.hits * u.weapon.attack_speed * u.power / 1000


func _target_priority(u: Unit, tg: Dictionary, e: Unit) -> Array:
	match tg.kind:
		&"line_up":
			return [-_line_count(u, u.x, u.y, e) if in_reach(u, e) else 0]
		&"class_priority":
			return [tg.order.find(e.arc_class)]
		&"dangerous_melee":
			return [0 if e.melee else 1, -_danger(e)]
		&"most_integrity":
			return [-(e.max_hp + e.max_sp)]
		&"most_clustered":
			var n := 0
			for o in units:
				if o.alive and o.side == e.side and o.id != e.id and edge_dist(o, e) <= tg.radius:
					n += 1
			return [-n]
	return []


# ---------- Auren, Ziele, Bewegung ----------

func _expire_and_auras(now: int) -> void:
	for u in units:
		if not u.alive:
			continue
		if not u.buffs.is_empty():
			for i in range(u.buffs.size() - 1, -1, -1):
				if u.buffs[i].until_ms <= now:
					u.buffs.remove_at(i)
		if u.taunt_by >= 0 and (u.taunt_until_ms <= now or unit(u.taunt_by) == null):
			u.taunt_by = -1
			u.taunt_immune_until_ms = now + CONTROL_IMMUNITY_MS
			u.target_id = -1
		if u.root_mode != &"" and now >= u.rooted_until_ms:
			_end_root(u, now)
		u.aura_attack_speed_pm = 0
	for src in units:
		if not src.alive or src.arc_kind != &"attack_speed_aura":
			continue
		var v := by_power(src, src.arc_passive.value_pm)
		var others := 0
		for a in units:
			if not a.alive or a.side != src.side:
				continue
			if dist(a.x, a.y, src.x, src.y) > src.arc_passive.radius + src.radius:
				continue
			a.aura_attack_speed_pm = maxi(a.aura_attack_speed_pm, v)
			if a.id != src.id:
				others += 1
		var ts := _spirit_pm(src)
		if ts > 0 and others > 0:
			src.aura_attack_speed_pm = maxi(src.aura_attack_speed_pm, v + v * ts / 1000)


func _end_root(u: Unit, now: int) -> void:
	var mode := u.root_mode
	u.root_mode = &""
	if mode == &"store":
		var done := _omni_repair(u, (u.root_stored * u.root_share_pm / 1000) / 1000, now)
		u.repair_done += done
		if done > 0:
			events.append({t = &"repair", ms = now, source = u.id, target = u.id, amount = done})
	else:
		var ids: Array = u.root_by.keys()
		ids.sort()
		for id in ids:
			var a := unit(id)
			if a == null:
				continue
			var back: int = u.root_by[id] * u.root_share_pm / 1000
			if back >= 1000:
				_status_damage(now, a, back, u, &"reflect")
	u.root_by = {}
	u.root_stored = 0


func _phase_targets_and_move(now: int) -> void:
	for u in units:
		if u.alive and unit(u.target_id) == null:
			u.target_id = _choose_target(u)
	if now % RETARGET_EVERY_MS == 0:
		if ai == &"natural":
			var next: Array[int] = []
			for u in units:
				next.append(_natural_retarget(u) if u.alive else -1)
			for i in units.size():
				if next[i] >= 0:
					units[i].target_id = next[i]
		elif formation[0] != &"" or formation[1] != &"":
			_plan_retarget(now)
	_march_walls(now)
	# Alle entscheiden anhand der Positionen vom Schrittbeginn, erst danach wird bewegt.
	var moves: Array = []
	for u in units:
		if not u.alive or u.windup_end_ms >= 0 or u.channel_end_ms >= 0 or not u.burst_ids.is_empty() or u.ability_pause_until_ms > 0 or now < u.ability_anim_until_ms or now < u.stun_until_ms:
			continue
		if not _move_goal(u, now):
			continue
		var d := dist(u.x, u.y, _gx, _gy)
		var want := d - _gstop
		if want <= 0:
			continue
		var step_len := minf(want, (move_speed_of(u) * TICK_MS * _gspeed) / 100000)
		if step_len <= 0:
			continue
		var dir := _steer(u, _gx, _gy, d)
		if space_pm > 0:
			dir = _around(u, dir, d, now)
		moves.append([u, int(dir[0] * step_len), int(dir[1] * step_len)])
	for m in moves:
		var u: Unit = m[0]
		u.x += m[1]
		u.y += m[2]
		if m[1] != 0 or m[2] != 0:
			u.still_since_ms = now
	if space_pm > 0:
		_keep_space(now, moves)
	_resolve_collisions(now)


## Mit Plan: alle 0,5 s prüfen, ob ein Ziel sinnlos geworden ist.
func _plan_retarget(now: int) -> void:
	for u in units:
		if not u.alive or u.is_drone or u.taunt_by >= 0 or u.pounce_target >= 0 or u.windup_end_ms >= 0 or u.channel_end_ms >= 0 or not u.burst_ids.is_empty():
			continue
		var tac := tactic[u.side]
		if tac == &"focus":
			var f := _focus_target(u.side)
			if f >= 0:
				u.target_id = f
				continue
		if tac == &"guard":
			var w := unit(ward_id[u.side])
			if w != null and w.id != u.id:
				var cur := unit(u.target_id)
				if cur == null or cur.target_id != w.id:
					var pick := _tactic_target(u)
					if pick >= 0 and units[pick].target_id == w.id:
						u.target_id = pick
						continue
		# Notwehr und „lieber den in Reichweite“: gilt für Nahkämpfer, die festhängen
		var n := _natural_retarget(u)
		if n >= 0 and (u.melee or tac != &"hunt"):
			u.target_id = n
		elif u.movement == &"line_up" and tac != &"hunt" and _nearest_threat(u) == null:
			_line_retarget(u)


## Wie viele Gegner träfe ein Strahl von hier durch dieses Ziel?
func _line_count(u: Unit, x: int, y: int, t: Unit) -> int:
	var dx: float = t.x - x
	var dy: float = t.y - y
	var length := maxf(1, sqrt(dx * dx + dy * dy))
	var half: float = int(u.weapon.shape.get("width", 400)) / 2.0
	var n := 0
	for e in units:
		if not e.alive or e.side == u.side:
			continue
		var rx: float = e.x - x
		var ry: float = e.y - y
		var along := (rx * dx + ry * dy) / length
		if along >= 0 and along <= u.w_range + u.radius + e.radius and absf(rx * dy - ry * dx) / length <= half + e.radius:
			n += 1
	return n


## Strahl: Steht durch einen anderen Gegner in Reichweite eine längere Reihe, nimmt er den
func _line_retarget(u: Unit) -> void:
	var cur := unit(u.target_id)
	var best := _line_count(u, u.x, u.y, cur) if cur != null and in_reach(u, cur) else 0
	for e in units:
		if e.alive and e.side != u.side and in_reach(u, e):
			var n := _line_count(u, u.x, u.y, e)
			if n > best:
				best = n
				u.target_id = e.id


## Strahl: ein Platz in der Nähe, von dem aus mehr Gegner hintereinander stehen. Niemandem direkt vor die Füße.
func _line_goal(u: Unit, t: Unit, now: int) -> bool:
	if now >= u.spot_next_ms:
		u.spot_next_ms = now + SPOT_EVERY_MS
		u.spot_active = false
		var best := _line_count(u, u.x, u.y, t)
		for r: int in SPOT_STEPS:
			for d: Vector2i in SPOT_DIRS:
				var g := arena.contain(u.x + d.x * r / 1000, u.y + d.y * r / 1000, u.radius)
				if dist(g.x, g.y, t.x, t.y) - u.radius - t.radius > u.w_range:
					continue
				var n := _line_count(u, g.x, g.y, t)
				if n <= best:
					continue
				var safe := true
				for e in units:
					if e.alive and e.side != u.side and dist(g.x, g.y, e.x, e.y) - u.radius - e.radius < SPOT_SAFE:
						safe = false
						break
				if safe:
					best = n
					u.spot_active = true
					u.spot_x = g.x
					u.spot_y = g.y
	if not u.spot_active or dist(u.x, u.y, u.spot_x, u.spot_y) < 60:
		return false
	_goal(u.spot_x, u.spot_y, 0, 1000)
	return true


func _steer(u: Unit, gx: float, gy: float, d: float) -> Array:
	var dx := (gx - u.x) / d
	var dy := (gy - u.y) / d
	if arena.obstacles.is_empty():
		return [dx, dy]
	var block := Vector3i(0, 0, -1)
	var best_t := INF
	for o in arena.obstacles:
		var need := o.z + u.radius + 60
		var t := (o.x - u.x) * dx + (o.y - u.y) * dy
		if t <= 0 or t > d + o.z:
			continue
		var perp := absf((o.x - u.x) * dy - (o.y - u.y) * dx)
		if perp >= need:
			continue
		if t < best_t:
			best_t = t
			block = o
	if block.z < 0:
		return [dx, dy]
	var vx: float = u.x - block.x
	var vy: float = u.y - block.y
	var vl := sqrt(vx * vx + vy * vy)
	if vl == 0:
		vl = 1
	var tx := -vy / vl
	var ty := vx / vl
	if tx * dx + ty * dy < 0:
		tx = -tx
		ty = -ty
	var ox := tx + (vx / vl) * 0.25
	var oy := ty + (vy / vl) * 0.25
	var ol := sqrt(ox * ox + oy * oy)
	return [ox / ol, oy / ol]


## Um andere herum statt gegen sie: Wer direkt im Weg steht, wird auf einer Seite umgangen. Die Seite bleibt eine Weile,
## sonst pendelt jemand zwischen zwei Verbündeten hin und her und kommt nie an.
func _around(u: Unit, dir: Array, d: float, now: int) -> Array:
	var block: Unit = null
	var near := INF
	for o in units:
		if o == u or not o.alive or o.id == u.target_id:
			continue
		var rx := float(o.x - u.x)
		var ry := float(o.y - u.y)
		var along: float = rx * dir[0] + ry * dir[1]
		if along <= 0.0 or along > minf(d, DETOUR_LOOK) or along >= near:
			continue
		if absf(rx * dir[1] - ry * dir[0]) < (u.radius + o.radius) * DETOUR_WIDE_PM / 1000.0:
			block = o
			near = along
	if block == null:
		return dir
	var cx := float(block.x - u.x)
	var cy := float(block.y - u.y)
	var c := maxf(1.0, sqrt(cx * cx + cy * cy))
	cx /= c
	cy /= c
	if now >= u.detour_until_ms:
		# Auf der Seite vorbei, auf der man ohnehin schon steht. Genau dahinter: zur Mitte der Kampffläche hin
		var off: float = cx * dir[1] - cy * dir[0]
		u.detour_side = (1 if off > 0.0 else -1) if absf(off) > 0.05 else (1 if (arena.w / 2 - u.x) * -cy >= 0.0 else -1)
	u.detour_until_ms = now + DETOUR_KEEP_MS
	# Tangente an den Kreis um den anderen. Führt sie aus dem Feld, geht es andersherum
	var s := minf(1.0, (u.radius + block.radius) * DETOUR_WIDE_PM / 1000.0 / c)
	var k := sqrt(1.0 - s * s)
	for i in 2:
		var x := cx * k - cy * s * u.detour_side
		var y := cy * k + cx * s * u.detour_side
		var to := arena.contain(u.x + int(x * 400), u.y + int(y * 400), u.radius)
		if i == 1 or absf(to.x - u.x - x * 400) + absf(to.y - u.y - y * 400) < 200.0:
			return [x, y]
		u.detour_side = -u.detour_side
	return dir


func _nearest_threat(u: Unit) -> Unit:
	var best: Unit = null
	var best_d: float = DANGER_DIST + 1
	for e in units:
		if not e.alive or e.side == u.side or e.target_id != u.id:
			continue
		var d := edge_dist(u, e)
		if d < best_d or (d == best_d and best != null and e.id < best.id):
			best = e
			best_d = d
	return best


func _natural_retarget(u: Unit) -> int:
	if u.taunt_by >= 0 or u.pounce_target >= 0 or u.windup_end_ms >= 0 or u.channel_end_ms >= 0 or not u.burst_ids.is_empty():
		return -1
	var t := unit(u.target_id)
	if t == null or t.target_id != u.id:
		var att: Unit = null
		var att_d: float = PRESS_DIST + 1
		for e in units:
			if not e.alive or e.side == u.side or e.target_id != u.id or not e.melee:
				continue
			var d := edge_dist(u, e)
			if d < att_d or (d == att_d and att != null and e.id < att.id):
				att = e
				att_d = d
		if att != null and att.id != u.target_id:
			return att.id
	if t != null and not in_reach(u, t):
		var best: Unit = null
		var best_d := INF
		for e in units:
			if not e.alive or e.side == u.side or e.id == t.id or not in_reach(u, e):
				continue
			var d := edge_dist(u, e)
			if d < best_d:
				best = e
				best_d = d
		if best:
			return best.id
	return -1


func _goal(x: float, y: float, stop: float, speed_pm: int) -> int:
	_gx = x
	_gy = y
	_gstop = stop
	_gspeed = speed_pm
	return 2


func _kite_goal(u: Unit) -> bool:
	var th: Unit = null
	var th_d: float = PRESS_DIST + 1
	for e in units:
		if not e.alive or e.side == u.side or e.target_id != u.id or not e.melee:
			continue
		if formation[e.side] == &"pincer" and _surprising(e):
			return false # überrumpelt: niemand weicht aus
		var d := edge_dist(u, e)
		if d < th_d or (d == th_d and th != null and e.id < th.id):
			th = e
			th_d = d
	if th == null:
		return false
	var cd := maxf(1, dist(u.x, u.y, th.x, th.y))
	var ax := (u.x - th.x) / cd
	var ay := (u.y - th.y) / cd
	var cand := [[ax, ay], [ax * 0.3 - ay, ay * 0.3 + ax], [ax * 0.3 + ay, ay * 0.3 - ax]]
	var found := false
	var best := Vector2i.ZERO
	var best_score := -INF
	for i in 3:
		var g := arena.contain(u.x + int(cand[i][0] * 1200), u.y + int(cand[i][1] * 1200), u.radius)
		if dist(u.x, u.y, g.x, g.y) < 300:
			continue
		var score := dist(g.x, g.y, th.x, th.y) + (200 if i == 0 else 0)
		if score > best_score:
			best_score = score
			best = g
			found = true
	if not found:
		return false
	_goal(best.x, best.y, 0, KITE_SPEED_PM)
	return true


func _move_goal(u: Unit, now: int) -> bool:
	if u.pounce_target >= 0:
		var pt := unit(u.pounce_target)
		if pt == null or ms >= u.pounce_until_ms or u.taunt_by >= 0 or u.arc_kind != &"pounce" or edge_dist(u, pt) <= 100:
			u.pounce_target = -1
		else:
			_goal(pt.x, pt.y, u.radius + pt.radius + 50, u.arc_passive.speed_pm)
			return true
	var t := unit(u.target_id)
	if formation[u.side] != &"":
		var f := _formation_goal(u, t, now)
		if f == 1:
			return false
		if f == 2:
			return true
		t = unit(u.target_id)
	var in_range := t != null and in_reach(u, t)
	var natural := ai == &"natural"
	var into := maxi(100, mini(700, int(u.w_range * 0.3))) if natural else 100
	var chase_stop := u.w_range - into + u.radius + t.radius if t != null else 0
	if natural and not u.melee and _kite_goal(u):
		return true
	if u.movement == &"behind_front" or u.movement == &"near_allies":
		if in_range:
			return false
		var sx := 0
		var sy := 0
		var n := 0
		for a in units:
			if a.alive and a.side == u.side and a.id != u.id and (u.movement == &"near_allies" or a.arc_class == &"frontliner"):
				sx += a.x - u.x
				sy += a.y - u.y
				n += 1
		if n > 0:
			var back := 1500 if u.movement == &"behind_front" else 0
			var ax := u.x + sx / n
			var ay := u.y + sy / n + (-back if u.side == 0 else back)
			if dist(u.x, u.y, ax, ay) > 600:
				_goal(ax, ay, 300, 1000)
				return true
		if t == null:
			return false
		_goal(t.x, t.y, chase_stop, 1000)
		return true
	if (u.movement == &"max_range" or u.movement == &"line_up") and t != null and not natural:
		var threat := _nearest_threat(u)
		if threat != null and edge_dist(u, t) < u.w_range - 300:
			var cd := maxf(1, dist(u.x, u.y, threat.x, threat.y))
			var g := arena.contain(u.x + int(((u.x - threat.x) * 1000) / cd), u.y + int(((u.y - threat.y) * 1000) / cd), u.radius)
			if dist(u.x, u.y, g.x, g.y) > 50:
				_goal(g.x, g.y, 0, RETREAT_SPEED_PM)
				return true
	if t == null:
		return false
	if in_range and u.movement == &"line_up":
		return _line_goal(u, t, now)
	_goal(t.x, t.y, chase_stop, 1000)
	if natural:
		if not in_range:
			u.closing = true
		elif dist(u.x, u.y, t.x, t.y) <= chase_stop + 20:
			u.closing = false
		return u.closing
	return not in_range


## Persönlicher Raum: Wer einem anderen zu nahe steht, rückt langsam zur Seite. So verteilen sich Angreifer um ihr Ziel,
## statt als Knäuel auf derselben Stelle zu stehen.
func _keep_space(now: int, moves: Array) -> void:
	var push := {}
	var walk := {}
	for m: Array in moves:
		walk[m[0]] = m
	for i in units.size():
		var a := units[i]
		if not a.alive:
			continue
		for j in range(i + 1, units.size()):
			var c := units[j]
			if not c.alive:
				continue
			var want := (a.radius + c.radius) * (space_pm if a.side == c.side else SPACE_FOE_PM) / 1000
			var dx := c.x - a.x
			var dy := c.y - a.y
			if absi(dx) >= want or absi(dy) >= want:
				continue
			var d := sqrt(float(dx * dx + dy * dy))
			# Je enger, desto kräftiger. Kleinigkeiten zählen nicht, sonst zittern die Figuren
			var k := mini(SPACE_STEP, int((want - d) / 8.0))
			if k < 8:
				continue
			if d < 1.0:
				dx = 1 if a.side == 0 else -1
				d = 1.0
			for p: Array in [[a, -1], [c, 1]]:
				var u: Unit = p[0]
				if u.movement == &"hold_no_yield" or u.rooted_until_ms > now or u.stun_until_ms > now or u.channel_end_ms > now or u.way_active or u.pounce_target >= 0:
					continue
				var q: Vector2i = push.get(u, Vector2i.ZERO)
				push[u] = q + Vector2i(int(dx * k / d) * p[1], int(dy * k / d) * p[1])
	for u: Unit in push:
		var v: Vector2i = push[u]
		var mx: float = clampi(v.x, -SPACE_STEP, SPACE_STEP)
		var my: float = clampi(v.y, -SPACE_STEP, SPACE_STEP)
		# Wer läuft, wird nur zur Seite geschoben, nie gebremst: Sonst bleibt er vor Verbündeten stecken
		if walk.has(u):
			var m: Array = walk[u]
			var len := maxf(1.0, sqrt(float(m[1] * m[1] + m[2] * m[2])))
			var along: float = (mx * m[1] + my * m[2]) / len
			if along < 0.0:
				mx -= m[1] * along / len
				my -= m[2] * along / len
		# Wer sein Ziel gerade erreicht, rückt um es herum und nicht von ihm weg
		var t := unit(u.target_id)
		if t != null and in_reach(u, t):
			var d := maxf(1.0, dist(u.x, u.y, t.x, t.y))
			var rx := (u.x - t.x) / d
			var ry := (u.y - t.y) / d
			var out := mx * rx + my * ry
			if out > 0.0 and edge_dist(u, t) + out > u.w_range - 100:
				mx -= rx * out
				my -= ry * out
		u.x += int(mx)
		u.y += int(my)
		_confine(u)


func _resolve_collisions(now: int) -> void:
	var alive: Array[Unit] = []
	for u in units:
		if u.alive:
			alive.append(u)
	var n := alive.size()
	for iter in 3:
		var push := {}
		for i in n:
			var a := alive[i]
			for j in range(i + 1, n):
				var c := alive[j]
				var min_d := a.radius + c.radius
				var dx := c.x - a.x
				var dy := c.y - a.y
				if absi(dx) >= min_d or absi(dy) >= min_d:
					continue
				var d := sqrt(float(dx * dx + dy * dy))
				if d >= min_d:
					continue
				if d == 0:
					dx = 1 if a.side == 0 else -1
					dy = 0
					d = 1
				var overlap := ceili(min_d - d)
				var a_fixed := a.movement == &"hold_no_yield" or a.rooted_until_ms > now
				var c_fixed := c.movement == &"hold_no_yield" or c.rooted_until_ms > now
				var half := (overlap + 1) / 2
				var pa := 0 if a_fixed and not c_fixed else overlap if c_fixed and not a_fixed else half
				var pc := 0 if c_fixed and not a_fixed else overlap if a_fixed and not c_fixed else half
				var qa: Array = push.get(a, [0, 0])
				qa[0] -= int((dx * pa) / d)
				qa[1] -= int((dy * pa) / d)
				push[a] = qa
				var qc: Array = push.get(c, [0, 0])
				qc[0] += int((dx * pc) / d)
				qc[1] += int((dy * pc) / d)
				push[c] = qc
		if push.is_empty():
			break
		for u: Unit in push:
			u.x += push[u][0]
			u.y += push[u][1]
			_confine(u)
	if not arena.obstacles.is_empty() or arena.shape != &"rect":
		for u in alive:
			_confine(u)


# ---------- Verschieben ----------

func _displace(t: Unit, dx: int, dy: int, now: int) -> bool:
	if not t.alive or t.rooted_until_ms > now:
		return false
	t.x += dx
	t.y += dy
	_confine(t)
	t.windup_end_ms = -1
	t.target_id = -1
	t.pounce_target = -1
	t.way_active = false
	if not _displaced.has(t):
		_displaced.append(t)
	return true


func _flush_displaced(now: int) -> void:
	if _displaced.is_empty():
		return
	for m in _displaced:
		m.still_since_ms = now
		var at_fence := arena.fence and arena.edge_clearance(m.x, m.y) <= m.radius
		var on_arc := false
		for o in units:
			if o.alive and o.id != m.id and dist(o.x, o.y, m.x, m.y) < o.radius + m.radius:
				on_arc = true
				break
		if at_fence or on_arc:
			m.broken_until_ms = maxi(m.broken_until_ms, now + BROKEN_MS)
			events.append({t = &"broken", ms = now, target = m.id})
	for k in units:
		if not k.alive or k.arc_kind != &"pounce" or k.taunt_by >= 0 or k.channel_end_ms >= 0 or not k.burst_ids.is_empty():
			continue
		var best: Unit = null
		var best_d := 0.0
		for m in _displaced:
			if not m.alive or m.side == k.side:
				continue
			var d := edge_dist(k, m)
			if d > k.arc_passive.range:
				continue
			if best == null or d < best_d or (d == best_d and m.id < best.id):
				best = m
				best_d = d
		if best == null:
			continue
		k.target_id = best.id
		k.windup_end_ms = -1
		k.pounce_target = best.id
		k.pounce_until_ms = now + k.arc_passive.duration_ms
		k.hp = maxi(1000, k.hp - k.hp * k.arc_passive.self_damage_pm / 1000)
		events.append({t = &"pounce", ms = now, source = k.id, target = best.id})
	_displaced.clear()


# ---------- Angriffe ----------

static func _heal_shot_amount(u: Unit) -> int:
	if u.passive_kind != &"field_care":
		return 0
	return (u.weapon.damage * u.weapon.hits * u.passive.share_pm / 1000) * power_of(u) / 1000


## Feldversorgung: Verbündeter in Reichweite, dem mindestens so viel fehlt, wie der Heilschuss bringt.
func _heal_target(u: Unit, now: int) -> Unit:
	var amount := _heal_shot_amount(u)
	if amount <= 0:
		return null
	var energy: bool = u.weapon.damage_type == &"energy"
	var best: Unit = null
	for al in units:
		if not al.alive or al.side != u.side or al.id == u.id or not in_reach(u, al):
			continue
		if _repair_blocked(al, now) or (energy and _emp_active(al, now)):
			continue
		var give := _shield_amount(u, al, amount) if energy else amount
		var missing := al.max_sp * 1000 - al.sp if energy else al.max_hp * 1000 - al.hp
		if missing < give * 1000:
			continue
		if best == null or al.integrity_pm() < best.integrity_pm() or (al.integrity_pm() == best.integrity_pm() and al.id < best.id):
			best = al
	return best


func _phase_attacks(now: int) -> void:
	_deferred.clear()
	for u in units:
		if not u.alive or now < u.stun_until_ms:
			continue
		var w := u.weapon
		if u.pulse_kind == &"time":
			_add_pulse(u, TICK_MS, now)
		if u.channel_end_ms >= 0:
			_channel_tick(u, now)
			continue
		if not u.burst_ids.is_empty():
			if now >= u.ability_anim_until_ms and now >= u.burst_next_ms:
				var id: int = u.burst_ids.pop_front()
				var bt := unit(id)
				if bt != null and in_reach(u, bt):
					_fire(u, bt, now, 1 if bt.id != u.target_id else 0, true, true)
				u.burst_next_ms = now + u.burst_gap_ms
			continue
		if u.ability_ready and u.windup_end_ms < 0 and u.ability_pause_until_ms == 0 and not (strikes_count and now < u.pulse_hold_until_ms) and _can_cast(u, now) and _volley_allows(u, now) and _cast_turn(u, now):
			u.ability_pause_until_ms = now + ABILITY_PAUSE_MS
		if strikes_count and u.ability_pause_until_ms > 0 and now < u.pulse_hold_until_ms:
			# Beim Ausholen blockiert: Der Puls bleibt voll, die Fähigkeit kommt danach
			u.ability_pause_until_ms = 0
		if u.ability_pause_until_ms > 0 and now < u.ability_pause_until_ms:
			continue
		var pause_done := u.ability_pause_until_ms > 0
		u.ability_pause_until_ms = 0
		if u.ability_ready and pause_done and _try_cast(u, now):
			_after_cast(u, now)
			if u.channel_end_ms >= 0 or not u.burst_ids.is_empty():
				continue
		if u.echo_at_ms >= 0 and now >= u.echo_at_ms:
			# Doppelwirkung aus dem Skilltree: Fähigkeit noch einmal, ohne Ladung
			u.echo_at_ms = -1
			if _can_cast(u, now) and _try_cast(u, now):
				events.append({t = &"ability", ms = now, unit = u.id, kind = u.ability.kind, echo = true})
				if u.channel_end_ms >= 0 or not u.burst_ids.is_empty():
					continue
		if now < u.ability_anim_until_ms:
			continue
		if u.windup_end_ms >= 0:
			if now >= u.windup_end_ms:
				var wt := unit(u.windup_target)
				var heal := u.windup_heal
				u.windup_end_ms = -1
				if wt != null and edge_dist(u, wt) <= u.w_range + 500:
					if heal:
						_fire_heal(u, wt, now)
					else:
						_fire(u, wt, now)
				elif strikes_count:
					# Ziel gefallen oder weggezogen: Der Schlag ist nicht verloren, er holt sofort neu aus
					u.attack_progress = 100000
			continue
		var pace := attack_speed_of(u, now)
		if strikes_count and u.pulse_kind == &"attack" and u.lock_until_ms > now:
			pace = pace * (1000 - _short_circuit_pm(u, now) / 2) / 1000
		u.attack_progress = mini(100000, u.attack_progress + TICK_MS * pace)
		if u.attack_progress < 100000:
			continue
		var ally := _heal_target(u, now)
		var t := ally if ally != null else unit(u.target_id)
		if t != null and (ally != null or in_reach(u, t)):
			u.attack_progress -= 100000
			if w.windup_ms == 0:
				if ally != null:
					_fire_heal(u, t, now)
				else:
					_fire(u, t, now)
			else:
				u.windup_end_ms = now + w.windup_ms
				u.windup_target = t.id
				u.windup_heal = ally != null
	for f in _deferred:
		f.call()
	_deferred.clear()
	_flush_displaced(now)


func _channel_tick(u: Unit, now: int) -> void:
	if now >= u.channel_next_ms:
		var t := unit(u.target_id)
		if t != null:
			u.channel_dx = t.x - u.x
			u.channel_dy = t.y - u.y
		var a := u.ability
		var fx := {corrosion = u.arc_passive.corrosion_per_tick} if u.arc_kind == &"cut_open" else {}
		if u.perks.has("cast_vuln") and now - u.ability_anim_until_ms + a.duration_ms < a.tick_ms:
			fx.vuln = u.perks.cast_vuln
		if a.kind == &"beam":
			var hot: int = a.damage
			if u.perks.has("beam_ramp_pm"):
				hot += a.damage * int(u.perks.beam_ramp_pm) * ((now - u.channel_end_ms + a.duration_ms) / a.tick_ms) / 1000
			_line_hits(u, u.channel_dx, u.channel_dy, a.length, a.width, hot, false, 0, fx)
			u.channel_next_ms += a.tick_ms
		elif a.kind == &"fan_beam":
			_cone_hits(u, u.channel_dx, u.channel_dy, a.range, a.angle_deg, a.damage, false, 0, fx)
			u.channel_next_ms += a.tick_ms
		else:
			u.channel_next_ms += 1000
	if now >= u.channel_end_ms:
		u.channel_end_ms = -1


func _after_cast(u: Unit, now: int) -> void:
	u.ability_ready = false
	u.pulse = u.pulse_after_cast
	u.pulse_after_cast = 0
	u.ability_casts += 1
	var a := u.ability
	var lock: int
	if a.kind == &"root_down":
		lock = a.duration_ms
	elif a.has("anim_ms"):
		lock = a.anim_ms
	else:
		lock = u.channel_end_ms - now if u.channel_end_ms >= 0 else 0
	u.ability_anim_until_ms = now + lock
	events.append({t = &"ability", ms = now, unit = u.id, kind = a.kind})
	for al in units:
		if al.alive and al.side == u.side and al.id != u.id and al.perks.has("ally_cast_pulse_pm"):
			_add_pulse(al, al.pulse_max * int(al.perks.ally_cast_pulse_pm) / 1000, now)
	if u.perks.is_empty():
		return
	var p := u.perks
	if p.has("ring_dr_pm"):
		add_buff(u, &"perk_ring", &"damage_reduction", int(p.ring_dr_pm) * mini(RINGS_MAX, u.ability_casts), NEVER)
	if p.has("cast_shield_pm"):
		_shield_event(u, u, (u.max_hp + u.max_sp) * int(p.cast_shield_pm) / 1000, now)
	if p.has("cast_heal_pm"):
		_heal(u, u, u.max_hp * int(p.cast_heal_pm) / 1000, now)
	if p.has("cast_speed_pm"):
		add_buff(u, &"perk_cast", &"attack_speed", p.cast_speed_pm, now + 4000)
	if p.has("team_power_pm") or p.has("team_shield") or p.has("team_speed_pm") or p.has("team_heal_pm"):
		# Das ganze Team, nicht nur wer nah steht: Eine Reichweite sieht im Kampf niemand
		for al in units:
			if al.side != u.side or al.id == u.id or not al.alive or al.hp <= 0:
				continue
			if p.has("team_power_pm"):
				add_buff(al, &"perk_power", &"power", p.team_power_pm, now + 4000)
			if p.has("team_speed_pm"):
				add_buff(al, &"perk_speed", &"attack_speed", p.team_speed_pm, now + 4000)
			if p.has("team_shield"):
				_shield_event(u, al, by_power(u, p.team_shield), now)
			if p.has("team_heal_pm"):
				_heal(u, al, al.max_hp * int(p.team_heal_pm) / 1000, now)
	if p.has("double_cast_every") and u.ability_casts % int(p.double_cast_every) == 0:
		u.echo_at_ms = u.ability_anim_until_ms + 300


func _travel_ms(u: Unit, t: Unit) -> int:
	var w := u.weapon
	if w.delivery == &"laser":
		return w.buildup_ms
	if not u.melee and w.projectile_speed > 0:
		return int((maxf(0, edge_dist(u, t)) * 1000) / w.projectile_speed)
	return 0


func _fire(u: Unit, t: Unit, now: int, extra_perfect := 0, no_pulse := false, keep_target := false) -> void:
	var perfect := extra_perfect
	if not keep_target:
		if u.passive_kind == &"first_shot_perfect" and u.last_shot_target_id != t.id:
			perfect += 1
		if u.next_attack_perfect:
			perfect += 1
			u.next_attack_perfect = false
		u.last_shot_target_id = t.id
		if u.heat_target_id != t.id:
			if not u.weapon.keep_heat or u.heat_target_id < 0:
				u.heat_start_ms = now
			u.heat_target_id = t.id
		u.attack_count += 1
		if u.perks.has("perfect_every") and u.attack_count % int(u.perks.perfect_every) == 0:
			perfect += 1
		if u.perks.has("heat_crit_every") and u.attack_count % int(u.perks.heat_crit_every) == 0 and _heat_pm(u, t, now) >= u.passive.max_pm:
			perfect += 1
		if u.perks.has("repeat_every") and u.attack_count % int(u.perks.repeat_every) == 0:
			u.burst_ids.append(t.id)
			u.burst_next_ms = now + REPEAT_MS
			u.burst_gap_ms = REPEAT_MS
	var at := now + _travel_ms(u, t)
	impacts.append({at_ms = at, attacker = u.id, target = t.id, dx = t.x - u.x, dy = t.y - u.y, perfect = perfect, heal = -1, no_pulse = no_pulse, n = u.attack_count})
	events.append({t = &"fire", ms = now, attacker = u.id, target = t.id, impact_ms = at, perfect = perfect > 0, heal = false})


func _fire_heal(u: Unit, t: Unit, now: int) -> void:
	var at := now + _travel_ms(u, t)
	impacts.append({at_ms = at, attacker = u.id, target = t.id, dx = t.x - u.x, dy = t.y - u.y, perfect = 0, heal = _heal_shot_amount(u), no_pulse = false, n = 0})
	events.append({t = &"fire", ms = now, attacker = u.id, target = t.id, impact_ms = at, perfect = false, heal = true})


# ---------- Fähigkeiten ----------

## Gegner im Kreis, der nächste zuerst.
func _enemies_in(u: Unit, x: float, y: float, radius: float) -> Array[Unit]:
	var keys: Array = []
	for e in units:
		if e.alive and e.side != u.side:
			var d := dist(x, y, e.x, e.y)
			if d <= radius + e.radius:
				keys.append([int(d), e.id])
	keys.sort_custom(lex_less)
	var out: Array[Unit] = []
	for k in keys:
		out.append(units[k[1]])
	return out


func _allies_in(u: Unit, x: float, y: float, radius: float) -> Array[Unit]:
	var out: Array[Unit] = []
	for a in units:
		if a.alive and a.hp > 0 and a.side == u.side and dist(x, y, a.x, a.y) <= radius + a.radius:
			out.append(a)
	return out


func _ability_target(u: Unit) -> Unit:
	var pref: StringName = u.def.ability_target
	if pref != &"":
		var best: Unit = null
		for e in units:
			if not e.alive or e.side == u.side or not in_reach(u, e):
				continue
			if pref == &"last_repaired":
				if e.last_repaired_ms < 0:
					continue
				if best == null or e.last_repaired_ms > best.last_repaired_ms or (e.last_repaired_ms == best.last_repaired_ms and e.id < best.id):
					best = e
			elif best == null or e.sp > best.sp or (e.sp == best.sp and e.id < best.id):
				best = e
		if best:
			return best
	var cur := unit(u.target_id)
	return cur if cur != null and in_reach(u, cur) else null


## Kann die Fähigkeit jetzt etwas bewirken?
func _can_cast(u: Unit, now: int) -> bool:
	var a := u.ability
	match a.kind:
		&"punch_push", &"stun_strike", &"strike_vulnerable", &"lockout", &"radio_silence", &"wither", &"infest", &"mildew":
			return _ability_target(u) != null
		&"wrecking_spin", &"spin_attack", &"spin_vulnerable", &"blade_spin", &"thorn_whip":
			for e in units:
				if e.alive and e.side != u.side and dist(u.x, u.y, e.x, e.y) <= a.radius + u.radius + e.radius:
					return true
			return false
		&"scatter_fire", &"sun_strike":
			for e in units:
				if e.alive and e.side != u.side and in_reach(u, e):
					return true
			return false
		&"beam", &"fan_beam", &"focal_point", &"chain":
			var t := unit(u.target_id)
			return t != null and edge_dist(u, t) <= u.w_range
		&"root_down":
			var t := unit(u.target_id)
			return t != null and edge_dist(u, t) <= u.w_range + 1000
		&"seal_shield":
			for al in units:
				if al.alive and al.side == u.side and not _emp_active(al, now) and not _repair_blocked(al, now):
					return true
			return false
		&"reel_in":
			for e in units:
				if e.alive and e.side != u.side:
					return true
			return false
	return true


func _ability_hit(u: Unit, t: Unit, damage: int, fx := {}, boost_pm := 0) -> Hit:
	var h := _mk_hit(u, t, damage, u.weapon.damage_type == &"energy", boost_pm, u.ability.get("element", {}), false, fx, 0)
	if u.perks.has("cast_vuln"):
		h.fx = h.fx.duplicate()
		h.fx.vuln = int(h.fx.get("vuln", 0)) + int(u.perks.cast_vuln)
	return h


## Am Ende des Schritts zu u heranziehen, provozieren und festhalten
func _pull_in(u: Unit, t: Unit, now: int) -> void:
	var a := u.ability
	var d := dist(u.x, u.y, t.x, t.y)
	var move := minf(a.pull_distance, maxf(0, d - u.radius - t.radius - 50))
	var dx := int(((t.x - u.x) * move) / d) if d > 0 else 0
	var dy := int(((t.y - u.y) * move) / d) if d > 0 else 0
	_deferred.append(func():
		if not t.alive:
			return
		_displace(t, -dx, -dy, now)
		_apply_taunt(t, u, a.taunt_ms, now)
		_apply_hold(u, t, now)
		if u.perks.has("cast_vuln"):
			_apply_vuln(t, u, u.perks.cast_vuln, now, now + VULN_MS)
		_touch(t, u, now))
	events.append({t = &"pull", ms = now, source = u.id, target = t.id})


## Am Ende des Schritts von u wegstoßen
func _push_away(u: Unit, t: Unit, distance: int, now: int) -> void:
	var d := dist(u.x, u.y, t.x, t.y)
	if d == 0:
		d = 1
	var dx := int(((t.x - u.x) * distance) / d)
	var dy := int(((t.y - u.y) * distance) / d)
	_deferred.append(func():
		if _displace(t, dx, dy, now):
			events.append({t = &"push", ms = now, source = u.id, target = t.id}))


func _try_cast(u: Unit, now: int) -> bool:
	var a := u.ability
	match a.kind:
		&"punch_push":
			var t := _ability_target(u)
			if t == null:
				return false
			_hits.append(_ability_hit(u, t, a.damage, {taunt_ms = a.taunt_ms} if a.has("taunt_ms") else {}))
			_push_away(u, t, a.push_distance, now)
			if a.has("taunt_radius"):
				for e in _enemies_in(u, u.x, u.y, a.taunt_radius + u.radius):
					_apply_taunt(e, u, a.taunt_ms, now)
					_touch(e, u, now)
			if u.perks.has("sweep_pm"):
				for e in _enemies_in(u, t.x, t.y, t.radius + SWEEP_RANGE):
					if e.id != t.id:
						_hits.append(_ability_hit(u, e, a.damage * int(u.perks.sweep_pm) / 1000, {taunt_ms = a.taunt_ms} if a.has("taunt_ms") else {}))
						_push_away(u, e, a.push_distance, now)
			return true
		&"wrecking_spin":
			var list := _enemies_in(u, u.x, u.y, a.radius + u.radius)
			for e in list:
				_hits.append(_ability_hit(u, e, a.damage, {taunt_ms = a.taunt_ms}))
			return not list.is_empty()
		&"spin_attack":
			var list := _enemies_in(u, u.x, u.y, a.radius + u.radius)
			for e in list:
				var s: Array = u.series.get(e.id, [0, -NEVER])
				var stacks: int = s[0] if now - s[1] <= a.series_decay_ms else 0
				_hits.append(_ability_hit(u, e, a.damage, {}, stacks * a.series_pm))
				u.series[e.id] = [mini(a.series_max, stacks + 1), now]
			return not list.is_empty()
		&"spin_vulnerable":
			var list := _enemies_in(u, u.x, u.y, a.radius + u.radius)
			if list.is_empty():
				return false
			for e in list:
				_hits.append(_ability_hit(u, e, a.damage, {vuln = a.vuln_stacks}))
			_heal(u, u, by_power(u, a.repair_per_hit * list.size()), now)
			return true
		&"next_attack_perfect":
			u.next_attack_perfect = true
			return true
		&"scatter_fire":
			var keys: Array = []
			for e in units:
				if e.alive and e.side != u.side and in_reach(u, e):
					keys.append([0 if e.id == u.target_id else 1, int(edge_dist(u, e)), e.id])
			if keys.is_empty():
				return false
			keys.sort_custom(lex_less)
			for k in keys:
				u.burst_ids.append(k[2])
			u.burst_next_ms = now
			u.burst_gap_ms = a.shot_gap_ms
			return true
		&"beam", &"fan_beam":
			var t := unit(u.target_id)
			if t == null or edge_dist(u, t) > u.w_range:
				return false
			u.channel_end_ms = now + a.duration_ms
			u.channel_next_ms = now
			u.channel_dx = t.x - u.x
			u.channel_dy = t.y - u.y
			return true
		&"seal_shield":
			var best: Unit = null
			for al in units:
				if not al.alive or al.side != u.side or _emp_active(al, now) or _repair_blocked(al, now):
					continue
				if best == null or al.integrity_pm() < best.integrity_pm():
					best = al
			if best == null:
				return false
			_shield_event(u, best, _shield_amount(u, best, a.amount), now, true)
			add_buff(best, &"seal", &"shieldgate", by_power(u, a.shieldgate), now + a.duration_ms)
			if u.perks.has("seal_second_pm"):
				var next: Unit = null
				for al in units:
					if al.alive and al.side == u.side and al.id != best.id and not _emp_active(al, now) and not _repair_blocked(al, now) and (next == null or al.integrity_pm() < next.integrity_pm()):
						next = al
				if next != null:
					_shield_event(u, next, _shield_amount(u, next, a.amount) * int(u.perks.seal_second_pm) / 1000, now, true)
					add_buff(next, &"seal", &"shieldgate", by_power(u, a.shieldgate), now + a.duration_ms)
			return true
		&"spark_screen":
			for al in _allies_in(u, u.x, u.y, a.radius + u.radius):
				_shield_event(u, al, _shield_amount(u, al, a.amount), now)
				add_buff(al, &"spark", &"move_speed", by_power(u, a.move_speed_pm), now + a.duration_ms)
			return true
		&"stun_strike":
			var t := _ability_target(u)
			if t == null:
				return false
			_hits.append(_ability_hit(u, t, a.damage))
			_deferred.append(func():
				if t.alive:
					_stagger(now, t)
					t.stun_until_ms = maxi(t.stun_until_ms, now + a.stun_ms))
			return true
		&"self_shield":
			_shield_event(u, u, a.amount, now, true)
			return true
		&"strike_vulnerable":
			var t := _ability_target(u)
			if t == null:
				return false
			_hits.append(_ability_hit(u, t, a.damage, {vuln = a.vuln_stacks}))
			return true
		&"blade_spin":
			var list := _enemies_in(u, u.x, u.y, a.radius + u.radius)
			for e in list:
				_hits.append(_ability_hit(u, e, a.damage, {leakage = true}))
			return not list.is_empty()
		&"lockout":
			var t := _ability_target(u)
			if t == null:
				return false
			_hits.append(_ability_hit(u, t, a.damage, {repair_lock_ms = a.repair_lock_ms, vuln = a.vuln_stacks}))
			if u.perks.has("lock_spread"):
				var left := int(u.perks.lock_spread)
				for e in _enemies_in(u, t.x, t.y, t.radius + SPREAD_RANGE):
					if e.id != t.id and left > 0:
						left -= 1
						_hits.append(_ability_hit(u, e, a.damage / 2, {repair_lock_ms = a.repair_lock_ms, vuln = a.vuln_stacks}))
						events.append({t = &"jump", ms = now, from = t.id, to = e.id, owner = u.id})
			return true
		&"radio_silence":
			var t := _ability_target(u)
			if t == null:
				return false
			for e in _enemies_in(u, t.x, t.y, a.radius):
				_hits.append(_ability_hit(u, e, a.damage, {repair_lock_ms = a.repair_lock_ms}))
			return true
		&"root_down":
			var t := unit(u.target_id)
			if t == null or edge_dist(u, t) > u.w_range + 1000:
				return false
			u.rooted_until_ms = now + a.duration_ms
			u.root_mode = a.mode
			u.root_share_pm = a.share_pm
			u.root_stored = 0
			u.root_by = {}
			u.windup_end_ms = -1
			for e in _enemies_in(u, u.x, u.y, a.taunt_radius + u.radius):
				_apply_taunt(e, u, a.duration_ms, now)
				_touch(e, u, now)
			return true
		&"reel_in":
			var keys: Array = []
			for e in units:
				if e.alive and e.side != u.side:
					keys.append([0 if e.melee != a.get("back_row", false) else 1, -_danger(e), int(edge_dist(u, e)), e.id])
			if keys.is_empty():
				return false
			keys.sort_custom(lex_less)
			for k in keys.slice(0, 1 + int(u.perks.get("pull_more", 0))):
				_pull_in(u, units[k[3]], now)
			return true
		&"thorn_whip":
			var list := _enemies_in(u, u.x, u.y, a.radius + u.radius)
			for e in list:
				var fx := {vuln = a.vuln_stacks}
				if u.arc_kind == &"hold_fast":
					fx.hold = true
				_hits.append(_ability_hit(u, e, a.damage, fx))
			return not list.is_empty()
		&"focal_point":
			var t := unit(u.target_id)
			if t == null or edge_dist(u, t) > u.w_range:
				return false
			u.heat_target_id = t.id
			u.heat_start_ms = now - (ceili(float(u.passive.max_pm) / u.passive.per_second_pm) * 1000 if u.passive_kind == &"heat_up" else 0)
			add_buff(u, &"focal", &"attack_speed", a.attack_speed_pm, now + a.duration_ms)
			return true
		&"sun_strike":
			var t: Unit = null
			for e in units:
				if not e.alive or e.side == u.side or not in_reach(u, e):
					continue
				if t == null or e.hp + e.sp < t.hp + t.sp or (e.hp + e.sp == t.hp + t.sp and e.id < t.id):
					t = e
			if t == null:
				return false
			_hits.append(_ability_hit(u, t, a.damage, {}, _heat_pm(u, null, now) * a.per_heat_pm / 1000))
			u.heat_start_ms = now
			return true
		&"chain":
			var t := unit(u.target_id)
			if t == null or edge_dist(u, t) > u.w_range:
				return false
			var jumps: int = a.jumps
			if u.passive_kind == &"conduction":
				var with_status := 0
				for e in units:
					if e.alive and e.side != u.side and _has_status(e, now):
						with_status += 1
				jumps += mini(u.passive.max_extra, with_status * u.passive.per_status)
			var chain := _chain_from(u.side, t, jumps, a.jump_range, u.x, u.y)
			var extra: int = u.arc_passive.extra_buildup if u.arc_kind == &"charging" else 0
			var el := ElementData.index(u.weapon.element.get("element", &"electro"))
			var ids: Array[int] = []
			for i in chain.size():
				var h := _ability_hit(u, chain[i], a.damage)
				h.el = el
				h.load += (int(a.first_buildup) if i == 0 else 0) + extra
				_hits.append(h)
				ids.append(chain[i].id)
			events.append({t = &"chain", ms = now, attacker = u.id, targets = ids, element = ElementData.KEYS[el]})
			return true
		&"sowing", &"burst_heal":
			var c := u
			for al in units:
				if al.alive and al.side == u.side and edge_dist(u, al) <= u.w_range and al.hp_pm() < c.hp_pm():
					c = al
			var mult := 1
			if u.arc_kind == &"trefoil" and (u.ability_casts + 1) % int(u.arc_passive.every) == 0:
				mult = 2
			if a.kind == &"sowing":
				zones.append({
					owner = u.id, side = u.side, x = c.x, y = c.y, radius = a.radius, until_ms = now + a.duration_ms,
					next_ms = now + a.tick_ms, tick_ms = a.tick_ms, amount = by_power(u, a.amount) * mult,
				})
			else:
				for al in _allies_in(u, c.x, c.y, a.radius):
					_heal(u, al, by_power(u, a.amount) * mult, now)
			return true
		&"wither":
			var t := _ability_target(u)
			if t == null:
				return false
			_hits.append(_ability_hit(u, t, a.damage, {pulse_take_pm = a.pulse_take_pm, repair_lock_ms = a.repair_lock_ms}))
			return true
		&"pulsate":
			var others := 0
			for al in _allies_in(u, u.x, u.y, a.radius + u.radius):
				if al.id == u.id:
					continue
				others += 1
				_add_pulse(al, al.pulse_max * by_power(u, a.pulse_pm) / 1000, now)
				add_buff(al, &"pulsate", &"power", by_power(u, a.power_pm), now + a.duration_ms)
			var ts := _spirit_pm(u)
			if ts > 0 and others > 0:
				u.pulse_after_cast = u.pulse_max * (by_power(u, a.pulse_pm) * ts / 1000) / 1000
				add_buff(u, &"pulsate", &"power", by_power(u, a.power_pm) * ts / 1000, now + a.duration_ms)
			return true
		&"infest":
			var t := _ability_target(u)
			if t == null:
				return false
			_hits.append(_ability_hit(u, t, a.damage, {emp = true}))
			return true
		&"mildew":
			var t := _ability_target(u)
			if t == null:
				return false
			for e in _enemies_in(u, t.x, t.y, a.radius):
				_hits.append(_ability_hit(u, e, a.damage, {purge = true}))
			return true
	return false


func _chain_from(source_side: int, start: Unit, jumps: int, reach: int, ox: float, oy: float) -> Array[Unit]:
	var chain: Array[Unit] = [start]
	var last := start
	for j in jumps:
		var next: Unit = null
		var key: Array = []
		for e in units:
			if not e.alive or e.side == source_side or chain.has(e) or edge_dist(last, e) > reach:
				continue
			var k := [int(edge_dist(last, e)), int(dist(ox, oy, e.x, e.y)), e.id]
			if next == null or lex_less(k, key):
				next = e
				key = k
		if next == null:
			break
		chain.append(next)
		last = next
	return chain


func _has_status(e: Unit, now: int) -> bool:
	return e.burnout_until_ms >= 0 or e.terra_stacks > 0 or e.overload_stacks > 0 or e.vuln_stacks > 0 or e.corrosion_stacks > 0 \
		or e.leakage_until_ms >= 0 or _emp_active(e, now) or _repair_blocked(e, now) or e.broken_until_ms > now


func _apply_taunt(t: Unit, by: Unit, dur: int, now: int) -> void:
	if t.taunt_by >= 0 or t.taunt_immune_until_ms > now:
		return
	t.taunt_by = by.id
	t.taunt_until_ms = now + dur
	t.target_id = by.id
	if not strikes_count:
		t.windup_end_ms = -1


func _apply_hold(src: Unit, t: Unit, now: int) -> void:
	if src.arc_kind == &"hold_fast":
		t.pulse_hold_until_ms = now + src.arc_passive.ms
		events.append({t = &"hold", ms = now, source = src.id, target = t.id})


func _charge_pulses(u: Unit, now: int) -> void:
	var p := u.arc_passive
	var list := _allies_in(u, u.x, u.y, p.radius + u.radius)
	var others := 0
	for al in list:
		if al.id != u.id:
			others += 1
	for al in list:
		var raw: int = p.attack * 1000 if al.pulse_kind == &"attack" else p.time_ms if al.pulse_kind == &"time" else p.combat * 1000
		var v := by_power(u, raw)
		if al.id == u.id and others > 0:
			v += v * _spirit_pm(u) / 1000
		_add_pulse(al, v, now)


# ---------- Treffer erzeugen ----------

func _mk_hit(a: Unit, t: Unit, damage: int, energy: bool, boost_pm: int, elem: Dictionary, basic: bool, fx: Dictionary, perfect_pm: int) -> Hit:
	var h := Hit.new()
	h.attacker = a
	h.target = t
	h.damage = damage
	h.energy = energy
	h.boost_pm = boost_pm
	h.perfect_pm = perfect_pm
	h.basic = basic
	h.fx = fx
	if basic:
		h.penetration = a.weapon.penetration
		h.shieldbreaker = a.weapon.shieldbreaker
	if not elem.is_empty():
		h.el = ElementData.index(elem.element)
		h.load = elem.power
	return h


func _line_hits(u: Unit, dx: float, dy: float, reach_in: int, width: int, damage: int, basic: bool, perfect: int, fx := {}) -> int:
	var length := sqrt(dx * dx + dy * dy)
	if length == 0:
		length = 1
	var reach := reach_in + u.radius
	var keys: Array = []
	for e in units:
		if not e.alive or e.side == u.side:
			continue
		var rx: float = e.x - u.x
		var ry: float = e.y - u.y
		var along := (rx * dx + ry * dy) / length
		if along < 0 or along > reach + e.radius:
			continue
		if absf(rx * dy - ry * dx) / length <= width / 2.0 + e.radius:
			keys.append([int(along), e.id])
	keys.sort_custom(lex_less)
	_area_hits(u, keys, damage, basic, perfect, fx)
	return keys.size()


func _cone_hits(u: Unit, dx: float, dy: float, reach: int, angle_deg: float, damage: int, basic: bool, perfect: int, fx := {}) -> int:
	var length := sqrt(dx * dx + dy * dy)
	if length == 0:
		length = 1
	var cos_half := cos(((angle_deg / 2.0) * PI) / 180.0)
	var keys: Array = []
	for e in units:
		if not e.alive or e.side == u.side:
			continue
		var ed := edge_dist(u, e)
		if ed > reach:
			continue
		var rx: float = e.x - u.x
		var ry: float = e.y - u.y
		var rl := sqrt(rx * rx + ry * ry)
		if rl == 0:
			rl = 1
		if (rx * dx + ry * dy) / (rl * length) + minf(1, e.radius / rl) < cos_half and ed > 0:
			continue
		keys.append([int(ed), e.id])
	keys.sort_custom(lex_less)
	_area_hits(u, keys, damage, basic, perfect, fx)
	return keys.size()


func _area_hits(u: Unit, keys: Array, damage: int, basic: bool, perfect: int, fx: Dictionary) -> void:
	var focus: int = mini(u.passive.max_pm, u.passive.per_extra_pm * maxi(0, keys.size() - 1)) if u.passive_kind == &"focusing" else 0
	for k in keys:
		_hits.append(_mk_hit(u, units[k[1]], damage, u.weapon.damage_type == &"energy", focus, u.weapon.element, basic, fx.duplicate(), perfect * 1000))


func _phase_buds(now: int) -> void:
	if buds.is_empty():
		return
	var rest: Array[Dictionary] = []
	for bud in buds:
		if bud.at_ms > now:
			rest.append(bud)
			continue
		var owner := units[bud.owner]
		if owner.arc_kind != &"thistle_bud":
			continue
		var p := owner.arc_passive
		events.append({t = &"bud", ms = now, owner = owner.id, x = bud.x, y = bud.y, burst = true})
		for e in units:
			if e.alive and e.side != bud.side and dist(bud.x, bud.y, e.x, e.y) <= p.radius + e.radius:
				var h := _mk_hit(owner, e, p.damage, owner.weapon.damage_type == &"energy", 0, {}, false, {}, 0)
				h.el = p.get("el", E_TERRA)
				h.load = p.terra
				_hits.append(h)
	buds = rest


func _spawn_bud(owner_id: int, x: int, y: int, now: int) -> void:
	if owner_id < 0 or units[owner_id].arc_kind != &"thistle_bud":
		return
	var o := units[owner_id]
	buds.append({owner = owner_id, side = o.side, x = x, y = y, at_ms = now + o.arc_passive.delay_ms})
	events.append({t = &"bud", ms = now, owner = owner_id, x = x, y = y, burst = false})


func _phase_impacts(now: int) -> void:
	var due: Array[Dictionary] = []
	var rest: Array[Dictionary] = []
	for i in impacts:
		if i.at_ms <= now:
			due.append(i)
		else:
			rest.append(i)
	if due.is_empty():
		return
	impacts = rest
	for imp in due:
		var a := units[imp.attacker]
		var w := a.weapon
		var pc: int = imp.perfect
		if imp.heal >= 0:
			var ht := unit(imp.target)
			if ht == null:
				continue
			if w.damage_type == &"energy":
				_shield_event(a, ht, _shield_amount(a, ht, imp.heal), now)
			else:
				_heal(a, ht, imp.heal, now)
			if a.pulse_kind == &"attack":
				_add_pulse(a, 1000, now, true)
			elif a.pulse_kind == &"combat":
				_add_pulse(a, w.pulse.per_hit_dealt * 1000, now)
			continue
		var n := 0
		match w.shape.kind:
			&"line":
				n = _line_hits(a, imp.dx, imp.dy, w.range, w.shape.width, w.damage, true, pc)
			&"cone":
				n = _cone_hits(a, imp.dx, imp.dy, w.range, w.shape.angle_deg, w.damage, true, pc)
			&"circle":
				var ct := units[imp.target]
				for e in _enemies_in(a, ct.x, ct.y, w.shape.radius):
					_hits.append(_mk_hit(a, e, w.damage, w.damage_type == &"energy", 0, w.element, true, {}, pc * 1000))
					n += 1
			_:
				var t := unit(imp.target)
				if t == null:
					continue
				for i in int(w.hits):
					_hits.append(_mk_hit(a, t, w.damage, w.damage_type == &"energy", 0, w.element, true, {}, pc * 1000))
				n = 1
				if a.perks.has("splash_pm"):
					for e in _enemies_in(a, t.x, t.y, t.radius + SPLASH_RANGE):
						if e.id != t.id:
							_hits.append(_mk_hit(a, e, w.damage * int(a.perks.splash_pm) / 1000, w.damage_type == &"energy", 0, w.element, false, {}, 0))
		if n > 0 and not imp.no_pulse and a.pulse_kind == &"attack":
			_add_pulse(a, 1000, now, true)


# ---------- Schaden ----------

static func _heat_pm(u: Unit, target: Unit, now: int) -> int:
	if u.passive_kind != &"heat_up" or u.heat_target_id < 0:
		return 0
	if target != null and not u.weapon.keep_heat and u.heat_target_id != target.id:
		return 0
	return mini(u.passive.max_pm, u.passive.per_second_pm * ((now - u.heat_start_ms) / 1000))


func _load_sharing_pm(a: Unit) -> int:
	var best := 0
	for m in units:
		if not m.alive or m.side != a.side or m.arc_kind != &"load_sharing" or m.passive_kind != &"hardening" or m.hardening_pm <= 0:
			continue
		var ok := m.id == a.id
		if not ok:
			var near: Unit = null
			var near_d := INF
			for o in units:
				if not o.alive or o.side != m.side or o.id == m.id:
					continue
				var d := edge_dist(m, o)
				if d < near_d or (d == near_d and near != null and o.id < near.id):
					near = o
					near_d = d
			ok = near != null and near.id == a.id and near_d <= m.arc_passive.range
		if ok:
			best = maxi(best, m.arc_passive.max_boost_pm * m.hardening_pm / m.passive.max_pm)
	return best


## Zusätzlicher Schaden durch Überhitzung in Promille (0 = noch nicht).
func overheat_pm() -> int:
	return 0 if ms < overheat_ms else (ms - overheat_ms) * OVERHEAT_PM_PER_S / 1000


func _damage_boost_pm(h: Hit, now: int) -> int:
	var boost := h.boost_pm
	var a := h.attacker
	var t := h.target
	if a.passive_kind == &"bloodrush":
		boost += a.passive.max_damage_pm * a.missing_hp_pm() / 1000
	boost += _heat_pm(a, t, now)
	if h.el == E_FIRE and h.load > 0 and t.burnout_until_ms >= 0:
		boost += BURNOUT_FIRE_BOOST_PM if not matchups else CH_FIRE_BOOST_PM * ElementData.eff_pm(E_FIRE, t.faction) / 1000
	var bind := 0
	for w in units:
		if w.alive and w.side == a.side and w.passive_kind == &"binding" and w.bind_partner_id == a.id and t.target_id == w.id:
			bind = maxi(bind, by_power(w, w.passive.boost_pm))
	boost += bind
	if not h.energy:
		boost += _load_sharing_pm(a)
		if a.arc_kind == &"hedge_sniper":
			boost += _hedge_stacks(a, now) * a.arc_passive.kinetic_pm
	boost += t.vuln_stacks * VULN_PM_PER_STACK
	if a.side == edge_side and now < edge_until_ms:
		boost += edge_pm
	if formation[a.side] == &"pincer" and t.arc_class != &"frontliner" and (a.slot_role == &"flank_l" or a.slot_role == &"flank_r"):
		boost += PINCER_PREY_PM
	match tactic[a.side]:
		&"instinct":
			boost += INSTINCT_POWER_PM
		&"hunt":
			if t.arc_class != &"frontliner":
				boost += HUNT_PREY_PM
		&"guard":
			if a.id == ward_id[a.side]:
				boost += GUARD_WARD_PM
			elif t.target_id == ward_id[a.side]:
				boost += GUARD_AVENGE_PM
	boost += overheat_pm()
	if not a.perks.is_empty():
		var p := a.perks
		if p.has("execute_pm") and t.integrity_pm() < 350:
			boost += p.execute_pm
		if p.has("opener_pm") and t.integrity_pm() > 800:
			boost += p.opener_pm
		if p.has("hunter_pm") and t.arc_class != &"frontliner":
			boost += p.hunter_pm
		if p.has("breaker_pm") and t.arc_class == &"frontliner":
			boost += p.breaker_pm
		if p.has("vs_status_pm") and _has_status(t, now):
			boost += p.vs_status_pm
	return boost


## Schritte 2 bis 4 der Schadensformel. Liefert (Schild-Punkte, Lebens-Punkte).
static func _deal_raw(t: Unit, raw: int, energy: bool, pen: int, sb: int, armor: int, gate: int, dr: int) -> Vector2i:
	var r := raw * (1000 - dr) / 1000
	var arm := mini(CAP_ARMOR, maxi(0, armor - pen))
	var g := maxi(0, gate - sb)
	var f_s := 1000 - g * 10 if energy else 800
	var f_l := 800 if energy else 1000 - arm * 10
	var hp_part := 0
	var want := r * f_s / 1000
	var breaks := want > t.sp
	if breaks:
		var used := t.sp * 1000 / f_s if f_s > 0 else r
		hp_part = (r - used) * f_l / 1000
	var sp_loss := t.sp if breaks else (want / 1000) * 1000
	var hp_loss := (hp_part / 1000) * 1000
	if sp_loss + hp_loss < 1000:
		if t.sp >= 1000:
			sp_loss = 1000
		else:
			hp_loss = 1000
	t.sp -= sp_loss
	t.hp -= hp_loss
	return Vector2i(sp_loss / 1000, hp_loss / 1000)


func _shield_wall_for(t: Unit) -> Unit:
	var best: Unit = null
	for w in units:
		if not w.alive or w.hp <= 0 or w.side != t.side or w.id == t.id or w.passive_kind != &"shield_wall":
			continue
		if dist(w.x, w.y, t.x, t.y) > w.passive.radius + w.radius + t.radius:
			continue
		if best == null or w.passive.share_pm > best.passive.share_pm:
			best = w
	return best


func _root_net_for(t: Unit, now: int) -> Unit:
	for w in units:
		if w.arc_kind != &"root_net" or not w.alive or w.hp <= 0 or w.side != t.side or w.id == t.id or w.root_mode == &"" or w.rooted_until_ms <= now:
			continue
		if dist(w.x, w.y, t.x, t.y) <= w.arc_passive.radius + w.radius + t.radius:
			return w
	return null


static func _armor_of(u: Unit, now: int) -> int:
	if u.broken_until_ms > now:
		return 0
	return maxi(0, u.armor - u.corrosion_stacks * CORROSION_PER_STACK)


func _apply_hits(now: int) -> void:
	if _hits.is_empty():
		return
	# Abwehr vom Schrittbeginn: [Panzerung, Shieldgate, Schadensreduktion] je Einheit
	var snap := {}
	for u in units:
		if not u.alive:
			continue
		var dr := u.hardening_pm + buff_sum(u, &"damage_reduction")
		if u.perks.has("last_stand_pm") and u.integrity_pm() < 400:
			dr += u.perks.last_stand_pm
		dr += _plan_dr(u)
		snap[u.id] = [_armor_of(u, now), mini(CAP_SHIELDGATE, buff_sum(u, &"shieldgate")), mini(CAP_DR_PM, dr)]
	for h in _hits:
		if not h.basic:
			continue
		var net := _root_net_for(h.target, now)
		if net != null:
			events.append({t = &"redirect", ms = now, from = h.target.id, to = net.id, amount = 0})
			h.target = net
	var boosts: Array[int] = []
	for h in _hits:
		boosts.append(_damage_boost_pm(h, now))
	for i in _hits.size():
		var h := _hits[i]
		var t := h.target
		if not snap.has(t.id) or h.damage <= 0:
			continue
		var a := h.attacker
		var d: Array = snap[t.id]
		var pow_a := power_of(a)
		var base := h.damage * a.dmg_pm / 1000
		var raw := base * pow_a * (1000 + boosts[i] + h.perfect_pm) / 1000
		var raw_np := base * pow_a * (1000 + boosts[i]) / 1000
		if damage_pm != 1000:
			raw = raw * damage_pm / 1000
			raw_np = raw_np * damage_pm / 1000
		h.raw_np = maxi(0, raw_np)
		raw = maxi(0, raw)
		var wall := _shield_wall_for(t)
		if wall != null:
			var moved := raw * int(wall.passive.share_pm) / 1000
			raw -= moved
			if moved > 0 and snap.has(wall.id):
				var wd: Array = snap[wall.id]
				var r := _deal_raw(wall, moved, h.energy, h.penetration, h.shieldbreaker, wd[0], wd[1], wd[2])
				wall.last_damage_ms = now
				wall.damage_taken += r.x + r.y
				a.damage_dealt += r.x + r.y
				_touch(wall, a, now, r.x + r.y)
				_store_root(wall, a, r.x + r.y)
				events.append({t = &"redirect", ms = now, from = t.id, to = wall.id, amount = r.x + r.y})
		var res := _deal_raw(t, raw, h.energy, h.penetration, h.shieldbreaker, d[0], d[1], d[2])
		var total := res.x + res.y
		t.last_damage_ms = now
		t.damage_taken += total
		a.damage_dealt += total
		_touch(t, a, now, total)
		_store_root(t, a, total)
		events.append({t = &"hit", ms = now, attacker = a.id, target = t.id, shield = res.x, hp = res.y, perfect = h.perfect_pm > 0, basic = h.basic, el = h.el if h.load > 0 else -1, energy = h.energy})
		if a.perks.has("lifesteal_pm") and a.alive:
			_heal(a, a, total * int(a.perks.lifesteal_pm) / 1000, now)
		if a.perks.has("leech_status_pm") and a.alive and _has_status(t, now):
			_heal(a, a, total * int(a.perks.leech_status_pm) / 1000, now)
		if t.perks.has("thorns_pm") and a.melee and h.basic and a.alive:
			_status_damage(now, a, total * int(t.perks.thorns_pm), t, &"reflect")


func _store_root(t: Unit, a: Unit, points: int) -> void:
	if t.root_mode == &"" or points <= 0:
		return
	t.root_stored += points * 1000
	if a != null and a.side != t.side:
		t.root_by[a.id] = t.root_by.get(a.id, 0) + points * 1000


# ---------- Zustände anlegen ----------

func _apply_vuln(t: Unit, a: Unit, n: int, now: int, until: int) -> void:
	if t.vuln_stacks == 0:
		t.vuln_until_ms = until
		t.vuln_sup_stacks = 0
		t.vuln_sup_owner = -1
	t.vuln_stacks = mini(VULN_MAX, t.vuln_stacks + n)
	t.vuln_until_ms = maxi(t.vuln_until_ms, until)
	if a.passive_kind == &"aftermath":
		t.vuln_sup_stacks = mini(t.vuln_stacks, t.vuln_sup_stacks + n)
		t.vuln_sup_owner = a.id


func _apply_repair_lock(t: Unit, a: Unit, dur: int, now: int) -> void:
	if t.lock_until_ms < now + dur:
		t.lock_until_ms = now + dur
		t.lock_owner = a.id


func _apply_emp(t: Unit, a: Unit, now: int, dur := EMP_MS, drain := true) -> void:
	if drain:
		var had := t.sp
		t.sp = maxi(0, t.sp - maxi(t.max_sp * EMP_LOSS_PM / 1000, EMP_LOSS_MIN) * 1000)
		t.last_damage_ms = now
		if a.perks.has("shield_steal_pm"):
			var weak: Unit = null
			for al in units:
				if al.alive and al.side == a.side and not _emp_active(al, now) and not _repair_blocked(al, now) and (weak == null or al.integrity_pm() < weak.integrity_pm()):
					weak = al
			if weak != null:
				_shield_event(a, weak, (had - t.sp) / 1000 * int(a.perks.shield_steal_pm) / 1000, now)
	t.emp_until_ms = now + dur
	t.emp_owner = a.id


func _apply_corrosion(t: Unit, n: int, now: int) -> void:
	t.corrosion_stacks = mini(CORROSION_MAX, t.corrosion_stacks + n)
	t.corrosion_last_ms = now
	if t.broken_until_ms <= now and t.armor - t.corrosion_stacks * CORROSION_PER_STACK <= 0:
		t.broken_until_ms = now + BROKEN_MS
		t.broken_from_corrosion = true
		events.append({t = &"broken", ms = now, target = t.id})


## Ladung nach Material: anfällig lädt schneller, zäh langsamer.
func _load_vs(t: Unit, el: int, amount: int) -> int:
	if not matchups or el < 0:
		return amount
	return amount * ElementData.eff_pm(el, t.faction) / 1000


func _proc(t: Unit, a: Unit, el: int, now: int) -> void:
	a.element_procs += 1
	var eff := ElementData.eff_pm(el, t.faction) if matchups else 1000
	events.append({t = &"element", ms = now, target = t.id, owner = a.id, element = ElementData.KEYS[el], eff = signi(eff - 1000)})


func _add_electro(t: Unit, owner: Unit, amount: int, now: int) -> void:
	if amount <= 0 or not t.alive:
		return
	t.buildup[E_ELECTRO] += amount
	t.buildup_last_ms[E_ELECTRO] = now
	while t.buildup[E_ELECTRO] >= 100:
		t.buildup[E_ELECTRO] -= 100
		t.overload_stacks += 1
		t.overload_until_ms = now + OVERLOAD_STACK_MS
		t.overload_owner = owner.id
		_proc(t, owner, E_ELECTRO, now)


func _apply_chaos(t: Unit, a: Unit, now: int) -> void:
	_proc(t, a, E_CHAOS, now)
	match t.chaos_step % 4:
		0: _apply_vuln(t, a, CHAOS_VULN, now, now + CHAOS_VULN_MS)
		1: _apply_corrosion(t, CHAOS_CORROSION, now)
		2: _apply_repair_lock(t, a, CHAOS_LOCK_MS, now)
		3: t.pulse_hold_until_ms = maxi(t.pulse_hold_until_ms, now + CHAOS_HOLD_MS)
	t.chaos_step += 1


func _apply_hit_effects(now: int) -> void:
	for h in _hits:
		var a := h.attacker
		var t := h.target
		if a.pulse_kind == &"combat":
			_add_pulse(a, a.weapon.pulse.per_hit_dealt * 1000, now)
		if t.hp <= 0:
			continue
		if t.pulse_kind == &"combat":
			_add_pulse(t, t.weapon.pulse.per_hit_taken * 1000, now)
		if t.passive_kind == &"hardening":
			t.hardening_pm = mini(t.passive.max_pm, t.hardening_pm + t.passive.per_hit_pm)
			t.hardening_last_hit_ms = now
		if h.el >= 0 and h.load > 0:
			var amount := h.load
			if a.arc_kind == &"ember_core" and (h.el == E_FIRE or matchups) and _heat_pm(a, t, now) >= a.passive.max_pm:
				amount = amount * int(a.arc_passive.multiplier_pm) / 1000
			if a.perks.has("buildup_pm"):
				amount = amount * (1000 + int(a.perks.buildup_pm)) / 1000
			amount = _load_vs(t, h.el, amount)
			match h.el:
				E_FIRE:
					t.buildup[E_FIRE] += amount
					t.buildup_last_ms[E_FIRE] = now
					while t.buildup[E_FIRE] >= 100:
						t.buildup[E_FIRE] -= 100
						var base := t.burnout_until_ms if t.burnout_until_ms > now else now
						if t.burnout_until_ms < 0:
							t.burnout_next_ms = now + BURNOUT_TICK_MS
						t.burnout_until_ms = mini(now + BURNOUT_MAX_MS, base + BURNOUT_ADD_MS)
						t.burnout_owner = a.id
						_proc(t, a, E_FIRE, now)
				E_TERRA when quake_stacks == 1:
					# Wie bei den anderen Elementen: voll = Wirkung. Steht das Ziel nach einem Beben noch fest, wartet die volle Ladung.
					t.buildup[E_TERRA] = mini(100, t.buildup[E_TERRA] + amount)
					t.buildup_last_ms[E_TERRA] = now
					if t.buildup[E_TERRA] >= 100 and now >= t.quake_immune_until_ms:
						_proc(t, a, E_TERRA, now)
						_quake(now, t, a)
				E_TERRA:
					if now >= t.quake_immune_until_ms:
						t.buildup[E_TERRA] += amount
						t.buildup_last_ms[E_TERRA] = now
						while t.buildup[E_TERRA] >= 100 and now >= t.quake_immune_until_ms:
							t.buildup[E_TERRA] -= 100
							t.terra_stacks += 1
							t.terra_until_ms = now + TERRA_STACK_MS
							if t.terra_stacks >= TERRA_STACKS_FOR_QUAKE:
								_proc(t, a, E_TERRA, now)
								_quake(now, t, a)
				E_ELECTRO:
					_add_electro(t, a, amount, now)
				E_CHAOS:
					t.buildup[E_CHAOS] += amount
					t.buildup_last_ms[E_CHAOS] = now
					while t.buildup[E_CHAOS] >= 100:
						t.buildup[E_CHAOS] -= 100
						_apply_chaos(t, a, now)
		var fx := h.fx
		if h.basic and not a.perks.is_empty():
			var p := a.perks
			if p.has("corrode_hit"):
				_apply_corrosion(t, p.corrode_hit, now)
			if p.has("vuln_every") and a.attack_count % int(p.vuln_every) == 0:
				_apply_vuln(t, a, 1, now, now + VULN_MS)
			if p.has("slow_hit_pm"):
				add_buff(t, &"perk_slow_a", &"attack_speed", -int(p.slow_hit_pm), now + 2000)
				add_buff(t, &"perk_slow_m", &"move_speed", -int(p.slow_hit_pm), now + 2000)
			if p.has("lock_hit_ms"):
				_apply_repair_lock(t, a, p.lock_hit_ms, now)
			if p.has("leak_every") and a.attack_count % int(p.leak_every) == 0:
				_apply_leak(t, a, h.raw_np, now)
		if fx.is_empty():
			continue
		if fx.get("taunt_ms", 0) > 0:
			_apply_taunt(t, a, fx.taunt_ms, now)
		if fx.get("vuln", 0) > 0:
			_apply_vuln(t, a, fx.vuln, now, now + VULN_MS)
		if fx.get("repair_lock_ms", 0) > 0:
			_apply_repair_lock(t, a, fx.repair_lock_ms, now)
		if fx.get("emp", false):
			_apply_emp(t, a, now)
		if fx.get("hold", false):
			_apply_hold(a, t, now)
		if fx.get("corrosion", 0) > 0:
			_apply_corrosion(t, fx.corrosion, now)
		if fx.get("pulse_take_pm", 0) > 0:
			_take_pulse(t, fx.pulse_take_pm)
		if fx.get("leakage", false):
			_apply_leak(t, a, h.raw_np, now)
		if fx.get("purge", false) and not t.buffs.is_empty():
			var count := t.buffs.size()
			t.buffs.clear()
			events.append({t = &"purge", ms = now, source = a.id, target = t.id, count = count})


## Öl verlieren: der halbe Rohschaden noch einmal, über LEAKAGE_MS verteilt
func _apply_leak(t: Unit, a: Unit, raw: int, now: int) -> void:
	if raw <= 0:
		return
	if t.leakage_until_ms < 0:
		t.leakage_pool = 0
		t.leakage_next_ms = now + LEAKAGE_TICK_MS
	t.leakage_pool += raw * LEAKAGE_SHARE_PM / 1000
	t.leakage_until_ms = now + LEAKAGE_MS
	t.leakage_owner = a.id


func _quake(now: int, t: Unit, src: Unit) -> void:
	t.terra_stacks = 0
	t.buildup[E_TERRA] = 0
	t.quake_immune_until_ms = now + (QUAKE_GUARD_MS if quake_stacks == 1 else TERRA_IMMUNE_MS)
	var q := TERRA_QUAKE_PM if not matchups else CH_QUAKE_PM * ElementData.eff_pm(E_TERRA, t.faction) / 1000
	_status_damage(now, t, t.max_hp * q, src, &"quake", true)
	_stagger(now, t)
	var d := dist(src.x, src.y, t.x, t.y)
	if d > 0 and t.hp > 0:
		_displace(t, int(((t.x - src.x) * TERRA_PUSH) / d), int(((t.y - src.y) * TERRA_PUSH) / d), now)


func _stagger(now: int, t: Unit) -> void:
	t.windup_end_ms = -1
	t.channel_end_ms = -1
	t.burst_ids.clear()
	t.attack_progress = 0
	t.pounce_target = -1
	t.ability_pause_until_ms = 0
	if t.ability_anim_until_ms > now:
		t.ability_anim_until_ms = now
	events.append({t = &"stagger", ms = now, target = t.id})


# ---------- Zustände, Kernschmelze ----------

func _status_damage(now: int, t: Unit, amount_milli: int, src: Unit, kind: StringName, pierce := false) -> void:
	var rest := amount_milli if damage_pm == 1000 else amount_milli * damage_pm / 1000
	if src != null and src.perks.has("status_pm"):
		rest = rest * (1000 + int(src.perks.status_pm)) / 1000
	if t.vuln_stacks > 0:
		rest = rest * (1000 + t.vuln_stacks * VULN_PM_PER_STACK) / 1000
	if now >= overheat_ms:
		rest = rest * (1000 + overheat_pm()) / 1000
	var s := 0 if pierce else mini(t.sp, rest)
	t.sp -= s
	rest -= s
	t.hp -= rest
	t.last_damage_ms = now
	var pts := (s + rest) / 1000
	t.damage_taken += pts
	if src != null:
		src.status_dealt += pts
		src.damage_dealt += pts
		_touch(t, src, now, pts)
	_store_root(t, null, pts)
	events.append({t = &"status", ms = now, target = t.id, amount = pts, kind = kind})


func _phase_statuses(now: int) -> void:
	for u in units:
		if not u.alive:
			continue
		if u.passive_kind == &"hardening" and u.hardening_pm > 0 and now - u.hardening_last_hit_ms >= u.passive.decay_ms:
			u.hardening_pm = 0
		for e in 4:
			if u.buildup[e] > 0 and now - u.buildup_last_ms[e] >= charge_hold_ms:
				u.buildup[e] = maxi(0, u.buildup[e] - 10)
		if u.terra_stacks > 0 and now >= u.terra_until_ms:
			u.terra_stacks = 0
		if u.overload_stacks > 0 and now >= u.overload_until_ms:
			u.overload_stacks = 0
		if u.burnout_until_ms >= 0:
			while u.burnout_next_ms <= now and u.burnout_next_ms <= u.burnout_until_ms:
				var tick := BURNOUT_TICK_DAMAGE * 1000
				if matchups:
					# Feste kleine Zahl wäre gegen Dicke wirkungslos: mit Material und einem Anteil am Leben (PH)
					tick = (CH_BURN_FLAT * 1000 + u.max_hp * CH_BURN_HP_PM) * ElementData.eff_pm(E_FIRE, u.faction) / 1000
				_status_damage(now, u, tick, units[u.burnout_owner], &"burnout")
				u.burnout_next_ms += BURNOUT_TICK_MS
			if u.burnout_until_ms <= now:
				u.burnout_until_ms = -1
		if u.leakage_until_ms >= 0:
			while u.leakage_next_ms <= now and u.leakage_pool > 0:
				var left := maxi(1, (u.leakage_until_ms - u.leakage_next_ms) / LEAKAGE_TICK_MS + 1)
				var amount := u.leakage_pool / left
				u.leakage_pool -= amount
				if amount > 0:
					_status_damage(now, u, amount, units[u.leakage_owner], &"leakage")
				u.leakage_next_ms += LEAKAGE_TICK_MS
			if u.leakage_until_ms <= now or u.leakage_pool <= 0:
				u.leakage_until_ms = -1
		if u.broken_from_corrosion and u.broken_until_ms <= now:
			u.broken_from_corrosion = false
			u.corrosion_stacks = 0
		if u.corrosion_stacks > 0 and u.broken_until_ms <= now and now - u.corrosion_last_ms >= CORROSION_DECAY_MS:
			u.corrosion_stacks = 0
		if u.vuln_stacks > 0 and u.vuln_until_ms <= now:
			if u.vuln_sup_stacks > 0:
				_spawn_bud(u.vuln_sup_owner, u.x, u.y, now)
			u.vuln_stacks = 0
		if u.emp_until_ms >= 0 and u.emp_until_ms <= now:
			_spawn_bud(u.emp_owner, u.x, u.y, now)
			u.emp_until_ms = -1
		if u.lock_until_ms >= 0 and u.lock_until_ms <= now:
			_spawn_bud(u.lock_owner, u.x, u.y, now)
			u.lock_until_ms = -1
		if now >= meltdown_start_ms:
			var rate := 10 + 2 * ((now - meltdown_start_ms) / 1000)
			var vm := 1000 + u.vuln_stacks * VULN_PM_PER_STACK
			var hp_loss := (u.max_hp * rate * TICK_MS / 1000) * vm / 1000
			u.sp = maxi(0, u.sp - (u.max_sp * rate * TICK_MS / 1000) * vm / 1000)
			u.hp -= hp_loss
			u.last_damage_ms = now
			if hp_loss > 0:
				events.append({t = &"status", ms = now, target = u.id, amount = hp_loss / 1000, kind = &"meltdown"})
	# Überladung: Kettenblitz verbraucht bis zu 5 Stapel
	var sources: Array[Unit] = []
	for u in units:
		if u.alive and u.hp > 0 and u.overload_stacks > 0 and now >= u.overload_next_ms:
			sources.append(u)
	var loads: Array = []
	for src in sources:
		var owner := units[src.overload_owner]
		var n := mini(OVERLOAD_MAX_CONSUME, src.overload_stacks)
		src.overload_stacks -= n
		src.overload_next_ms = now + OVERLOAD_COOLDOWN_MS
		var chain := _chain_from(owner.side, src, OVERLOAD_JUMPS, OVERLOAD_JUMP_RANGE, src.x, src.y)
		var ids: Array[int] = []
		for e in chain:
			ids.append(e.id)
			if not e.alive or e.hp <= 0:
				continue
			var dmg_e := e.max_hp * n * (CH_OVERLOAD_PM if matchups else OVERLOAD_PM_PER_STACK)
			if matchups:
				dmg_e = dmg_e * ElementData.eff_pm(E_ELECTRO, e.faction) / 1000
			_status_damage(now, e, dmg_e, owner, &"overload")
			if e.id != src.id:
				loads.append([e, owner])
		events.append({t = &"bolt", ms = now, owner = owner.id, targets = ids})
	for l in loads:
		if l[0].hp > 0:
			_add_electro(l[0], l[1], OVERLOAD_CHAIN_BUILDUP, now)


# ---------- Reparatur und Schild ----------

func _phase_support(now: int) -> void:
	if not zones.is_empty():
		for z in zones:
			while z.next_ms <= now and z.next_ms <= z.until_ms:
				for al in units:
					if al.alive and al.hp > 0 and al.side == z.side and dist(z.x, z.y, al.x, al.y) <= z.radius + al.radius:
						_heal(units[z.owner], al, z.amount, now)
						if units[z.owner].perks.has("bed_guard_pm"):
							add_buff(al, &"perk_bed", &"damage_reduction", units[z.owner].perks.bed_guard_pm, now + z.tick_ms + 200)
				z.next_ms += z.tick_ms
		var rest: Array[Dictionary] = []
		for z in zones:
			if z.until_ms > now:
				rest.append(z)
		zones = rest
	for u in units:
		if not u.alive or u.hp <= 0:
			continue
		if u.arc_kind == &"pulse_charge":
			u.periodic_ms -= TICK_MS
			if u.periodic_ms <= 0:
				u.periodic_ms += u.arc_passive.interval_ms
				_charge_pulses(u, now)
		if u.sp < u.max_sp * 1000 and not _emp_active(u, now) and now - u.last_damage_ms >= REGEN_DELAY_CONST / u.recovery:
			u.sp = mini(u.max_sp * 1000, u.sp + u.max_sp * REGEN_RATE_PM * u.recovery * TICK_MS / 100000)
		if u.perks.has("regen_pm") and not _repair_blocked(u, now) and u.hp < u.max_hp * 1000:
			u.hp = mini(u.max_hp * 1000, u.hp + u.max_hp * int(u.perks.regen_pm) * TICK_MS / 1000)


func _phase_deaths(now: int) -> void:
	for u in units:
		if not u.alive or u.hp > 0:
			continue
		if u.perks.has("second_wind_pm") and not u.second_wind_used:
			u.second_wind_used = true
			u.hp = u.max_hp * int(u.perks.second_wind_pm)
			u.burnout_until_ms = -1
			u.leakage_until_ms = -1
			u.vuln_stacks = 0
			u.lock_until_ms = -1
			events.append({t = &"second_wind", ms = now, unit = u.id})
			continue
		u.alive = false
		u.hp = 0
		u.windup_end_ms = -1
		u.channel_end_ms = -1
		u.burst_ids.clear()
		u.died_ms = now
		events.append({t = &"death", ms = now, unit = u.id})
		_series_spare_parts(u, now)
		var killers := {}
		for h in _hits:
			if h.target.id == u.id:
				killers[h.attacker.id] = true
		for k in killers:
			units[k].kills += 1
		var need := (u.max_hp + u.max_sp) * ASSIST_SHARE_PM / 1000
		var ids := killers.duplicate()
		for id in u.contrib:
			if now - u.contrib[id][0] <= ASSIST_WINDOW_MS or u.contrib[id][1] >= need:
				ids[id] = true
		var sorted: Array = ids.keys()
		sorted.sort()
		for id in sorted:
			var k := units[id]
			if not k.alive or k.hp <= 0:
				continue
			if k.weapon.kill_assist_repair > 0:
				_heal(k, k, by_power(k, k.weapon.kill_assist_repair), now)
			if k.perks.has("kill_heal_pm"):
				_heal(k, k, k.max_hp * int(k.perks.kill_heal_pm) / 1000, now)
			if k.perks.has("kill_pulse") and not k.ability_ready:
				k.pulse = 0
				k.ability_ready = true
				k.ability_ready_since_ms = now
			if k.perks.has("kill_speed_pm"):
				add_buff(k, &"perk_kill", &"attack_speed", k.perks.kill_speed_pm, now + 5000)
				add_buff(k, &"perk_kill_m", &"move_speed", k.perks.kill_speed_pm, now + 5000)
		_aftermath(u, now)


func _series_spare_parts(dead: Unit, now: int) -> void:
	if dead.faction != &"factory10" or dead.is_drone or Traits.stage_of(traits[dead.side], &"factory10") < 3:
		return
	var ids: Array[int] = []
	var total := 0
	for u in units:
		if u == dead or u.side != dead.side or not u.alive or u.faction != &"factory10" or u.is_drone:
			continue
		var got := _repair(u, u.max_hp * Traits.SERIES_SPARE_PM / 1000, now)
		if got > 0:
			ids.append(u.id)
			total += got
			events.append({t = &"repair", ms = now, source = dead.id, target = u.id, amount = got})
	if not ids.is_empty():
		events.append({t = &"trait", ms = now, side = dead.side, faction = &"factory10", targets = ids, amount = total})


## Nachwirkung: Schwächungen von Suppressoren springen vom gefallenen Ziel auf den nächsten Gegner.
func _aftermath(u: Unit, now: int) -> void:
	var jumps: Array = []
	if u.lock_until_ms > now and units[u.lock_owner].passive_kind == &"aftermath":
		jumps.append([&"lock", u.lock_owner, u.lock_until_ms, 0])
	if u.emp_until_ms > now and units[u.emp_owner].passive_kind == &"aftermath":
		jumps.append([&"emp", u.emp_owner, u.emp_until_ms, 0])
	if u.vuln_stacks > 0 and u.vuln_sup_stacks > 0 and u.vuln_until_ms > now:
		jumps.append([&"vuln", u.vuln_sup_owner, u.vuln_until_ms, u.vuln_sup_stacks])
	if jumps.is_empty():
		return
	var next: Unit = null
	var next_d := INF
	for o in units:
		if not o.alive or o.hp <= 0 or o.side != u.side or o.id == u.id:
			continue
		var d := dist(u.x, u.y, o.x, o.y)
		if d < next_d or (d == next_d and next != null and o.id < next.id):
			next = o
			next_d = d
	for j in jumps:
		var owner := units[j[1]]
		_spawn_bud(j[1], u.x, u.y, now)
		if next == null or owner.passive_kind != &"aftermath":
			continue
		var dur: int = (j[2] - now) * int(owner.passive.remaining_pm) / 1000
		if dur <= 0:
			continue
		match j[0]:
			&"lock": _apply_repair_lock(next, owner, dur, now)
			&"emp": _apply_emp(next, owner, now, dur, false)
			_: _apply_vuln(next, owner, j[3], now, now + dur)
		_touch(next, owner, now)
		events.append({t = &"jump", ms = now, from = u.id, to = next.id, owner = owner.id})

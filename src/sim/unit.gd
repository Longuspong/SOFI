class_name Unit
extends RefCounted
## Eine Einheit im Kampf (ARC oder Drohne). Reiner Zustand, die Regeln stehen in Battle.
## Leben und Schild in Milli-Punkten, Längen in Milli-Feldern, Zeiten in ms.

var id: int
var side: int
var def: Dictionary
var faction: StringName
var weapon: Dictionary
var ability: Dictionary
var passive: Dictionary
var passive_kind: StringName
var arc_passive: Dictionary
var arc_kind: StringName
var perks: Dictionary
var arc_class: StringName
var movement: StringName
var is_drone: bool
## Beliebige Angaben des Aufrufers (z. B. Kennung des eigenen ARCs im Spielstand).
var tag: Variant = null
var level: int = 1

# Werte
var power: int
var armor: int
var recovery: int
var speed: int
var radius: int
var w_range: int
var melee: bool
var pulse_kind: StringName
var pulse_max: int

# Lage
var x: int
var y: int
var max_hp: int
var max_sp: int
var hp: int
var sp: int
var alive: bool = true
## Gefangen: mit der Kapsel vom Feld.
var captured: bool = false
## In einer Kapsel, bis capsule_end_ms (-1 = keine).
var capsule_end_ms: int = -1
var capsule_success: bool = false
var reserve_wave: int = 0

# Ziel und Angriff
var target_id: int = -1
var attack_progress: int = 0
var windup_end_ms: int = -1
var windup_target: int = -1
var windup_heal: bool = false
var channel_end_ms: int = -1
var channel_next_ms: int = 0
var channel_dx: float = 0
var channel_dy: float = 0
var burst_ids: Array[int] = []
var burst_next_ms: int = 0
var burst_gap_ms: int = 0
var attack_count: int = 0

# Fähigkeit
var pulse: int = 0
var pulse_after_cast: int = 0
var ability_anim_until_ms: int = 0
var ability_ready: bool = false
var ability_ready_since_ms: int = 0
var ability_pause_until_ms: int = 0
var ability_casts: int = 0
var echo_at_ms: int = -1
var next_attack_perfect: bool = false
var last_shot_target_id: int = -1

# Zustände
var last_damage_ms: int = -1000000
## Buffs: {key, stat, value, until_ms}
var buffs: Array[Dictionary] = []
var aura_attack_speed_pm: int = 0
var hardening_pm: int = 0
var hardening_last_hit_ms: int = 0
var taunt_by: int = -1
var taunt_until_ms: int = 0
var taunt_immune_until_ms: int = 0
## Elementladung je Element (Reihenfolge Battle.E_*), Auslösung bei 100.
var buildup: PackedInt32Array = PackedInt32Array([0, 0, 0, 0])
var buildup_last_ms: PackedInt32Array = PackedInt32Array([0, 0, 0, 0])
var burnout_until_ms: int = -1
var burnout_next_ms: int = 0
var burnout_owner: int = -1
var terra_stacks: int = 0
var terra_until_ms: int = 0
var quake_immune_until_ms: int = 0
var overload_stacks: int = 0
var overload_until_ms: int = 0
var overload_owner: int = -1
var overload_next_ms: int = 0
var chaos_step: int = 0
var vuln_stacks: int = 0
var vuln_until_ms: int = 0
var vuln_sup_stacks: int = 0
var vuln_sup_owner: int = -1
var corrosion_stacks: int = 0
var corrosion_last_ms: int = 0
var broken_until_ms: int = 0
var broken_from_corrosion: bool = false
var leakage_pool: int = 0
var leakage_until_ms: int = -1
var leakage_next_ms: int = 0
var leakage_owner: int = -1
var emp_until_ms: int = -1
var emp_owner: int = -1
var lock_until_ms: int = -1
var lock_owner: int = -1
var pulse_hold_until_ms: int = 0
var periodic_ms: int = 0
var rooted_until_ms: int = 0
## Wurzeln: "" = nicht verwurzelt, sonst store/reflect.
var root_mode: StringName = &""
var root_share_pm: int = 0
var root_stored: int = 0
var root_by: Dictionary = {}
var heat_target_id: int = -1
var heat_start_ms: int = 0
var bind_partner_id: int = -1
var pounce_target: int = -1
var pounce_until_ms: int = 0
var stun_until_ms: int = 0
var dmg_pm: int = 1000
var still_since_ms: int = 0
## Auf welcher Seite jemand gerade umgangen wird (1 = links herum, -1 = rechts herum), und bis wann das gilt
var detour_side: int = 1
var detour_until_ms: int = 0
## Drehangriff-Serie je Ziel: id -> [Stapel, letzter Treffer ms]
var series: Dictionary = {}
var last_repaired_ms: int = -1
## Beteiligung je Angreifer: id -> [letzter Treffer ms, Schaden]
var contrib: Dictionary = {}
var closing: bool = false
var second_wind_used: bool = false
var regen_rest: int = 0

# Aufstellung (Plan)
## Rolle in der Aufstellung: front, back, tip, flank_l, flank_r oder leer.
var slot_role: StringName = &""
## Wegpunkt der Zange; erreicht = false schaltet ihn ab.
var way_active: bool = false
var way_x: int = 0
var way_y: int = 0

# Strahl: der Platz, von dem aus mehr Gegner in einer Linie stehen
var spot_active: bool = false
var spot_x: int = 0
var spot_y: int = 0
var spot_next_ms: int = 0

# Auswertung
var repair_done: int = 0
var shield_given: int = 0
var damage_dealt: int = 0
var status_dealt: int = 0
var damage_taken: int = 0
var element_procs: int = 0
var kills: int = 0
var died_ms: int = -1


func integrity_pm() -> int:
	return mini(1000, (hp + sp) / maxi(1, max_hp + max_sp))


func hp_pm() -> int:
	return hp / max_hp


func missing_hp_pm() -> int:
	return 1000 - (hp * 1000) / (max_hp * 1000)

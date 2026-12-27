class_name Updater
extends Node
## Neue Fassung holen, ohne die App zu verlassen (Nutzer, 27.12.2026: „aktualisieren Button, über git Releases“).
## Fragt die letzte Veröffentlichung auf GitHub ab, lädt die APK und übergibt sie dem Android-Installer.
## Über den Spieler wird nichts gesendet, nur die Anfrage selbst. Im Browser gibt es das nicht: Dort reicht neu laden.

signal changed

const LATEST := "https://api.github.com/repos/Longuspong/SOFI/releases/latest"
const PAGE := "https://github.com/Longuspong/SOFI/releases/latest"
const FILE := "user://xarc-update.apk"
## Kommt so lange (s) nichts mehr an, gilt die Verbindung als abgerissen
const STALL := 25.0

enum State {IDLE, CHECKING, CURRENT, NEWER, LOADING, READY, FAILED}

static var it: Updater

var state := State.IDLE
## Die neue Fassung: {version, notes, url, size, digest}
var next := {}
var error := ""
## Nur für Tests: andere Adresse
var source := LATEST
var http: HTTPRequest
var _still := 0.0
var _got := 0


static func usable() -> bool:
	return OS.get_name() == "Android" or force


## Für Bilder und Tests am Rechner
static var force := false


static func version() -> String:
	return ProjectSettings.get_setting("application/config/version", "0")


func _init() -> void:
	it = self


func _ready() -> void:
	set_process(false)
	# Rest der letzten Aktualisierung
	if FileAccess.file_exists(FILE):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(FILE))


## Gibt es etwas Neues? quiet: beim Start im Hintergrund, Fehler bleiben still
func check(quiet := false) -> void:
	if state in [State.CHECKING, State.LOADING]:
		return
	_to(State.CHECKING)
	_fresh_http()
	http.timeout = 15.0
	http.request_completed.connect(func(result: int, code: int, _h: PackedStringArray, body: PackedByteArray) -> void:
		_checked(result, code, body.get_string_from_utf8(), quiet))
	if http.request(source, ["Accept: application/vnd.github+json"]) != OK:
		_fail("Keine Verbindung ins Internet.", quiet)


func _checked(result: int, code: int, text: String, quiet: bool) -> void:
	if result != HTTPRequest.RESULT_SUCCESS:
		_fail("Keine Verbindung ins Internet.", quiet)
	elif code == 404:
		_to(State.CURRENT)   # noch keine Veröffentlichung
	elif code != 200:
		_fail("GitHub antwortet gerade nicht (%d). Versuch es in ein paar Minuten noch einmal." % code, quiet)
	else:
		next = parse(text)
		_to(State.NEWER if not next.is_empty() and newer(next.version, version()) else State.CURRENT)


## Antwort von GitHub lesen. {} = keine App dabei
static func parse(text: String) -> Dictionary:
	var json := JSON.new()
	if json.parse(text) != OK:
		return {}
	var d: Variant = json.data
	if not d is Dictionary or not d.get("assets") is Array:
		return {}
	for a: Variant in d.assets:
		if a is Dictionary and String(a.get("name", "")).ends_with(".apk") and String(a.get("browser_download_url", "")).begins_with("http"):
			var sum: Variant = a.get("digest")
			return {
				version = String(d.get("tag_name", "")).trim_prefix("v"), notes = String(d.get("body") if d.get("body") is String else "").strip_edges(),
				url = String(a.browser_download_url), size = int(a.get("size", 0)),
				digest = String(sum).trim_prefix("sha256:") if sum is String and sum.begins_with("sha256:") else "",
			}
	return {}


## Ist Fassung a neuer als b? „0.10.0“ ist neuer als „0.9.2“
static func newer(a: String, b: String) -> bool:
	var x := a.trim_prefix("v").split(".")
	var y := b.trim_prefix("v").split(".")
	for i in maxi(x.size(), y.size()):
		var p := int(x[i]) if i < x.size() else 0
		var q := int(y[i]) if i < y.size() else 0
		if p != q:
			return p > q
	return false


func download() -> void:
	if state == State.LOADING or next.is_empty():
		return
	_to(State.LOADING)
	_fresh_http()
	http.download_file = FILE
	http.download_chunk_size = 1 << 18
	http.use_threads = OS.get_name() == "Android"
	http.request_completed.connect(func(result: int, code: int, _h: PackedStringArray, _b: PackedByteArray) -> void: _loaded(result, code))
	_still = 0.0
	_got = 0
	set_process(true)
	if http.request(next.url) != OK:
		_fail("Keine Verbindung ins Internet.")


func cancel() -> void:
	if state == State.LOADING:
		http.cancel_request()
		_to(State.NEWER)


## Anteil geladen, 0 bis 1
func progress() -> float:
	return clampf(float(got()) / maxf(1.0, next.get("size", 0)), 0.0, 1.0) if state == State.LOADING else (1.0 if state == State.READY else 0.0)


func got() -> int:
	return http.get_downloaded_bytes() if http else 0


func _process(dt: float) -> void:
	if state != State.LOADING:
		set_process(false)
		return
	_still = 0.0 if got() != _got else _still + dt
	_got = got()
	if _still > STALL:
		http.cancel_request()
		_fail("Die Verbindung ist abgerissen.")


func _loaded(result: int, code: int) -> void:
	if result != HTTPRequest.RESULT_SUCCESS or code != 200:
		_fail("Das Laden hat nicht geklappt (%d)." % (code if code != 200 else result))
	elif not _whole():
		_fail("Die Datei kam unvollständig an.")
	else:
		_to(State.READY)
		install()


## Kam genau die Datei an, die auf GitHub liegt?
func _whole() -> bool:
	var f := FileAccess.open(FILE, FileAccess.READ)
	if f == null or (next.size > 0 and f.get_length() != next.size):
		return false
	f.close()
	return next.digest == "" or FileAccess.get_sha256(FILE) == next.digest


## Android übernimmt: Es fragt nach und tauscht die App aus. Spielstände bleiben, weil die Unterschrift dieselbe ist.
func install() -> void:
	if state != State.READY or OS.get_name() != "Android":
		return
	if OS.shell_open(ProjectSettings.globalize_path(FILE)) != OK:
		_fail("Android konnte die Datei nicht öffnen.")


func _fresh_http() -> void:
	if http:
		http.queue_free()
	http = HTTPRequest.new()
	add_child(http)


func _fail(text: String, quiet := false) -> void:
	error = text
	_to(State.IDLE if quiet else State.FAILED)


func _to(s: State) -> void:
	state = s
	changed.emit()

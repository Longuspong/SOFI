extends RefCounted
## Knopf „Aktualisieren“: Versionen vergleichen, Antwort von GitHub lesen, Datei laden und prüfen.
## Ein kleiner Server im Test spielt GitHub, mit Weiterleitung wie beim echten.

var t: SceneTree
var _server := TCPServer.new()
var _peers: Array = []
var _answers := {}
var _asked: Array[String] = []


func test_versions() -> void:
	for c: Array in [["0.3.0", "0.2.1", true], ["v0.10.0", "0.9.2", true], ["1.0", "0.9.9", true], ["0.3.0", "0.3.0", false], ["0.3", "0.3.0", false], ["0.2.9", "0.3.0", false], ["", "0.1", false]]:
		t.eq(Updater.newer(c[0], c[1]), c[2], "%s neuer als %s" % [c[0], c[1]])


## Android nimmt nur Updates mit höherer Baunummer. Sie folgt darum fest aus der Version: 0.3.0 → 300
func test_build_number_follows_version() -> void:
	var v := Updater.version().split(".")
	var cfg := ConfigFile.new()
	t.eq(cfg.load("res://export_presets.cfg"), OK, "Export-Einstellungen lesbar")
	t.eq(cfg.get_value("preset.0.options", "version/code"), int(v[0]) * 10000 + int(v[1]) * 100 + int(v[2]), "Baunummer passt zu %s" % Updater.version())
	t.ok(cfg.get_value("preset.0.options", "permissions/internet"), "Die App darf ins Internet")
	t.ok("android.permission.REQUEST_INSTALL_PACKAGES" in cfg.get_value("preset.0.options", "permissions/custom_permissions", []), "Die App darf den Installer öffnen")


func test_answer_from_github() -> void:
	var d := Updater.parse(_release("v9.1.0", "http://x/xarc.apk", 5, "sha256:abc"))
	t.eq([d.version, d.url, d.size, d.digest, d.notes], ["9.1.0", "http://x/xarc.apk", 5, "abc", "- Neu"], "Alles gelesen")
	for bad: String in ["", "kaputt", "[]", "{}", '{"assets":[]}', '{"tag_name":"v9","assets":[{"name":"quelle.zip","browser_download_url":"http://x"}]}', '{"tag_name":"v9","body":null,"assets":[{"name":"a.apk"}]}']:
		t.eq(Updater.parse(bad), {}, "„%s“ ist keine Aktualisierung" % bad.left(30))
	t.eq(Updater.parse('{"tag_name":"v9","body":null,"assets":[{"name":"a.apk","browser_download_url":"http://x","digest":null}]}').notes, "", "Ohne Text geht es auch")


## Suchen, laden, prüfen, mit allen Fenstern dazwischen
func test_from_check_to_file() -> void:
	t.eq(_server.listen(0, "127.0.0.1"), OK, "Testserver läuft")
	var root := "http://127.0.0.1:%d" % _server.get_local_port()
	var bytes := PackedByteArray()
	bytes.resize(700000)
	for i in bytes.size():
		bytes[i] = (i * 7 + i / 251) & 255
	var hash := HashingContext.new()
	hash.start(HashingContext.HASH_SHA256)
	hash.update(bytes)
	var sum := hash.finish().hex_encode()
	Updater.force = true
	var u := Updater.new()
	u.source = root + "/latest"
	t.root.add_child(u)
	var home := Control.new()
	home.theme = UI.theme()
	t.root.add_child(home)
	var knob := UpdateBox.button(home)
	home.add_child(knob)
	t.eq(_texts(knob), "Aktualisieren\n", "Der Knopf ist immer da")

	# Noch keine Veröffentlichung, danach dieselbe Version
	_answers = {"/latest": [404, "", "{}".to_utf8_buffer()]}
	await _ask(u)
	t.eq(u.state, Updater.State.CURRENT, "Ohne Veröffentlichung ist alles aktuell")
	_answers["/latest"] = [200, "", _release("v" + Updater.version(), root + "/file", bytes.size(), "sha256:" + sum).to_utf8_buffer()]
	await _ask(u)
	t.eq(u.state, Updater.State.CURRENT, "Dieselbe Version ist nicht neu")
	_answers["/latest"] = [403, "", "{}".to_utf8_buffer()]
	await _ask(u)
	t.ok(u.state == Updater.State.FAILED and u.error.contains("403"), "Fehler von GitHub wird gesagt: %s" % u.error)
	u.check(true)
	await _until(func() -> bool: return u.state != Updater.State.CHECKING)
	t.eq(u.state, Updater.State.IDLE, "Beim Start im Hintergrund bleibt derselbe Fehler still")

	# Neue Version: Fenster öffnen, laden, Datei stimmt
	_answers = {
		"/latest": [200, "", _release("v99.0.0", root + "/file", bytes.size(), "sha256:" + sum).to_utf8_buffer()],
		"/file": [302, root + "/real", PackedByteArray()], "/real": [200, "", bytes]}
	var m := UpdateBox.open(home)
	await _until(func() -> bool: return u.state != Updater.State.CHECKING)
	t.eq(u.state, Updater.State.NEWER, "Neue Version gefunden")
	t.eq(_texts(knob), "Version 99.0.0 laden\n", "Der Knopf sagt es auch")
	t.ok(_texts(m).contains("99.0.0") and _texts(m).contains("Neu"), "Das Fenster nennt Version und Neuerungen")
	_press(m, "Aktualisieren")
	t.eq(u.state, Updater.State.LOADING, "Laden beginnt")
	await _until(func() -> bool: return u.state != Updater.State.LOADING)
	t.eq(u.state, Updater.State.READY, "Geladen %s" % u.error)
	t.ok(_asked.has("/real"), "Der Weiterleitung gefolgt")
	t.eq(FileAccess.get_sha256(Updater.FILE), sum, "Datei ist Byte für Byte gleich")
	t.ok(_texts(m).contains("Installieren"), "Fenster bietet das Installieren an")

	# Falsche oder halbe Datei wird nie installiert
	for bad: Array in [[bytes.slice(0, 1000), "halbe Datei"], [_flip(bytes), "veränderte Datei"]]:
		u.state = Updater.State.NEWER
		_answers["/real"] = [200, "", bad[0]]
		u.download()
		await _until(func() -> bool: return u.state != Updater.State.LOADING)
		t.eq(u.state, Updater.State.FAILED, "%s wird abgelehnt" % bad[1])
	t.ok(_texts(m).contains("Noch einmal") and _texts(m).contains("Im Browser öffnen"), "Danach geht es weiter")
	m.free()
	home.free()
	u.free()
	Updater.it = null
	Updater.force = false
	_server.stop()
	_peers.clear()
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Updater.FILE))


func _ask(u: Updater) -> void:
	u.check()
	await _until(func() -> bool: return u.state != Updater.State.CHECKING)


static func _flip(b: PackedByteArray) -> PackedByteArray:
	var c := b.duplicate()
	c[5000] = c[5000] ^ 1
	return c


static func _release(tag: String, url: String, size: int, digest: String) -> String:
	return JSON.stringify({tag_name = tag, body = "- Neu", assets = [{name = "quelle.zip", browser_download_url = "http://x/zip"}, {name = "xarc.apk", browser_download_url = url, size = size, digest = digest}]})


static func _texts(n: Node) -> String:
	var out := ""
	for c in n.get_children():
		if (c is Label or c is Button or c is RichTextLabel) and c.text != "":
			out += c.text + "\n"
		out += _texts(c)
	return out


func _press(n: Node, text: String) -> bool:
	for c in n.get_children():
		if c is Button and _texts(c).begins_with(text):
			c.pressed.emit()
			return true
		if _press(c, text):
			return true
	return false


## Bilder abwarten und nebenbei den Server bedienen, höchstens 10 Sekunden
func _until(done: Callable) -> void:
	var end := Time.get_ticks_msec() + 10000
	while not done.call() and Time.get_ticks_msec() < end:
		if _server.is_connection_available():
			_peers.append([_server.take_connection(), ""])
		for p: Array in _peers.duplicate():
			var c: StreamPeerTCP = p[0]
			c.poll()
			if c.get_available_bytes() > 0:
				p[1] += c.get_utf8_string(c.get_available_bytes())
			if String(p[1]).contains("\r\n\r\n"):
				var path := String(p[1]).get_slice(" ", 1)
				_asked.append(path)
				var a: Array = _answers.get(path, [404, "", PackedByteArray()])
				var head := "HTTP/1.1 %d X\r\nContent-Length: %d\r\nConnection: close\r\n%s\r\n" % [a[0], a[2].size(), "Location: %s\r\n" % a[1] if a[1] != "" else ""]
				c.put_data(head.to_utf8_buffer())
				c.put_data(a[2])
				p[1] = ""
				_peers.erase(p)
				_keep.append(c)
		await t.process_frame
	t.ok(done.call(), "Antwort kam rechtzeitig")


var _keep: Array = []

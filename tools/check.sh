#!/bin/bash
# Prüft alle Skripte auf Fehler (wenige Sekunden). Mit --import vorher neue Klassen und Bilder einlesen.
cd "$(dirname "$0")/.."
if [ "$1" = "--import" ]; then godot --headless --path . --import > /dev/null 2>&1; fi
out=$(timeout 60 godot --headless --path . -s tools/check.gd 2>&1); code=$?
echo "$out" | grep -E "SCRIPT ERROR|SHADER ERROR|Parse Error|FEHLER|geprüft|   at: GDScript::reload" | head -40
exit $code

# Klärungsliste: Volltreffer, Treffereffekte, Stapelregeln

> Arbeitsliste für die Sitzung zu Punkt A.3 der offenen Punkte (`game-design.md`, Kap. 11).
> Wir gehen die Blöcke der Reihe nach durch. Jede Entscheidung wird sofort in `game-design.md` und `glossar.md` übernommen und hier abgehakt.
> **Empf.** = Vorschlag von Claude, noch nicht entschieden.

Status: ☐ offen · ☑ entschieden

---

## Block 1 – Volltreffer und verstärkte Treffer

**Bereits entschieden:**
- ☑ **Kein zufälliger kritischer Schaden.** Es gibt keine Krit-Chance als Wert.
- ☑ Stattdessen gibt es den **Volltreffer**. Er ist deterministisch und immer garantiert durch eine Regel, z. B. durch eine Fähigkeit („der nächste Angriff ist ein Volltreffer“), eine Passive oder einen sonstigen Effekt.
- ☑ Davon getrennt gibt es den **verstärkten Treffer**. Ein verstärkter Treffer ist nicht automatisch ein Volltreffer und umgekehrt. Ein Treffer kann aber beides zugleich sein; dann wirken beide.

**Zu klären:**

| # | Frage | Empf. |
|---|---|---|
| 1.1 | Was genau ist ein **verstärkter Treffer**? Ist es jeder Treffer mit Schadensbuff, oder nur ein Treffer, den eine Regel gezielt verstärkt (z. B. „nächster Angriff +50 %“)? Sind dauerhafte Buffs (Berserker, Warden-Bindung) davon getrennt? | Verstärkt = von einer Regel einzeln markierter Treffer mit eigenem Bonus. Dauerhafte Buffs sind normale Schadensbuffs, keine Verstärkung. |
| 1.2 | Höhe des Volltreffers: ein **fester, einheitlicher Faktor** (z. B. ×2) oder je Quelle verschieden? | Einheitlich ×2, damit „Volltreffer“ überall dasselbe bedeutet. |
| 1.3 | Gibt es Werte, die den Volltreffer **verstärken** (z. B. „Volltreffer-Schaden +X“)? | Vorerst nein (Power-Creep-Hebel). |
| 1.4 | Wie verrechnen sich Volltreffer und Verstärkung, wenn ein Treffer beides ist: **addiert** (×2 + 50 % = ×2,5) oder **multipliziert** (×2 × 1,5 = ×3)? | Addiert, damit die Werte überschaubar bleiben. |
| 1.5 | Volltreffer + Volltreffer: Zwei Regeln machen denselben Treffer zum Volltreffer. Ist das wirkungslos (ja/nein-Zustand), oder geht die zweite Ladung auf den nächsten Treffer über? | Ja/nein-Zustand; eine Ladung wird nur verbraucht, wenn sie wirkt (siehe 1.7). |
| 1.6 | Gilt ein Volltreffer **pro Treffer oder pro Angriff**? Stalker sticht dreimal: Ist nur der erste Stich ein Volltreffer oder die ganze Salve? Flächenschuss auf 4 Gegner: alle 4 Treffer? | Die auslösende Regel sagt es. Standard: „nächster Angriff“ = alle Treffer dieses Angriffs, „nächster Treffer“ = nur einer. |
| 1.7 | Was passiert mit einem garantierten Volltreffer, wenn der Angriff **verpufft** (Ziel stirbt vorher, Abbruch)? Ist er verbraucht oder bleibt er geladen? | Bleibt geladen, bis ein Treffer landet. |
| 1.8 | Verfällt ein geladener Volltreffer nach einer Zeit? | Nein, im MVP nicht. |
| 1.9 | Stelle in der Schadensformel: Stufe 1 (Rohschaden), also vor Schild und Reduktion, mit Überlauf bei Schildbruch? | Ja, wie bisher. |
| 1.10 | Bekommt der **Statusschaden**, der in Prozent des auslösenden Treffers berechnet wird, den Volltreffer und die Verstärkung mit? | Nein, er rechnet vom Rohschaden ohne Volltreffer und ohne Verstärkung. |
| 1.11 | Können **Fähigkeiten** Volltreffer sein? Können **Heilung und Schildgabe** „voll“ treffen? | Fähigkeiten nur, wenn ihre Regel es sagt. Heilung und Schildgabe nie. |
| 1.12 | Löst ein Volltreffer **eigene Effekte** aus (z. B. „bei Volltreffer: …“)? Dürfen Passiven darauf reagieren? | Ja, als Auslöser erlaubt; mit Bedacht einsetzen. |
| 1.13 | **Sniper:** Ist „erster Schuss auf ein neues Ziel +100 %“ ein Volltreffer oder ein verstärkter Treffer? **Stalker:** „erster Treffer kritisch“ wird zu „erster Treffer ist ein Volltreffer“? | Sniper = Volltreffer + durchdringend; Stalker = Volltreffer. Damit gibt es ein Konzept statt zwei. |
| 1.14 | **Lesbarkeit:** Wie sieht man Volltreffer und verstärkte Treffer? Unterscheiden sie sich in der Anzeige? Sieht man einen geladenen Volltreffer am BACK? | Unterschiedliche Schadenszahl bzw. Einschlag-Effekt; ein geladener Volltreffer ist am Modell sichtbar. |
| 1.15 | Gibt es Gegenwehr, also Effekte, die Volltreffer abschwächen oder verhindern (z. B. für Tanks)? | Vorerst nein; Schadensreduktion und Schild genügen. |

---

## Block 2 – Was ist ein Treffer?

Fest ist schon: Ein Treffer auf einen Schild zählt. Statusschaden ist kein Treffer. Pulse zählen Angriffe, Treffereffekte lösen je Treffer aus.

| # | Frage | Empf. |
|---|---|---|
| 2.1 | Ist **Virusschaden** ein Treffer? | Nein. |
| 2.2 | Ist der **umgeleitete Schaden** beim Schutzwall der Bastion ein Treffer an der Bastion (lädt z. B. Bulwark-Verhärtung, Combatpuls)? | Nein. |
| 2.3 | Lösen **Fähigkeiten** Treffer aus (Conduit-Sprünge, Lancer-Strahl)? Lädt das den Combatpuls des Getroffenen? | Ja, jeder getroffene Gegner zählt als Treffer. |
| 2.4 | Trägt eine Fähigkeit das **Element** der Waffe? | Nur, wenn die Fähigkeit es ausdrücklich angibt. |
| 2.5 | Ist Schaden, den ein **Treffereffekt erzeugt**, selbst ein Treffer (Gefahr von Kettenreaktionen)? | Nie, außer ausdrücklich angegeben. |
| 2.6 | Zählt ein Treffer, der **vollständig abgefangen** wird (0 Schaden, z. B. Schild nimmt alles, Immunität)? | Schild: ja (fest). Immunität: zu klären, sobald es Immunität gibt. |
| 2.7 | Zählt ein „erlittener Angriff“ beim **Combatpuls** auch bei Flächenschaden und Fähigkeiten? | Ja: jeder Angriff, der den BACK trifft, zählt einmal. |

---

## Block 3 – Ablauf eines Treffers (Treffereffekte)

| # | Frage | Empf. |
|---|---|---|
| 3.1 | **Reihenfolge innerhalb eines Treffers:** Zuerst Schaden mit dem alten Zustand, danach die Effekte? (Ripper-Treffer profitiert nicht von seinem eigenen −5 %, Bulwark-Stapel gilt erst ab dem nächsten Treffer.) | Ja, für alle Effekte. |
| 3.2 | **Mehrere Treffer im selben Schritt:** Alle Treffer eines Schritts sehen Werte vom Schrittbeginn (Momentaufnahme)? Nur Schild und Leben werden der Reihe nach abgezogen. | Ja (keine Abhängigkeit von Einheiten-IDs). |
| 3.3 | Feste **Reihenfolge**, in der Schild/Leben bei gleichzeitigen Treffern abgezogen werden (wichtig für Überlauf und für die Frage „wer bekommt den Kill“). | Festgelegte Reihenfolge, z. B. nach Aufstellungsplatz. |
| 3.4 | **Tötender Treffer:** Lösen Treffereffekte noch aus? | Effekte auf den Angreifer ja, Effekte auf das tote Ziel nein. |
| 3.5 | **Überschussschaden** beim Töten: verfällt? Wichtig für Prozentwerte (Statusschaden vom Rohschaden oder vom tatsächlich verursachten Schaden?). | Verfällt; Prozentwerte rechnen vom Rohschaden. |
| 3.6 | **Assassinen-Variante „Treffereffekte lösen doppelt aus“:** Was heißt doppelt? Zwei Stapel? Bei nicht stapelnden Effekten nur einmal erneuern? | Hängt an Block 4; Vorschlag: doppelt = zwei Auslösungen, die Stapelregel des Effekts entscheidet. |
| 3.7 | Brauchen Waffen mit vielen Treffern (Salven, Fläche) einen **Faktor gegen zu viele Treffereffekte**? | Nein; Deckel der Stapel und Werte reichen. |
| 3.8 | Dürfen Treffereffekte eine **Auslösewahrscheinlichkeit** haben? | Nein, alles deterministisch (passt zu Block 1). Seltenere Effekte über „jeder N-te Treffer“. |

---

## Block 4 – Stapelregeln

| # | Frage | Empf. |
|---|---|---|
| 4.1 | Welche **Stapelarten** gibt es? Jeder Effekt bekommt genau eine als Datenfeld. | Drei: **Stapeln bis Deckel** (Ripper, Bulwark) · **nur der stärkste wirkt** (Passiven, Auren) · **Erneuern** (Dauer zurücksetzen, Stärke gleich). |
| 4.2 | **Gleicher Effekt aus mehreren Quellen** (zwei Ripper): ein gemeinsamer Stapel am Ziel mit gemeinsamem Deckel oder je Quelle einer? | Gemeinsam (Schutz bei Doppelbesetzung). |
| 4.3 | **Zerfall:** Fällt ein Stapel auf einmal weg oder Stufe für Stufe? | Je Effekt festgelegt; Standard: auf einmal nach Zeit ohne neue Stapel. |
| 4.4 | Erneuert ein neuer Stapel die **Dauer** aller Stapel? | Ja. |
| 4.5 | **Verrechnung von Schadensbuffs** (Berserker, Warden, Flankierer, Trait-Boni …): alle Prozent-Buffs addiert in einem Topf? Chassis-Faktor, Volltreffer, Verstärkung je eigener Faktor? | Ein additiver Topf für Prozent-Buffs; Chassis und Volltreffer eigene Faktoren. Verstärkung siehe 1.4. |
| 4.6 | Gibt es einen **Deckel für den Topf** der Schadensbuffs? | Ja, Höhe offen. |
| 4.7 | **Debuffs** auf dasselbe Ziel (Ripper −Rüstung, Korrosion −Rüstung): addieren sie sich? Gemeinsamer Deckel? | Addieren; Rüstung kann nicht unter 0 fallen (wie Durchdringung). |
| 4.8 | Reihenfolge von **Debuff und Durchdringung**: Erst Rüstung senken, dann Durchdringung abziehen? | Ja: Rüstung − Debuffs − Durchdringung, minimal 0. |
| 4.9 | **Passiven aus Doppelbesetzung** (zwei gleiche BACKs): „nur die stärkste wirkt“ gilt für Auren und Squad-Effekte. Gilt das auch für Effekte am Ziel? | Auren/Squad-Effekte: stärkste wirkt. Effekte am Ziel: Block 4.2. |
| 4.10 | **Traits:** stapeln Traits mit Typ-Passiven? (Verschiedene Quellen = ja?) | Ja, verschiedene Effekte stapeln immer; Verrechnung über 4.5. |

---

## Block 5 – Kontrolleffekte

| # | Frage | Empf. |
|---|---|---|
| 5.1 | **Immunität** nach Betäubung/Provokation: wie lange? | Fester Wert (Platzhalter 2 s), gilt für die gleiche Art von Kontrolle. |
| 5.2 | Oder statt Immunität **abnehmende Wirkung** (jede weitere Betäubung kürzer)? | Immunität, weil sie leichter zu lesen ist. |
| 5.3 | Neue Kontrolle während laufender Kontrolle: **verlängern, ersetzen oder ignorieren**? | Die längere Restdauer gewinnt, nichts addiert sich. |
| 5.4 | Zwei **Provokationen** gleichzeitig: Wer gewinnt? | Die neuere, solange keine Immunität besteht. |
| 5.5 | **Verlangsamung** (Kryo): stapelt? Deckel? Wirkt sie auf Bewegung, Attackspeed oder beides? | Nur stärkste wirkt; Deckel; Wirkung pro Effekt festgelegt. |
| 5.6 | Pausiert eine Betäubung auch **laufende Effekte** (Zerfall von Stapeln, Dauer von Buffs)? | Nein, nur Handlung und Pulse. |

---

## Block 6 – Statusschaden und Elemente (nur die Stapelfragen)

| # | Frage | Empf. |
|---|---|---|
| 6.1 | Mehrere gleiche Statuseffekte (zweimal Brand): **ein gemeinsamer** Effekt mit Deckel oder **einer je Quelle**? | Gemeinsamer Effekt am Ziel, Stapel bis Deckel. |
| 6.2 | Neuer Treffer erneuert Brand: wird der **Schaden neu berechnet** (vom neuen Treffer) oder bleibt der alte? | Der stärkere Wert bleibt, die Dauer wird erneuert. |
| 6.3 | **Taktung** des Statusschadens (alle 0,5 s? jede Sekunde?) und **Rundung**. | Fester Takt für alle (z. B. 500 ms). |
| 6.4 | Verschiedene Elemente auf einem Ziel: **Wechselwirkungen** (Kombos)? | Im MVP keine. |

---

## Block 7 – Rechnung und Reihenfolge (verbunden mit A.6)

| # | Frage | Empf. |
|---|---|---|
| 7.1 | **Rundungsregel** (intern Promille): wann und wohin wird gerundet? | Einmal pro Treffer am Ende, abrunden, mindestens 1 Schaden. |
| 7.2 | **Deckel der Schadensreduktion** (Bulwark u. a.). | Platzhalter 50 %, wie Rüstung/Shieldgate. |
| 7.3 | **Gleichzeitige Effekte** im selben Schritt (z. B. Heilung und Schaden, Buff und Treffer): feste Reihenfolge der Phasen im Schritt. | Bewegung → Angriffe auslösen → Einschläge (Schaden) → Treffereffekte → Heilung/Schildgabe → Tod prüfen → Zeiten fortschreiben. |
| 7.4 | Tod und **Heilung im selben Schritt**: Wird erst geheilt oder erst der Tod geprüft? | Nach 7.3: Heilung vor der Todesprüfung. |

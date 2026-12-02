# Klärungsliste: Volltreffer, Treffereffekte, Stapelregeln

> Arbeitsliste für die Sitzung zu Punkt A.3 der offenen Punkte (`game-design.md`, Kap. 11).
> Wir gehen die Blöcke der Reihe nach durch. Jede Entscheidung wird sofort in `game-design.md` und `glossar.md` übernommen und hier abgehakt.
> **Empf.** = Vorschlag von Claude, noch nicht entschieden.

Status: ☐ offen · ☑ entschieden

---

## Block 1 – Verstärkung und Volltreffer

**Entschieden** (übernommen in `game-design.md` 5.4 und ins Glossar):
- ☑ Es gibt keinen kritischen Angriff oder Treffer und keinen Zufall beim Schaden.
- ☑ **Schaden** ist alles, was Leben oder Schild abzieht.
- ☑ **Verstärkung** erhöht den Rohschaden um einen Prozentwert. Sie bezieht sich entweder auf **Treffer**, auf **Angriffe** (alle Treffer eines normalen Angriffs) oder auf den **gesamten Schaden** der Einheit (auch Fähigkeiten, Passiven, Statusschaden).
- ☑ Passive Verstärkung kommt von einer Bedingung (z. B. Debuff am Ziel). Bei aktiver Verstärkung setzt der Angreifer selbst etwas ein (z. B. SP).
- ☑ **Normaler Angriff** = Aktion der Waffe. Fähigkeiten profitieren von Angriffs-Verstärkungen und können Volltreffer sein **nur, wenn sie einen normalen Angriff auslösen**. Fähigkeiten ohne normalen Angriff laden den Hitpuls nicht.
- ☑ **Volltreffer** = Verstärkung um +100 % für einen ganzen normalen Angriff, also für jeden seiner Treffer.
- ☑ Quellen für Volltreffer sind immer **feste Regeln**: nach Kill, nach Sprung, jeder dritte Angriff, Fähigkeit „nächster Angriff ist ein Volltreffer“ usw.
- ☑ **Alle Verstärkungen addieren sich** (Volltreffer + 20 % = +120 %; zwei Volltreffer = +200 %).
- ☑ Ein Volltreffer-Angriff, den eine Hitpuls-Fähigkeit vorbereitet hat, zählt ganz normal für den Hitpuls.
- ☑ Stalker: „der erste Angriff nach dem Sprung ist ein Volltreffer“ (alle Stiche). Das folgt aus der Regel oben.

**Noch zu klären:**

| # | Frage | Empf. |
|---|---|---|
| 1.1 | **Allgemeine Schadensbuffs** (Berserker +60 %, Warden-Bindung +20 %, Trait-Boni): Sind das ebenfalls Verstärkungen, also im selben additiven Topf? Bleibt der **Chassis-Faktor** ein eigener Faktor? | Ja, ein Topf für alle Prozentwerte. Der Chassis-Faktor bleibt ein eigener Faktor (er ist ein Grundwert, kein Buff). |
| 1.2 | **Deckel** für die Summe der Verstärkungen? (Das Schild-Beispiel allein kann +250 % geben, mit Volltreffer +350 %.) | Ja, z. B. +300 %; Höhe per Simulation. |
| 1.3 | **Statusschaden** berechnet sich in % des auslösenden Treffers. Zählen die Verstärkungen dieses Treffers mit? Wenn ja, wirkt „+20 % gesamter Schaden“ doppelt (einmal im Treffer, einmal im Status). | Status rechnet vom Treffer **ohne** Verstärkungen; nur Verstärkungen auf den gesamten Schaden wirken direkt auf den Statusschaden. |
| 1.4 | „**Jeder dritte Treffer**“ als Quelle: Wird dann der *nächste Angriff* zum Volltreffer, oder kann auch ein **einzelner Treffer** ein Volltreffer sein? | Die Zählung darf über Treffer laufen; der Volltreffer gilt immer für den nächsten ganzen Angriff. |
| 1.5 | Dieselbe Quelle lädt **zweimal** „nächster Angriff ist ein Volltreffer“, bevor angegriffen wird: doppelter Volltreffer auf einem Angriff oder zwei Volltreffer-Angriffe nacheinander? | Nacheinander (gleiche Quelle = Ladungen). Verschiedene Quellen auf demselben Angriff = +200 %. |
| 1.6 | **Verpuffter Angriff** (Ziel stirbt im Ausholen, Projektil verpufft): Ist die Ladung verbraucht? | Bleibt geladen, bis ein Angriff trifft. |
| 1.7 | Verfällt eine **geladene Verstärkung** nach einer Zeit? | Nein, außer die Regel sagt es. |
| 1.8 | „**3 Treffer verstärkt**“, aber der Mörser trifft 5 Gegner: Welche 3 bekommen die Verstärkung? | Feste Reihenfolge: zuerst das anvisierte Ziel, danach nach Abstand zum Einschlag, dann nach fester ID. |
| 1.9 | **Heilung und Schildgabe:** Werden sie von Schadens-Verstärkungen nie berührt? Brauchen sie ein eigenes Gegenstück? | Nie berührt; eigene „Heilverstärkung“ später beim Amplifier. |
| 1.10 | **Aktive Verstärkung mit SP:** Ist das Verbrauchen eigener SP Schaden? Setzt es die Verzögerung der Schildregeneration zurück? | Kein Schaden, setzt aber die Verzögerung zurück (sonst wäre es gratis). |
| 1.11 | Darf ein Volltreffer **weitere Effekte auslösen** („bei Volltreffer: …“)? | Ja, als Auslöser erlaubt; sparsam. |
| 1.12 | **Sniper:** „erster Schuss auf ein neues Ziel +100 %“ wird zu „ist ein Volltreffer“ (+ durchdringend)? | Ja. |
| 1.13 | **Lesbarkeit:** Wie sieht man Volltreffer, Verstärkung und geladene Ladungen? | Volltreffer: eigener Einschlag-Effekt und große Zahl; Verstärkung: getönte Zahl; geladene Ladung am Modell sichtbar. |
| 1.14 | **Gegenwehr:** Gibt es Effekte, die Volltreffer oder Verstärkungen abschwächen? | Vorerst nein. |
| 1.15 | Du schreibst „Attack Puls“: Ist die Umbenennung **Hitpuls → Attackpuls** damit entschieden? | Ja, da der Puls Angriffe zählt. |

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

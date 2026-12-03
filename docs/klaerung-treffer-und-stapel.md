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
- ☑ (1.1) Allgemeine Schadensbuffs sind Verstärkungen im selben additiven Topf; der Bauform-Faktor bleibt ein eigener Faktor.
- ☑ (1.2) Kein Deckel für die Summe der Verstärkungen (vorerst).
- ☑ (1.3) Statusschaden skaliert **nicht** mit Volltreffern.
- ☑ (1.4) „Jeder dritte Treffer ist ein Volltreffer“ meint genau diesen einen Treffer. Die Regel sagt also, ob ein Volltreffer für einen Angriff oder einen Treffer gilt. „Nach drei Treffern ist der nächste Angriff ein Volltreffer“ wäre eine andere, ausdrücklich so formulierte Regel.
- ☑ (1.6) Angriff ausgeführt, trifft aber niemanden → Volltreffer verbraucht. Vor dem Auslösen abgebrochen → bleibt für den wiederholten Angriff.
- ☑ (1.8) Reihenfolge der Treffer: zuerst der Getroffene, der am nächsten am Ziel bzw. Einschlag ist. Bei Flächentreffern und Gleichstand zuerst der, der am nächsten an einem bereits getroffenen BACK steht.
- ☑ (1.10) SP-Einsatz für aktive Verstärkung ist kein Schaden, setzt aber die Regenerations-Verzögerung zurück.
- ☑ (1.12) Sniper: erster Schuss auf ein neues Ziel ist ein Volltreffer (+ durchdringend).
- ☑ (1.15) Hitpuls heißt jetzt **Attackpuls**.
- ☑ (1.3a) Nur **Leitungsschaden** skaliert mit dem Treffer: mit dessen Verstärkungen (z. B. +20 % Feuer), aber ohne Volltreffer. Elementare Stati haben feste innere Skalierung.
- ☑ (1.5) **Die Formulierung entscheidet.** „Nach jedem Kill ist *der nächste Angriff* ein Volltreffer“ stapelt nicht (Bedingung doppelt erfüllt ≠ doppelter Effekt). „Angriffe *erhalten je Kill einen Volltreffer*“ stapelt als Ladungen (3 Kills → die nächsten 3 Angriffe).

- ☑ (1.8a) Reihenfolge bei Gleichstand: Fläche → nächster am Einschlag, dann nächster an einem BACK, der in der Reihenfolge schon vorher steht („der nahe BACK gibt den Treffer an seinen Nachbarn weiter“), dann anvisierter BACK, dann Angreifer. Kette → nächster am zuletzt Getroffenen, dann geringste Richtungsänderung, dann Angreifer. Zuletzt immer der Aufstellungsplatz.
- ☑ (1.7) Geladene Volltreffer/Verstärkungen verfallen nicht, außer die Regel sagt es.
- ☑ (1.9) Schadens-Verstärkungen wirken nie auf Reparatur oder Schildgabe.
- ☑ (1.13) Lesbarkeit: Volltreffer = eigener Einschlag-Effekt und große Zahl; Verstärkung = getönte Zahl; geladener Volltreffer am Modell sichtbar.
- ☑ (1.14) Keine Gegenwehr gegen Volltreffer/Verstärkungen (vorerst).

- ☑ (1.11) Volltreffer dürfen weitere Effekte auslösen („bei Volltreffer: …“, „wenn ein Volltreffer tötet: …“).

**Noch zu klären:**

| # | Frage | Empf. |
|---|---|---|
| 1.16 | **Combatpuls:** Zählen Treffer statt Angriffe? (Dann laden Salven und Flächenschüsse ihn schneller, auch beim Getroffenen.) | Eigene Frage in Block 2 (2.7). |

---

## Block 2 – Was ist ein Treffer?

Fest ist schon: Ein Treffer auf einen Schild zählt. Statusschaden ist kein Treffer. Pulse zählen Angriffe, Treffereffekte lösen je Treffer aus.

| # | Frage | Empf. |
|---|---|---|
| 2.1 | Ist die **Kernschmelze** ein Treffer? | Nein. |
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
| 4.5 | **Verrechnung von Schadensbuffs** (Berserker, Warden, Flankierer, Trait-Boni …): alle Prozent-Buffs addiert in einem Topf? Bauform-Faktor, Volltreffer, Verstärkung je eigener Faktor? | Ein additiver Topf für Prozent-Buffs; Bauform und Volltreffer eigene Faktoren. Verstärkung siehe 1.4. |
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

## Block 6 – Statuseffekte

**Arbeitsliste [ENTWURF]** (englische Namen siehe Block 8):

| Status | Art | Wirkung (bisher) |
|---|---|---|
| **Kabelbrand** (Burnout) | Element Feuer | kurze, schnelle Ticks; verhindert Schildregeneration; Dauer verlängert sich statt Schaden zu stapeln; Feuer-Treffer auf brennende Ziele verstärkt |
| **Frost** | Element Kälte | Stapel verlangsamen Bewegung, Attackspeed und Timepuls; mit dem 5. Stapel eingefroren |
| **Überbrückung** | Element Elektro | offen |
| **Terra** | Element Erde | über Reparatur an Verbündete verteilt; verstärkt erhaltene Reparatur |
| **Virus** | Element Gift | Schadens-Status: Stapel sammeln sich, ein fester Timer verbraucht sie; mehr Stapel = mehr Schaden |
| **Flooded** | Element Wasser | bis 5 Stapel, je −x % Waffenschaden; bei 5 Stapeln 5 s lang +20 % Elementarbelastung |
| **Instabil** | nicht elementar | Jeder Stapel reserviert 1 % der max. HP. Mehr Stapel als Prozent Leben → der BACK zerfällt. |
| **Korrosion** | nicht elementar | −x Rüstung je Stapel |
| **Gebrochen** | nicht elementar | Rüstung weg. Entsteht durch eine Fähigkeit oder wenn die Korrosions-Stapel die Rüstung aufgebraucht haben. |
| **Verwundbar** | nicht elementar | erleidet mehr Schaden – **jeden** Schaden (auch Status, Fähigkeiten), nicht nur Treffer |
| **Leitungsschaden** (Leakage) | nicht elementar | entspricht Blutung; einziger Statusschaden, der mit dem Treffer skaliert (mit Verstärkungen, ohne Volltreffer) |
| **EMP** | nicht elementar | beim Anlegen −X SP (Platzhalter 50); solange aktiv keine Schildregeneration und keine Schildgabe |
| **Reparaturblockade** | nicht elementar | blockiert Reparatur, Schildgabe und Omnireparatur |

**Entschieden:**
- ☑ 6 Elemente; die Anzahl passt.
- ☑ „Virusschaden“ (Kampfende) heißt jetzt **Kernschmelze** (Meltdown). „Virus“ ist der Gift-Status.
- ☑ Elementare Stati haben feste innere Skalierung. Nur Leitungsschaden skaliert mit dem Treffer.
- ☑ Nicht elementare Stati kommen von Passiven, Fähigkeiten oder Waffeneigenschaften.

- ☑ (6.0a) Ripper: jeder Treffer gibt **Korrosion**; der eigene Deckel −50 % entfällt.
- ☑ (6.0b) Gebrochen = Rüstung 0 für eine feste Zeit; Rüstungs-Buffs wirken nicht; Korrosion zerfällt währenddessen nicht.
- ☑ (6.0d) Verwundbar ist **additiv** (wie eine Verstärkung) und gilt für **jeden** Schaden.
- ☑ (6.0f) Instabil: Beispiel Tank mit 250 max. HP → 1 Stapel = 2,5 HP. Bei 100 HP (40 %) überlebt er 39 Stapel. Ein weiterer Stapel oder 2,5 Schaden → er zerfällt sofort, egal wie viel Schild er hat. Geprüft wird bei jeder Änderung.

- ☑ (6.0c) Korrosion zersetzt die **aktuelle** Rüstung, also auch gebuffte.
- ☑ (6.0e) Verwundbar gilt für allen Schaden, **auch für die Kernschmelze**.
- ☑ (6.0g) Instabil: Gleichstand reicht (Stapel ≥ Leben in Prozent → Zerfall).
- ☑ (6.0h) Instabil wirkt bewusst am Schild vorbei.
- ☑ Reparaturblockade blockiert Reparatur, Schildgabe und Omnireparatur.

**Noch zu klären (Grundgerüst):**

| # | Frage | Empf. |
|---|---|---|
| 6.0i | Blockiert die Reparaturblockade auch die **Schildregeneration** des Materials? Wenn ja, deckt sie EMP (Schild regeneriert nicht) komplett ab, und EMP wäre überflüssig. | Nein, die Regeneration bleibt. So bleiben EMP und Reparaturblockade getrennte Werkzeuge. |
| 6.0j | Da Verwundbar auch die Kernschmelze verstärkt, entscheidet es am Kampfende mit, wer „der gesündeste BACK“ ist. So gewollt? | Ja, als bewusster Endspiel-Hebel; in der Simulation beobachten. |

**Fragen je Status** (für jeden Eintrag zu beantworten):

| # | Frage |
|---|---|
| 6.1 | Wirkung: Schaden über Zeit, Kontrolle, Debuff, oder eine Mischung? |
| 6.2 | Grundlage des Schadens: % des auslösenden Treffers, % des max. Lebens des Ziels, oder fest? |
| 6.3 | Dauer, Takt (z. B. alle 500 ms) und Rundung. |
| 6.4 | Stapelart: Stapeln bis Deckel / nur der stärkste wirkt / erneuern? Wie hoch ist der Deckel? |
| 6.5 | Mehrere Quellen: ein gemeinsamer Effekt am Ziel oder einer je Quelle? |
| 6.6 | Wird der Schaden bei einem neuen Treffer neu berechnet, oder bleibt der alte bzw. der stärkere? |
| 6.7 | Wirkt der Status auf Schild, auf Leben oder auf beide? (Fest: Statusschaden trifft zuerst den Schild.) |
| 6.8 | Konter: Wer oder was entfernt ihn oder macht immun? |
| 6.9 | **[OFFEN, wird vom Nutzer überdacht]** Resonanz/Wechselwirkungen zwischen Elementen (z. B. Wasser + Elektro)? Im MVP? |
| 6.10 | Welcher Status kommt ins MVP (A.6: mindestens ein Element)? |
| 6.11 | Lesbarkeit: Wie sieht man jeden Status am Modell? |

---

### 6.A Elementarbelastung ☑

- ☑ Waffe hat **Elementarwert** (Belastung je Treffer). Bei **100** Belastung wird der Status ausgelöst, Überschuss bleibt.
- ☑ Ein Konto **je Element und Ziel**, gemeinsam für alle Angreifer. Nicht sichtbar; Treffer sind eingefärbt.
- ☑ (6.A1) Nach **3 s** ohne neue Belastung zerfällt die Belastung zügig.
- ☑ (6.A2) Schwelle immer 100; Resistenz später als eigenes Werkzeug.
- ☑ (6.A3) Volltreffer/Verstärkungen erhöhen die Belastung **nicht**; eigene Effekte („+X Elementarwert“) sind möglich.
- ☑ (6.A4) Höchstens **ein Element** je Waffe.
- ☑ (6.A5) Fähigkeiten legen Belastung nur an, wenn sie ausdrücklich einen Elementarwert haben.
- ☑ (6.A6) Das Konto füllt sich weiter, während der Status aktiv ist; was eine erneute Auslösung bewirkt, sagt der Status.

### 6.B Burnout (Kabelbrand, Feuer) ☑

- ☑ Kurze, schnelle Ticks Statusschaden. Zweck: **Regeneration verhindern** (jeder Tick setzt die Verzögerung der Schildregeneration zurück), nicht Schaden austeilen.
- ☑ Stapelt nicht im Schaden: jede Auslösung **verlängert die Dauer** um 4 s, Restdauer **höchstens 8 s**.
- ☑ Tick alle **250 ms**, sehr kleiner fester Wert (Platzhalter).
- ☑ **Feuer-Treffer** auf brennende Ziele: **+20 %** (passive Verstärkung, nur Treffer mit Element Feuer). Der auslösende Treffer bekommt sie noch nicht.
- ☑ Wirkt auch ohne Schild; Ticks gehen dann aufs Leben.
- ☑ Konter: Burst-Reparatur/-Schildgabe, Cleanse.
- ☑ Abgrenzung zu **EMP**: Burnout verhindert nur die Schildregeneration (plus Feuer-Verstärkung). EMP schaltet alles ab, was Schild macht: sofort −X SP, keine Regeneration, keine Schildgabe. EMP ist **nicht** der Elektro-Status (Elektro = Overload), sondern nicht elementar.
- ☑ MVP-Kandidat Nr. 1.

### 6.C Virus (Toxic, Gift) ☑

- ☑ Virus ist der eigentliche **Schadens-Status**. Stapel (je 100 Elementarbelastung einer) sammeln sich am Ziel.
- ☑ Ein **Timer je Ziel**, ab dem ersten Stapel, alle **3 s**, solange Stapel da sind. Er lässt Stapel platzen und **verbraucht** sie.
- ☑ Pro Platzen höchstens **5 Stapel**; der Rest wartet auf den nächsten Timer und zerfällt nicht. Schnelles Stapeln lohnt sich bis 5 je Timer, darüber wird es zu längerer Wirkung statt zu mehr Spitzenschaden.
- ☑ Schaden je Stapel: **fester Wert** (stark gegen zerbrechliche Ziele; gegen Tanks gibt es Korrosion/Leakage).
- ☑ Konter: Reparatur, Cleanse; Schild fängt das Platzen zuerst ab.

### 6.D Frost (Kälte) ☑

- ☑ Kontrolle, kein Schaden. Jede Auslösung = 1 Stapel; je Stapel −5 % **Bewegung und Attackspeed**, bremst auch den **Timepuls**.
- ☑ Jeder Stapel hält **4 s**; neue Auslösung erneuert alle.
- ☑ Mit dem **6. Stapel** ist das Ziel **eingefroren** (1 s, wie Betäubung). Danach alle Stapel weg und **5 s immun gegen Einfrieren**; Stapel können sich in der Zeit wieder aufbauen (verlangsamen bis −25 %).

### 6.E Overload (Elektro)

**Entschieden:**
- ☑ Klassischer **Kettenblitz** (Statusschaden): **x % vom max. Leben** des jeweils getroffenen Ziels (Platzhalter 3 %).
- ☑ Das Startziel wird mitgetroffen; **3 Sprünge**, je **2 Felder**; jedes Ziel höchstens einmal pro Kette. Kein Ziel in Reichweite → nur der eine Treffer.
- ☑ Overload-Stapel sammeln sich; ein Blitz **verbraucht alle** vorhandenen Stapel, der Schaden ist **additiv** (3 Stapel = 3 × x %).
- ☑ Je Ziel höchstens **ein Blitz pro Sekunde** (Abklingzeit). Stapel aus dieser Zeit gehen in den nächsten Blitz.
- ☑ Der Blitz legt bei jedem weiteren Ziel **feste 20 Elektro-Belastung** an (unabhängig von der Waffe).
- ☑ **Kettenreaktionen sind gewollt**: Mit gutem Setup darf es ordentlich „britzeln“, aber **nicht unendlich**.

- ☑ (6.E7) Der Blitz legt **keine** Belastung beim BACK an, von dem er ausgeht. Löst er bei einem anderen BACK einen neuen Blitz aus, darf dieser zum ersten zurückspringen und ihm erneut Schaden machen (und Belastung anlegen). Ein BACK kann mehrfach **Ableiter** sein, aber wegen der Abklingzeit nicht dauerhaft Blitze auslösen.
- ☑ (6.E8) Höchstens **5 Stapel** pro Blitz; der Rest wartet.

- ☑ (6.E9) **Kritikalitätsregel [FEST]:** Sprünge × Ketten-Belastung bleibt **immer unter 100**, auch mit Buffs. Dadurch klingen Kettenreaktionen von selbst ab; die Abklingzeit begrenzt nur das Tempo.
- ☑ (6.E10) **Besitz von Stati [FEST]:** Ein Status gehört dem Angreifer, dessen Belastung die 100 erreicht hat. Ein Folge-Blitz gehört dem Besitzer des auslösenden Blitzes (die Kette bleibt beim ursprünglichen Angreifer). Wichtig für „gesamter Schaden“-Verstärkungen und „bei Kill“-Effekte.

### 6.F Flooded (Wasser)

**Entschieden:**
- ☑ Höchstens **5 Stapel**; je Stapel **−x % Waffenschaden** des Ziels.
- ☑ Bei 5 Stapeln: **+20 % Elementarbelastung** am Ziel für **5 s**. Wasser ist das Support-Element.

| # | Frage | Empf. |
|---|---|---|
| 6.F1 | Gilt −x % nur für **Waffenschaden** (normale Angriffe) oder für allen Schaden des Ziels (auch Fähigkeiten, Status)? | Nur Waffenschaden, wie formuliert; x = 5 (bei 5 Stapeln −25 %). |
| 6.F2 | Wie wird −x % verrechnet: als negativer Eintrag im additiven Topf der Verstärkungen oder als eigener Faktor? | Im additiven Topf (einheitlich); Summe nie unter −50 %. |
| 6.F3 | Gelten die +20 % Belastung auch für **Wasser selbst**? Sonst hält sich Flooded mit 5 Stapeln fast von allein oben. | Nein, nur für die anderen Elemente. |
| 6.F4 | Was passiert mit den Stapeln bei 5: bleiben sie (und die Schwächung bleibt), oder werden sie verbraucht wie bei Frost? Kann die Phase sofort wieder ausgelöst werden? | Stapel bleiben; jeder Stapel hält 4 s (wie Frost). Die 5-s-Phase kann erst neu starten, wenn sie abgelaufen ist. |

### 6.G Terra (Erde)

**Entschieden:**
- ☑ Terra wird über **Reparatur** an **Verbündete** verteilt und verstärkt die **Reparatur**, die sie erhalten.

| # | Frage | Empf. |
|---|---|---|
| 6.G1 | **Definition anpassen:** Fest ist „Element = Zusatz an einer Waffe, löst einen Statuseffekt am Gegner aus“. Terra sitzt auf Reparatur und wirkt auf Verbündete. | Element = Zusatz an einer Waffe **oder** an einer Reparatur-/Schildgabe-Wirkung. Terra ist das einzige Element dieser Art. |
| 6.G2 | **Belastung ohne Treffer:** Reparatur hat keine Treffer. Wie füllt sich das Konto? | Je Reparatur-Anwendung (jeder Tick oder Impuls einer Reparatur) wird der Elementarwert angelegt, wie ein Treffer. |
| 6.G3 | **Wirkung und Stapel:** z. B. je Stapel +X % erhaltene Reparatur, max. N, Dauer? Auch Schildgabe? | Je Stapel +5 % erhaltene Reparatur, max. 5 Stapel, je 4 s. Nur Reparatur (Leben); Schild bleibt Sache der Shielder. |
| 6.G4 | **Positiver Status:** Bisher sind alle Stati negativ. Entfernt Cleanse auch Terra? Kann der Gegner Terra entfernen? | Neue Kategorie **positiver Status**. Cleanse entfernt nur negative Stati. |
| 6.G5 | **Reparaturblockade** blockiert alle Reparatur. Damit ist Terra wirkungslos. Gewollt als Konter? | Ja, das ist der natürliche Konter. |
| 6.G6 | Der Platz „Unterbrechen“ (Erschütterung) ist damit frei. Später als **nicht elementarer** Status für schwere Waffen? | Ja, vormerken. |

## Block 7 – Rechnung und Reihenfolge (verbunden mit A.6)

| # | Frage | Empf. |
|---|---|---|
| 7.1 | **Rundungsregel** (intern Promille): wann und wohin wird gerundet? | Einmal pro Treffer am Ende, abrunden, mindestens 1 Schaden. |
| 7.2 | **Deckel der Schadensreduktion** (Bulwark u. a.). | Platzhalter 50 %, wie Rüstung/Shieldgate. |
| 7.3 | **Gleichzeitige Effekte** im selben Schritt (z. B. Reparatur und Schaden, Buff und Treffer): feste Reihenfolge der Phasen im Schritt. | Bewegung → Angriffe auslösen → Einschläge (Schaden) → Treffereffekte → Reparatur/Schildgabe → Tod prüfen → Zeiten fortschreiben. |
| 7.4 | Tod und **Reparatur im selben Schritt**: Wird erst repariert oder erst der Tod geprüft? | Nach 7.3: Reparatur vor der Todesprüfung. |

---

## Block 8 – Spielsprache Englisch

**Entschieden:**
- ☑ Das **Spiel** ist englisch; Docs und Kommunikation bleiben deutsch. Das Glossar hat eine Spalte **EN**.
- ☑ Volltreffer = **Perfect Hit**; Verstärkung = **Boost**.
- ☑ Elektro = **Overload**, Kälte = **Frost**, Kabelbrand = **Burnout**, Leitungsschaden = **Leakage**.
- ☑ **Reparatur** (Repair) ersetzt „Heilung“. Schildgabe = **Shield Recharge**. **Omnirepair** (Omnireparatur) = repariert Leben und Schild, nur bereits entstandenen Schaden.
- ☑ Wasser = **Flooded**. Bauform = **Frame**.
- ☑ Bauformen: **Heavy / Standard / Assault** (Bollwerk → Heavy, Sturm → Assault).
- ☑ Hitpuls → **Attack Pulse**; Virusschaden → **Meltdown**; **Raw Damage**.
- ☑ Damit ist der Konflikt „Charge“ ↔ geladene Volltreffer erledigt; geladene Volltreffer werden als „Perfect Hit ×3“ angezeigt.

**Noch zu klären:**

| # | Frage | Empf. |
|---|---|---|
| 8.11 | Restliche Begriffe: Spalte EN im Glossar (*kursiv* = Vorschlag). Bitte einmal drüberschauen. | – |
| 8.14 | **Shield Recharge** (Schildgabe) und **Shield Regen** (Regeneration vom Material) liegen nah beieinander. Reicht das, oder soll die Regeneration anders heißen (z. B. **Shield Regen** → „Recovery“)? | Regeneration = **Shield Recovery**. |
| 8.15 | **Namen der Einheiten:** Klassen mit \* (Ranged, Mage, Sustainer, Amplifier) sind offiziell offen. Die Typnamen (Bastion, Warden, Bulwark, Stalker …) sind nirgends als endgültig markiert. Sind sie Arbeitsnamen? | Ja, Arbeitsnamen bis zur Namensrunde (Punkt B.15). |

---

## Block 9 – Bauform (Frame), Chassis, Fang

**Entschieden:**
- ☑ Man fängt einen BACK **in einer bestimmten, vorher sichtbaren Bauform**. Derselbe BACK kann in mehreren Bauformen gesammelt werden. Nur das **Chassis** ist frei austauschbar.
- ☑ Rudel können denselben Typ in verschiedenen Bauformen/Chassis mit verschiedenen Rollen enthalten.
- ☑ **Jeder BACK nur einmal im Squad** (auch bei verschiedenen Bauformen). Gleicher Typ aus verschiedenen Fraktionen: je Fraktion einer.
- ☑ **Shieldgate kommt nie vom Material**, nur von Passiven und Fähigkeiten (Schild-Builds). Die FEST-Regel bleibt.
- ☑ Designziele (standfest ↔ Glaskanone, Bauform als Rollen-Indikator, Schild weniger standfest als Leben, aber nicht durch einen Flächentreffer weg): siehe `game-design.md` 4.1.
- ☑ (9.3) Bei Klassen, die nicht über Schaden wirken, skaliert die Bauform die **Hauptwirkung** der Klasse.
- ☑ (9.5) Fang-Mechanik (Pity-System, Bauplan, Käfig, Operator-Fähigkeit) wird in der Ökonomie-Sitzung (B.13) festgelegt.
- ☑ (9.6) Mehrere Exemplare: Auswahl + Material für die Ascension.
- ☑ (9.7) **Variante C**: Bauform = wie viel (Umverteilung des Klassenbudgets), Material = welche Art + Gewicht, kein Schadensfaktor. Bewegungstempo relativ zum Klassen-Grundwert (Tank bleibt langsam).
- ☑ Später möglich: Bauform verteilt weitere Werte um, nur innerhalb von Kategorien und mit Umrechnungskursen statt 1:1.

**Noch zu klären:**

| # | Frage | Empf. |
|---|---|---|
| 9.8 | Kann man die Bauform gegen Ressourcen **ändern**? | Offen halten; mit B.13. |

**Varianten zu 9.7:**
- **A – Wie bisher:** Bauform und Material verschieben beide Zähigkeit gegen Schaden. Problem: zwei Achsen für dasselbe. Heavy + Phase ≈ Standard + Legierung; viele der 9 Kombinationen heben sich auf.
- **B – Zusammenlegen:** Nur ein Teil (Chassis mit festem Profil). Einfach, aber Bauform als Rollen-Indikator beim Fang fällt weg.
- **C – Getrennte Achsen:** Bauform = **Menge** (Leben/SP gegen Hauptwirkung, als Umverteilung eines gleichen Wertebudgets je Klasse). Material = **Art** der Verteidigung und **Gewicht** (Rüstung, Anteil SP zu Leben, Regeneration, Bewegungstempo), **kein Schadensfaktor**.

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
- ☑ (1.1) Allgemeine Schadensbuffs sind Verstärkungen im selben additiven Topf; der Chassis-Faktor bleibt ein eigener Faktor.
- ☑ (1.2) Kein Deckel für die Summe der Verstärkungen (vorerst).
- ☑ (1.3) Statusschaden skaliert **nicht** mit Volltreffern.
- ☑ (1.4) „Jeder dritte Treffer ist ein Volltreffer“ meint genau diesen einen Treffer. Die Regel sagt also, ob ein Volltreffer für einen Angriff oder einen Treffer gilt. „Nach drei Treffern ist der nächste Angriff ein Volltreffer“ wäre eine andere, ausdrücklich so formulierte Regel.
- ☑ (1.6) Angriff ausgeführt, trifft aber niemanden → Volltreffer verbraucht. Vor dem Auslösen abgebrochen → bleibt für den wiederholten Angriff.
- ☑ (1.8) Reihenfolge der Treffer: zuerst der Getroffene, der am nächsten am Ziel bzw. Einschlag ist. Bei Flächentreffern und Gleichstand zuerst der, der am nächsten an einem bereits getroffenen BACK steht.
- ☑ (1.10) SP-Einsatz für aktive Verstärkung ist kein Schaden, setzt aber die Regenerations-Verzögerung zurück.
- ☑ (1.12) Sniper: erster Schuss auf ein neues Ziel ist ein Volltreffer (+ durchdringend).
- ☑ (1.15) Hitpuls heißt jetzt **Attackpuls**.

**Noch zu klären:**

| # | Frage | Empf. |
|---|---|---|
| 1.3a | Statusschaden skaliert nicht mit Volltreffern. Skaliert er mit **anderen Verstärkungen** des auslösenden Treffers (z. B. Feuer-Debuff +20 %, Berserker +60 %)? | Nein, gleiche Regel wie beim Volltreffer: Status rechnet vom unverstärkten Treffer. Nur Verstärkungen auf den gesamten Schaden wirken direkt auf den Statusschaden. |
| 1.5 | **Zwei Ladungen aus derselben Quelle:** z. B. „nach jedem Kill ist der nächste Angriff ein Volltreffer“, und ein Mörser tötet mit einem Schuss zwei Gegner. Bekommt der nächste Angriff +200 %, oder sind die nächsten zwei Angriffe je ein Volltreffer? | Die nächsten zwei Angriffe je +100 %. |
| 1.8a | **Gleichstand ohne bereits getroffenen BACK:** Zwei BACKs sind gleich weit vom Einschlag entfernt, und es wurde noch keiner getroffen. Wer kommt zuerst? Und ein Gleichstand auch beim Abstand zu getroffenen BACKs? | Dann der, der am nächsten am Angreifer steht (wie bei Einzelzielen); zuletzt feste Reihenfolge nach Aufstellungsplatz. |
| 1.8b | Die Regel für Einzelziele mit mehreren Getroffenen (z. B. Strahl, Kette) lautet: Gleichstand → am nächsten am Angreifer. Für Flächentreffer gilt: → am nächsten an einem bereits getroffenen BACK. Zwei Gleichstandsregeln gewollt? | Ja, wenn bewusst; sonst eine Regel für alle. |
| 1.7 | **Verfall** geladener Volltreffer/Verstärkungen: Verfallen sie nach einer Zeit, wenn der BACK nicht angreift (z. B. betäubt)? | Nein, außer die Regel sagt es. |
| 1.9 | **Heilung und Schildgabe:** Bleiben sie von Schadens-Verstärkungen unberührt (eigenes Gegenstück „Heilverstärkung“ später)? | Ja. |
| 1.11 | Darf ein Volltreffer **weitere Effekte auslösen** („bei Volltreffer: …“)? | Ja, sparsam. |
| 1.13 | **Lesbarkeit:** Volltreffer = eigener Einschlag-Effekt und große Zahl; Verstärkung = getönte Zahl; geladener Volltreffer am Modell sichtbar. | Passt so? |
| 1.14 | **Gegenwehr:** Gibt es Effekte, die Verstärkungen oder Volltreffer abschwächen (z. B. „erleidet keine Volltreffer“)? | Vorerst nein. |
| 1.16 | **Combatpuls:** Zählen Treffer statt Angriffe? (Dann laden Salven und Flächenschüsse ihn schneller, auch beim Getroffenen.) | Eigene Frage in Block 2 (2.7). |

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

## Block 6 – Statuseffekte

**Arbeitsliste [ENTWURF]:**

| Status | Art | Wirkung (bisher) |
|---|---|---|
| **Kabelbrand** | Element Feuer | offen |
| **Freeze** | Element Kälte | offen |
| **Überbrückung** | Element Elektro | offen |
| **Terra** | Element Erde | offen |
| **Virus** | Element Gift | offen |
| **Kurzschluss** | Element Wasser | offen |
| **Instabil** | nicht elementar | Jeder Stapel reserviert 1 % der max. HP. Mehr Stapel als Prozent Leben → der BACK zerfällt. |
| **Gebrochen** | nicht elementar | Rüstung weg |
| **Verwundbar** | nicht elementar | erleidet mehr Schaden |
| **Leitungsschaden** | nicht elementar | entspricht Blutung; skaliert mit dem Schaden des auslösenden Treffers |
| **EMP** | nicht elementar | Schild regeneriert nicht |
| **Reparaturblockade** | nicht elementar | Leben kann nicht geheilt werden |

**Widersprüche zu bisherigen Festlegungen** (nicht korrigiert, nur markiert):
- **Namenskonflikt:** „Virus“ (Gift) ↔ „Virusschaden“ (Kampfende ab 90 s). Das Glossar verlangt eine Bedeutung je Begriff.
- **Anzahl:** Bisheriger Arbeitsentwurf „maximal 3–4 Elemente“, jetzt 6.
- **Skalierung:** Fest ist „Statusschaden berechnet sich in Prozent des auslösenden Treffers“. Beim Leitungsschaden steht ausdrücklich „skaliert tatsächlich mit dem Treffer“. Heißt das, die anderen Statusschäden skalieren **nicht** mit dem Treffer (feste Werte oder % des max. Lebens)?
- **Einordnung:** Fest ist „ein Element löst einen Statuseffekt aus“. Wer löst die nicht elementaren Stati aus (Typ-Passiven, Fähigkeiten, Waffeneigenschaften)?
- **Rüstung runter:** Ripper senkt Rüstung schon über Stapel. Gebrochen = Rüstung komplett 0? Wie verhält sich das zum Ripper?
- **Verwundbar:** Bisher galt „Verwundbarkeit nur über eigene Werkzeuge (Ripper, Korrosion)“. Korrosion ist aus der Liste verschwunden. Ist Verwundbar eine Verstärkung im additiven Topf (passive Verstärkung am Ziel) oder ein eigener Faktor?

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
| 6.9 | Wechselwirkungen zwischen Elementen (z. B. Wasser + Elektro)? Im MVP? |
| 6.10 | Welcher Status kommt ins MVP (A.6: mindestens ein Element)? |
| 6.11 | Lesbarkeit: Wie sieht man jeden Status am Modell? |

---

## Block 7 – Rechnung und Reihenfolge (verbunden mit A.6)

| # | Frage | Empf. |
|---|---|---|
| 7.1 | **Rundungsregel** (intern Promille): wann und wohin wird gerundet? | Einmal pro Treffer am Ende, abrunden, mindestens 1 Schaden. |
| 7.2 | **Deckel der Schadensreduktion** (Bulwark u. a.). | Platzhalter 50 %, wie Rüstung/Shieldgate. |
| 7.3 | **Gleichzeitige Effekte** im selben Schritt (z. B. Heilung und Schaden, Buff und Treffer): feste Reihenfolge der Phasen im Schritt. | Bewegung → Angriffe auslösen → Einschläge (Schaden) → Treffereffekte → Heilung/Schildgabe → Tod prüfen → Zeiten fortschreiben. |
| 7.4 | Tod und **Heilung im selben Schritt**: Wird erst geheilt oder erst der Tod geprüft? | Nach 7.3: Heilung vor der Todesprüfung. |

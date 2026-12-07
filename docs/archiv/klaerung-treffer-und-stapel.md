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
- ☑ (1.8) Reihenfolge der Treffer: zuerst der Getroffene, der am nächsten am Ziel bzw. Einschlag ist. Bei Flächentreffern und Gleichstand zuerst der, der am nächsten an einem bereits getroffenen ARC steht.
- ☑ (1.10) SP-Einsatz für aktive Verstärkung ist kein Schaden, setzt aber die Regenerations-Verzögerung zurück.
- ☑ (1.12) Sniper: erster Schuss auf ein neues Ziel ist ein Volltreffer (+ durchdringend).
- ☑ (1.15) Hitpuls heißt jetzt **Attackpuls**.
- ☑ (1.3a) Nur **Leitungsschaden** skaliert mit dem Treffer: mit dessen Verstärkungen (z. B. +20 % Feuer), aber ohne Volltreffer. Elementare Stati haben feste innere Skalierung.
- ☑ (1.5) **Die Formulierung entscheidet.** „Nach jedem Kill ist *der nächste Angriff* ein Volltreffer“ stapelt nicht (Bedingung doppelt erfüllt ≠ doppelter Effekt). „Angriffe *erhalten je Kill einen Volltreffer*“ stapelt als Ladungen (3 Kills → die nächsten 3 Angriffe).

- ☑ (1.8a) Reihenfolge bei Gleichstand: Fläche → nächster am Einschlag, dann nächster an einem ARC, der in der Reihenfolge schon vorher steht („der nahe ARC gibt den Treffer an seinen Nachbarn weiter“), dann anvisierter ARC, dann Angreifer. Kette → nächster am zuletzt Getroffenen, dann geringste Richtungsänderung, dann Angreifer. Zuletzt immer der Aufstellungsplatz.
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

## Blöcke 2–5 ☑ (übernommen in `game-design.md` 5.5)

Alle Empfehlungen bestätigt, mit diesen Anpassungen: 3.6 doppelt = Effekte zweimal + doppelte Belastung · 4.1 fünf Stapelarten + Schwellen-Ereignis · 4.5/4.6 durch Block 1 entschieden (Volltreffer im Topf, kein Deckel) · 4.9 nur noch gleicher Typ aus verschiedenen Fraktionen · 5.1 einheitlich 5 s Immunität je Art · 5.5 Verlangsamungen addieren sich, Deckel −50 %.

- ☑ (2.7) **Combatpuls zählt Treffer** (eigene und erlittene); Attackpuls zählt Angriffe.
- ☑ (3.3) Gleichzeitige tödliche Treffer im selben Schritt: **alle** Angreifer bekommen den Kill.

---|---|---|
| 2.7 | **Combatpuls:** zählen Angriffe oder Treffer (eigene und erlittene)? | Meine Kritik war falsch (siehe Chat): Bei Flächenschaden wird jedes Ziel nur einmal getroffen. Unterschied nur bei Salven und beim eigenen Laden. Vorschlag: **Treffer** zählen. |
| 3.3 | **Gleichzeitige Treffer im selben Schritt** (50 ms): Wer bekommt den Kill? | Vorschlag: alle, deren Treffer im tödlichen Schritt landen, bekommen den Kill. |

---

## Block 6 – Statuseffekte

**Arbeitsliste [ENTWURF]** (englische Namen siehe Block 8):

| Status | Art | Wirkung (bisher) |
|---|---|---|
| **Kabelbrand** (Burnout) | Element Feuer | kurze, schnelle Ticks; verhindert Schildregeneration; Dauer verlängert sich statt Schaden zu stapeln; Feuer-Treffer auf brennende Ziele verstärkt |
| **Frost** | Element Kälte | Stapel verlangsamen Bewegung, Attackspeed und Timepuls; mit dem 5. Stapel eingefroren |
| **Überbrückung** | Element Elektro | offen |
| **Terra** | Element Erde | **offen** (alte Idee verworfen, siehe 6.G) |
| **Virus** | Element Gift | Schadens-Status: Stapel sammeln sich, ein fester Timer verbraucht sie; mehr Stapel = mehr Schaden |
| **Flooded** | Element Wasser | bis 5 Stapel, je −x % Waffenschaden; bei 5 Stapeln 5 s lang +20 % Elementarbelastung |
| **Instabil** | nicht elementar | Jeder Stapel reserviert 1 % der max. HP. Mehr Stapel als Prozent Leben → der ARC zerfällt. |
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

- ☑ (6.0i) Reparaturblockade blockiert **nicht** die Schildregeneration.
- ☑ (6.0j) Verwundbar verstärkt bewusst auch die Kernschmelze (Endspiel-Hebel).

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

- ☑ (6.E7) Der Blitz legt **keine** Belastung beim ARC an, von dem er ausgeht. Löst er bei einem anderen ARC einen neuen Blitz aus, darf dieser zum ersten zurückspringen und ihm erneut Schaden machen (und Belastung anlegen). Ein ARC kann mehrfach **Ableiter** sein, aber wegen der Abklingzeit nicht dauerhaft Blitze auslösen.
- ☑ (6.E8) Höchstens **5 Stapel** pro Blitz; der Rest wartet.

- ☑ (6.E9) **Kritikalitätsregel [FEST]:** Sprünge × Ketten-Belastung bleibt **immer unter 100**, auch mit Buffs. Dadurch klingen Kettenreaktionen von selbst ab; die Abklingzeit begrenzt nur das Tempo.
- ☑ (6.E10) **Besitz von Stati [FEST]:** Ein Status gehört dem Angreifer, dessen Belastung die 100 erreicht hat. Ein Folge-Blitz gehört dem Besitzer des auslösenden Blitzes (die Kette bleibt beim ursprünglichen Angreifer). Wichtig für „gesamter Schaden“-Verstärkungen und „bei Kill“-Effekte.

### 6.F Flooded (Wasser) ☑

- ☑ Höchstens **5 Stapel**, je Stapel hält 4 s; je Stapel **−5 % Waffenschaden** des Ziels (nur normale Angriffe), als negativer Eintrag im additiven Topf der Verstärkungen; Summe nie unter −50 %.
- ☑ Bei 5 Stapeln: **+20 % Elementarbelastung** am Ziel für **5 s**, für alle **anderen** Elemente (nicht Wasser). Die Phase startet erst neu, wenn sie abgelaufen ist.
- ☑ Wasser ist das **Support-Element gegen Gegner**.

### 6.G Terra (Erde) ☐ – verworfen, neu zu klären

> **Verworfen:** Sustainer haben normale Schadenswaffen; Reparatur kommt nur aus Fähigkeiten und Passiven. Ein Element an der Reparatur-Wirkung passt nicht. Die Punkte unten sind nur noch Archiv. Gültig bleiben: Kategorie **positiver Status** (Buff), Cleanse entfernt nur negative Stati, Erschütterung vorgemerkt.


- ☑ Element = Zusatz an einer Waffe **oder** an einer Reparatur-/Schildgabe-Wirkung. Terra ist das einzige Element der zweiten Art.
- ☑ Jede Reparatur-Anwendung (Tick oder Impuls) legt den Elementarwert an wie ein Treffer; bei 100 bekommt der **Verbündete** einen Terra-Stapel.
- ☑ Je Stapel **+5 % erhaltene Reparatur** (nur Leben), max. **5 Stapel**, je **4 s**.
- ☑ Neue Kategorie **positiver Status**; **Cleanse entfernt nur negative Stati**.
- ☑ Konter: Reparaturblockade macht Terra wirkungslos.
- ☑ „Unterbrechen“ (Erschütterung) wird später als **nicht elementarer** Status für schwere Waffen vorgemerkt.

## Block 7 ☑ (übernommen in `game-design.md` 5.4/5.6)

Rundung: einmal pro Treffer am Ende, abrunden, mindestens 1 · Deckel der Schadensreduktion 50 % (Platzhalter) · Phasen eines Schritts inkl. Stati; Folge-Blitze im nächsten Schritt · Reparatur vor der Todesprüfung.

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

- ☑ (8.11/8.18) Alle übrigen EN-Vorschläge bestätigt; das Glossar hat keine kursiven Einträge mehr.
- ☑ (8.14) Schildregeneration = **Shield Recovery**.
- ☑ (8.15) Klassen\* und Typnamen sind **Arbeitsnamen** bis zur Namensrunde (B.15).
- ☑ (8.16) Unstable, Corrosion, Broken, Vulnerable, EMP, Repair Lock, Stagger.
- ☑ (8.17) Positiver Status = **Buff**, negativer Status = **Debuff**.

---|---|---|
| 8.11 | Restliche Begriffe: Spalte EN im Glossar (*kursiv* = Vorschlag). Bitte einmal drüberschauen. | – |
| 8.14 | **Shield Recharge** (Schildgabe) und **Shield Regen** (Regeneration vom Material) liegen nah beieinander. Reicht das, oder soll die Regeneration anders heißen (z. B. **Shield Regen** → „Recovery“)? | Regeneration = **Shield Recovery**. |
| 8.16 | **EN-Namen der nicht elementaren Stati** (stehen noch nicht im Glossar). | Instabil = **Unstable**, Korrosion = **Corrosion**, Gebrochen = **Broken**, Verwundbar = **Vulnerable**, EMP = **EMP**, Reparaturblockade = **Repair Lock**, Erschütterung (vorgemerkt) = **Stagger**. |
| 8.17 | Positiver Status = *Buff Status*? Im Spiel reicht ein Wort. | **Buff** (negativer Status = **Debuff**). |
| 8.18 | Kursive Vorschläge, zu denen ich nichts anmerke (bitte nur Einspruch, sonst bestätigt): Signature Weapon, Weapon Variant, Resonance Bonus, Mothership, Hangar Slots, Attack, Hit, On-Hit Effect, Basic Attack, Weapon Ability, Pulse, Time Pulse, Combat Pulse, Passive, Operator Ability, Stun, Taunt, Kinetic/Energy/Status Damage, Damage, Damage Reduction, Penetration, Shieldbreaker, HP, Armor, Shield (SP), Element, Element Power, Buildup, Status Effect, Cleanse, Stacking, Tile, Formation, Windup, Impact, Volley, Attack Speed. | Alle bestätigen. |
| 8.15 | **Namen der Einheiten:** Klassen mit \* (Ranged, Mage, Sustainer, Amplifier) sind offiziell offen. Die Typnamen (Bastion, Warden, Bulwark, Stalker …) sind nirgends als endgültig markiert. Sind sie Arbeitsnamen? | Ja, Arbeitsnamen bis zur Namensrunde (Punkt B.15). |

---

## Block 9 – Bauform (Frame), Chassis, Fang

> **Abgelöst durch 11.14 (Battleframe).** Variante C ist aufgehoben; Bauform + Material sind zu drei festen Battleframes zusammengelegt, das Chassis ist verworfen. Die Punkte unten sind Archiv; was noch gilt, steht in `game-design.md` 4.1.

**Entschieden:**
- ☑ Man fängt einen ARC **in einer bestimmten, vorher sichtbaren Bauform**. Derselbe ARC kann in mehreren Bauformen gesammelt werden. Nur das **Chassis** ist frei austauschbar.
- ☑ Rudel können denselben Typ in verschiedenen Bauformen/Chassis mit verschiedenen Rollen enthalten.
- ☑ **Jeder ARC nur einmal im Squad** (auch bei verschiedenen Bauformen). Gleicher Typ aus verschiedenen Fraktionen: je Fraktion einer.
- ☑ **Shieldgate kommt nie vom Material**, nur von Passiven und Fähigkeiten (Schild-Builds). Die FEST-Regel bleibt.
- ☑ Designziele (standfest ↔ Glaskanone, Bauform als Rollen-Indikator, Schild weniger standfest als Leben, aber nicht durch einen Flächentreffer weg): siehe `game-design.md` 4.1.
- ☑ (9.3) Bei Klassen, die nicht über Schaden wirken, skaliert die Bauform die **Hauptwirkung** der Klasse.
- ☑ (9.5) Fang-Mechanik (Pity-System, Bauplan, Käfig, Operator-Fähigkeit) wird in der Ökonomie-Sitzung (B.13) festgelegt.
- ☑ (9.6) Mehrere Exemplare: Auswahl + Material für die Ascension.
- ☑ (9.7) **Variante C**: Bauform = wie viel (Umverteilung des Klassenbudgets), Material = welche Art + Gewicht, kein Schadensfaktor. Bewegungstempo relativ zum Klassen-Grundwert (Tank bleibt langsam).
- ☑ Später möglich: Bauform verteilt weitere Werte um, nur innerhalb von Kategorien und mit Umrechnungskursen statt 1:1.

**Feinschliff (Runde 2):** Rechnung mit 1000 Lebensleisten, ohne Shieldgate. „Haltbarkeit“ = wie viel Rohschaden der ARC schluckt, bis er fällt (ohne Regeneration).

Befund:
- **Bauform:** Haltbarkeit × Hauptwirkung ist bei Heavy und Assault **1,3 × 0,7 = 0,91**. Beide sind also 9 % schwächer als Standard; Standard dominiert.
- **SP ist als Puffer immer schlechter als HP:** Kinetik trifft SP mit ×0,8, HP mit (1 − Rüstung), ab Rüstung 20 also HP besser. Energie trifft SP mit ×1,0, HP mit ×0,8, also HP immer besser. Ohne Ausgleich ist Stahl in **beiden** Schadensarten am zähesten:

| Material | HP / SP | gegen Kinetik | gegen Energie |
|---|---|---|---|
| Stahl | 800 / 200 | 1583 | 1200 |
| Legierung | 600 / 400 | 1300 | 1150 |
| Phase | 400 / 600 | 1194 | 1100 |

  Legierung hat damit nur Regeneration und Tempo als Vorteil gegenüber Stahl.
- **Regeneration** in % der max. SP ist bei Phase sehr stark: 600 SP × 15 %/s = **90 SP/s** nach nur 2 s Pause, vermutlich mehr als ein Medic repariert.
- **Tempo** steht doppelt drin: 4.1 sagt, die Bauform verteilt „dazu Tempo“ um, die Material-Tabelle gibt ebenfalls Tempo.
- **Chassis = nur Material?** Dann sind alle Stahl-Chassis gleich, und Sammeln hat keinen Sinn.

| # | Frage | Empf. |
|---|---|---|
| 9.8 | Kann man die Bauform gegen Ressourcen **ändern**? | Offen halten; mit B.13. |
| 9.9 | ☑ **Hauptwirkung = Power** (siehe 11.11). | – |
| 9.11 | **Bauform-Faktoren** | Paare mit Produkt 1: **Heavy ×1,25 / ×0,8**, **Assault ×0,8 / ×1,25**. Grundsatz [vorgeschlagen FEST]: Haltbarkeit × Hauptwirkung ist für alle Bauformen gleich. |
| 9.12 | **Tempo:** Bauform, Material oder beide? | **Nur Material** (Gewicht). Die Bauform bleibt reine Umverteilung Lebensleisten ↔ Hauptwirkung; eine Achse je Teil. Ein Heavy-ARC wirkt durch Größe schwer, nicht durch Tempo. |
| 9.10 | **Anteil SP** je Material | Stahl 20 % · Legierung 40 % · Phase 60 % der Lebensleisten. |
| 9.13 | **Umrechnungskurs HP → SP** als Ausgleich dafür, dass SP der schwächere Puffer ist. | **1 HP = 1,2 SP** für alle Materialien (die Lebensleisten zählen in HP). Ergebnis: gegen Energie fast gleich (1240 / 1230 / 1220), gegen Kinetik Stahl klar vorn (1633 / 1400 / 1344). Das ist genau „gegen Stahl ist Energie stärker“. Phase liegt ohne Regeneration ca. 11 % hinter Stahl; das holt sie über Regeneration und Schild-Support (Overshield +50 % der max. SP wächst mit) wieder herein. |
| 9.14 | **Regeneration** neu bemessen | Wert erst festlegen, wenn die Grundwerte der Klassen und ein Medic-Wert stehen. Richtlinie: Die Regeneration von Phase liegt **unter** der Reparatur eines Medic auf ein Ziel. Vorläufig: Stahl 3 %/s nach 6 s · Legierung 6 %/s nach 4 s · Phase 10 %/s nach 2 s. |
| 9.15 | **Was ist ein Chassis außer dem Material?** | Für den Prototyp nur Material. Später: Chassis-**Stufe** (Ascension-artig, gleiches Budget je Stufe) und/oder ein kleiner **Nebeneffekt** aus einer festen Liste (z. B. Resonanzbonus mit einer Fraktion). Mit B.10/B.12 klären. |
| 9.16 | **Leben-Untergrenze:** Darf Phase mit 40 % HP auf einem Assault-ARC zu zerbrechlich werden (z. B. Assault-Sniper: 0,8 × 400 = 320 HP)? | Ja, das ist die gewollte Glaskanone. Instabil und Kernschmelze im Blick behalten, weil beide am Leben rechnen. |

**Varianten zu 9.7:**
- **A – Wie bisher:** Bauform und Material verschieben beide Zähigkeit gegen Schaden. Problem: zwei Achsen für dasselbe. Heavy + Phase ≈ Standard + Legierung; viele der 9 Kombinationen heben sich auf.
- **B – Zusammenlegen:** Nur ein Teil (Chassis mit festem Profil). Einfach, aber Bauform als Rollen-Indikator beim Fang fällt weg.
- **C – Getrennte Achsen:** Bauform = **Menge** (Leben/SP gegen Hauptwirkung, als Umverteilung eines gleichen Wertebudgets je Klasse). Material = **Art** der Verteidigung und **Gewicht** (Rüstung, Anteil SP zu Leben, Regeneration, Bewegungstempo), **kein Schadensfaktor**.

---

## Block 10 – Werte der nicht elementaren Stati ☑ (übernommen in `game-design.md` 5.4)

Alle Empfehlungen bestätigt (Platzhalter, Standarddauer 4 s), mit diesen Anpassungen:
- ☑ (10.4) **Leakage: 50 %** des Rohschadens (mit Verstärkungen, ohne Volltreffer).
- ☑ (10.5) **Instabil:** Stapel halten 5 s nach dem letzten neuen Stapel, dann geht **alle 3 s ein Stapel** weg.
- ☑ (10.6) **EMP:** Abzug **max(50 % der max. SP, 50 SP)**; danach **7 s Schild aus** (keine Regeneration, keine Schildgabe, keine Omnireparatur auf den Schild). Abzug ist kein Schaden.

---

## Block 11 – Werteblätter (A.4): Herkunft der Werte

- ☑ (11.1) **Waffe** bringt mit: Schaden je Treffer, Schadensart, Durchdringung/Schildbrecher, Attackspeed, Angriffsprofil (Zustellart, Vorlauf, Projektiltempo), Reichweite, Treffer je Angriff, Fläche, Element + Elementarwert, Puls-Typ + Parameter, Waffenfähigkeit, Treffereffekte ohne Zahl (z. B. Provokation). Zielwahl kommt von Klasse/Typ. (übernommen in `game-design.md` 5.2)
- ☑ (11.2) **Kein klassischer Healer:** Jede Waffe ist eine Schadenswaffe, auch bei Sustainern. Reparatur/Schildgabe nur aus Fähigkeiten oder Passiven. Folge: Terra (6.G) verworfen.
- ☑ (11.4) **Shieldgate ist kein Grundwert**, auch nicht beim Tank. Schadensreduktion ebenso: beides nur aus Passiven/Fähigkeiten/Buffs, nicht Teil der Grundwerte.
- ☑ (11.6) **Kein Gewicht:** Push und Pull wirken auf alle ARCs gleich (alles schwere Bots).
- ☑ (11.7) ~~Größe / Kollisionskreis kommt von der Klasse.~~ Ersetzt durch 14.9: vom **Typ**.
- ☑ (11.8) **Zielwahl und Grundverhalten** kommen von **Klasse und Typ**.
- ☑ (11.9) Das **Chassis** ist eine **Einstellung**, kein Grundwert: Es verändert Grundwerte, ist aber selbst keiner.
- ☑ (11.5) *Überholt durch 11.14/11.16.* **Verbleibende Grundwerte:** max. HP, max. SP, Rüstung, **Recovery**, Power, Bewegungstempo. Merkmale: Klasse, Typ, Fraktion, Frame, Material.
- ☑ (11.10) **Recovery** (übernommen in `game-design.md` 4.1/5.4): **ein** Wert statt Regen-Verzögerung und Regen-Rate. Ganze Zahl, höher = besser, **Legierung = 100** (wie Attackspeed: Rate, linear, 200 = doppelt so schnell).
  - Verzögerung = 400 ÷ Recovery (s) · Rate = 6 % der max. SP × Recovery ÷ 100 (je s)
  - Folge: **doppelte Recovery = halbe Wartezeit und doppelte Rate**, also auch halbe Zeit bis zum vollen Schild (≈ 2070 ÷ Recovery s, aus leerem Schild).
  - Stahl **65** (6,2 s / 3,9 %/s / voll nach ≈ 32 s) · Legierung **100** (4 s / 6 %/s / ≈ 21 s) · Phase **200** (2 s / 12 %/s / ≈ 10 s).
  - Anzeige: „Recovery 200“, Detailansicht „Schild nach 10 s ohne Schaden wieder voll“. Buffs wie bei Attackspeed: `(Grundwert + fest) × (1 + Prozent)`.
  - Die Konstanten (400 und 6 %) sind Platzhalter; die Sorge aus 9.14 (Phase-Regeneration zu stark) wird über sie gelöst, ohne die Skala zu ändern.
  - **5.12.2026:** Sorge in der Simulation bestätigt → Konstanten auf **800 und 3 %** (Assault 4 s Verzögerung, 6 %/s).
- ☑ (11.3) *Überholt durch 11.14 (Battleframe).* Frame: Integrität (HP + SP gesamt), Power, Speed. Offen: Speed = Bewegung? Frames je Klasse oder Klasse als Basis? Was bleibt fürs Material?
- ☑ (11.11) **Power** = ein Wert für die gesamte Ausgabe (Umfang siehe 11.13); nicht Dauern, Reichweiten, Statusschaden, Elementarbelastung. Kein eigener Heilfaktor.
- ☑ (11.12) **Kein ARC ist allein nutzlos.** Sustainer/Amplifier füllen eine etablierte Kampfrolle (Front/Back, Nah/Fern) mit passender Waffe und Verhalten aus, zielen aber mit Fähigkeit/Passive vor allem auf Verbündete; wirken auch auf sich selbst; Amplifier mit etwas mehr Grundschaden als Sustainer.
- ☑ (11.13) **Power skaliert alles, was ein ARC anderen gibt oder antut** (auch Buffs/Debuffs aus Passiven, z. B. Tempo-Aura, Warden-Bindung). Fest bleiben nur Werte für sich selbst (Verhärtung, Blutrausch, Schutzwall), Dauern, Reichweiten.
- ☑ (11.14) **Battleframe ersetzt Bauform + Chassis/Material** (hebt Variante C auf). Drei feste Pakete: **Heavy** (= Stahl), **Balanced** (= Legierung, früher „Standard“), **Assault** (= Phase). Je Paket: Integrität ×1,25/×1,0/×0,8 auf den Klassenwert, Power ×0,8/×1,0/×1,25, SP-Anteil 20/40/60 %, Rüstung 40/25/10 (je Klasse anpassbar: Tank-Frames mehr), Recovery 65/100/200, Tempo −10/±0/+10 %. Begründung: funktionierender, gut balancebarer Kern; keine sinnlosen Kombinationen; bessere Lesbarkeit. Der frühere Einwand gegen Variante B (Rollen-Indikator beim Fang fällt weg) greift nicht, weil der Battleframe mitgefangen wird und sichtbar ist.
- ☑ (11.15) **Chassis verworfen**, als Idee vorgemerkt (Ausrüstungsteil mit Werten/Passive oder Skill-Tree, später). Resonanzboni brauchen eine neue Grundlage.
- ☑ (11.16) Die **Klasse** liefert Grundwerte (Integrität, Tempo, Größe); Rüstung u. a. werden je **Klasse × Battleframe** im Werteblatt festgelegt.

---

## Block 12 – Matchups: Kinetik, Energie, Status gegen die Battleframes

Rechnung: Haltbarkeit (Rohschaden bis zum Ausfall) bei Klassen-Integrität 1000, ohne Shieldgate, ohne Regeneration.

**Befund Kinetik ↔ Energie (heutige Matrix):**

| Battleframe | gegen Kinetik | gegen Energie | stärker |
|---|---|---|---|
| Heavy | 1979 | 1500 | Energie +24 % |
| Balanced | 1300 | 1150 | Energie +12 % |
| Assault | 956 | 880 | Energie +8 % |

Ursache: Leben ist immer geschützt (Rüstung ≥ 10 gegen Kinetik, fester Faktor 0,8 gegen Energie), der Schild ist **ohne Shieldgate gegen Energie ungeschützt** (×1,0), gegen Kinetik aber mit ×0,8 gebremst. Kinetik ist nur gegen Leben mit Rüstung < 20 besser. Seit Shieldgate kein Grundwert mehr ist, ist Kinetik damit gegen **jeden** Battleframe die schwächere Schadensart.

| # | Option | Ergebnis (Heavy / Balanced / Assault) | Für | Gegen |
|---|---|---|---|---|
| 12.1 A | **Shieldgate je Battleframe** gespiegelt zur Rüstung (Heavy 10, Balanced 25, Assault 40) | Energie +23 % / ≈ gleich / **Kinetik +20 %** | Matrix bleibt; klassisch „Energie gegen Rüstung, Kinetik gegen Schild“; Schildbrecher wirkt immer | widerspricht 11.4 (Shieldgate kein Grundwert); Shielder verliert seine Nische (Assault ist schnell am Deckel 50); Schild wird so zäh wie Leben |
| 12.1 C | **Matrix ändern:** Kinetik auf Schild ×1,0 (statt 0,8), Energie auf Leben ×0,7 (statt 0,8) | **Energie +12 %** / Kinetik +5 % / **Kinetik +11 %** | eine einfache Regel: Schild ist neutral, das **Leben entscheidet** (Kipp-Schwelle Rüstung 30); Shieldgate bleibt reines Support-Werkzeug; „Kinetik braucht Durchdringung“ gegen Heavy bleibt (Rüstung 40 − 20 → Kinetik wieder vorn) | ändert eine FEST-Matrix; Energie verliert das Bild „gut gegen Schilde“ und wird zur Anti-Heavy-Art |

- ☑ (12.1) **Entschieden: Matrix und Shieldgate bleiben wie sie sind** (weder A noch C). Ausgleich über die Waffen: Kinetik meist schneller und mit höherem Waffenschaden, Energie vor allem über Fähigkeiten; Schadens-ARCs bekommen ihre Werkzeuge. Nachprüfen in der Simulation mit echten Werten.
- Mit Durchdringung 20 (Heute / A / C): Heavy Energie +4 % / Energie +2 % / Kinetik +11 % · Balanced Kinetik +2 % / Kinetik +12 % / Kinetik +18 % · Assault Energie +4 % / Kinetik +23 % / Kinetik +15 %.

~~Empf.: C.~~ (überholt) Begründung: hält 11.4 und „Schild weniger standfest als Leben“, gibt jeder Schadensart einen klaren Gegner (Energie → Heavy, Kinetik → Assault/Balanced), und Shieldgate/Schildbrecher bleiben ein eigenes Duell zwischen Schild-Support und seinem Konter.

**Befund Status:**
- Statusschaden ignoriert Rüstung und Shieldgate. Er ist damit grundsätzlich **am stärksten gegen Heavy**; Heavy schützt nur seine Menge an Integrität. Das ist gewollt (Konter gegen zähe Ziele).
- Gegen **Assault** wirken die Stati, die Schild und Regeneration angreifen: **EMP** (50 % von 60 % SP = 30 % der Integrität sofort, dann 7 s kein Nachschub), **Burnout** (blockiert Recovery 200 dauerhaft), **Virus** (fester Schaden gegen wenig Integrität).
- **Kandidaten für „zu stark“** (in der Simulation beobachten, A.4 legt nur Platzhalter fest):
  - 12.2 **Leakage:** 50 % des Rohschadens ohne jede Reduktion. Gegen Heavy macht ein kinetischer Treffer 0,6 aufs Leben + 0,5 Leakage = fast doppelt. Stärkstes Anti-Heavy-Werkzeug. Empf.: nur an wenigen, langsamen Einzeltreffer-Waffen oder Passiven; eigener Prüfpunkt im Statusschaden-Anteil (8).
  - 12.3 **Overload:** bis 5 × 3 % max. HP je Ziel und Sekunde, auf bis zu 4 Ziele, ignoriert Verteidigung und wächst mit der Größe des Ziels. In 10v10 mit dichten Squads sehr stark gegen Heavy/Tanks. Empf.: in der Simulation beobachten; Stellschrauben x %, Stapel je Blitz, Abklingzeit.
  - 12.4 **Verwundbar** verstärkt auch Statusschaden und Kernschmelze; zusammen mit Leakage/Overload ein Multiplikator auf Schaden, den sonst nichts reduziert.
- Im **MVP** ist nur Burnout als Element vorgesehen; die Kandidaten oben betreffen den Prototyp kaum.

---

## Block 13 – Grundwerte der Klassen (A.4)

> **Überholt durch Block 14** (neue Klassen). Zahlen bleiben als Ausgangspunkt für die Schablonen.

Die Klasse liefert **Integrität, Bewegungstempo, Kollisionskreis**; Rüstung wird je **Klasse × Battleframe** gesetzt (11.16). Alles Platzhalter. Die Zahlen legen den **Maßstab** fest; Waffenschaden wird danach daran ausgerichtet (Richtwert: ein Balanced-Ranged hält gegen einen gleichwertigen Angreifer allein ca. 15–20 s, damit Kämpfe deutlich vor der Kernschmelze bei 90 s entschieden sind).

| # | Wert | Empf. |
|---|---|---|
| 13.1 | **Integrität** (Balanced, HP + SP) | Tank **2000** · Brawler **1400** · Sustainer **1000** · Amplifier **1000** · Mage **900** · Ranged **800** |
| 13.2 | **Bewegungstempo** – Einheit | wie Attackspeed (5.7): ganze Zahl, **100 = 1 Feld/s**, höher = schneller. Battleframe: Heavy −10 %, Assault +10 %. |
| 13.2a | Bewegungstempo – Werte | Tank **80** · Brawler **130** · Amplifier **110** · Ranged **100** · Mage **100** · Sustainer **100**. Der Typ darf abweichen (z. B. Stalker springt, Flankierer schneller). |
| 13.3 | **Rüstung** je Klasse × Battleframe (Heavy / Balanced / Assault) | Tank **50 / 35 / 20** · Brawler **40 / 25 / 10** · alle anderen **30 / 15 / 5**. |
| 13.4 | **Kollisionskreis** (Radius in Feldern) | Tank **0,45** · Brawler **0,40** · alle anderen **0,35**. Der Battleframe ändert nur die **Optik** (Heavy ca. +10 %, Assault ca. −10 % Modellgröße), nicht die Kollision. |
| 13.5 | **Mage „viel Schild“** (Profil in Kap. 6) passt nicht mehr: Der SP-Anteil kommt fest vom Battleframe. | Streichen; Mage-Profil = wenig Integrität, Fähigkeitenschaden. Schild-Builds laufen über Assault + Shielder. (Mage ist nicht im MVP.) |

**Abgeleitet: HP / SP je Klasse × Battleframe** (Integrität × Faktor, SP-Anteil 20 / 40 / 60 %)

| Klasse | Heavy | Balanced | Assault |
|---|---|---|---|
| Tank | 2000 / 500 | 1200 / 800 | 640 / 960 |
| Brawler | 1400 / 350 | 840 / 560 | 448 / 672 |
| Sustainer, Amplifier | 1000 / 250 | 600 / 400 | 320 / 480 |
| Mage | 900 / 225 | 540 / 360 | 288 / 432 |
| Ranged | 800 / 200 | 480 / 320 | 256 / 384 |

**Hinweis:** Bei Assault hat sogar der Tank mehr SP als HP (640 / 960). Das passt zum Off-Tank, macht ihn aber stark anfällig für EMP (−480 SP sofort). Bewusst so lassen und in der Simulation beobachten.

---

## Block 14 – Neue Klassenstruktur, Körperform, Name

**Entschieden:**
- ☑ (14.1) **Vier Klassen:** **Frontliner** (früher Tank + Brawler), **DPS** (früher Ranged + Mage; Kinetik/Energie kommt von der Waffe, eine Trennung würde Fraktionswaffen wie den Energie-Sniper von Solaris brechen), **Support** (früher Sustainer + Amplifier), **Specialist** (alles, was aus dem Raster fällt). Klassen dienen der Orientierung des Spielers; Optik hängt am Typ. (übernommen in `game-design.md` 6)
- ☑ (14.2) **Körperform:** immer Roboter, die sichtbar eine Waffe tragen (humanoid, Panzer, Spinne …), keine Tierformen. (übernommen in `game-design.md` 2 und `tech-and-style.md`)
- ☑ (14.3) **Klassen-Grundwerte sind nur eine Vorschlagsschablone** fürs Balancing; die festen Werte stehen am Typ.
- ☑ (14.4) Der Name **ARC** wird ersetzt (Missverständnis mit engl. „back“ = zurück). Neuer Name offen.

**Noch zu klären:**

| # | Frage | Empf. |
|---|---|---|
| 14.5 | ☑ Zuordnung wie vorgeschlagen; **Stalker → DPS**. Keine Trennung Melee/Ranged-DPS. Specialist-Typen werden bei der Auswahl (B.9) geschärft. | – |
| 14.6 | ☑ erledigt durch 14.1 (eine DPS-Klasse). | – |
| 14.7 | ☑ **Battleframes je Typ, ohne starre Verhältnisse.** Schwerpunkt je Klasse (Frontliner: Mobilität, HP/SP, Synergie, nicht Schaden; DPS: Spielstil, Schaden, Mobilität). Gleicher Typ anderer Fraktion: gleiche Rollen, nicht zwingend gleiche Werte. Intuitiv bleiben. | – |
| 14.8 | ☑ ARC (siehe 14.4). | – |
| 14.9 | ☑ **Kollisionskreis vom Typ** (Körperbau); Battleframe ändert nur die Modellgröße. | – |
| 14.10 | **Klassen-Schablonen** für die 4 Klassen (ersetzt Block 13) | nach 14.11–14.13 |
| 14.11 | **Specialist** ☑ definiert: keine klassische Rolle, Battleframes mit Sonderregeln (bis zu drei Rollen), Mechaniken mit Setup-Zwang. Ideen: „Morpher“ (Heavy zäh mit Selbst-Shieldgate, Assault schnell und schadensstark), Schild-zu-Schaden-ARC. | – |
| 14.12 | ☑ **Support:** Heavy steht vorn und überlebt Fokus, Assault mehr Wirkung und Mobilität, zerbrechlich; Feinheiten nach Typ (Nahkampf-Support Heavy → Richtung Frontliner). | – |
| 14.13 | ☑ **Fester Kern:** Art der Verteidigung immer gleich gerichtet (Heavy = HP/Rüstung, Assault = SP/Recovery). | – |
| 14.14 | ☑ Arbeitsname **Morpher**. | – |

---

## Block 15 – Klassen-Schablonen (ersetzt Block 13) ☑ (übernommen in `game-design.md` 6)

- ☑ Schablonen bleiben **unscharf**, nur grobe Richtlinie. Frontliner: Integrität 2500, Schaden 10/s, Tempo 100, Rüstung 35 · DPS: 1000, 50/s, 120, 10 · Support: 1750, 30/s, 120, 20. Reichweite kommt von der Waffe.
- ☑ (15.1) **Integrität ×5** gegenüber dem ersten Nutzer-Vorschlag (500/200/350 → 2500/1000/1750), Schaden bleibt: Kämpfe ca. 20 s statt 4–5 s; Treffer bleiben groß genug für genaue Prozent-Effekte (Richtwert ≥ 20 Schaden je Treffer).
- ☑ Spannweiten der Battleframes wie vorgeschlagen.
- ~~Vorschlag Claude (1800 / 900 / 1000 …)~~ verworfen.

---

## Block 16 – MVP-ARCs Factory 10

- ☑ (16.1) **Aktive Fähigkeiten nur an der Waffe**; Passiven sind passiv und drängen keinen Typ in eine Fraktion/Schadensart. Passiven prüfen (Lancer war aktiv; Sniper „durchdringend“ erzwingt Kinetik; Conduit setzt eine springende Waffenfähigkeit voraus; Gravitor und Kryostat klingen aktiv).
- ☑ (16.2) **Factory 10 im MVP: 6 ARCs** – Molok (Bulwark), Kingx (Berserker), Kaliber (Sniper), Hysterio (Lancer), Trombus (Shielder), Rotor (Tempo). Stil F10: gebaut, Werkzeuge, abstrakt-industriell.
- ☑ (16.4) **Trennung im Werteblatt:** Typ (Passive, Verhalten, Körper) · Battleframes · Signaturwaffe (Werte, Puls, aktive Fähigkeit, Modul). Typ-Passiven werden aus Kap. 6 übernommen, nicht neu erfunden. Beispiel Sniper: Passive „erster Schuss auf neues Ziel = Volltreffer“, Waffenfähigkeit „Präzisionsschuss“ (Attackpuls 4, nächster Angriff = Volltreffer).
- ☑ (16.5) **Optik:** einfach genug für parametrische Low-Poly-Modelle; Waffe als sichtbares Modul, Waffenvarianten optisch klar unterscheidbar (z. B. Warden: Enterhaken-Kopf ↔ anderes Kopfteil; Sniper: Gewehr mit Knall ↔ Blaster).
- ☑ (16.3) Konzepte: `werteblaetter-factory10.md`, Rückfragen R1–R5 dort (alle entschieden).
- ☑ (16.6) Lancer-Passive **Bündelung**; jede Waffe eines Typs braucht eine Fähigkeit, die zur Typ-Passive passt; Passive je Typ bleibt in allen Fraktionen gleich (sonst anderer Typ).

| # | Frage | Empf. |
|---|---|---|
| 16.7 | ☑ Barret → **Kaliber**, Flash → **Rotor**. | – |
| 16.8 | ☑ Solaris-MVP: Baobab (Bastion), Tendril (Warden), Zenith (neuer DPS-Typ Heliostat), Flare (Conduit), Chlora (Medic), Bloom (Pulsar). Werteblätter: `werteblaetter-solaris.md`. | – |
| 16.9 | ☑ Blutrausch bleibt vorerst wie in Kap. 6; Balancing später. | – |

---

## Block 17 – Battleframes, Sammeln und Upgrades

**Spannung:** Battleframes sollen einen Sammel-Effekt haben (gezielt nach Heavy-Molok suchen). Gleichzeitig investiert man in ARCs (Upgrades, Waffenvarianten, evtl. Items). Bekommt man erst später den passenden Battleframe, wäre die Investition verloren. Und Fangen soll nie nur des Fangens wegen passieren.

| Option | Idee | Sammel-Effekt | Investition sicher | Fang immer sinnvoll |
|---|---|---|---|---|
| **A – Battleframe fest am Exemplar** (Stand 4.1) | Jeder gefangene ARC ist ein eigenes Exemplar mit festem Battleframe | hoch | nein (neues Exemplar = neu investieren) | nur bei neuem Battleframe |
| **B – Battleframe freischalten** | Fortschritt liegt am ARC (Fraktion × Typ). Ein Fang in einem neuen Battleframe **schaltet diesen Battleframe für den ARC frei**; man wechselt ihn danach frei (außerhalb des Kampfes). Doppelte Fänge werden zu **Upgrade-Material** für diesen ARC | hoch (jeder Battleframe muss gefunden werden) | ja | ja (Material) |
| **C – Battleframe frei wählbar** | Hat man den ARC, sind alle drei Battleframes sofort verfügbar | keiner | ja | nur über Material |
| **D – Umbau gegen Ressourcen** | Wie A, aber ein Exemplar kann gegen Ressourcen umgebaut werden | mittel | teilweise (kostet) | nur bei neuem Battleframe |

**Empfehlung: B.** Der Sammel-Effekt bleibt (Rudel zeigen, welchen Battleframe man findet), die Investition hängt nicht am Exemplar, und jeder Fang zahlt in den ARC ein. Folge: 4.1 („Eigenschaft des einzelnen ARCs“) würde zu „Eigenschaft, die man je ARC freischaltet“.

- ☑ 17.1 **Kombination aus B und D** (übernommen in `game-design.md` 3.2): Fang eines bereits besessenen ARCs in einem anderen Battleframe → **Bauplan**. Bauplan + Ressourcen → **Umbau** des ARCs; beides wird verbraucht. Waffenvarianten genauso (Rudel mit Variante, Fang kann den Bauplan droppen). **Pity-System** gegen endloses Grinden.
- ☑ 17.5 **Ressourcen:** Rudel-Beute nach gewonnenem Kampf, Schrott-Stapel in Arealen, Erze per Mutterschiff-Abbau, Loot-Cache je Fraktion (droppt alles Fraktionsrelevante).
- ☑ 17.6 Rückbau braucht einen **neuen Bauplan**.
- ☑ 17.7 Pity zählt **je Kampf**: Fangchance 6 %, +2 Prozentpunkte je Kampf ohne Fang, nach Fang zurück auf 6 %; Rebond verdreifacht sie; Rebond-Abklingzeit 10 Kämpfe.
- ☑ 17.8 Umsetzungsannahmen (1–3 bestätigt, 4 siehe 17.9):
  - Ohne Rebond: **ein** Wurf je gewonnenem Kampf; das Wrack ist ein zufälliger ARC aus dem Rudel.
  - Mit Rebond: **ein Wurf je abgeschaltetem ARC** (×3-Chance); kein zusätzlicher normaler Wurf.
  - Nur **gewonnene** Kämpfe gegen wilde Rudel zählen für Fang und Pity; die Rebond-Abklingzeit zählt alle Kämpfe.
  - Recyceln eines Wracks bringt den **Bauplan seines Battleframes** für diesen ARC (und Ressourcen), wenn man den ARC schon besitzt.
- ☑ 17.9 Was, wenn man den Battleframe des Wracks schon hat oder den Bauplan nicht will? **Entschieden** (übernommen in `game-design.md` 3.2):
  - **Wahl beim Recyceln:** „Bauplan + Ressourcen“ oder „nur Ressourcen (+50 %)“. Hat man den ARC in diesem Battleframe schon, gibt es nur die zweite Option.
  - Ungewollte Baupläne lassen sich zusätzlich später **recyceln** (kleine Menge Ressourcen) oder im **Shop verkaufen**; sie verstopfen das Lager nicht (stapeln je ARC × Battleframe).
- ☑ 17.2 Jeder Fang bringt ein **Wrack**: reparieren (spielbarer ARC, auch doppelt) oder recyceln (Ressourcen, Baupläne), später verkaufen.
- ☐ 17.3 Upgrade-System, Waffenvarianten und Items (mit Ascension, B.12)

### 17.4 Operator-Fähigkeit zum Fangen – drei Vorschläge ☑

**Entschieden:** Mischung aus A und C → **Rebond-Impuls** (`game-design.md` 3.2). Vorschläge als Archiv:

Grundlage: Wilde ARCs haben die **Verbindung zu ihrem Mutterschiff verloren**. Fangen heißt also: **neu verbinden**. Operator-Fähigkeiten sind reines Timing (4.2).

| | **A – Uplink-Fenster** | **B – Bergungsstrahl** | **C – Abschaltimpuls** |
|---|---|---|---|
| Idee | Bricht der Schild eines wilden ARCs, blinkt er kurz (ca. 1 s) im Verbindungsfenster. Tippt man ihn in dem Moment an, ist er **verbunden**. | Man tippt einen angeschlagenen wilden ARC an (unter 30 % Leben); das Schiff hängt einen Strahl an (3 s). Fällt der ARC in der Zeit, steigt die Fangchance stark. | Ein globaler Impuls (2 s): Jeder wilde ARC, der in dieser Zeit fällt, wird nicht zerstört, sondern **abgeschaltet** (Fangchance hoch). |
| Wirkung | Verbundene ARCs werden beim Fallen mit stark erhöhter Fangchance geborgen. | Gezielt auf einen ARC, z. B. den gesuchten Battleframe. | Breit, eher für den Ausgang des Kampfes. |
| Skill | Reaktion auf ein sichtbares Ereignis | den Kill vorhersehen | den Moment mit den meisten Kills treffen |
| Lesbarkeit | sehr gut (Blinken am Ziel) | gut (Strahl) | mittel (alles gleichzeitig) |
| Risiko | Bei 10v10 viele Fenster gleichzeitig; braucht klare Hervorhebung | Antippen eines Ziels ist mehr als reines Timing | sehr einfach, wenig Tiefe |

**Empfehlung: A (Uplink-Fenster).** Passt zur Lore (Verbindung wiederherstellen), belohnt Aufmerksamkeit statt Glück und ist am Modell gut lesbar. Ladung: eine Ladung je Kampf, mehr über Mutterschiff-Fortschritt. Gegen Mutterschiffe (nicht wild) wirkt sie nicht.

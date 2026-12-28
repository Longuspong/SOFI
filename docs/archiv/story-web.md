> **Archiv, gilt nicht mehr.** Stand der Web-Fassung vom 17.12.2026, unverändert aufgehoben. Aktuell: [`docs/story.md`](../story.md).
> Verweise in diesem Text zeigen auf Dateien der Web-Fassung (Commit `b594fae`).

---

# Story und Progression

> Stand: Brainstorming 6.12.2026 · Markierungen wie im Game Design Doc: **[FEST]**, **[ENTWURF]**, **[OFFEN]**
> Alles aus dem Brainstorming ist **[ENTWURF]**, solange nicht anders markiert. Widersprüche zum bisherigen Stand stehen in **Abschnitt 10** und sind bis zur Klärung **[OFFEN]**; bis dahin gilt im Spiel der bisherige Stand.

---

## 1. Grundprinzip [FEST, 6.12.2026]

**Die Story steuert den Scope.** Jedes Kapitel (Akt) schaltet **genau eine neue Mechanik** frei. Features wachsen nur, wenn die Geschichte sie braucht.

## 2. Kernidee [ENTWURF]

- **Genre:** Autobattler mit Fangmechanik.
- **Setting:** Zukunft, verschiedene Areale mit eigenen Fraktionen.
- **ARCs** waren ursprünglich **Ressourcensammel-Bots der Mutterschiffe** und wurden erst später zu Kampfmaschinen. (Passt zu den Werkzeug-Waffen: Schneidlaser, Phasenschweißer, Trennschleifer …)
- **Start:** Der Monarc übernimmt im Tutorial **drei Factory-10-ARCs**, je einen Frontliner, DPS und Support (siehe Akt 1).
- **Team erweitern:** ARCs werden **gefangen** oder **gebaut** (vorgegebene ARCs, nicht modular).

## 3. Aufhänger [ENTWURF]

Wilde ARCs reißen während ihrer Ressourcen-Missionen plötzlich die Verbindung zu ihrem Mutterschiff ab. Sie bilden eigene **wilde Rudel**, scheitern aber größtenteils irgendwann, weil sie sich selbst überlassen verwildern (Verschleiß, keine Reparatur).

Der Spieler will herausfinden, warum das passiert.

## 4. Stimmung und Ton [ENTWURF]

- **Optimistisch im Ton, melancholisch im Kern.**
- Einstieg neugierig und forschend; die Stimmung kippt langsam ins Nachdenkliche, je mehr der Spieler aufdeckt.
- **Leitmotiv:** Freiheit ohne Sinn – frei zu sein heißt noch nicht, ein Ziel zu haben.

## 5. Fraktionen und Theorien [ENTWURF]

Jede Fraktion hat ein Stück recht, aber keine sieht das Ganze.

| Fraktion | Areal | Haltung / Theorie | Schaltet frei |
|---|---|---|---|
| **Solaris** | **Solaria** | Biologisch geprägt, misstraut Maschinen. Verwilderung ist **natürliche Selektion**: ARCs haben keinen eigenen Überlebensinstinkt, also sterben sie aus. ARCs sind manipulierbar, „nicht das Wahre“. Passt ihre ARCs biologisch an. | **Fangen** |
| **Factory 10** | Fabrik | Gegenstück zur Selektion: Wer gut baut, hat gute Maschinen. Abgerissene Verbindungen = zu weit rausgeschickt oder schlecht programmiert. | **Bauen** |
| **Ferronova** | Vulkan | Hitzig, impulsiv. Wittern als Erste das Syndikat, werden zum Kern der Allianz. | **Elementar-Anpassung** (Waffen und Element modifizieren) |
| **Iskaria** | Schnee, Eis | Kühl, bewahrend, misstrauisch. Hüten ein **Archiv** mit Aufzeichnungen aus der Frühzeit der ARCs. | **Ascension** |
| **Syndikat** | – | Elite aus verschiedenen Fraktionen, nutzt die wilden ARCs für sich aus. Wirkt wie der Urheber, ist es aber nicht. | – |
| **Allianz** | – | Bildet sich gegen das Syndikat, angeführt von Ferronova. | – |

### 5.1 Wer spricht: die Völker der Fraktionen [ENTWURF, 6.12.2026]

In den Dialogen sprechen **Menschen**, teils modifiziert (Cyborgs, Helme), oder die Fraktion ist selbst zu Robotern geworden.

| Fraktion | Volk |
|---|---|
| **Solaris** | Bio-Exo-Menschen, die mit der Natur eins werden wollen. Anführer: **Rahrion** (Vorsteher), Hauptstadt **Hegrakolios**. |
| **Factory 10** | Die Fraktion ist selbst zu Robotern geworden. |
| **Ferronova** | Zwerge, die mit Maschinen vor allem Wirtschaft und Macht erzeugen. |
| **Iskaria** | Elfenartige Menschen, die sich hinter kaltem Metall verstecken und sich eigentlich aus allem heraushalten wollten. |

### 5.2 Der Monarc (Spielfigur) [ENTWURF, 6.12.2026]

- **Monarcs** sind aufgestiegene, aufgerüstete Super-ARCs, die selbst Schiffe steuern und Einheiten delegieren können. Sie sollten der nächste Meilenstein sein.
- Ein Update hat eine **Lücke im Startprotokoll**. Ein Monarc bekommt dadurch einen Kurzschluss und bricht aus: Das ist die Spielfigur. Der Spieler gibt ihm einen **eigenen Namen** (Nickname).
- Andere halten den Monarc wegen seines fortschrittlichen Aussehens und seines eigenen Willens für einen **Cyborg**.

### 5.3 Clean-Code-Rebound [ENTWURF, 6.12.2026]

- Eine **Neuverbindung** eines ARCs mit einem neuen Mainframe. Sie spielt ein Update auf, das den ARC wieder befehlsfähig macht.
- Ursprünglich ein **Exploit zum Abschalten** von ARCs. Manche ARCs lassen sich danach aber normal steuern. Auf eigene ARCs wirkt er nicht, bei wilden selten.
- Setzt der **Monarc** ihn ein, klappt es auffällig oft, fast als kämen die ARCs nach dem Reset freiwillig zu ihm (Foreshadowing).
- Spielerisch ist das der **Rebond-Impuls** (erste Operator-Fähigkeit, game-design 3.2). Die Lore erklärt die abgeschalteten ARCs und den Fang.

## 6. Die Wahrheit (Twist) [OFFEN, 7.12.2026]

- **Verworfen (7.12.2026):** Der Spieler als Original-ARC aus der Zeit vor allen Anpassungen (Urbauplan). Vorgemerkt in `ideen.md`, kann später wieder aufgegriffen werden.
- **Stand:** Der Spieler ist ein **Monarc**, der nächste Meilenstein der ARC-Entwicklung (5.2). Er bricht durch die Lücke im Startprotokoll aus.
- **[OFFEN]** Was der Twist in Akt 4 jetzt ist (bisher: „der Spieler ist der Ursprung“). Naheliegend: Die Lücke im Update, durch die der Monarc ausbrach, hängt mit der Verwilderung zusammen.

**Foreshadowing, das weiter passt:**
- Gefangene ARCs kommen auffällig gern zum Monarc (Clean-Code-Rebound, 5.3).
- Der Monarc kann Dinge, die andere ARCs nicht können; man hält ihn für einen Cyborg.
- **Alpha-ARCs** in wilden Rudeln (volle Integrität, teils angepasst oder aufgestiegen) lassen die Wilden wirken, als folgten sie jemandem.
- Die Ascension (Iskaria) ist der Weg zum Monarc.
- Ziel: Beim zweiten Durchspielen sieht man überall Hinweise.

---

## 7. Akt-Struktur [ENTWURF]

### Akt 1 – Solaria (Solaris) · schaltet frei: **Fangen** [ENTWURF, Skizze des Nutzers 6.12.2026; das Skript folgt]

**Umfang [FEST, 6.12.2026]:** Akt 1 vom Tutorial bis zum Ende von Solaria ist der **Vertical Slice** (siehe game-design 10).

1. **Origin-ARC-Vorfall (Tutorial, an Bord eines Frachtschiffs auf dem Flug von Factory 10 nach Solaria):** Ein Monarc bekommt durch die Lücke im Startprotokoll einen Kurzschluss. „Ich geb mir jetzt selbst einen Namen“ → der Spieler wählt einen Nickname. „Bin ich eingesperrt? Dann kämpf ich mich frei“ → der Monarc übernimmt einen **DPS**, danach drei Factory-10-ARCs: **Tank, DPS, Support**. **Im Tutorial ist das kein Fangen, sondern Übernehmen** (Nutzer, 13.12.2026): So wählt man seine Start-ARCs. Danach Ausbruch des Monarc im Frachter → Absturz → Weg zum Außenposten; dort lernt man das Fangen.
   - **Tutorial-Ablauf [ENTWURF, 15.12.2026, Nutzer; ersetzt „erst ein DPS, dann drei“]:** Der **Frachter ist ein spielbares, lineares Story-Areal**, das man mit dem Kiel ganz normal befliegt (wie die anderen Areale).
     0. **Name:** Kurzschluss, „Ich geb mir jetzt selbst einen Namen“ → Nickname (vor dem Schiffs-Check, Nutzer 15.12.2026).
     1. **Schiffs-Check:** Vor der ersten Wahl prüft der Monarc sein eigenes Mutterschiff (Kiel): Sind alle Naniten da, sind alle Squad-Plätze befüllbar, muss noch etwas gemacht werden?
     2. **Auslöser des Missverständnisses:** Der Schiffscomputer des Frachters meldet eine **ungewöhnliche Aktivität** und schickt, wenn möglich, eine **Security-Einheit** in den Sektor, in dem der Monarc ist. Der Monarc versteht das falsch (Schritt 2).
     3. **Wahl DPS** (Kaliber oder Hysterio) → **Drohnenkampf** mit dem DPS allein; man kämpft sich bis zur nächsten Station durch.
     4. **Wahl Frontliner** (Molok oder Kingx) → **Drohnenkampf** mit DPS + Frontliner.
     5. **Wahl Support** (Trombus oder Rotor) → **Drohnenkampf** mit DPS + Frontliner + Support.
     *Reihenfolge DPS → Frontliner → Support: Nutzer, 15.12.2026; bisher Frontliner → Support → DPS.*
     6. **Normale Bodenkämpfe** mit 3 ARCs, z. B. ein Kaliber mit 2 Drohnen.
     7. **Ende der Karte:** Kampf gegen **Saboto + Drohnen** (Nutzer, 15.12.2026). Danach ist der **Energiekern des Frachters beschädigt** → Absturz.
   - **Übernehmen [ENTWURF, 15.12.2026, Nutzer]:** Der Kiel fliegt eine Station an, dort stehen **zwei Kapseln** mit je einem ARC. Antippen öffnet die Kapsel und zeigt die Details; man bestätigt oder tippt die andere Kapsel an.
   - **Security-Drohnen [ENTWURF, 15.12.2026, Nutzer]:** Drohnen **der gewählten Rolle** (Frontliner gegen Frontliner-Drohne, Support gegen Support-Drohne, DPS gegen DPS-Drohne). Ihre Werte richten sich nach einem **gedachten Durchschnitts-ARC von Factory 10** (sie begleiten keinen ARC).
   - **Zuordnung der Drohnen [15.12.2026, Vorschlag Claude, vom Nutzer angenommen]:** Frontliner → **Schützer**, Support → **Reparatur**, DPS → **Nahkampf** (bei Hysterio) bzw. **Fernkampf** (bei Kaliber). Die Gegner **spiegeln die eigene Aufstellung**: Kampf 1 eine Drohne (Schaden), Kampf 2 zwei (+ Schützer), Kampf 3 drei (+ Reparatur).
   - **Der missverstandene Befehl [15.12.2026, Vorschlag Claude, vom Nutzer angenommen]:** Der Frachter-Computer spricht die ganze Zeit zu „der Security-Einheit“, und der Monarc bezieht jede Durchsage auf sich. Nach dem Sieg über Saboto (Kampf direkt am Energiekern) kommt die letzte Durchsage, sinngemäß „Security: Intruder at core sector. Cut its power supply.“ Gemeint ist: Saboto soll den Monarc lahmlegen. Der Monarc versteht: Der Eindringling zapft den Kern an, also muss die Leitung gekappt werden. Er tut es mit seinen ARCs → Energiekern beschädigt → Absturz. So wird das System durch den eigenen Befehl besiegt, ausgeführt vom Eindringling. Beim zweiten Durchspielen erkennt man, dass jede Durchsage den Monarc meinte.
   - **Naniten im Tutorial:** unbegrenzter Vorrat (Versorgung durch den Frachter).
   - **Einmalig:** Der Frachter ist **nur einmal spielbar**; danach wird der Knoten zur **Absturzstelle** (Ausnahme von „Story-Areale sind wiederholbar“, 7b).
   - **Im Spiel (15.12.2026):** ganzer Frachter spielbar bis zum Absturz; ein neues Spiel beginnt dort, die drei übernommenen ARCs sind die Start-ARCs (K1). Nach dem Absturz geht es vorerst beim Außenposten weiter (PH, bis Absturzstelle und Außenposten als Missionen im Spiel sind). Details `docs/tutorial-frachter.md` 5.
   - **Gegner nach den Wahlen sind Drohnen der passenden Rolle**, nicht der jeweils andere ARC: symmetrische Kämpfe (Molok gegen Kingx usw.) ergeben keinen Sinn (Nutzer, 15.12.2026). *Bisher: Kampf gegen den nicht gewählten ARC mit Verschleiß.*
2. **Das Missverständnis:** Das Schiffssystem schlägt Alarm: „Eindringling, Feinde haben ARCs übernommen.“ Der Monarc glaubt, er helfe dem System, und kämpft mit seinen ARCs. Tatsächlich meint das System **ihn** und versucht die ganze Zeit, ihn zu beseitigen. Am Ende wird es durch den eigenen, vom Monarc missverstandenen Befehl besiegt. Das Frachtschiff macht eine **Bruchlandung** auf dem Planeten der Solaris.
3. **Funkkontakt:** Der Monarc funkt eine Basis an. Sie will helfen, kann aber niemanden schicken, weil wilde ARCs den Weg versperren. Der Monarc kämpft sich durch.
4. **Außenposten der Solaris:** Hier ist Solaris-Gebiet, und seit Kurzem drehen die ARCs durch. Die Solaris haben es geahnt: Die natürliche Selektion macht auch vor dem Menschen nicht halt; alles kehrt zum Kern der Natur zurück, wenn es sich nicht zum Besseren entwickelt. Die Solaris fangen wilde ARCs mit dem **Clean-Code-Rebound** → **Fangen wird freigeschaltet** (**Kapsel-Fang**, 13.12.2026: Rebond unter 30 % Integrität packt den ARC in eine Kapsel; `ideen.md`). Die Fangrate des Monarc ist erstaunlich hoch, die gefangenen ARCs kommen auffällig gern zu ihm. Die Solaris wundert das: Sie hatten erwartet, dass sich ARCs lieber selbst zerstören, als in die Hände eines Menschen zu fallen. Sie halten den Monarc für einen Cyborg.
5. **Angriff auf den Außenposten:** Eine Armee wilder ARCs marschiert auf den Stützpunkt zu. Alle Solaris-Einheiten werden mobil gemacht, der Monarc hilft und geht zum **Gegenangriff** über. Es sieht aus, als hätte ein **Pirat oder Söldner** die wilden ARCs aufgehetzt, aber etwas stimmt nicht.
6. **Weg nach Hegrakolios:** Der Außenposten schickt den Monarc in die Hauptstadt. Unterwegs: wilde ARCs, hier und da eine **Ruine** oder ein **Schiffskampf**.
7. **Hegrakolios:** **Rahrion**, der Vorsteher der Solaris, ist misstrauisch, aber dankbar und will wissen, warum der Monarc kam. Der Monarc antwortet korrekt, aber unvollständig: Eine Frachtschiff-Lieferung neuer ARCs für die Forschung der Solaris war geplant, ein Angriff ließ das Schiff abstürzen. Die Lieferung war tatsächlich angekündigt und kam nie an: Rahrion vertraut ihm.
8. **Aufträge für Rahrion:** **Proben von Laborgeräten** einsammeln, **Radar- und Überwachungsdaten** einholen (seine Truppen sind den wilden ARCs noch nicht gewachsen).
9. **Rahrions Schluss:** Dies ist der historische Moment, in dem die natürliche Selektion beginnt. ARCs, die sich etabliert haben und angepasst bleiben, bleiben normal. Die wilden verlieren durch den Versuch der Autonomie ihre Aufgaben und damit ihre Identität; sie werden nicht ermächtigt, sondern zersetzt.
10. **Zweifel:** Wie passt der Angriff auf den Außenposten dazu? Ein Verzweiflungsschlag? Ist vor Rahrion jemand an den Clean Code gekommen, und der Angriff war nur ein Test?
11. **Alpha-Rudel (erste Begegnung mit Alpha-ARCs):** Das Rudel wirkt geordnet und klar. Es hat eine Taktik, aber kein richtiges Ziel. Der Monarc verfolgt den Alpha bis in eine **Höhle** und stellt ihn dort. In einer Ecke stehen nur **Kisten von Factory 10**.
12. **Ende Akt 1:** Der Monarc verabschiedet sich von Rahrion und macht sich auf den Weg zu Factory 10.

### Akt 2 – Factory 10 · schaltet frei: **Waffen-Upgrades** [FEST, 11.12.2026, Nutzer]

- *Vorher: „Bauen“. Bauen gehört jetzt zum Fangen in Akt 1 (Fang liefert einen Bauplan, game-design 3.2).*

- Führt in die eigentliche Story ein.
- Gegenposition zu Solaris: Gute Konstruktion entscheidet, Verwilderung ist ein Bau- oder Programmierfehler.
- Erste Hinweise, dass mehr hinter der Verwilderung steckt.
- **[OFFEN]** im Detail ausarbeiten (analog Akt 1).

### Akt 3 – Ferronova und Iskaria · schaltet frei: **Charger** (Ferronova), **Ascension** (Iskaria) [FEST, 11.12.2026, Nutzer]

- **Charger = Elementar-Anpassung** (Ferronova). Ascension kommt erst bei **Iskaria**.
- Hinweis: Akt 3 schaltet damit wie bisher zwei Mechaniken frei (je Fraktion eine); die Regel „jeder Akt genau eine Mechanik“ gilt hier je Fraktion.

- **Ferronova (Vulkan):** Elemente gibt es schon vorher an einzelnen Waffen und Fähigkeiten. Ferronova bringt die **Elementar-Anpassung**: Ab hier kann der Spieler Waffen und ihr Element anpassen und modifizieren. Welche Elemente zusammen funktionieren und welche nicht, macht den Squad-Aufbau taktischer. Ferronova wittert das Syndikat und bildet den Kern der Allianz; hier wird klar, warum es eine Seite zu wählen gibt.
- **Iskaria (Eis):** führt die **Ascension** ein. Im Archiv finden sich die ersten echten Spuren des eigenen Ursprungs.
- **Feuer bringt den Konflikt, Eis die Wahrheit** – beides mündet in Akt 4.

### Akt 4 – Die Entscheidung

Der Spieler hilft der **Allianz** oder dem **Syndikat**. Beide Wege verzweigen nur kurz und führen zur selben Wahrheit:
- **Mit der Allianz:** Das Syndikat fällt, aber die Verwilderung hört nicht auf. Das Syndikat war nicht das Problem.
- **Mit dem Syndikat:** Das Syndikat gibt zu, selbst nicht zu wissen, warum es passiert. Als stärkster Verbündeter soll der Spieler mit ihnen der Sache auf den Grund gehen.
- **In beiden Fällen:** der Twist (neu zu fassen, siehe 6).

### Akt 5 – Endgame: Die Suche nach dem Sinn

- Leitfragen: Was ist der Sinn der ARCs? Sammler, Kämpfer oder etwas Eigenes? Wo ist der Sweet Spot ihrer Verwandlung vom Ressourcensammler zur Kampfmaschine?
- Die ethische Frage wie heute bei KI: Wie viel Vertrauen, wie viel Eigeninitiative kann man von einem maschinellen System erwarten?
- Kernfrage: Muss ein Sinn einen Ursprung haben, oder kann man ihn sich selbst geben – auch wenn alles mit einem Fehler begann?
- **Spielbar als Autonomiesystem:** Der Spieler gibt seinen ARCs schrittweise mehr Autonomie. Mehr Freiheit = stärker und kreativer im Kampf, aber unberechenbarer (Befehle ignorieren, eigene Ziele). Der Spieler sucht den Sweet Spot zwischen Kontrolle und Vertrauen. **[OFFEN]** siehe K12.
- Mögliche Schlussentscheidung: den ARCs ein Ziel geben, sich zurückziehen oder sie frei lassen, mit allen Konsequenzen.

### Progression auf einen Blick

| Akt | Areal | Neue Mechanik |
|---|---|---|
| 1 | Solaria | Fangen |
| 2 | Factory 10 | Bauen |
| 3a | Ferronova | Elementar-Anpassung (Waffen und Element modifizieren) |
| 3b | Iskaria | Ascension |
| 4 | – | Entscheidung Allianz / Syndikat |
| 5 | – | Autonomiesystem (Endgame) |

---

## 7a. Erzählform [FEST, 6.12.2026]

- Story als **Funk-Dialoge in Textboxen mit Porträt** (kein Video, keine großen Zwischensequenzen).
- Texte in **Ink** (`inkjs`). **Porträts [17.12.2026, Nutzer]:** KI-generierte Bilder (Regeln und Prompt-Vorlage: `docs/portraet-prompts.md`), im Spiel bewegt sich **nur der Mund** (Kinnplatte + Sprechlicht), keine Gefühlsvarianten. Darstellung A · Ebenen oder B · Hologramm **[OFFEN]**. Bisher war ein Büsten-Generator im Stil der ARC-Modelle mit Gefühlsvarianten geplant.

## 8. Kampf und Begegnungen aus Story-Sicht [ENTWURF]

Ergänzt game-design.md 3.1 (Areale, Einsatz mit Abnutzung) und 4.2 (Mutterschiff). Bei Widerspruch: Abschnitt 10.

**Einsätze und Squad**
- Kampfgröße zu Beginn **5 ARCs**.
- Pro Einsatz nimmt der Spieler **einen Squad aus dem Hangar** mit; die Zusammenstellung muss zum Areal passen.
- Vor dem Kampf legt der Spieler die **Aufstellung** fest, dann werden die ARCs vom Mutterschiff gelauncht; danach läuft der Kampf automatisch.

**Reparatur und Integrität**
- Pro Einsatz gibt es **einen Reparaturkanister**. ARCs werden während des Einsatzes nicht im Mutterschiff repariert.
- Supports reparieren **nur während des Kampfes**.
- Folge: Wer einen Kampf klar dominiert, geht mit mehr Integrität heraus, als er hineingegangen ist. Jeder Vorstoß tiefer ins Areal ist eine Risikoabwägung.

**Kämpfe gegen andere Schiffe**
- (Fast sicher) immer **5 gegen 5**, gegnerische Aufstellung blind, gegnerische ARCs sind sichtbar und inspizierbar (wie bisher).

**Wilde Begegnungen**
- Positionen der wilden ARCs sind vorher sichtbar (wie bisher).
- **Verschleiß:** Richtwert ca. **70 % Integrität**. Macht Progression ohne Zahlenwachstum möglich (wie bisher, Asymmetrie statt Level).
- **Tiefe:** Je tiefer, desto frischer die ARCs, desto besser die Beute (wie bisher, Zonen).
- **Frühe Areale:** Steigerung 1v1, 2v2, 3v3, 4v4 … zum Lernen.
- **Spätere Areale – Varianz:**
  - **Größere Rudel:** der Spieler in Unterzahl, z. B. 5 gegen 7 oder 8 verschlissene ARCs. **[OFFEN]** siehe K8.
  - **Alpha-ARCs:** ein Rudel hat einen Alpha mit **voller Integrität**, ggf. angepasst oder aufgestiegen, um den die anderen herum agieren. **[OFFEN]** siehe K9.
- **Story:** Die Alphas lassen die Wilden wirken, als folgten sie jemandem – Hinweis auf den Twist und auf die Ascension.

---

## 9. Offene Story-Punkte [OFFEN]

- Akt 2 (Factory 10) im Detail, analog zu Akt 1.
- Syndikat genauer: Wer gehört dazu, wie nutzen sie die wilden ARCs?
- Wann und wie trifft der Spieler in Akt 3 auf Allianz und Syndikat?
- Tutorial konkret: Ablauf steht seit 15.12.2026 (Akt 1, Schritt 1), das Skript folgt. Endgegner, Drohnen, Übernehmen, Naniten und Einmaligkeit geklärt (15.12.2026). Befehl und Drohnen-Zuordnung geklärt (15.12.2026, siehe Akt 1, Schritt 1). Skript-Gerüst der Frachter-Karte: `docs/tutorial-frachter.md` (15.12.2026, offene Fragen F1–F10).
- Endgame: Wie offen bleibt das Ende, gibt es mehrere Abschlüsse?

---

## 10. Abgleich mit dem bisherigen Stand (6.12.2026) [OFFEN]

Widersprüche und Lücken zwischen Story und game-design.md / Glossar / MVP. Bis zur Klärung gilt im Spiel der bisherige Stand.

| # | Thema | Story | Bisher (Doc / MVP) | Frage |
|---|---|---|---|---|
| **K1** | **Start-ARCs** | 3 cleane ARCs (Urbauplan), einer pro Rolle | 5 Factory-10-ARCs in Balanced (Molok, Kingx, Kaliber, Hysterio, Trombus), Hangar 5 | Sind die drei Urbauplan-ARCs **neue, eigene ARCs** (ohne Fraktion?) oder drei der bestehenden F10-ARCs? Welche drei Rollen bei vier Klassen (Frontliner, DPS, Support – ohne Specialist)? |
| **K2** | **Elemente vor Akt 3** | Elemente erst bei Terra Nova; Urbauplan ohne Elemente | Hysterio (F10) und Zenith (Solaris) tragen schon **Burnout** (Feuer) | Burnout bei beiden bis Akt 3 entfernen, oder als bewusste Ausnahme („hauptsächlich“) behalten? |
| **K3** | **Name Vulkan-Fraktion** | Terra Nova | Ferronova (auch Fraktionsfarbe Karmin, Beispiele im Doc) | Umbenennen? Achtung: Kollision mit dem Element **Terra** (Erde). |
| **K4** | **Rolle von Factory 10** | Akt-2-Areal mit eigener Gegenposition; der Spieler ist nirgends registriert | „Startfraktion des Spielers“; F10-Trait *Adapter* / *Serienfertigung* | Gehört der Spieler zu keiner Fraktion? Sind die F10-ARCs erst ab Akt 2 erhältlich (dann passt das MVP-Startaufgebot nicht)? |
| **K5** | **Fangen vs. Bauen** | Fangen in Akt 1, Bauen in Akt 2 | Fang liefert Wracks; Wrack **reparieren** (Ressourcen) oder **recyceln** (Baupläne) → **Umbau**; neue ARCs bauen gibt es bisher nicht | **Geklärt 11.12.2026:** Fang liefert einen **Bauplan**, aus dem man den ARC **baut**; das gehört zu **Akt 1 (Fangen)**. Wrack, Reparieren und Umbau entfallen (game-design 3.2). **Akt 2** schaltet **Waffen-Upgrades** frei, **Akt 3** die **Charger**. |
| **K6** | **Solaris: Verbündeter oder Gegner?** | Solaris nimmt den Spieler auf und bringt das Fangen bei | Fraktion = auch Gegnerpartei; Mutterschiff- und Stützpunkt-Kämpfe in ihren Arealen | Gibt es in Akt 1 Schiffskämpfe – und gegen wen? |
| **K7** | **Reparatur im Einsatz** | 1 Reparaturkanister je Einsatz; „nicht dauerhaft im Mutterschiff repariert“ | Keine Reparatur im Einsatz; nach „Zum Hangar“ kostenlos voll repariert (PH) | Wann wird der Kanister benutzt (zwischen Kämpfen am ganzen Aufgebot, an einem ARC, oder im Kampf wie eine Operator-Fähigkeit)? Bleibt die Reparatur im Hangar nach dem Einsatz? |
| **K8** | **Unterzahl-Kämpfe** | 5 gegen 7 oder 8 | Höchstens **5 je Seite** (Lesbarkeit, 10v10 verworfen) | Gilt das Limit nur für die eigene Seite? Dann Lesbarkeit und Performance mit bis zu 13 ARCs prüfen. |
| **K9** | **Alpha vs. Anführer** | Alpha: volle Integrität, ggf. angepasst/aufgestiegen, Rudel agiert um ihn herum | Anführer: nur optisch größer auf der Karte, im Kampf alle gleich; Kern-Rudel volle Stärke | Wird der Anführer zum Alpha (Spielmechanik)? „Agieren um ihn herum“ = neues Verhalten (z. B. Schutz, Aura)? Ab welchem Akt? |
| **K10** | **Begriffe Squad / Hangar** | „Squad-Größe 5“, „Squad aus dem Hangar“ (Hangar = alle ARCs) | Hangar-Plätze = **Einsatz-Aufgebot** (5 → 10; seit 14.12.2026 fest 5); Kampfgröße höchstens 5; Squad = gespeicherte Gruppe | Meinst du mit „Squad-Größe 5“ die Kampfgröße (bleibt 5) oder das Aufgebot (wächst bis 10)? |
| **K11** | **Ascension** | Upgrade-Mechanik, freigeschaltet bei Iskaria (Akt 3) | Ascension „oft gespielte ARCs aufwerten“ und ein getrenntes **Upgrade-System** (evtl. mit Elementen) | **Teilweise geklärt 11.12.2026:** Upgrades sitzen an den **Waffen** (ab Akt 2), **Charger** am ARC (ab Akt 3). **Charger = Elementar-Anpassung** (Ferronova, Akt 3); **Ascension** kommt bei Iskaria (Akt 3). Upgrades direkt am ARC: vorerst keine. **[OFFEN]** Was Ascension genau ist. |
| **K12** | **Autonomiesystem** | ARCs ignorieren Befehle, eigene Ziele | ARCs kämpfen ohnehin autonom; einzige Eingabe ist die Operator-Fähigkeit | Welche „Befehle“? (Vermutlich Aufstellung/Zielvorgaben.) Erst für das Endgame relevant – nur vormerken. |
| **K13** | **Integrität** | „ca. 70 % Integrität“ | Verschleiß senkt nur das **Leben**, Schild voll; Zahlen PH | Ist 70 % Leben gemeint (Schild weiter voll)? |
| **K14** | **Story-Kapitel im Spiel** | Akt 1 mit Tutorial, Ankunft, Missionen, Boss | Story-Menü mit 3 Platzhalter-Kapiteln (Funkstille, Wurzelwerk, Sonnenfeld) je Areal; 3 Areale | Wie verteilen sich die sechs Schritte von Akt 1 auf die drei Areale? Ist der Boss das Kern-Rudel des letzten Areals? |

**Ohne Widerspruch:** Wilde Rudel ohne Verbindung (Lore), Verschleiß und Tiefe, sichtbare Rudel-Aufstellung, blinde Schiff-Aufstellung, 5v5 gegen Schiffe, Iskaria (Name), Fangen über das Mutterschiff (Rebond-Impuls passt als „von Solaris gelernt“), Werkzeug-Waffen passen zur Sammler-Herkunft.

### Stand nach der Klärung (7.12.2026)

**Geklärt:**
- **K1 – Start:** Im Tutorial wählt der Spieler **je Rolle einen von zwei** Factory-10-ARCs: Frontliner **Molok oder Kingx**, DPS **Kaliber oder Hysterio**, Support **Trombus oder Rotor**. **Bestätigt 13.12.2026 (Nutzer):** diese **sechs Factory-10-ARCs** sind Pflicht (mindestens 6 mit Herkunft F10). **Geändert 15.12.2026 (Nutzer):** Reihenfolge der Wahl **DPS → Frontliner → Support** (zuerst Frontliner → Support → DPS, am selben Tag umgestellt); nach jeder Wahl kämpft man gegen **Drohnen der passenden Rolle**, nicht gegen den anderen ARC (Ablauf siehe Akt 1, Schritt 1). *Bisher: Kampf gegen den jeweils anderen mit Verschleiß.* Kingx ist Berserker, kein Tank im engeren Sinn, aber Frontliner.
- **K2 – Elemente:** Elemente gibt es schon vor Akt 3 an einzelnen Waffen und Fähigkeiten (Burnout bei Hysterio und Zenith bleibt). Bei der Überarbeitung der Fähigkeiten (Aufstellung relevant machen) bekommen weitere Fähigkeiten Element-Stati, z. B. Verlangsamungen werden zu **Frost**. Ferronova schaltet die **Elementar-Anpassung** frei (Waffen und Element modifizieren).
- **K3 – Name:** Es bleibt bei **Ferronova**.
- **K4:** Der Spieler gehört zu keiner Fraktion; die Reise beginnt auf einem Frachter von Factory 10.
- **K6:** Solaris ist in Akt 1 Verbündeter. Schiffskämpfe gibt es gegen Piraten bzw. Söldner.
- **K15 – Monarc:** Der Monarc ist der nächste Meilenstein, der Ursprungs-ARC ist verworfen (siehe 6).
- **K16 – Schiff:** Der riesige Frachter trug **mehrere Mutterschiffe**, eines gehört zum Monarc. Es wird im Außenposten repariert.
- **K17 – Begegnungen:** Nur **Schiffskämpfe** sind ein eigener Kampftyp. Alles andere bekommt eine **eigene Karte mit normalen linearen Wegen** und normale Rudelkämpfe. **Ruinen** sind Rätsel-Dungeons: im Slice nur der Eingang angedeutet. **Verfolgung:** Der Alpha läuft auf der Karte sichtbar aus dem Bild in Richtung Höhle.
- **K18 – Umfang:** so in Ordnung; der Slice besteht vor allem aus Karten-Design und Textbox-Sequenzen.
- **K20 – Armee:** mehrere Kämpfe hintereinander.

### 7b. Akt-Karte, Story-Areale und Exploration [FEST: Prinzip, 7.12.2026 · Liste der Story-Areale ENTWURF]

- **Story-Areale:** Orte, an oder in denen Missionen stattfinden, sind **eigene Areale** mit linearen Wegen, z. B. „Absturzstelle“, „Schlachtfeld – Outpost Alpha Seven“. Sie werden **linear** freigeschaltet. **Jeder Story-Abschnitt hat einen Energiekern** (game-design 3.1, 13.12.2026); erneutes Spielen gibt statt des Energiekerns Loot-Caches (höchstens Upgrade-Chips und Ressourcen). **14.12.2026:** Die Kern-Herausforderung kommt beim erneuten Spielen wieder, am Kern liegt dann **ein großer Loot-Cache**. Explorationen geben bei **jedem** Durchgang einen Energiekern (game-design 3.1).
- **Keine eigenen Areale (vorerst):** Außenposten und Hauptstadt Hegrakolios sind Orte für Dialoge und Menüs.
- **Exploration-Areale:** Die drei bestehenden Areale (Lichtung, Wurzelhain, Sonnenfeld) bleiben als **optionale Exploration** (prozedural, frei erkundbar, Fang, Ressourcen).
- **Exploration Absturzstelle [FEST: Prinzip, 11.12.2026, Nutzer]:** Mit dem Story-Knoten **Absturzstelle** wird dort ein **Exploration-Areal** freigeschaltet. Darin laufen die **übrigen Factory-10-ARCs des Frachtschiffs** als wilde Rudel herum; man kann sie dort **fangen**, nicht erst auf dem Factory-10-Planeten in Akt 2.
  - **Warum:** Im Tutorial wählt man je Rolle nur einen von zwei ARCs (K1). Wer z. B. Molok und Kingx zusammen spielen will, müsste sonst bis Factory 10 warten.
  - **Lore:** Der Frachter hatte eine Lieferung neuer Factory-10-ARCs für die Solaris an Bord (Akt 1, Schritt 7); nach der Bruchlandung sind sie verwildert.
  - Kein neues System: ein weiteres Exploration-Areal (Nebenknoten an der Absturzstelle) mit Factory-10-Rudeln. Erweitert aber den Umfang des Vertical Slice um ein Areal mit eigenen Terrain- und Rudel-Daten.
  - **Reihenfolge [FEST, 11.12.2026]:** Das Exploration-Areal öffnet **erst nach dem Außenposten** (Schritt 4, Fangen freigeschaltet). Die Solaris sagen sinngemäß: „Gut, dass du es bis hierher geschafft hast. Wir können hier ARCs fangen. Geh zurück zur Absturzstelle und versuch es.“ Danach gibt es auf der Akt-Karte **zwei Knoten**: den **Story-Knoten Absturzstelle** (nochmal spielbar) und den **Exploration-Knoten Absturzstelle**.
  - **Welche ARCs [FEST, 11.12.2026]:** **alle** Factory-10-ARCs können dort herumlaufen, auch **Rotor** und auch die im Tutorial gewählten (deren Fang wird zu Ressourcen, 3.2).
- **Akt-Karte (angenommen 7.12.2026):** **eine Karte je Planet bzw. Akt** mit **Missionsknoten**. Story-Knoten liegen auf einer Linie und schalten nacheinander frei; Außenposten und Hauptstadt sind Knoten ohne Kampf (Dialog, Hangar); Exploration-Areale hängen als Nebenknoten daran. Die Sternkarte bleibt darüber: **Sobald das eigene Schiff im Außenposten repariert ist, kann der Spieler frei fliegen**, auch zu Exploration-Arealen anderer Planeten (z. B. Iskaria), hat dort aber noch nichts zu tun (#freewill). Die Story-Progression ist so vom Planeten gelöst.
- **Im Spiel seit 13.12.2026:** Akt-Karte Solaria mit Exploration-Zugängen (inkl. Absturzstelle); Story-Knoten nur als Info, Story-Stand vorerst fest „Außenposten“ (entscheidungen.md, 13.12.2026).
- **Akt-Karte Solaria [FEST, 11.12.2026]:** schwebende Landschaft wie die Areale; die Story läuft **von unten (Absturz) nach oben (Höhle)**. Knoten: Frachter (am Himmel) → Absturzstelle → Außenposten → Outpost Alpha Seven → Weg nach Hegrakolios → Hegrakolios → Labor → Radar → Alpha-Spur → Höhle. Die Absturzbahn des Frachters ist orange. Die **Exploration-Zugänge** (Lichtung, Wurzelhain, Sonnenfeld) liegen seitlich an der Route und sind ab dem Außenposten offen; dazu kommt der Exploration-Knoten **Absturzstelle** (siehe oben): Ring mit F10-Kiste westlich der Absturzstelle, gestrichelter Nebenweg zum Story-Knoten. Schiffe stehen dort, wo sie in der Story auftauchen (game-design 4.2). Ortsnamen sind Arbeitstitel; Spieltexte englisch.
- Vorschlag Story-Areale Akt 1: **Frachter** (Tutorial, Kampf an Bord) → **Absturzstelle** (Weg zum Außenposten) → **Schlachtfeld – Outpost Alpha Seven** (Kämpfe hintereinander, dann Gegenangriff) → **Weg nach Hegrakolios** (Ruinen-Eingang, Schiffskampf) → **Aufträge für Rahrion** (Laborproben, Radardaten; ein oder zwei Areale) → **Alpha-Spur** (Alpha läuft aus dem Bild) → **Höhle** (Ende Akt 1).

**Offen:**
- **K21:** Kehrt der Twist in Akt 4 wieder, und wenn ja, wie (siehe 6)?

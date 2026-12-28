# Game Design – xARC

> Stand: 28.12.2026, Version 0.4.1 (Neufassung vom 27.12. mit dem Umbau auf Godot). Die alte Fassung liegt unverändert in [`archiv/game-design-web.md`](archiv/game-design-web.md).
> **Warum** sich so viel geändert hat, steht in [`design-diagnose.md`](design-diagnose.md). ARCs, Skilltrees und Charger im Einzelnen: [`arcs.md`](arcs.md). Geschichte: [`story.md`](story.md).

**Wie verbindlich ist was?**

- **[FEST]** = vom Nutzer so gesagt. Auch das lässt sich jederzeit ändern.
- **[ENTWURF]** = Vorschlag von Claude, so im Spiel. Gilt, bis der Nutzer es annimmt oder ändert.
- **[OFFEN]** = noch zu klären.
- **PH** = Platzhalter. **Alle Zahlen in diesem Dokument sind PH**, sofern nicht anders gesagt.

---

## 1. Das Spiel in einem Satz

> **Du läufst als Monarc durch Solaria, fängst wilde ARCs, formst jeden zu einem eigenen Charakter und gewinnst mit dem besseren Plan.** [ENTWURF]

**Der Wunsch dahinter [FEST, Nutzer, 27.12.2026]:** ein Autobattler, der mit einem Monster-Fänger verschmilzt.

- Man fängt wilde ARCs und stellt Teams zusammen.
- Die eigenen ARCs lassen sich stark formen: **Charger** ändern die Elementbelastung, der **Skilltree** ändert den Charakter.
- Gegen **wilde ARCs** kämpft man mit **drei**, gegen **andere Protagonisten 5 gegen 5**.
- In beiden Fällen gibt es **Aufstellungen mit einem Ziel** und **verschiedene Taktiken**.
- Der Spielwert: Taktiken ausprobieren, Welt und Geschichte entdecken, ARCs verbessern.
- Man läuft durch die Wälder von Solaria, kämpft, sammelt und löst Rätsel, und freut sich, wenn Taktik X oder Schadensart Y aufgeht.

**Die drei Säulen [ENTWURF]:** **Fangen · Formen · Planen.**
Prüffrage für jede neue Idee: *Macht sie eine dieser drei Säulen besser?* Wenn nicht, kommt sie in den [Ideen-Parkplatz](ideen.md).

**Leitwerte [FEST, 2026, weiter gültig]:** Bedienung vor allem anderen · Lesbarkeit auf dem Handy · Tiefe durch Zusammenstellung statt durch große Zahlen · kein Power-Creep (eine frühe Einheit wird nie durch eine bessere ersetzt) · machbar vor Hochglanz.
**Rahmen [FEST]:** keine Online-Pflicht, kein PvP, nicht kommerziell, kein Backend.

---

## 2. Die Spielschleife [ENTWURF]

```
Erkunden ──► wilder ARC in Sicht: Wer? Woraus? Welcher Plan?
   ▲                     │
   │                     ▼
neue Gegend       Plan wählen ──► Kampf (3 gegen Rudel) ──► fangen
und Geschichte           ▲                                    │
   ▲                     │ „noch mal, anders“                 ▼
   │                     └──────────────── ARC formen: Skilltree, Charger
   │                                                          │
Schiffsteil: höhere Stufen ◄── Rivale besiegen (5 gegen 5) ◄──┘
```

Jeder Schritt füttert den nächsten. Beute und Erfahrung gehen immer in das Formen, und das Formen entscheidet, welche Pläne funktionieren. Ein Rivale gibt das Schiffsteil her, mit dem deine ARCs weiter aufsteigen können (Abschnitt 5.5).

---

## 3. Der Kampf

### 3.1 Zwei Größen [FEST, Nutzer, 27.12.2026]

| | Gegen wilde ARCs | Gegen Rivalen |
|---|---|---|
| Eigene ARCs | 3 | 5 |
| Gegner | Rudel: 1 ARC + 2 Drohnen → 2 ARCs + 1 Drohne → 3 ARCs, je nach Gegend [ENTWURF] | 5 ARCs, geskillt und mit Chargern, ohne Drohnen [ENTWURF] |
| Fangen | ja | nein |
| Feld | 8,2 × 13 Felder | 9,6 × 15 Felder |

Dazu als Sonderform der **Wellenkampf** (drei Wellen nacheinander, zwischen den Wellen eine kurze Pause): Er kommt an der Absturzstelle und beim Angriff auf den Außenposten vor.

### 3.2 Der Plan vor dem Kampf [ENTWURF; dass es ihn gibt: FEST]

Vor jedem Kampf siehst du den Gegner: welche ARCs, welches Material, welcher Charger, **welche Aufstellung und Taktik**. Dann legst du deinen Plan fest. Er hat zwei Teile.

**Aufstellung = wo stehen wir, und was ist unser Ziel?** Die vier Aufstellungen kontern sich im Kreis:

```
        Wall ──schlägt──► Keil
         ▲                  │
      schlägt            schlägt
         │                  ▼
       Fächer ◄─schlägt── Zange
```

| Aufstellung | Ziel | Was wirklich passiert |
|---|---|---|
| **Wall** | Aushalten | Die Front rückt als geschlossene Linie langsam vor. Dahinter wird geschossen. |
| **Keil** | Durchbrechen | Alle stürmen schnell durch die Mitte auf die hintere Reihe. |
| **Zange** | Umgehen | Zwei laufen außen herum und fallen dem Gegner in den Rücken. Die Mitte rückt langsam nach. |
| **Fächer** | Abstand halten | Weit auseinander. Schützen weichen zurück, wenn jemand zu nah kommt. |

**Niemand steht herum** [FEST: Wunsch des Nutzers, 28.12.2026; Umsetzung ENTWURF]. Wer nicht stürmen soll, rückt langsam vor, statt auf den Gegner zu warten. Und wer hinter einem Mitstreiter steht, läuft um ihn herum, statt gegen ihn zu drücken. Vorher standen Nahkämpfer am Anfang bis zu zehn Sekunden, jetzt höchstens eine.

Wer im Vorteil ist, macht den ganzen Kampf über mehr Schaden und nimmt weniger. Das steht mit Zahlen am Knopf, zum Beispiel „+35 % Schaden, 15 % Schutz“. Der empfohlene Konter ist markiert.

**Taktik = wen greifen wir an, und wann zünden wir?**

| Taktik | Was passiert | Wofür |
|---|---|---|
| **Instinkt** | Jeder kämpft, wie es seinem Typ liegt. | wenn die ARCs verschiedene Ziele brauchen |
| **Fokus** | Alle auf einen, bis er fällt. | gegen Heiler und dicke Panzer |
| **Jagd** | Erst Unterstützer, dann Schützen; dafür offene Deckung. | mit schnellen ARCs oder großer Reichweite |
| **Leibwache** | Alle schützen den zerbrechlichsten ARC. | wenn einer den ganzen Schaden macht |
| **Salve** | Fähigkeiten sparen, dann gemeinsam verstärkt zünden. | mit starken Fähigkeiten |

**Plätze:** Jede Aufstellung hat feste Plätze (Front, Flanke, hinten). Das Spiel verteilt die ARCs sinnvoll. **Umstellen geht direkt auf dem Feld** [FEST, Nutzer, 27.12.2026]: Einen ARC **antippen** und einen anderen dafür wählen, oder ihn **auf einen anderen Platz ziehen**, dann tauschen die beiden. Das Spiel merkt sich deine Plätze für jede Aufstellung. Passt ein ARC nicht auf seinen Platz oder fehlt dem Team etwas, sagt das Spiel es in einem Satz („Rotor geht auf der Flanke unter.“ · „Wenig Schaden im Team. Zenith könnte helfen.“).

**Verbund** [FEST: Prinzip, 14.12.2026]: Ab 2, 3 und 5 verschiedenen ARCs einer Fraktion gibt es einen Bonus. Factory 10: mehr Integrität und Schaden für alle F10-ARCs. Solaris: Extraschild für die Schwächsten. Jeder ARC zählt genau einmal, für seine eigene Fraktion [ENTWURF, bisher: F10 zählte zusätzlich halb für andere]. Ein reines Team ist also stärker im Verbund, ein gemischtes flexibler bei Material und Rollen.

**Lernen:** Die Pläne kommen nacheinander, damit man jeden einmal bewusst erlebt.

| Wann | Neu |
|---|---|
| Frachter | Wall, Keil, Instinkt; im Frachtraum Fokus |
| Außenposten (Nila) | Fächer |
| Sieg über Rusk (spielt Keil + Jagd) | Jagd |
| Sieg über Nadir (spielt Zange + Salve) | Zange, Salve |
| Sieg über Thessa (spielt Fächer + Leibwache) | Leibwache |

Man lernt einen Plan also von dem, der ihn einem vorher um die Ohren gehauen hat.

### 3.3 Während des Kampfes [ENTWURF]

Die ARCs kämpfen von selbst. Du hast genau zwei Eingriffe:

- **Kapsel werfen** (nur gegen Wilde, Abschnitt 4)
- **Taktik wechseln** (danach 8 s Pause)

Dazu Tempo ×1 oder ×2 und Pause (weiter, neu planen, Rückzug). Mehr nicht: Der Plan soll den Kampf entscheiden, nicht der schnellere Finger.

### 3.4 Wer macht was? [FEST: Wunsch des Nutzers, 27.12.2026; Umsetzung ENTWURF]

„Im Kampf ist schlecht lesbar, wer was macht.“ Der Grund war dreifach: Die Figuren standen ineinander, alles passierte gleichzeitig, und zu viele Zahlen lagen darüber. Jetzt gilt:

| Regel | So sieht man es |
|---|---|
| **Jede Fähigkeit wird angesagt.** | Bevor sie wirkt, erscheint über dem ARC ein Schild mit Gesicht und Namen, in der Farbe seines Teams. Seine Kachel leuchtet gleichzeitig auf: eigene unten, Gegner oben. |
| **Eins nach dem anderen.** | Zwischen zwei Fähigkeiten desselben Teams liegen mindestens 0,7 s, zwischen den Teams 0,35 s. Vorher überlappten sich 5 gegen 5 ein Drittel aller Fähigkeiten. Ausnahme ist die Taktik *Salve*: Dort ist das gemeinsame Zünden der Sinn. |
| **Schläge und Schüsse sieht man an der Figur, nicht am Boden** [FEST, Nutzer, 28.12.2026]. | Nahkämpfer holen aus und schlagen sichtbar zu, die Waffe zieht eine Spur durch die Luft. Schützen haben Rückstoß und Mündungsfeuer, dann fliegt ein Geschoss, Blitz oder Strahl bis zum Ziel und schlägt dort ein. Auf dem Boden liegt nur noch der Kreis des Teams (und Chloras Beet, weil es wirklich dort liegt). |
| **Kingx** [FEST, Nutzer, 28.12.2026]. | Schlag rechts, Schlag links, Schlag mit beiden Armen (ein normaler Schlag, kein doppelter Schaden), dann ist der Puls voll und der Drehangriff kommt. |
| **Blau bist du, Orange ist der Gegner.** | Umriss, Kreis am Boden, Schüsse, Strahlen und Schlagspuren haben die Farbe des Teams, das sie auslöst. |
| **Abstand.** | ARCs halten mehr Platz zueinander. Vorher standen 5 gegen 5 in jedem Moment gut zwei Paare ineinander, jetzt so gut wie keins. |
| **Rückwärts statt umdrehen** [FEST, Nutzer]. | Wer zurückweicht, geht rückwärts und behält seinen Gegner im Blick. |
| **Wenige Zahlen.** | Nur Fähigkeiten und Volltreffer zeigen eine Zahl. |
| **Wenige Zeichen.** | An einem ARC stehen höchstens zwei Ladungen (Sechseck), drei Schwächungen (rund) und ein grüner Pfeil, solange ihn eine Fähigkeit stärkt. Die Hilfe („So geht das“, Seite Elemente) erklärt jedes Zeichen. |
| **Wer ist gleich dran?** | Eine gelbe Linie unter der Lebensleiste füllt sich mit dem Puls, genauso die gelbe Leiste auf der Kachel. Zählt der Puls Schläge, hat sie für jeden Schlag ein Feld: bei Kingx drei. Das neue Feld blitzt weiß auf. |
| **Jeder Schlag zählt.** [FEST: Fehlermeldung des Nutzers, 28.12.2026; Umsetzung ENTWURF] | Ein Treffer füllt immer genau ein Feld, egal was der Gegner tut. „Fähigkeit blockiert“ (Tendril, Chaos-Charger) heißt: Der Puls lädt weiter, die Fähigkeit wartet, bis die Sperre vorbei ist. Solange ist die Linie **lila**. |
| **Das Schild verdeckt den Schlag nicht.** | Der Name der Fähigkeit steht auf der Seite der Figur, auf der nicht gekämpft wird. |

### 3.5 Kampfregeln

Die Regeln der Web-Fassung (Schaden, Schild, Panzerung, Puls, Zustände, Passiven) sind unverändert übernommen. Ein Test vergleicht 72 Kämpfe Schritt für Schritt mit der alten Simulation, sie laufen auf den Punkt gleich ab (`tests/test_parity.gd`). Das Regelwerk steht im Archiv, Abschnitte 4 bis 6. Was der **Spieler** davon wissen muss:

- **Integrität** (Leben) und **Schild**. Der Schild erholt sich, wenn man eine Weile nicht getroffen wird.
- **Panzerung** schluckt einen Teil des direkten Schadens.
- Jeder ARC hat **eine Fähigkeit**. Ist seine Pulsanzeige voll, hält er kurz inne und zündet sie.
- Jeder ARC hat eine **Typ-Passive** und eine **ARC-Passive**.

Neu gegenüber der Web-Fassung [ENTWURF]:

- **Aufstellungen und Taktiken** (3.2).
- **25 % mehr Schaden für alle** und ein kleineres Feld, damit Kämpfe nicht zum Standbild werden. Die meisten dauern jetzt 15 bis 45 s, Wellenkämpfe um die Minute.
- **Überhitzung ab 40 s:** Der Schaden aller steigt langsam. So findet jeder Kampf ein Ende. Die Kernschmelze entfällt, nach 120 s zählt die übrige Integrität.
- **Charger-Elemente** (Abschnitt 6).
- **Abstand und Pause zwischen Fähigkeiten** (3.4).

### 3.6 Nach dem Kampf [ENTWURF]

- **Bericht:** Ein bis vier Sätze sagen, woran es lag („Dein Keil brach mitten durch die Zange.“ · „Feuer hat 6-mal gezündet: 412 Schaden. Genau richtig gegen Holz.“). Dazu wer wie viel beigetragen hat.
- **Volle Reparatur.** Kein Verschleiß über mehrere Kämpfe.
- **Verloren?** Man verliert nichts. „Noch mal“ führt direkt zurück zum Plan, mit einem konkreten Tipp („Euch fehlte Schaden. Nimm Zenith mit.“).
- **Gewonnen?** Schrott, Erfahrung für den ganzen Trupp (wer nur zugeschaut hat, lernt die Hälfte), manchmal mehr.

---

## 4. Fangen

**Clean-Code-Rebound:** erst mürbe machen, dann eine Kapsel werfen. [FEST: Prinzip, 13.12.2026]

- Fangbar ist ein wilder ARC unter **35 % Integrität**. Dann erscheint eine kleine Kapsel an seiner Lebensleiste. Drohnen lassen sich nicht fangen.
- Am Knopf steht die **echte Chance**: 30 % Grundwert, bis +50 % für fehlendes Leben, bis +20 % für Schwächungen von dir. Die Kapsel ruckelt dreimal. [FEST: Prinzip]
- Platzt sie auf, kämpft der ARC kurz benommen weiter. Man darf es noch einmal versuchen, **solange Kapseln da sind** (höchstens 5, mit dem Sonnensegel 8). [ENTWURF, bisher: ein Wurf je Kampf, danach sieben Kämpfe Pause]
- **Der gefangene ARC ist sofort deiner.** Man kann ihn umbenennen. [ENTWURF, bisher: Bauplan → bauen]
- **Eigenart:** Jeder wilde ARC hat genau eine, zum Beispiel *Hitzig* (schlägt schneller, hält weniger aus). Sie ist **vor dem Fang** zu sehen, gibt etwas und nimmt etwas. [ENTWURF]
- **Er wartet im Lager**, auch wenn im Trupp noch Platz ist [FEST, Nutzer, 28.12.2026]. Von dort holt man ihn am Kiel ab (Abschnitt 5.6).
- **Mehrere vom selben Typ** sind erlaubt, im Team steht jeder Typ nur einmal. [ENTWURF, Frage D2]
- Wen man nicht braucht, lässt man frei: Er lässt Schrott da, sein Charger bleibt dir. [ENTWURF]
- Rudel kommen nach etwa 5 Minuten Spielzeit wieder, mit neu gewürfelter Eigenart. [ENTWURF]

---

## 5. Einen ARC formen

Jeder ARC besteht aus fünf Schichten. Nur die ersten zwei sind vorgegeben.

| Schicht | Woher | Änderbar? |
|---|---|---|
| **Wesen:** Klasse, Typ, zwei Passiven, Waffe | fest je ARC (14 Stück) | nein |
| **Eigenart** | beim Fang gewürfelt | nein |
| **Stufe** 1 bis 20 | Erfahrung aus Kämpfen, begrenzt durch das Schiff (5.5) | wächst: je Stufe +1,2 % Integrität und Power und **ein Punkt** für den Skilltree |
| **Skilltree:** drei Wege | ein Punkt je Knoten | alles zurücksetzen für 15 Schrott |
| **Charger** | gefunden, gewonnen, gebaut | jederzeit, kostenlos |

### 5.1 Skilltree: der Charakter

**[FEST, Nutzer]:**

- „Dass man jeden Knoten im Skilltree freischalten kann, ist zu beliebig.“ (27.12.2026) Es soll eine Entscheidung sein.
- Zwischen die großen Knoten kommen **kleinere Werte-Knoten** (28.12.2026).

**So ist es jetzt [ENTWURF, Vorschlag Claude]:** Jeder ARC hat drei **Wesenszüge**. Bei Kingx: *Wüterich* (Schaden), *Dauerläufer* (hält durch), *Quälgeist* (schwächt andere). Jeder Wesenszug ist ein Weg nach unten:

```
     Wüterich            Dauerläufer          Quälgeist
     ○      ○            ○      ○             ○      ○      kleine Knoten: +5 % Schaden, +4 % Integrität …
   [ Scharfe Kante ]   [ Dickes Fell ]      [ Raue Scheibe ]
     ○      ○            ○      ○             ○      ○
   [ Im Rausch ]       [ Funkenflug ]       [ Überspannt ]  große Knoten: ändern, was der ARC kann
     ○      ○            ○      ○             ○      ○
   [ Nachsetzen ]      [ Nachglühen ]       [ Salz in die Wunde ]
     ○      ○            ○      ○             ○      ○
   ⬡ Kettenreaktion    ⬡ Zweiter Atem       ⬡ Offene Wunden   goldene Fähigkeit: ändert, wie er spielt
```

- **Eine Regel: zwei kleine, dann ein großer.** Jeder Knoten kostet genau einen Punkt, jede Stufe gibt einen.
- **Tippt man einen Knoten weiter unten an, lernt der ARC den Weg dorthin mit,** wenn die Punkte reichen. So kann man sich ein Ziel aussuchen, statt zwölfmal zu tippen.
- **Alles geht nie.** Es sind 36 Knoten, auf der höchsten Stufe 20 hat man 19 Punkte. Das reicht für einen ganzen Weg (12) und gut die Hälfte eines zweiten. Oder für drei halbe.
- **Die goldene Fähigkeit** am Ende eines Wegs kostet zusätzlich einen **Energiekern**.
- **Zurücksetzen kostet 15 Schrott** und gibt alle Punkte zurück. Man darf sich irren, aber nicht vor jedem Kampf umbauen. Ein eingebauter Energiekern bleibt dieser goldenen Fähigkeit erhalten.
- **Jeder Knoten sagt, was sich wirklich ändert**, mit dem Wert vorher und nachher: „+5 % Schaden: 44 statt 42 je Treffer“, „Einholen zieht 4,5 statt 3 Felder weit“. Schenkt ein Knoten dem Team etwas, gilt es für **alle Verbündeten**, nicht nur für die in der Nähe: Eine unsichtbare Reichweite kann niemand einplanen.
- Gegner halten sich an dieselben Regeln.
- **Waffe und Fähigkeit sind fest, Waffenvarianten gibt es nicht** [FEST, Nutzer, 13. und 27.12.2026].

**Was vorher nicht stimmte** („Das hier macht auch kein so riiiichtigen Sinn für mich“, Nutzer, 28.12.2026): Aus jeder Reihe gab es genau einen Knoten, und der letzte verlangte zwei Knoten derselben Spalte. Wer gemischt hatte, stand vor einer Sackgasse und wusste nicht, warum. Diese Bedingung gibt es nicht mehr.

### 5.2 Charger: die Elementbelastung [FEST: Prinzip; Umsetzung ENTWURF]

**Eine Regel für alle vier: Jeder Treffer füllt das Sechseck am Gegner. Ist es voll, passiert etwas.**

- **Voll nach zwei bis acht Treffern, nie nach einem** [ENTWURF, 28.12.2026]. Jeder ARC lädt je Sekunde ungefähr gleich viel. Wer oft angreift, lädt darum je Treffer wenig (Trombus: 5 Treffer), wer selten angreift, viel (Kaliber: 3 Schüsse). Bei anfälligem Material geht es schneller, bei zähem langsamer.
- **Ladung bleibt, bis sie auslöst.** Nichts läuft heimlich wieder leer. Was ein Treffer dazulädt, blitzt im Sechseck weiß auf.
- **Warum Kaliber vorher mit jedem Schuss auslöste** (Frage des Nutzers, 28.12.2026): Kaliber schießt nur alle drei Sekunden, dafür lud ein Schuss 80 von 100, bei anfälligem Material sogar 108. Das Sechseck war nie zu sehen. Jetzt lädt ein Treffer höchstens 42.
- Ein Charger je ARC, jederzeit kostenlos tauschbar. Vier in Akt 1: **Feuer, Erde, Blitz, Chaos** (Wirkung: Abschnitt 6). Weitere Elemente bringen spätere Akte.
- **Vorführung in der Werkstatt:** Wählt man einen Charger an, greift der ARC drei Übungsziele an. Man sieht das Sechseck volllaufen und was dann passiert, mit den echten Regeln. Darunter steht, nach wie vielen Treffern es bei diesem ARC so weit ist, einmal gegen Stahl und einmal gegen Holz.
- **Im Kampfplan** zeigt ein kleiner Pfeil am Charger, ob er diese Gegner schnell (grün) oder langsam (rot) auflädt.
- **Im Bericht** steht, wie oft er ausgelöst hat und wie viel Schaden das war.
- Man erkennt Charger überall gleich: ein farbiges Sechseck an Porträt und Lebensleiste, dazu leuchten Lichter und Angriffe des ARCs in seiner Farbe.
- Gewinnen, finden oder aus 40 Schrott selbst bauen.

**Was daran vorher unklar war** („Es ist unklar, was Charger machen“, Nutzer, 27.12.2026): Es lag nicht nur an den Texten. Der Erde-Charger brauchte drei volle Ladungen kurz hintereinander. Ein einzelner ARC schaffte das praktisch nie, er tat also tatsächlich nichts. Das ist behoben.

### 5.3 Das Beispiel des Nutzers, so im Spiel

| | Feuer-Kingx | Quälgeist-Kingx |
|---|---|---|
| Wunsch | „ein schadensverursachender Fire Fighter“ | „lieber Sustain und Schwächen, vielleicht mit Chaos-Charger“ |
| Charger | Feuer | Chaos |
| Skilltree | den Weg *Wüterich* bis zur goldenen Fähigkeit *Kettenreaktion*, der Rest in *Dauerläufer* | den Weg *Quälgeist* bis zur goldenen Fähigkeit *Offene Wunden*, der Rest in *Dauerläufer* bis *Funkenflug* |
| Spielt sich | springt rein, zündet an, jeder Kill lädt den nächsten Schlag | macht alle verwundbar, repariert sich an den Geschwächten, blockiert Fähigkeiten |
| Gut mit | Keil + Jagd gegen Solaris | Wall + Fokus, mit starkem Schützen dahinter |

### 5.4 Kein Power-Creep

Stufen allein sind klein (Stufe 20 ist rund 23 % über Stufe 1) und für alle gleich. Den größeren Teil macht aus, was man mit den Punkten tut. Kein ARC ersetzt einen anderen. Wer unter der Stufe der Gegend liegt, lernt schneller, wer darüber liegt, langsamer. So holt ein neuer Fang schnell auf.

### 5.5 Stufengrenze: das Schiff [FEST: Prinzip, Nutzer, 28.12.2026; Umsetzung ENTWURF]

> Nutzer: „so eine Art Erweiterung wie in Pokémon durch die Arenas (…), wahrscheinlich irgendwie mit Schiffs-Upgrades (…). Ansonsten werden die verschiedenen Akte sehr beliebig.“

**Ein ARC lernt nur so viel, wie der Kiel verträgt.** Am Anfang ist er geflickt, dann ist auf Stufe 8 Schluss. Jeder Rivale gibt ein Teil her. Man baut es auf der Seite *Schiff* ein, sieht es danach am Schiff, und die Grenze steigt.

| Teil | Von wem | Grenze | Was es noch kann |
|---|---|---|---|
| – (geflickter Kiel) | – | 8 | |
| **Ladespule** | Rusk | 12 | Wer im Trupp nur zusieht, lernt drei Viertel statt der Hälfte |
| **Triebwerksventil** | Nadir | 15 | Der Kiel fliegt: Schnellreise |
| **Sonnensegel** | Thessa | 18 | Acht Kapseln statt fünf |
| **Solaris-Herz** | Rahrion, am Ende von Akt 1 | 20 | Der Kiel kann Solaria verlassen |

- **Der Einbau kostet nichts.** Das Teil ist der Lohn, nicht der Anfang einer Sammelaufgabe.
- **An der Grenze** sammelt ein ARC noch Erfahrung für genau eine Stufe. Kommt das nächste Teil, steigt er sofort auf. Mehr ansparen geht nicht, endloses Kämpfen lohnt sich also nie.
- **Tempo:** Wer jedes Rudel einmal besiegt, steigt etwa alle zwei bis drei Kämpfe auf und steht vor jedem Rivalen null bis zwei Stufen unter der Grenze. Wer nur der Geschichte folgt, steht zwei bis fünf Stufen darunter und kann trotzdem gewinnen, mit einem guten Plan (Abschnitt 9). Wer lieber trainiert, darf das: Rudel kommen wieder.

### 5.6 Trupp und Lager [FEST, Nutzer, 28.12.2026]

> Nutzer: „mach mal nur 5 arcs im trupp und die anderen im Lager. gefangene kommen ins lager und dieses ist an jedem stützpunkt über den kiel zu erreichen.“

- **Trupp: fünf ARCs, die mit dir laufen.** Drei davon kämpfen gegen Wilde, die anderen zwei lernen beim Zusehen mit. Gegen Rivalen kämpfen alle fünf.
- **Lager: alle anderen.** Es ist an Bord des Kiel. Dort lernt niemand etwas. Filtern lässt es sich nach Schaden, Front und Hilfe. Freilassen kann man nur, wer im Lager ist.
- **Gefangene kommen immer ins Lager.**
- **Ins Lager kommt man nur am Kiel.** Er steht am Außenposten und an jedem Stützpunkt. Unterwegs ist der Reiter *Lager* gesperrt und sagt, wo der Kiel steht.

**So ist es umgesetzt [ENTWURF, Vorschlag Claude]:**

- **Stützpunkt = eingeschaltetes Funkfeuer.** Schaltet man eines ein, landet der Kiel daneben. Er kommt also von selbst nach, auch bevor man mit ihm reisen kann. Mitnehmen kann er einen erst mit dem Triebwerksventil.
- Das gilt ab Nilas Auftrag nach dem ersten Fang. Vorher ist der Kiel noch kaputt.
- **Das Lager zeigt oben die fünf aus dem Trupp und darunter alle anderen.** Ist der Trupp voll, tippt man oben an, wer dafür geht.
- **Alte Spielstände mit acht im Trupp:** Wer im Team steht, bleibt. Der Rest wartet im Lager, niemand geht verloren.

### 5.7 Die Werkstatt [FEST: „intuitiver, übersichtlicher“, Nutzer, 28.12.2026; Umsetzung ENTWURF]

Zwei Ebenen, damit immer klar ist, für wen eine Seite gilt:

| Ebene | Reiter | Was man dort tut |
|---|---|---|
| **Alle** | *Trupp* | Wer kämpft, wer läuft mit |
| | *Lager* (nur am Kiel) | Alle anderen, tauschen, freilassen |
| | *Schiff* | Teile einbauen, Stufengrenze sehen, Kapseln bauen |
| **Ein ARC** (antippen → „Formen“) | *Skilltree* | Punkte vergeben |
| | *Charger* | Element wechseln, Vorführung ansehen, Charger bauen |
| | *Werte* | Zahlen, Fähigkeit, Eigenart |

Ganz links führt ein Knopf zurück zur ersten Ebene. Gebaut wird dort, wo man es braucht. Einen eigenen Reiter „Bauen“ gibt es nicht mehr.

### 5.8 Jeder in seiner Aufgabe [FEST: Richtung, Nutzer, 28.12.2026; Zahlen PH]

> Nutzer: „Kaliber etwas weniger schaden und etwas fragieler, die anderen je nach aufgabe EFFEKTIVER machen, also beim hysterio (DD) eher etwas mehr schaden oder besseres positioning und beim Molok mehr Tanking“

| Aufgabe | ARC | Was sich geändert hat |
|---|---|---|
| **Schaden** | Kaliber | weniger Schaden, weniger Integrität |
| | Hysterio | mehr Schaden, und er **sucht sich den Platz**, von dem aus sein Strahl durch mehrere Gegner geht |
| | Zenith | mehr Schaden, heizt schneller auf |
| | Flare | schießt öfter und härter, hält mehr aus |
| **Front** | Molok | hält mehr aus, härtet schneller. Sein Stanzschlag **lenkt alle in der Nähe auf ihn** |
| | Kingx | hält mehr aus, schlägt härter, repariert sich bei jedem Kill stärker |
| | Baobab | nimmt Verbündeten mehr Schaden ab, provoziert weiter |
| | Tendril | holt jetzt wirklich jemanden **aus der hinteren Reihe**, und das öfter |
| **Hilfe** | Trombus | größerer Schild |
| | Chlora | heilt mehr |
| | Rotor | mehr Tempo für mehr Verbündete, hält mehr aus |
| | Saboto | sperrt öfter und länger, macht doppelt verwundbar |
| | Distolio | Knospen und Befall machen mehr Schaden, hält mehr aus |
| | Bloom | unverändert: Er verstärkt andere und wird mit ihnen besser |

Tendrils Beschreibung sagte schon immer „aus der hinteren Reihe“, er griff aber zuerst nach Nahkämpfern, also fast immer nach Kingx. Alle Zahlen alt und neu stehen in [`messungen.md`](messungen.md), die Werte je ARC in [`arcs.md`](arcs.md).

---

## 6. Material und Elemente [ENTWURF]

**Man sieht einem ARC an, wogegen er anfällig ist.** Dafür steht das Material seiner Fraktion [FEST: Material je Fraktion, 10.12.2026].

| Material | Fraktion | anfällig für | zäh gegen |
|---|---|---|---|
| **Holz** | Solaris | **Feuer** | Blitz |
| **Stahl** | Factory 10 | **Blitz** | Feuer |
| Obsidian | Ferronova (später) | Erde | Feuer |
| Eisstahl | Iskaria (später) | Feuer | Erde |

- **Feuer** und **Blitz** laden schnell und treffen hart, wenn sie passen. Wenn nicht, brauchen sie etwa doppelt so viele Treffer.
- **Erde** und **Chaos** wirken überall gleich. Sie sind die sichere Wahl gegen gemischte Teams.
- Schon vor dem Kampf steht beim Gegner, was hilft („Blitz gegen Stahl“).

**Was passiert, wenn das Sechseck voll ist:**

| Element | Wirkung | Gut |
|---|---|---|
| Feuer · **Brand** | Der Gegner brennt 4 Sekunden. Solange erholt sich sein Schild nicht. | gegen viel Schild |
| Erde · **Beben** | Schaden am Schild vorbei, stößt weg und bricht ab, was der Gegner gerade tut. Danach bebt es bei ihm 3 Sekunden lang nicht wieder. | gegen Dicke und lange Angriffe |
| Blitz · **Überladung** | Ein Blitz schlägt ein und springt auf bis zu drei nahe Gegner über. | gegen enge Aufstellungen |
| Chaos · **Schwäche** | reihum: verwundbar, weicher Panzer, keine Reparatur, Fähigkeit blockiert | wenn andere im Team den Schaden machen |

---

## 7. Wirtschaft [ENTWURF]

Vier Dinge, jedes mit genau einem Zweck:

| | Woher | Wofür |
|---|---|---|
| **Schrott** | Kämpfe, Kisten, Fundstücke, Freilassen | Kapseln (5), Skilltree zurücksetzen (15), Charger (40) |
| **Kapseln** | Funkfeuer füllen auf (5, später 8), Kisten, Werkstatt | Fangen |
| **Charger** | Rivalen, Kisten, Werkstatt | Element eines ARCs |
| **Energiekerne** | Rivalen, Bosse, versteckte und verschlüsselte Kisten | goldene Fähigkeiten |

Die **Schiffsteile** (5.5) sind keine Währung: Es gibt jedes genau einmal, und sie kosten nichts.

Gestrichen: Fraktionsressourcen, Erz, Baupläne, Upgrade-Chips, Naniten, Deluxe-Caches.

---

## 8. Die Welt [ENTWURF; dass sie fest und begehbar ist, folgt aus dem Wunsch „man läuft durch die Wälder“]

- **Du läufst als Monarc**, deine drei ARCs folgen dir sichtbar. Steuerung: Daumen irgendwo auflegen und ziehen. [Frage D1]
- **Eine zusammenhängende, feste Gegend.** Wege, Kisten, Leute und Reviere sind immer am selben Ort. Was du öffnest, bleibt offen.
- **Rudel sieht man vorher.** Tippen zeigt, wer es ist und welchen Plan es hat. Wer zu nah kommt, wird bemerkt.
- **Funkfeuer = Stützpunkt:** Kapseln auffüllen, Team ordnen, und der Kiel landet daneben.
- **Der Kiel** steht am Außenposten und an jedem eingeschalteten Funkfeuer. An Bord: das Lager, der Einbau der Schiffsteile und die Schnellreise (sobald das Triebwerksventil drin ist). Man sieht ihm an, welche Teile eingebaut sind.
- **Rätsel** [FEST: Regeln vom 15.12.2026]: Leitungen drehen und Lücken füllen. **Quadrat** = verschlüsselte Kisten und eine Abkürzung, **Sechseck** = die großen Anlagen (Funkfeuer im Wurzelhain, Radar, Labor). Factory 10: Zahnrad-Ketten und Ablage mit Köder. Solaris: Samen wachsen nach. Großzügige Zeit, Scheitern kostet nichts.

| Gegend | Gefühl | Wilde ARCs (Stufe) | Das Besondere |
|---|---|---|---|
| **Frachter** | Aufwachen, Missverständnis | Drohnen, Saboto (1–3) | einmalig, lehrt Kampf und Plan |
| **Absturzstelle** | Trümmer, ein erster Blick ins Weite | Rotor, Trombus, Saboto, Molok (3–5) | erster Charger; Wellenkampf am Reaktor |
| **Außenposten** | Zuhause | Chlora, Zenith, Flare, Rotor (5–6) | Oren, Nila, Tavi; Werkstatt; **Rusk** (8) |
| **Wurzelhain** | dichter Wald, Holz | Tendril, Baobab, Bloom, Chlora, Distolio (6–8) | Tavi suchen, das Nest |
| **Schlachtfeld** | Wracks, Stahl | Kingx, Molok, Kaliber, Hysterio, Flare (9–11) | **Nadir** (12) bewacht den Pass |
| **Hegrakolios** | Hauptstadt, Sonnenfelder | Zenith, Chlora, Tendril, Rotor (13–14) | Rahrion, **Thessa** (15); danach Übungskämpfe mit immer neuen Teams |
| **Altes Labor** | überwachsene Ruinen, gemischt | Kaliber, Hysterio, Trombus, Distolio … (15–17) | drei Proben, Sechseck-Rätsel |
| **Kristallhöhle** | dunkel, still, leuchtend | Rudel aus drei ARCs (17–18) | Alpha-Rudel, Ende von Akt 1 |

**Alle 14 ARCs sind in Akt 1 fangbar.**

---

## 9. Schwierigkeit

Das Ziel: **Wer nachdenkt, gewinnt fast immer. Wer immer dasselbe macht, stößt irgendwann an.** Gemessen über alle 43 Kämpfe von Akt 1 (`tools/fights.sh`, Siegquoten in %):

| Kampf | kluger Plan, gepflegtes Team | halb | immer derselbe Plan |
|---|---|---|---|
| Frachter bis Wurzelhain, ohne Rusk (22 Kämpfe) | 100 | 90–100 | 95–100 |
| Rusk (5 gegen 5) | 100 | 55 | 20 |
| Nadir (5 gegen 5) | 98 | 51 | 11 |
| Thessa (5 gegen 5) | 100 | 60 | 2 |
| Hüter des Labors | 100 | 62 | 2 |
| Höhle, schwerstes Rudel | 100 | 20 | 0 |
| Alpha-Rudel | 97 | 42 | 2 |

Gemessen mit einem Team auf der Stufe des Gegners. Mit gutem Plan gewinnt man auch zwei bis vier Stufen darunter meistens (`messungen.md`).

Ein automatischer Spieler hat Akt 1 mit den Regeln von 0.4.1 viermal ganz durchgespielt, ohne stecken zu bleiben. Der umsichtige verlor keinen Kampf, der unbedachte zwei bis vier, alle gegen Rivalen und fast immer mit dem falschen Plan. Er braucht 19 bis 23 Minuten, weil er nicht liest, nicht erkundet und kaum bastelt. Ein Mensch dürfte ein Vielfaches davon brauchen.

---

## 10. Wie spätere Akte wachsen [ENTWURF, Vorschlag; ersetzt „jeder Akt schaltet genau eine Mechanik frei“]

Akt 1 enthält alle drei Säulen im Kleinen. Jeder weitere Akt **vertieft** sie, statt etwas Fremdes daneben zu stellen.

| Akt | Fangen | Formen | Planen |
|---|---|---|---|
| **1 Solaria** | 14 ARCs, Eigenarten, Lager | 4 Charger, 3 Wesenszüge, Stufe 20, 4 Schiffsteile | 4 Aufstellungen, 5 Taktiken |
| **2 Factory 10** | neue ARCs aus Stahl | die Wege im Skilltree werden länger, neue Schiffsteile | Aufstellungen mit eigenen Plätzen |
| **3 Ferronova, Iskaria** | Obsidian, Eisstahl | neue Elemente (Frost …), Ascension | neue Taktiken |
| **4 Entscheidung** | Alphas fangen | – | Kämpfe mit Verbündeten |
| **5 Freiheit** | – | ARCs entwickeln eigenen Willen | Autonomie: mehr Kraft, weniger Kontrolle |

**Jeder Akt hat seine Stufen:** Akt 1 endet bei Stufe 20. Akt 2 bringt neue Schiffsteile und damit die nächsten Stufen. Das passt zur Idee des Nutzers vom 14.12.2026, dass das Schiff mit jedem Akt ein Modul der Fraktion bekommt, bei der man war (`ideen.md`). **[OFFEN]**, wie viele Stufen es am Ende werden. Damit der Skilltree eine Entscheidung bleibt, muss er mit den Stufen mitwachsen.

Der Inhalt der Akte 2 bis 5 bleibt, wie der Nutzer ihn in `story.md` beschrieben hat; neu ist nur, wie die Mechanik wächst.

---

## 11. Was aus den alten Regeln wurde

| Alt | Jetzt | Warum (design-diagnose) |
|---|---|---|
| Charger ab Akt 3, Skilltree ab Akt 2 | beides ab der ersten Stunde | 1 |
| Bauplan, Bauen, Recyceln, jeder ARC nur einmal | Fang ist sofort deiner, Doppelte erlaubt, Freilassen | 2 |
| Freies Setzen in runder Arena | vier Aufstellungen mit Plätzen | 4 |
| Zielregel je Typ | bleibt als Taktik *Instinkt*, vier weitere dazu | 4 |
| Elemente nur an einzelnen Waffen | Charger für alle, Material entscheidet | 5 |
| Gewürfelte Inseln, Schiff von oben | feste Welt zu Fuß, der Kiel ist Schnellreise | 6, 7 |
| Verschleiß, Naniten, endgültiges Setzen | volle Reparatur, sofort noch mal | 8 |
| 1 ARC + 3 bis 5 Drohnen | höchstens 2 Drohnen, später reine ARC-Rudel | 9 |
| Kernschmelze | Überhitzung ab 40 s | 10 |
| Fraktionsfremde Exemplare, F10 zählt halb mit (Adapter) | ein ARC = eine Fraktion (beides im Code noch möglich, im Spiel aus) | 11 |
| Schiffskampf 5 gegen 5 | Rivalen 5 gegen 5: Menschen mit Gesicht statt Schiffe | 7 |
| Hangar, Einsatz, Aufgebot | Trupp (5) mit Team (3), jederzeit umstellbar; alle anderen im Lager am Kiel | 8 |
| Upgrade-Chips | Erfahrung und Stufen, begrenzt durch das Schiff | 3 |
| Zwei Waffen je ARC | eine feste Waffe, keine Varianten [FEST, Nutzer] | 5.1 |

Unverändert: alle 14 ARCs mit Passiven, Waffen und Fähigkeiten (Zahlen am 28.12.2026 angepasst, Abschnitt 5.8) · Kampfregeln · Fraktionen und Materialien · Rätselregeln · Figuren und Geschichte.

---

## 12. Offene Fragen

**D1 bis D11** mit meinen Annahmen stehen in [`design-diagnose.md`](design-diagnose.md#fragen-an-dich). Hier steht nur die, die am meisten verändert:

**D8: Wer verträgt welchen Charger?** [OFFEN; Anstoß: Nutzer, 28.12.2026, „wenn jeder ARC auf jeden Charger Zugriff hat, macht es das nicht ein kleines bisschen beliebig?“]
Vorschlag Claude: Jeder ARC verträgt **zwei der vier**, passend zu dem, was er ist. Dann ist ein Feuerkämpfer etwas Besonderes, und wer Blitz braucht, muss den richtigen ARC fangen. Noch nicht eingebaut.

| ARC | verträgt | ARC | verträgt |
|---|---|---|---|
| Molok | Erde · Feuer | Baobab | Erde · Chaos |
| Kingx | Feuer · Chaos | Tendril | Erde · Chaos |
| Kaliber | Erde · Blitz | Zenith | Feuer (eigen) · Blitz |
| Hysterio | Feuer (eigen) · Chaos | Flare | Blitz (eigen) · Feuer |
| Trombus | Blitz · Feuer | Chlora | Erde · Chaos |
| Rotor | Blitz · Erde | Bloom | Erde · Feuer |
| Saboto | Chaos · Blitz | Distolio | Chaos · Erde |

Dazu eine Beobachtung zu den **Grundwerten** (die ich nicht geändert habe): In ausgeglichenen Kämpfen gewinnt Kaliber deutlich zu oft (80 %), Flare (22 %) und Tendril (42 %) zu selten. Einzelheiten in [`messungen.md`](messungen.md).

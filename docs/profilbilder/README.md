# ARC-Profilbilder (neu ab 15.12.2026)

> **Stand 27.12.2026 (Godot):** Diese Bilder zeigen die Modelle der **Web-Fassung**. Die aktuellen Porträts aller ARCs, Drohnen und Personen liegen in `assets/portraits/`, erzeugt mit `tools/portraits.gd`. Die Regel „jedes Modell hat Nahversion, Kampfversion und Porträt“ gilt weiter (`tests/test_assets.gd`).

Die **neuen Profilbilder** der ARCs: das Gesicht aus dem großen **Hangar-Modell (LOD0)**, nicht aus der Kampfansicht. ARCs ohne Kopf zeigen das Teil, an dem man sie erkennt. Im Spiel erscheinen sie auf dem Startbildschirm (Squad je Spielstand), in den ARC-Karten (Squad, Sammlung, Baupläne, nicht gefundene ARCs als Silhouette), groß in den Details und in der Naniten-Anzeige.

Die Bilder hier sind **erzeugt**, nicht gezeichnet: `npm run profilbilder` rendert sie mit derselben Funktion wie das Spiel (`src/render/arc-portrait.ts`); der Bildausschnitt je ARC steht in `src/render/arc-portrait-framing.ts` (`FRAMING`). Im Spiel werden sie zur Laufzeit gerendert; diese PNGs dienen zum Ansehen im Repo und als Nachweis. Nach Änderungen an einem Modell oder Bildausschnitt neu erzeugen und mit einchecken. Prüfseite im Browser: `/portraets.html`.

## Regel: jedes ARC-Modell hat drei Fassungen (Nutzer, 16.12.2026)

1. **Detailversion** – Hangar-Modell (LOD0), volles Detail.
2. **Kampfversion** – Kampfstufe (LOD1, schlank, mit Erkennungsteilen `def.slim`).
3. **Profilbild** – Eintrag in `FRAMING` + PNG `docs/profilbilder/<arc-id>.png` (aus `npm run profilbilder`).

`tests/arc-models.test.ts` prüft alle drei für jeden ARC der Spieldaten.

![Übersicht aller Profilbilder](uebersicht.png)

## Factory 10

| <img src="f10-molok.png" width="120" alt="Molok"> | <img src="f10-kingx.png" width="120" alt="Kingx"> | <img src="f10-kaliber.png" width="120" alt="Kaliber"> | <img src="f10-hysterio.png" width="120" alt="Hysterio"> | <img src="f10-trombus.png" width="120" alt="Trombus"> | <img src="f10-rotor.png" width="120" alt="Rotor"> | <img src="f10-saboto.png" width="120" alt="Saboto"> |
|---|---|---|---|---|---|---|
| **Molok**<br>Kopf mit Antenne | **Kingx**<br>Kopf, breiter Visor | **Kaliber**<br>Kopf mit Zielfernrohr | **Hysterio**<br>Körper + Laserkopf | **Trombus**<br>Schüssel + Photonenpistole | **Rotor**<br>Kuppel | **Saboto**<br>Gehäuse mit Sehschlitz |

## Solaris

| <img src="sol-zenith.png" width="120" alt="Zenith"> | <img src="sol-baobab.png" width="120" alt="Baobab"> | <img src="sol-tendril.png" width="120" alt="Tendril"> | <img src="sol-flare.png" width="120" alt="Flare"> | <img src="sol-chlora.png" width="120" alt="Chlora"> | <img src="sol-bloom.png" width="120" alt="Bloom"> | <img src="sol-distolio.png" width="120" alt="Distolio"> |
|---|---|---|---|---|---|---|
| **Zenith**<br>Sonnenscheibe | **Baobab**<br>Kopf + Astkrone | **Tendril**<br>Kopf + Blatttriebe | **Flare**<br>Kopf + Fühler | **Chlora**<br>Fächerkopf, ein Auge | **Bloom**<br>Kopf + Blütenblätter | **Distolio**<br>Distelkugel |

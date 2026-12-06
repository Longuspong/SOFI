# xARC

Taktischer 3D-Squad-Autobattler für Web/PWA (Hochformat, Touch first), später Android.
Der Spieler erkundet mit seinem Mutterschiff prozedurale Areale und schickt seine ARCs in deterministische Arena-Kämpfe.

**Status:** MVP-Schritt 2 umgesetzt (alle Screens, Solaris mit 3 Arealen). Nächstes Ziel: **Vertical Slice** = Akt 1 vom Tutorial bis zum Ende von Solaria, auf dem Nothing Phone 2a mit ≥ 30 fps (siehe `docs/entscheidungen.md`).

```
npm install
npm run dev    # Kampf im Browser (Hochformat)
npm run sim    # Kampf headless auf der Konsole
npm test       # Tests (Simulation, Spielstand, Modelle)
npm run typecheck
npm run balance  # Balancing-Prüfung (Dominanz, Ausreißer)
```

## Dokumente

- [Game Design Doc](docs/game-design.md) – Spielablauf, Ebenenmodell, Kampfsystem, Klassen, Fraktionen, MVP
- [Tech- und Style-Doc](docs/tech-and-style.md) – Stack, Architektur, Grafikstil, Bedienung
- [Glossar](docs/glossar.md) – verbindliche Begriffe
- [Story und Progression](docs/story.md) – Akte, Fraktionen, Twist, offene Konflikte
- [Entscheidungen](docs/entscheidungen.md) – datiertes Log
- [Ideen-Parkplatz](docs/ideen.md) – Ideen bis zum Vertical Slice
- [Werteblätter Factory 10](docs/werteblaetter-factory10.md) – MVP-ARCs (Entwurf)
- [Werteblätter Solaris](docs/werteblaetter-solaris.md) – MVP-ARCs (Entwurf)

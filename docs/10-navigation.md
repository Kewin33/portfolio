# 10. Navigation

Vier Wege führen überall hin. Alle lesen dieselbe Datei, `frontend/src/lib/navigation.ts`, dazu kommen die Projekte aus der Datenbank.

| Weg | Für wen |
|---|---|
| **Explorer** (Ordner-Symbol) als Git-Graph | wer sich umsehen will |
| **[Schachbrett](15-plan-home.md)** unter `/home` | wer spielen will |
| **Suche** mit Strg K oder dem Knopf oben | wer weiß, was er will |
| **Kurze Adressen** wie `/bingo` | wer einen Link bekommt |

## Aufbau

```
Über mich, Home            Eingänge, ohne Linie
├─ Lebenslauf
├─ Projekte
│  ├─ KI & Forschung
│  ├─ Robotik
│  └─ Web-Apps
└─ Spielwiese              eine Seite zum Benutzen
   ├─ Schach
   ├─ Schachfreizeit
   └─ Hobbys               nur Admin, noch leer
```

- Gruppen sind Abschnitte einer Seite (`/projects#ai`, `/play#chess`), keine eigenen Seiten.
- Welches Projekt in welche Gruppe gehört, steht in `lib/projectGroups.ts`. Neue Projekte landen erst einmal bei Web-Apps.
- Alte Adressen wie `/chess` leiten weiter.

## Explorer

- Der Pfeil öffnet die Unterseiten. Sie zweigen in einer eigenen Farbe ab.
- **Alle höheren Ebenen bleiben stehen**, auch die Einträge daneben.
- Die aktuelle Seite trägt die Marke `HEAD`.

## Tastenkürzel

Eine Taste genügt, meist der erste Buchstabe: `L` Lebenslauf, `P` Projekte, `S` Spielwiese, `H` Home, `U` Über mich, `K` Kiwin, `T` Terminal, `O` Ordner, `/` Suche, `D` Farben, `E` Sprache, `X` Verschlüsseln.

- `?` zeigt alle und schaltet sie auf Wunsch aus.
- Beim Tippen und in offenen Fenstern sind sie still.
- Die Liste steht in `lib/hotkeys.ts`.

## Suche und Extras

Die Suche findet Seiten und Befehle: Lebenslauf als PDF, Farben, Sprache, Seite verschlüsseln, Terminal. Findet sie nichts, geht die Frage an die AI.

Das Terminal hat ein eigenes Symbol und öffnet mit `Strg` und `^`. Es zeigt die Seiten als Ordner: `ls`, `cd schach`, `open puzzles`, `tree`. Dazu `sudo hire alex`. Versteckt sind der Konami-Code und ein Gruß in der Browser-Konsole.

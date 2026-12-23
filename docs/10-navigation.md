# 10. Navigation

Vier Wege führen überall hin. Alle lesen dieselbe Datei, `frontend/src/lib/navigation.ts`, dazu kommen die Projekte aus der Datenbank.

| Weg | Für wen |
|---|---|
| **Explorer** (Ordner-Symbol) als Git-Graph | wer sich umsehen will |
| **[Schachbrett](15-plan-home.md)** unter `/home` | wer spielen will |
| **Suche** mit Strg K oder dem Knopf oben | wer weiß, was er will |
| **Kurze Adressen** wie `/bingo` | wer einen Link bekommt |

## Explorer

- Unter jedem Eintrag steht in einer Zeile, was dort wartet.
- Der Pfeil öffnet die Unterseiten. Sie zweigen in einer eigenen Farbe ab.
- **Alle höheren Ebenen bleiben stehen**, auch die Einträge daneben.
- Die aktuelle Seite trägt die Marke `HEAD`.
- Noch leere Bereiche sieht nur der Admin.

## Suche und Extras

Die Suche findet Seiten und Befehle: Lebenslauf als PDF, Farben, Sprache, Seite verschlüsseln, Terminal. Findet sie nichts, geht die Frage an die AI.

Das Terminal hat ein eigenes Symbol und öffnet mit `Strg` und `^`. Es zeigt die Seiten als Ordner: `ls`, `cd schach`, `open puzzles`, `tree`. Dazu `sudo hire alex`. Versteckt sind der Konami-Code und ein Gruß in der Browser-Konsole.

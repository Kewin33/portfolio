# 10. Navigation

Vier Wege führen überall hin. Alle lesen dieselbe Datei, `frontend/src/lib/navigation.ts`, dazu kommen die Projekte aus der Datenbank.

| Weg | Für wen |
|---|---|
| **Sidebar** als Linie mit Haltestellen | wer sich umsehen will |
| **Schachbrett**, jede Figur ist eine Seite | wer spielen will |
| **Suche** mit Strg K oder dem Knopf oben | wer weiß, was er will |
| **Kurze Adressen** wie `/bingo` | wer einen Link bekommt |

## Sidebar

- Unter jedem Eintrag steht in einer Zeile, was dort wartet.
- Der Pfeil öffnet die Unterseiten. Sie zweigen direkt darunter ab.
- **Alle höheren Ebenen bleiben stehen**, auch die Einträge daneben.
- Der Weg zur aktuellen Seite ist blau, die aktuelle Haltestelle ausgefüllt.
- Seiten ohne passende Rolle bleiben mit Schloss sichtbar. Leere Entwürfe sieht nur der Admin.

## Schachbrett

Auf der Startseite, unter Schach, Schachfreizeit und Umfrage. Beim Überfahren zeigt das Brett, wohin die Figur ziehen könnte. Jede Figur trägt ihren Namen, und daneben steht dieselbe Auswahl als Liste. Tastatur und Screenreader nutzen normale Links.

## Suche und Extras

Die Suche findet Seiten und Befehle: Lebenslauf als PDF, Farben, Sprache, Seite verschlüsseln, Terminal. Findet sie nichts, geht die Frage an die AI.

Versteckt sind ein Terminal (`sudo hire alex`), der Konami-Code und ein Gruß in der Browser-Konsole.

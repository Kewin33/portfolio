# 15. Home-Seite mit 3D-Schachbrett

Status: gebaut am 23.12.2026 im Branch `feat/portfolio-polish`, noch nicht live.

## Die Idee in einem Satz

**Jeder Zug führt eine Ebene tiefer:** Du ziehst eine Figur mit Label, Schwarz antwortet zufällig, und auf den Figuren stehen neue Labels.

Das Brett liegt unter `/home`, ein leuchtendes Glasbrett im Weltraum mit three.js. Du bist immer Weiß und beginnst in der Grundstellung.

## Ablauf

```mermaid
flowchart TD
  A[Grundstellung: bis zu 8 Labels] -->|Figur mit Label ziehen| B[Schwarz zieht zufällig]
  B --> C[Neue Labels: die Unterseiten]
  C -->|Label mit Unterseiten| B
  C -->|Label Öffnen| D[Seite öffnet sich, Brett schrumpft]
  C -->|Zurück| E[Labels der Ebene darüber]
  C -->|Home| F[Labels der ersten Ebene]
  D -->|Brett-Symbol| C
```

Ein Klick auf eine Figur zieht sie von selbst. Wer mag, zieht sie auf ein Feld seiner Wahl. Beides zählt gleich.

## Beispiel

| Schritt | Du | Danach auf den Figuren |
|---|---|---|
| 1 | ziehst „Schach“ (Springer) | Analysebrett, Puzzles, Matt in einem Zug, Schachfreizeit |
| 2 | ziehst „Schachfreizeit“ | Bingo-Karten, Umfrage |
| 3 | ziehst „Bingo-Karten“ | **Öffnen** |
| 4 | klickst „Öffnen“ | Brett schrumpft, die Seite ist da |

Bereiche mit eigener Seite zeigen „Öffnen“ zusätzlich zu ihren Unterseiten.

## Erste Ebene

Am Anfang können nur Bauern und Springer ziehen, zusammen zehn Figuren. Für höchstens acht Bereiche reicht das.

| Figur | Bereich | Darunter |
|---|---|---|
| Springer b1 | Schach | Analysebrett, Puzzles, Matt in einem Zug, Schachfreizeit |
| Bauer c2 | Lebenslauf | – |
| Bauer d2 | Projekte | alle Projekte |
| Bauer e2 | Über mich | führt zur Hero-Seite |
| Bauer f2 | Studium | noch leer, mit Schloss |
| Springer g1 | Hobbys | noch leer, mit Schloss |
| Bauer a2 | Musik | noch leer, mit Schloss |
| Bauer h2 | Sport | noch leer, mit Schloss |

Studium, Hobbys, Musik und Sport siehst **nur du** als angemeldeter Admin. Alle anderen sehen kein Label, das sie nicht benutzen können.

## Regeln für die Labels

- **Höchstens acht** gleichzeitig. Gibt es mehr Seiten, zum Beispiel bei den Projekten, heißt das letzte Label „Weitere“.
- Ein Label steht nur auf einer Figur, die gerade ziehen kann.
- Ziehst du eine Figur ohne Label, spielst du einfach weiter. Ebene und Labels bleiben, sie wandern höchstens auf eine andere Figur.

## Regeln für Schwarz

- Zieht zufällig, **schlägt nie und gibt nie Schach**. Deine Figuren und Labels sind also sicher.
- Findet Schwarz keinen solchen Zug, setzt es aus.
- Du darfst schlagen, Schach geben und mattsetzen.
- Steht Schwarz im Schach und käme nur durch Schlagen heraus, gilt das als Matt für dich.
- Nach dem Matt feiert [Kiwin](16-plan-maskottchen.md) mit dir, und das Brett stellt sich auf Wunsch neu auf.

## Home und Zurück

Beides sind **Züge mit eigenem Label**. Das Spiel geht dabei weiter, nur die Ebene wechselt.

| Label | Wirkung |
|---|---|
| **Zurück** | eine Ebene höher |
| **Home** | erste Ebene |

- Auf der ersten Ebene braucht es beide nicht, auf der zweiten steht nur „Home“, weil es dasselbe wäre.
- Oben steht der Weg, zum Beispiel `Home / Schach / Schachfreizeit`.
- Die Zurück-Taste des Browsers nimmt den letzten Zug zurück. „Neu aufstellen“ beginnt von vorn.

## Eine Seite öffnen

1. Das Brett schrumpft in ein Symbol oben rechts, höchstens 600 ms.
2. Die Seite erscheint mit ihrer normalen Adresse und lässt sich teilen.
3. Ein Klick auf das Symbol öffnet das Brett wieder, **in derselben Stellung**.

Wer über einen Link direkt auf einer Seite landet, sieht dort nur das Symbol. Dahinter wartet die Grundstellung.

## Was dafür verschwindet

Das große Brett gibt es dann nur noch auf der Home-Seite.

| Früher | Jetzt |
|---|---|
| Brett auf der Startseite | Hero-Seite mit Foto |
| Brett auf „Schach“, „Schachfreizeit“, „Umfrage“ | schlichte Liste der Unterseiten |
| Brett auf der Fehlerseite | Kiwin und ein Knopf zur Home-Seite |
| Puzzle-Übersicht, Matt in einem Zug, Analysebrett | bleiben, das sind Inhalte und keine Navigation |

## Leiste oben

```
[Ordner] [Terminal]  Home / Projekte / Sidequest       Suche  Farben  DE  Login  [Brett]
```

- **Terminal** und **Ordner** sind immer als Symbole da.
- **Ordner** öffnet den Datei-Explorer. Er ersetzt die Sidebar und behält deine Linien, gezeichnet wie ein Git-Graph: ein Zweig pro Bereich in eigener Farbe, die aktuelle Seite als `HEAD`, Gesperrtes gestrichelt.
- Brett, Explorer, Terminal und Suche lesen dieselbe Seitenliste. Wer nicht spielen will, kommt über den Explorer überall hin.

## Aussehen

- Glas mit leuchtenden Kanten wie auf deinem Bild: Weiß in Türkis, Schwarz in Pink. Pink gibt es nur hier.
- Figuren mit Schild heben und senken sich leicht, wie eine Welle über das Brett.
- Schilder schweben über den Figuren und weichen einander aus. Figuren mit Label leuchten heller als die anderen.
- **Drehen:** neben den Figuren ziehen. Mausrad oder zwei Finger zoomen. Unter das Brett kommt man nicht.
- **Dunkel** ist es Glas im Weltraum, **hell** ein helles Brett vor hellem Himmel.

## Technik

| Thema | Entscheidung |
|---|---|
| 3D | three.js ohne weitere Bibliothek, erst auf `/home` geladen |
| Regeln | chess.js, ist schon dabei. Die Sonderregeln für Schwarz filtern die erlaubten Züge |
| Stellung | gespeichert, solange der Tab offen ist |
| Figuren | im Code gebaut, keine schweren 3D-Dateien |
| Glas | durchscheinendes Material mit hellen Kanten, echte Lichtbrechung wäre für 32 Figuren zu langsam |
| Sparsam | steht still, wenn der Tab verdeckt ist. Ist ein Gerät zu langsam, fällt erst das Leuchten weg, dann die Schärfe |

**Wenn 3D nicht geht** oder über den Knopf oben rechts: ein flaches Brett mit genau denselben Regeln. Tastatur und Screenreader bekommen die aktuellen Labels als Liste.

**Gemessen:** 60 Bilder pro Sekunde auf deinem Laptop. Auf einem echten Handy steht der Test noch aus.

## Wo was liegt

| Datei | Inhalt |
|---|---|
| `lib/game/rules.ts` | Regeln, Ebenen, Schilder. Tests: `node --test tests/game.test.mts` im Ordner `frontend` |
| `lib/game/store.ts` | Spielstand im Tab |
| `components/board3d/` | Szene, Figuren, Weltraum, flaches Brett |
| `lib/navigation.ts` | Seiten und Bereiche, `soon` heißt „kommt noch“ |

**Offen:** Jemand ohne Schachkenntnisse soll die Bingo-Karten finden und wieder nach Hause. Das solltest du mit einer Person ausprobieren.

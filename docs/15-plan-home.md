# 15. Plan: Home-Seite mit 3D-Schachbrett

Status: Plan vom 23.12.2026, noch nicht gebaut.

## Deine Idee

Ein leuchtendes Glasbrett im Weltraum mit three.js. Jede Figur steht für einen Bereich und trägt ein Label. Du bist Weiß, Schwarz zieht zufällig, und Matt ist möglich. Öffnet man etwas, schrumpft das Brett zu einem Symbol oben rechts.

## Das Problem mit den Schichten

Du hast recht: Erscheinen Labels erst nach Zügen, weiß niemand, wie viele Ebenen es gibt und wo etwas liegt. Dazu drei weitere Haken:

1. **Der Weg ist jedes Mal ein anderer.** Wer Bingo sucht, müsste erst die richtigen Züge finden.
2. **Figuren werden geschlagen.** Was passiert mit dem Lebenslauf, wenn der König im Schach steht oder der Läufer weg ist?
3. **Am Anfang können acht Figuren gar nicht ziehen**, nur Bauern und Springer.

## Vorschlag: Die Linie ist der Bereich

Ein Schachbrett hat schon eine Ordnung, die jeder sieht: acht Spalten.

> **Hinten steht der Bereich, davor liegen seine Seiten.**

```mermaid
flowchart LR
  F[Figur anklicken] --> L[Ihre Spalte leuchtet]
  L --> S[Jedes Feld der Spalte zeigt eine Seite]
  S --> K[Feld anklicken: Seite öffnet sich]
```

| Spalte | Figur | Bereich | Felder davor |
|---|---|---|---|
| a | Turm | Werkzeuge | Analysebrett, Bingo-Karten |
| b | Springer | Schach | Puzzles, Matt in einem Zug |
| c | Läufer | Forschung | LLM mit FHE, Bachelorarbeit |
| d | Dame | Projekte | Sidequest, IMDL, Ultimate TicTacToe, alle |
| e | König | Über mich | Lebenslauf, PDF, Kontakt |
| f | Läufer | Studium | später |
| g | Springer | Schachfreizeit | Umfrage (Schloss), Foto-Film (Entwurf) |
| h | Turm | Privat | Musik, Sport, Hobbys (Schloss) |

- **Nur zwei Ebenen, nie mehr.** Beide sind gleichzeitig sichtbar.
- Alle acht Bereiche sind von Anfang an beschriftet. Nichts versteckt sich hinter einem Zug.
- Die Zuordnung ist fest. Wer einmal weiß, dass die Dame für Projekte steht, findet sie immer wieder.

## Spielen ist die Zugabe

Das Schachspiel bleibt, aber es sperrt nichts ab. Ein Schalter am Brett wechselt:

| | Entdecken (Start) | Spielen |
|---|---|---|
| Klick auf eine Figur | Spalte leuchtet, Seiten erscheinen | mögliche Züge leuchten |
| Zug mit der Figur | wechselt von selbst zu „Spielen“ | Figur zieht, Schwarz antwortet zufällig |
| Label | Name des Bereichs | nach dem Zug zusätzlich „Öffnen“, wie du es wolltest |
| Figur geschlagen | – | der Bereich bleibt über die Leiste und „Entdecken“ erreichbar |
| Matt | – | Konfetti, Matti bekommt eine Krone, eine kleine Überraschung öffnet sich |

Der Spielstand bleibt erhalten, wenn man eine Seite öffnet und zurückkommt. „Neu aufstellen“ ist immer sichtbar.

## Eine Seite öffnen

1. Die Kamera fliegt auf das Feld zu.
2. Das Brett schrumpft in ein kleines Brett-Symbol oben rechts.
3. Die Seite blendet darüber ein, mit normaler Adresse. Zurück-Taste und Teilen funktionieren.
4. Ein Klick auf das Symbol klappt das Brett wieder auf, an derselben Stelle.

Dauer höchstens 600 ms, jederzeit abbrechbar.

## Leiste oben

```
≡ Ordner   >_ Terminal   Pfad: Home / Projekte / Sidequest      Suche   Farben   DE   Login   ▦ Brett
```

- **Ordner** öffnet den Datei-Explorer. Er ersetzt die Sidebar, **behält aber die Linien** und wird mehr wie Git: jeder Bereich ein Zweig in eigener Farbe, die aktuelle Seite ist `HEAD`, gesperrte Bereiche gestrichelt.
- **Terminal** steht immer als Symbol da. `ls`, `cd` und `open` nutzen denselben Baum, dazu kommt `git log --graph` für den Lebenslauf.
- Explorer, Terminal, Suche und Brett lesen eine einzige Seitenliste. Kein Weg kennt mehr als ein anderer.

Der Explorer ist der einfache Weg für alle, die kein Brett bedienen wollen oder können.

## Aussehen

- Glas mit leuchtenden Kanten: Weiß in Türkis und Blau, Schwarz in Pink und Violett. Pink gibt es nur hier, der Rest der Seite bleibt blau.
- Sternenhimmel aus wenigen hundert Punkten und einem ruhigen Nebelbild.
- **Lebendig:** Figuren atmen leicht und schauen zur Maus. Der Springer scharrt, die Dame dreht sich langsam. Es bewegen sich nie mehr als drei gleichzeitig, sonst wird es unruhig.
- Der Weltraum bleibt auch in hellen Farben dunkel. Die Seiten darüber folgen der Einstellung.

## Technik

| Thema | Entscheidung |
|---|---|
| Bibliothek | three.js mit React Three Fiber, erst auf `/home` geladen |
| Regeln | chess.js, ist schon dabei. Schwarz wählt einen zufälligen erlaubten Zug |
| Figuren | im Code gedreht und gezogen, keine schweren 3D-Dateien |
| Glas | einfaches durchscheinendes Material mit hellen Kanten. Echte Lichtbrechung für 32 Figuren wäre zu langsam |
| Leuchten | Nachbearbeitung nur auf starken Geräten |
| Sparsam | steht still, wenn der Tab verdeckt ist oder eine Seite offen liegt |

**Wenn es nicht geht:** Ohne WebGL, bei wenig Leistung oder `prefers-reduced-motion` erscheint das heutige flache Brett mit denselben Spalten. Tastatur und Screenreader bekommen dieselbe Auswahl als Liste.

**Ziele:** 60 Bilder pro Sekunde am Laptop, 30 am Handy, erstes Bild nach höchstens zwei Sekunden. Diese Werte messen wir im ersten Schritt.

## Schritte

1. **Probe:** Brett, eine Figur, Glas und Leuchten. Auf deinem Handy messen, erst danach weiterbauen
2. Alle Figuren, „Entdecken“ mit Spalten und Feldern
3. Seite öffnen, Brett schrumpft, Leiste mit Symbolen
4. Explorer mit Git-Linien, ersetzt die Sidebar
5. „Spielen“ mit zufälligem Gegner und Matt
6. Lebendige Figuren, Feinschliff

**Fertig ist sie, wenn** jemand ohne Schachkenntnisse in 20 Sekunden den Lebenslauf und die Bingo-Karten findet.

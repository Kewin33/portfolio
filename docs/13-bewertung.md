# 13. Bewertung und Verbesserungen

Die Noten und Probleme beschreiben den Stand vom 23.12.2026 vor der Überarbeitung. Alle 14 Punkte sind im Branch `feat/portfolio-polish` umgesetzt.

## Ehrliches Urteil

Technisch steckt viel drin, aber die Seite zeigt es nicht. Wer dich nicht kennt, sieht zuerst ein Gamer-Logo und einen Namen. Deine stärksten Punkte (verschlüsselte Sprachmodelle, Schach auf Meisterniveau, Stipendien, 1,7 in der Bachelorarbeit) findet man erst nach mehreren Klicks oder gar nicht.

| Zielgruppe | Note vorher | Warum |
|---|---|---|
| Laien | 4 | Kein Satz, der ohne Vorwissen beeindruckt. Nichts zum sofortigen Ausprobieren |
| Arbeitgeber | 4 | Kein Lebenslauf zum Herunterladen, Projekte ohne Ergebnis und eigenen Anteil, Tippfehler |
| Freunde | 3 | Sidebar gut, aber gesperrte Seiten ohne Erklärung und doppelte Knöpfe |
| Werkzeug-Nutzer | 4 | Werkzeuge liegen drei Klicks tief, ohne eigene kurze Adresse |

## Probleme und Lösungen

| Nr. | Problem | Für wen schlimm | Lösung | Teil |
|---|---|---|---|---|
| 1 | Der erste Bildschirm sagt nicht, wer du bist | alle | Ein fester, konkreter Satz, zwei klare Knöpfe, dazu das Schachbrett als Einstieg | A |
| 2 | Startseite und Projektseite zeigen verschiedene Projekte, Sidequest fehlt auf der Startseite | alle | Eine Quelle in der Datenbank, beide Seiten zeigen alle Projekte | A |
| 3 | Projekte und Lebenslauf warten auf den schlafenden Server, bis zu einer Minute | Arbeitgeber | Next.js liefert sie fertig aus. Schläft der Server, gilt der letzte bekannte Stand | A |
| 4 | Projekttexte mit Tippfehlern, ohne Ergebnis und eigenen Anteil | Arbeitgeber | Pro Projekt: ein Satz für Laien, Technik, Ergebnis, Geschichte. Deutsch und Englisch | C |
| 5 | Lebenslauf versteckt in vier Knöpfen, kein PDF | Arbeitgeber | Eine lesbare Seite „Lebenslauf“ mit PDF, Zeitstrahl als zweite Ansicht | A |
| 6 | Sprache, Hell/Dunkel und Login stehen in Header, Sidebar und Footer | Freunde | Nur noch im Header. Der Footer wird eine ruhige Zeile | A |
| 7 | Kacheln auf den Schachseiten sind austauschbar | alle | Schachbrett-Navigation mit beschrifteten Figuren, darunter bleibt eine normale Linkliste | A |
| 8 | Niemand weiß, was hinter „Schachfreizeit“ steckt | Freunde, Werkzeug | Eine Zeile Erklärung unter jedem Eintrag der Sidebar | A |
| 9 | Eingebettete Seiten sind nicht als solche erkennbar | alle | Marke „Eingebettet“ oben rechts mit Erklärung | A |
| 10 | Werkzeuge sind schwer zu finden und zu teilen | Werkzeug | Kurze Adressen wie `/bingo`, eine Suche mit Strg K, Werkzeugzeile auf der Startseite | A |
| 11 | Jede Seite heißt gleich, geteilte Links haben kein Vorschaubild | alle | Eigener Titel, Beschreibung und Bild pro Seite, Sitemap | A |
| 12 | Das Analysebrett behauptet „Stockfish 18“, es läuft Version 10 | Arbeitgeber, Schachspieler | Richtige Angabe | B |
| 13 | Dateien mit bis zu 789 Zeilen | Arbeitgeber, die in den Code schauen | Aufteilen, im Frontend liegt jede Datei unter 300 Zeilen | B |
| 14 | Der Chat braucht rund 40 Sekunden | alle | Links sofort, gleiche Fragen aus dem Speicher, ein zweiter Versuch | D |

## Was Spaß macht und Eindruck macht

Jedes Extra zeigt etwas, das du wirklich kannst.

| Idee | Warum | Für wen |
|---|---|---|
| **Seite verschlüsseln:** Ein Knopf verwandelt alle Texte in Zeichensalat, so wie der Server sie bei FHE sähe, und löst sie wieder auf | Dein Forschungsthema in zwei Sekunden, ohne Vorwissen | Laien |
| **Matt in einem Zug:** echtes Brett auf der Startseite, jeden Tag eine andere Stellung | sofort spielbar, passt zu dir | Laien, Freunde |
| **Strg K:** Suche für Seiten, Werkzeuge und Befehle | schnell für alle, die etwas Bestimmtes wollen | Werkzeug, Arbeitgeber |
| **Terminal:** versteckt, mit `whoami`, `ls projekte` und `sudo hire alex` | Augenzwinkern für Leute vom Fach | Arbeitgeber |
| **Konami-Code:** es regnet Springer | zum Weitererzählen | Freunde |

Die Suche nach viralen Portfolios ergab viele Terminals, Paletten und versteckte Spiele, aber keine belastbaren Zahlen. Darum zählt hier, was zu dir passt.

## Regeln aus der Recherche

- Die ersten zehn Sekunden entscheiden, ob jemand bleibt ([Nielsen Norman Group](https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/)).
- Versteckte Menüs machen Inhalte um über 20 % schlechter auffindbar ([NN/g](https://www.nngroup.com/articles/hamburger-menus/)). Deshalb führen auch Brett, Suche und Startseite überall hin.
- Fachleute merken Übertreibungen. Jede Zahl auf der Seite hat eine Quelle in deinen Repos oder Unterlagen.

## Aufgabenverteilung

| Teil | Inhalt | Wer | Dateien |
|---|---|---|---|
| A | Daten, Aufbau, Navigation, Lebenslauf, Extras | Hauptsitzung | `frontend/src`, `backend` |
| B | Schachmodul aufteilen und vereinheitlichen | Helfer | `frontend/modules/schach` |
| C | Projektfakten sammeln | Helfer, Texte Hauptsitzung | `planning/` |
| D | AI testen | Hauptsitzung | `backend/ai` |
| E | Umfrage und Bingo vereinheitlichen, altes Browser-Modell entfernen | Helfer | `frontend/modules/freizeit` |
| F | Jede Seite prüfen, in Hell und Dunkel, am Handy und am Desktop | alle | |

## Offen, nur du kannst es klären

- Schachtitel und Wertungszahl mit Link zum Verbandsprofil. Das wäre der stärkste Satz für Laien.
- Ein echtes Foto. Gesichter schaffen mehr Vertrauen als ein Logo.
- Impressum und Datenschutz: Mit Login und Chat braucht die Seite vermutlich beides.
- Bilder oder ein kurzes Video von Sidequest und IMDL.

# 14. Hero-Seite

Status: gebaut am 23.12.2026 im Branch `feat/portfolio-polish`, noch nicht live.

## Wozu

Die Hero-Seite unter `/` ist für Leute, die dich nicht kennen und wenig Zeit haben. Nach zehn Sekunden wissen sie, wer du bist, was du kannst und wie sie dich erreichen. Alles Weitere liegt auf der [Home-Seite](15-plan-home.md) unter `/home`.

| Zielgruppe | Will | Bekommt |
|---|---|---|
| Unternehmen | Können einschätzen, Kontakt | Beruf in einem Satz, drei Belege, PDF, E-Mail |
| Laien | verstehen, was du machst | ein Satz ohne Fachwörter |
| Freunde | stöbern | einen Klick zur Home-Seite |

## Was wir von juliushussl.at übernehmen

| Idee | Bei dir |
|---|---|
| Keine Leiste oben, viel Ruhe | genauso |
| Name groß, Foto daneben, getippte Rollen | genauso, das passt schon zu deiner Seite |
| Foto in einer eigenen Form mit farbigem Rand | runde Ecken wie ein Brettfeld, leicht gedreht |
| Klare Folge: Begrüßung, Über mich, Projekte | genauso, ohne den Zeitstrahl |
| Werdegang als Git-Graph | kommt auf die Lebenslauf-Seite, siehe [Zeitstrahl](17-plan-zeitstrahl.md) |

Der Hintergrund ist dein alter: Farbverlauf mit feinen Punkten, hell in Blau, dunkel in Petrol.

## Aufbau

| Abschnitt | Inhalt |
|---|---|
| Begrüßung | Name, getippte Rollen, ein Satz, Foto, „Mehr entdecken“, Lebenslauf als PDF, GitHub, LinkedIn, E-Mail |
| Über mich | zwei kurze Absätze, daneben vier Belege |
| Projekte | drei große Karten, dann „Alle Projekte“ |

- Eine eigene Seite „Über mich“ gibt es nicht mehr, `/about` leitet hierher.
- Kommt etwas dazu, fliegt etwas raus.
- „Mehr entdecken“ führt zur [Home-Seite](15-plan-home.md) mit dem 3D-Brett.
- Fertig ausgeliefertes HTML, kein three.js. Texte und Projekte kommen aus derselben Quelle wie überall.

## Prüfen

Offen: Zeig sie drei Leuten, die dich nicht kennen. Sie ist gut, wenn sie nach zehn Sekunden sagen können, was du machst.

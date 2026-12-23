# 16. Plan: Kiwin, das Maskottchen

Status: Du hast dich am 23.12.2026 für **Kiwin** entschieden. Noch nicht eingebaut, wartet auf deine Freigabe.

![Kiwin](maskottchen/kiwin.svg)

## Wer er ist

Ein kleiner Kiwi. Der Name spielt mit „Kewin33“, deinem Namen in Spielen und auf GitHub. Kiwis können nicht fliegen, sind aber neugierig und stecken ihren Schnabel überall hinein. Genau das macht er hier: Er sucht für Besucher die richtige Seite.

Gezeichnet auf 16 × 16 Kästchen. Die Claude-Figur ist nur Vorbild für die klobige, freundliche Art, nicht für Form oder Farbe.

Die anderen Entwürfe (Matti, Hopp, Chiffi, Turmi) bleiben im Ordner `docs/maskottchen/`.

## Charakter

- Neugierig, freundlich, etwas übermütig. Redet in kurzen Sätzen.
- Sagt offen, dass er eine KI ist und sich irren kann. Er ist nicht Alex und verspricht nichts für ihn.
- Begeistert von Alex, aber nur mit Fakten von der Seite. Die Regeln des heutigen Chats gelten weiter.

> „Hi, ich bin Kiwin. Fliegen kann ich nicht, aber finden. Was suchst du?“

## Was er tut

| Zustand | Wann | Bild |
|---|---|---|
| wartet | normal | atmet, blinzelt |
| grüßt | erster Besuch | nickt und tippelt |
| denkt | die KI antwortet | pickt suchend am Boden |
| schläft | der Server wacht noch auf | „z z z“. So wird aus der Wartezeit ein Witz |
| freut sich | Matt, gelöstes Puzzle | hüpft, trägt kurz eine Krone |
| ist ratlos | nichts gefunden, Fehlerseite | legt den Kopf schief |

## Wann er auftaucht

Er ersetzt den Knopf „Frag mich“ und wohnt unten rechts. Dort stört er nicht und ist immer zu finden.

- **Höchstens einmal pro Besuch** meldet er sich von selbst, mit einem Satz zur aktuellen Seite.
- Nie über Text, Knöpfen oder dem Brett, nie beim Tippen.
- Wegklicken gilt für immer, gespeichert im Browser.
- Bei `prefers-reduced-motion` steht er still. Screenreader lesen nur „Kiwin, frag nach Alex“.

## Technik

- SVG mit wenigen Bewegungen per CSS, keine Bibliothek, unter 10 kB.
- Eine Komponente `Mascot` mit dem Zustand als Eigenschaft, benutzt von Chat, Hero, Home und Fehlerseite.
- Der Name steht an einer einzigen Stelle, damit du ihn leicht änderst.

## Schritte

1. Alle Zustände zeichnen
2. In den Chat einbauen, Begrüßung und Ton anpassen, die 40 Testfragen wiederholen
3. Auf Hero, Home und Fehlerseite auftreten lassen

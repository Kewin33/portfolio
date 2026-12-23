# 16. Kiwin, das Maskottchen

Status: gebaut am 23.12.2026 im Branch `feat/portfolio-polish`, noch nicht live.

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

Er **läuft unten am Bildrand herum**, bleibt stehen, pickt, hüpft oder macht ein Nickerchen. Ein Klick auf ihn oder auf „Frag Kiwin“ öffnet den Chat.

- Wer tippt, wird nicht gestört: Dann bleibt er stehen.
- Auf dem Handy gehen Tipper durch ihn hindurch, damit er keine Knöpfe blockiert.
- Über die Suche (`Strg K`) lässt er sich anhalten.
- **Höchstens einmal pro Besuch** meldet er sich von selbst, mit einem Satz zur aktuellen Seite.
- Wegklicken gilt für immer, gespeichert im Browser.
- Bei `prefers-reduced-motion` steht er still. Screenreader lesen nur „Kiwin, frag nach Alex“.

## Technik

- SVG mit wenigen Bewegungen per CSS, keine Bibliothek, unter 10 kB.
- Eine Komponente `Kiwin` mit dem Zustand als Eigenschaft, benutzt von Chat, Hero, Home und Fehlerseite.
- Bei `sudo hire alex` im Terminal trägt er eine Krawatte.
- An Weihnachten trägt er eine Mütze.

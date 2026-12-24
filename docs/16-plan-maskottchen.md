# 16. Kiwin, das Maskottchen

Status: live seit dem 23.12.2026.

![Kiwin](maskottchen/kiwin.svg)

## Wer er ist

Ein kleiner Kiwi. Der Name spielt mit „Kewin33“, deinem Namen in Spielen und auf GitHub. Kiwis können nicht fliegen, sind aber neugierig und stecken ihren Schnabel überall hinein. Genau das macht er hier: Er sucht für Besucher die richtige Seite.

Gezeichnet auf 16 × 16 Kästchen. Die Claude-Figur ist nur Vorbild für die klobige, freundliche Art, nicht für Form oder Farbe.

Die anderen Entwürfe (Matti, Hopp, Chiffi, Turmi) bleiben im Ordner `docs/maskottchen/`.

## Charakter

- **Ein Freund, kein Assistent.** Er duzt, redet kurz und fragt auch mal zurück.
- Von KI redet er nicht von selbst. Fragt jemand danach, sagt er es ehrlich. Unter dem Chat steht es klein.
- Er kennt jede Ecke der Seite. Das Wissen steht in `frontend/src/content/guide.ts`: Neue Funktion, neuer Eintrag, dann `node scripts/export-content.mjs`.
- Bei Fragen wie „Wo ist das Terminal?“ zeigt er einen Knopf, der es gleich öffnet.
- Er lobt Alex nur mit Fakten von der Seite und verspricht nichts für ihn.

## Was er tut

| Zustand | Wann | Bild |
|---|---|---|
| wartet | normal | atmet, blinzelt |
| grüßt | erster Besuch | nickt und tippelt |
| denkt | die KI antwortet | pickt suchend am Boden |
| schläft | der Server wacht noch auf | „z z z“. So wird aus der Wartezeit ein Witz |
| freut sich | Matt, gelöstes Puzzle | hüpft, trägt kurz eine Krone |
| ist ratlos | nichts gefunden, Fehlerseite | legt den Kopf schief |

## Wo er wohnt

Neben „Frag Kiwin“ liegt sein **Nest**. Ist er unterwegs, sieht man dort seinen Umriss. Ab und zu geht er heim und schläft.

| Du | Er |
|---|---|
| fährst mit der Maus hin | bleibt stehen |
| streichelst ihn | Herzen |
| klickst ihn an | rennt weg, beim fünften Mal tanzt er mit Krone |
| hebst ihn hoch und lässt los | strampelt, fällt, landet |
| setzt ihn ins Nest | schläft ein |

- Mit dem Handy kann man ihn antippen. Steht er vor einem Knopf, zählt der Knopf.
- Wer tippt, wird nicht gestört. Bei `prefers-reduced-motion` bleibt er im Nest.
- Höchstens einmal pro Besuch sagt er von selbst einen Satz.

## Technik

- SVG mit wenigen Bewegungen per CSS, keine Bibliothek, unter 10 kB.
- Eine Komponente `Kiwin` mit dem Zustand als Eigenschaft, benutzt von Chat, Hero, Home und Fehlerseite.
- Bei `sudo hire alex` im Terminal trägt er eine Krawatte.
- An Weihnachten trägt er eine Mütze.

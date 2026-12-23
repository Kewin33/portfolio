# 16. Plan: Maskottchen

Status: Entwürfe vom 23.12.2026. Du entscheidest, wer es wird.

## Entwürfe

| | Name | Idee | Passt, weil |
|---|---|---|---|
| ![Matti](maskottchen/matti.svg) | **Matti** | Ein kleiner Bauer, der Dame werden will | Name von „Matt“. Er wächst mit: Wer viel entdeckt, verwandelt ihn am Ende |
| ![Hopp](maskottchen/hopp.svg) | **Hopp** | Ein Springer, der nie geradeaus läuft | Hüpft im L-Zug über die Seite |
| ![Chiffi](maskottchen/chiffi.svg) | **Chiffi** | Ein Schloss, das Geheimnisse für sich behält | Dein Forschungsthema als Figur |
| ![Turmi](maskottchen/turmi.svg) | **Turmi** | Ein gemütlicher Turm | Ruhig und verlässlich, aber etwas brav |
| ![Kiwin](maskottchen/kiwin.svg) | **Kiwin** | Ein Kiwi | Spiel mit „Kewin33“, sonst ohne Bezug |

**Empfehlung: Matti.** Er gehört zum Brett, der Name sitzt, und er hat als Einziger eine Geschichte. Chiffi könnte später auf der FHE-Seite als Gast auftauchen.

Alle Figuren sind eigene Zeichnungen auf 16 × 16 Kästchen. Die Claude-Figur ist nur Vorbild für die klobige, freundliche Art, nicht für Form oder Farbe.

## Charakter

- Neugierig, freundlich, etwas übermütig. Redet in kurzen Sätzen.
- Sagt offen, dass er eine KI ist und sich irren kann. Er ist nicht Alex und verspricht nichts für ihn.
- Begeistert von Alex, aber nur mit Fakten von der Seite. Die Regeln des heutigen Chats gelten weiter.

> „Hi, ich bin Matti. Ich kenne hier jedes Feld. Was suchst du?“

## Was er tut

| Zustand | Wann | Bild |
|---|---|---|
| wartet | normal | atmet, blinzelt |
| winkt | erster Besuch | hebt den Arm |
| denkt | die KI antwortet | Punkte über dem Kopf |
| schläft | der Server wacht noch auf | „z z z“. So wird aus der Wartezeit ein Witz |
| freut sich | Matt, gelöstes Puzzle | hüpft, trägt kurz eine Krone |
| ist ratlos | nichts gefunden | legt den Kopf schief |

## Wann er auftaucht

Er ersetzt den Knopf „Frag mich“ und wohnt unten rechts. Dort stört er nicht und ist immer zu finden.

- **Höchstens einmal pro Besuch** meldet er sich von selbst, mit einem Satz zur aktuellen Seite.
- Nie über Text, Knöpfen oder dem Brett, nie beim Tippen.
- Wegklicken gilt für immer, gespeichert im Browser.
- Bei `prefers-reduced-motion` steht er still. Screenreader lesen nur „Matti, frag nach Alex“.

## Technik

- SVG mit wenigen Bewegungen per CSS, keine Bibliothek, unter 10 kB.
- Eine Komponente `Mascot` mit dem Zustand als Eigenschaft, benutzt von Chat, Hero, Home und Fehlerseite.
- Der Name steht an einer einzigen Stelle, damit du ihn leicht änderst.

## Schritte

1. Figur auswählen
2. Alle Zustände zeichnen
3. In den Chat einbauen, Begrüßung und Ton anpassen, die 40 Testfragen wiederholen
4. Auf Hero, Home und Fehlerseite auftreten lassen

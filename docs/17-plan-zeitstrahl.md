# 17. Plan: Zeitstrahl

Status: Plan vom 23.12.2026, wartet auf deine Freigabe. Ein erster Entwurf im Code liegt beiseite und ist nicht auf der Seite.

## Was sich ändert

- Der **Zeitstrahl ist die Standardansicht** im Lebenslauf. Die Liste bleibt als zweite Ansicht.
- Er zeigt **alle Bereiche auf einmal**. Heute passt wegen der breiten Balken nur einer.
- Die Balken werden zu **Linien im Git-Stil**, wie auf juliushussl.at, aber in deinen Farben und ohne Terminal-Rahmen.

## So sieht er aus

```
 heute
 ┊  ┊  ┊
 │  │  ●┄┄  seit 12/2026   Sidequest
 │  ●──╯┄┄  seit 05/2026   Werkstudent, Swiss Life
 │  │
 ●┄┄┄┄┄┄┄┄  seit 10/2026   M.Sc. Informatik
 ├──╮
 │  ●┄┄┄┄┄  03–08/2026     Bachelorarbeit
 ├──╯
 ●┄┄┄┄┄┄┄┄  2023–2026      B.Sc. Informatik
```

Die Skizze zeigt nur das Prinzip, nicht die genaue Reihenfolge.

- **Studium und Schule sind die Hauptlinie.** Alles andere zweigt mit einer weichen Kurve ab und läuft am Ende zurück.
- Das Neueste steht oben.
- **Was noch läuft**, geht oben gestrichelt weiter bis „heute“.
- Kurze Ereignisse wie ein Hackathon sind ein Punkt auf der Hauptlinie.
- Die Linien zeichnen sich beim Öffnen einmal, bei `prefers-reduced-motion` stehen sie sofort da.

## Farben

| Bereich | Farbe |
|---|---|
| Studium und Schule | Blau |
| Arbeit | Grün |
| Projekte | Bernstein |
| Auszeichnungen | Rosa |
| Engagement und Schach | Cyan |

Sie ersetzen die sehr grellen Tag-Farben von heute und sind in Hell und Dunkel gut lesbar. Linie, Punkt, Titel und Legende haben dieselbe Farbe. Die Farbauswahl in der Verwaltung fällt dadurch weg.

## Bedienung

- Ein Klick in der Legende hebt einen Bereich hervor, der Rest wird blass. So bleibt der Zusammenhang sichtbar.
- Zuerst erscheinen die wichtigsten Stationen, ein Knopf zeigt alle.
- Am Handy rücken die Linien enger zusammen, der Text behält seinen Platz.

Dieselben Linien nutzt später der Explorer auf der [Home-Seite](15-plan-home.md).

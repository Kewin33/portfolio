# 10. Navigation

Die Sidebar zeigt die Seite als **Linie mit Haltestellen**.

- Der Pfeil neben einem Eintrag öffnet seine Unterseiten. Sie zweigen direkt darunter ab.
- **Alle höheren Ebenen bleiben stehen**, auch die Einträge daneben. Man sieht immer, wo man ist und wohin man sonst noch kann.
- Ein Klick auf den Namen öffnet die Seite.
- Der Weg zur aktuellen Seite ist blau, die aktuelle Haltestelle ausgefüllt.
- Beim Öffnen ist der Zweig der aktuellen Seite schon offen.
- Seiten ohne passende Rolle bleiben mit Schloss sichtbar.

Auf den Unterseiten sitzt der Menüknopf in der Leiste oben und verdeckt keinen Inhalt mehr. Daneben stehen Breadcrumbs, am Handy nur die letzten zwei Ebenen.

Alles steht in einer Datei: `frontend/src/lib/navigation.ts`. Projekte kommen automatisch aus der Modul-Liste dazu.

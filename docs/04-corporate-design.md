# 4. Corporate Design

**Der Stil der Seite bleibt.** Blau und Slate, im Dark Mode Petrol, weiche Verläufe und Bewegung beim Scrollen gehören dazu. Diese Regeln sorgen nur dafür, dass alles zusammenpasst.

## Farben

| Token | Hell | Dunkel | Verwendung |
|---|---|---|---|
| `--bg` | Slate 50 `#f8fafc` | Teal 950 `#042f2e` | Hintergrund |
| `--card` | Weiß `#ffffff` | Slate 900 `#0f172a` | Flächen, Sidebar |
| `--soft` | Slate 100 `#f1f5f9` | Slate 800 `#1e293b` | ruhige Bereiche |
| `--fg` | Slate 900 `#0f172a` | Slate 100 `#f1f5f9` | Text |
| `--muted` | Slate 600 `#475569` | `#a7b6c9` | Nebentext |
| `--line` | Slate 300 `#cbd5e1` | Slate 700 `#334155` | Linien |
| `--action` | Blue 600 `#2563eb` | Blue 600 `#2563eb` | Knöpfe |
| `--accent` | Blue 700 `#1d4ed8` | Blue 300 `#93c5fd` | Links, aktive Einträge |
| `--accent-bg` | Blue 100 `#dbeafe` | Blue 900 `#1e3a8a` | Hintergrund aktiver Einträge |
| `--heading` | Blue 700 `#1d4ed8` | Teal 200 `#99f6e4` | große Überschriften |

Rot, Grün und Bernstein bleiben für Fehler, Erfolg und Hinweis. Alle Schachbretter haben dieselben Felder: hell `#dbeafe`, dunkel `#6f9fd8`, im Dark Mode Petrol.

## Stil, der bleibt

- **Verläufe:** Startseite von Slate über Blau, im Dark Mode von Petrol nach Slate. Karten dürfen einen leichten Verlauf haben.
- **Übergänge:** Projekte kommen beim Scrollen größer und klarer ins Bild. Karten heben sich beim Überfahren leicht an.
- **Tippanimation** in der Begrüßung.
- **Zeitstrahl** mit runden, farbigen Balken in den Farben der Tags.
- **Linie** in der Sidebar als eigenes Erkennungszeichen.
- **3D-Schachbrett** auf der Home-Seite als Wegweiser. Pink gibt es nur dort.
- **Springerweg** aus feinen Linien hinter der Hero-Seite.
- **[Kiwin](16-plan-maskottchen.md)** als Gesicht des Chats.
- **Große Projektkarten** abwechselnd links und rechts, der Text überlappt das Bild.

## Feiertage

| Wann | Was |
|---|---|
| 24. und 25. Dezember | Lichterkette, Schnee, Mütze am Chat-Knopf |
| 31. Dezember und 1. Januar | Sternenkette, Feuerwerk |

Es zählt das Datum beim Besucher. Schnee und Feuerwerk enden nach 18 Sekunden, bei `prefers-reduced-motion` entfallen sie. Vorschau an jedem Tag: `?deko=christmas` oder `?deko=newYear` an die Adresse hängen.

## Schrift

**Geist** und **Geist Mono**, im Projekt gespeichert. Seitentitel `clamp(2rem, 4.5vw, 3.5rem)` in 800, Text mindestens 16 px, Nebentext mindestens 14 px.

## Form und Bewegung

- Radius: 11 px für Bedienelemente, 14 px für Flächen.
- Klickflächen mindestens 44 px, Fokusring 3 px.
- Bewegung 150 bis 250 ms. Bei `prefers-reduced-motion` entfällt sie.

## Radix UI

| Bedarf | Radix-Baustein |
|---|---|
| Sidebar, Suche, Terminal | Dialog |
| Technologie-Namen | Tooltip |
| Konto | Dropdown Menu |
| Liste oder Zeitstrahl, Bereiche | Toggle Group |
| Verwaltung | Tabs |
| Rollen und Filter | Select |

Die Bausteine liegen in `frontend/src/components/ui/`. Module nutzen dieselben, so sieht alles gleich aus.

## Seitenaufbau

Jede Seite außer Hero und Schachbrett nutzt `PageLayout`: gleiche Breite, gleicher Titel, gleiche Einblendung. Oben steht überall dieselbe Leiste mit Menü, Pfad, Suche, Farben, Sprache und Login. Nichts davon wiederholt sich im Footer. Eingebettete Seiten tragen oben rechts die Marke „Eingebettet“.

## Sprache

Direkt, neugierig, konkret. Erst was das Projekt tut, dann die Technik. Keine Superlative ohne Beleg, keine Emojis als Icons.

## Prüfliste (UI UX Pro Max)

- Textkontrast mindestens 4,5:1, auch auf farbigen Tags
- Klickflächen am Handy mindestens 44 px
- jeder Knopf hat einen Namen für Screenreader
- eine Hauptüberschrift pro Seite, kein seitliches Scrollen
- sichtbarer Fokus, Ladezustand bei jedem Warten
- `prefers-reduced-motion` schaltet Bewegung ab

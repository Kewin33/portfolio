# 3. Datenbank

Turso ist gehostetes SQLite. Das Schema steht in [backend/db/schema.sql](../backend/db/schema.sql) und wird beim Start angelegt. Fehlende Spalten ergänzt das Backend beim Start selbst (`ADDED_COLUMNS` in `database.py`). `projects.image` enthält einen Pfad im Frontend oder einen Link zu Google Drive.

```mermaid
erDiagram
  USERS ||--o{ PUZZLE_SOLVES : "löst"
  PUZZLES ||--o{ PUZZLE_SOLVES : "gelöst in"
  EVENTS }o--o{ TAGS : "markiert mit"
  PROJECTS {
    text id PK
    text slug UK
    text title
    text summary
    text story
    text highlight
    text kind
    text status
    text section
    int position
  }
  EVENTS {
    text id PK
    text title
    text place
    text start_date
    text end_date
    text tags
    text deleted_at
  }
  TAGS {
    text name PK
    text color
  }
  USERS {
    text id PK
    text email UK
    text role
    text last_login_at
  }
  PUZZLES {
    text id PK
    text initial_fen
    text solution_tree
    int position
  }
  PUZZLE_SOLVES {
    text user_email PK
    text puzzle_id PK
    text solved_at
  }
  SURVEY_SCHEMAS {
    text filename PK
    text data
  }
```

- Felder mit `_de` am Ende sind deutsch, die anderen englisch. Fehlt der deutsche Text, erscheint der englische.
- `kind`: `link` (Projektseite), `embed` (fremde Seite), `module` (eigenes Modul). `status`: `draft` sieht nur der Admin.
- Das Tag `CV` holt einen Eintrag in die Kurzfassung, ins PDF und in den Ausdruck der Seite (Strg P). Beide zeigen dasselbe Blatt aus `frontend/src/lib/cvSheet.ts`, ohne Telefonnummer und Adresse.
- Welcher Eintrag im PDF auf eine Projektseite verlinkt, steht in `frontend/src/content/cvLinks.ts`. Kenntnisse und Interessen stehen in `frontend/messages/`.
- Ein leeres `end_date` heißt „läuft noch“.
- `tags` und `skills` sind JSON-Listen.
- `puzzle_id` kann auch ein Lichess-Puzzle sein, deshalb gibt es keinen Fremdschlüssel.

## Eine Quelle für alles

Startseite, Projektseiten, Menü, Lebenslauf, PDF und AI lesen dieselben zwei Tabellen. Eine Kopie liegt in `frontend/src/content/site.json`, sie gilt beim Bauen, falls das Backend schläft.

| Befehl im Ordner `backend` | Wirkung |
|---|---|
| `python scripts/content.py pull` | Datenbank in die Datei schreiben |
| `python scripts/content.py push` | zeigen, was in die Datenbank käme |
| `python scripts/content.py push --write` | Datei in die Datenbank schreiben. Einträge, die in der Datei fehlen, bleiben unberührt |

## Umzug von Google Drive

Am 23.12.2026 erledigt: 5 Projekte, 28 Ereignisse, 10 Tags, 1 Konto, 4 Puzzles, 5 gelöste Puzzles und 4 Fragebögen, jeder Wert verglichen. Die Sicherung liegt in `planning/backups/`, das Skript im Branch `feat/modular-portfolio`.

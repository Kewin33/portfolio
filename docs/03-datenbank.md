# 3. Datenbank

Turso ist gehostetes SQLite. Das Schema steht in [backend/db/schema.sql](../backend/db/schema.sql) und wird beim Start angelegt. Bilder bleiben auf Google Drive, `projects.image` enthält den Link.

```mermaid
erDiagram
  USERS ||--o{ PUZZLE_SOLVES : "löst"
  PUZZLES ||--o{ PUZZLE_SOLVES : "gelöst in"
  EVENTS }o--o{ TAGS : "markiert mit"
  PROJECTS {
    text id PK
    text title
    text image
    text skills
    text section
    int position
  }
  EVENTS {
    text id PK
    text title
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

- Ein leeres `end_date` heißt „läuft noch“.
- `tags` und `skills` sind JSON-Listen.
- `puzzle_id` kann auch ein Lichess-Puzzle sein, deshalb gibt es keinen Fremdschlüssel.

## Umzug von Google Drive

Am 23.12.2026 mit `backend/scripts/migrate_from_drive.py --write` durchgeführt: 5 Projekte, 28 Ereignisse, 10 Tags, 1 Konto, 4 Puzzles, 5 gelöste Puzzles und 4 Fragebögen. Jeder Wert wurde verglichen, ohne Abweichung. Die Sicherung liegt in `planning/backups/`.

Bis zum Deployment nutzt die Live-Seite noch die alten Dateien. Wurde dort inzwischen etwas geändert, das Skript direkt vor dem Deployment noch einmal ausführen. Danach nicht mehr, es würde neuere Änderungen überschreiben.

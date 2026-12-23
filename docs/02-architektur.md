# 2. Architektur

```mermaid
flowchart LR
  B[Browser] --> N[Next.js auf Vercel]
  N --> K[Kern]
  N --> M[Module, statische Dateien]
  K -->|iframe, gleiche Domain| M
  K -->|iframe, abgeschottet| X[Fremde Seiten]
  B -->|Google-Anmeldung| G[Firebase]
  N -->|/api| F[FastAPI auf Render]
  F -->|prüft Token| G
  F --> T[(Turso)]
  F -->|nur Bilder| D[(Google Drive)]
  F -->|Chat| Q[Qwen 3.8]
```

## Backend

```mermaid
classDiagram
  class Database {
    <<interface>>
    +query(sql, params)
    +run(statements)
    +script(sql)
  }
  class LocalDatabase
  class TursoDatabase
  class AuthService {
    +current_user()
    +require_role(role)
  }
  class Search {
    +search(text, locale)
  }
  class Provider {
    +stream(messages)
  }
  Database <|.. LocalDatabase
  Database <|.. TursoDatabase
  AuthService --> Database
  Search --> Database
  AiRouter --> Search
  AiRouter --> Provider
```

`run` führt mehrere Änderungen ganz oder gar nicht aus. Ohne `TURSO_DATABASE_URL` nutzt das Backend eine lokale Datei. Auf Render startet es dann bewusst nicht, weil dort Daten verloren gingen.

## Eine Frage an die AI

```mermaid
sequenceDiagram
  actor U as Besucher
  participant N as Chat
  participant F as FastAPI
  participant Q as Qwen
  U->>N: Frage
  N->>F: POST /api/ai/chat
  F->>F: Limit prüfen, Seite durchsuchen
  F-->>N: passende Seiten
  F->>Q: Frage und gefundene Fakten
  Q-->>F: Antwort, Stück für Stück
  F-->>N: Antwort, Stück für Stück
```

Fällt das Modell aus, bleiben die passenden Seiten als Antwort stehen.

## Bekannte Grenzen

- Nach 15 Minuten ohne Besucher schläft Render ein. Der nächste Aufruf kann eine Minute dauern.
- Die Limits für den Chat zählen im Arbeitsspeicher und beginnen nach einem Neustart von vorn.

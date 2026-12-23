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
  F->>Q: Frage und alle öffentlichen Inhalte
  Q-->>F: Antwort, Stück für Stück
  F-->>N: Antwort, Stück für Stück
```

Fällt das Modell aus, bleiben die passenden Seiten als Antwort stehen.

## Wenn das Backend schläft

Nach 15 Minuten ohne Besucher schläft Render ein, das Aufwachen kann eine Minute dauern. Startseite, Projekte und Lebenslauf merken davon nichts:

```mermaid
flowchart LR
  T[(Turso)] --> F[FastAPI]
  F -->|höchstens alle 5 Minuten| N[fertige Seiten auf Vercel]
  S[site.json im Repo] -->|beim Bauen, falls F schläft| N
  N --> B[Browser]
```

Klappt eine Auffrischung nicht, bleibt die letzte gute Fassung stehen.

## Bekannte Grenzen

- Login, Puzzles, Suche im Chat und Umfragen brauchen das wache Backend.
- Die Limits für den Chat zählen im Arbeitsspeicher und beginnen nach einem Neustart von vorn.

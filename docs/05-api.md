# 5. API-Endpunkte

Aus der laufenden App ausgelesen am 23.12.2026. Alle Pfade beginnen mit `/api`. Live-Ansicht im lokalen Backend: `http://localhost:8000/docs`.

Zugriff: **öffentlich**, **Token** (angemeldet), **Helfer** (oder höher), **Admin**. Das Token steht im Header `Authorization: Bearer <token>`.

## Anmeldung und Konten

| Methode | Pfad | Zugriff | Zweck |
|---|---|---|---|
| GET | `/auth/me` | Token | Name, E-Mail und Rolle. Legt beim ersten Mal das Konto an |
| GET | `/users/list` | Admin | alle Konten, wartende zuerst |
| POST | `/users/invite` | Admin | Rolle vor dem ersten Login vergeben |
| PATCH, DELETE | `/users/{identifier}` | Admin | Rolle oder Name ändern, entfernen |
| GET | `/auth/drive/status`, `/auth/drive/start` | Admin | Drive-Verbindung |
| GET | `/auth/drive/callback` | Google, mit gültigem `state` | Drive-Token speichern |

Nur ohne `FIREBASE_PROJECT_ID`, für lokales Arbeiten: `POST /auth/admin`, `/users/register`, `/users/login`, `/users/global`. Mit Firebase antworten sie mit 410.

## Suche und AI

| Methode | Pfad | Zugriff | Zweck |
|---|---|---|---|
| GET | `/search?q=&locale=` | öffentlich | passende Seiten |
| POST | `/ai/chat` | öffentlich, begrenzt | Antwort als Server-Sent Events: `sources`, `text`, `done` oder `unavailable` |
| POST | `/ai/bingo` | öffentlich, begrenzt | Vorschläge für Bingofelder, `{items: []}`. 503 ohne AI |

## Projekte

| Methode | Pfad | Zugriff | Zweck |
|---|---|---|---|
| GET | `/projects` | öffentlich | alle Projekte, sortiert. Entwürfe nur für den Admin |
| POST | `/projects` | Admin | anlegen |
| PATCH, DELETE | `/projects/{project_id}` | Admin | ändern, löschen |
| PUT | `/projects/reorder` | Admin | Reihenfolge speichern |
| POST | `/projects/upload-image` | Admin | Bild auf Drive laden |
| GET | `/projects/image/{file_id}`, `/projects/image?url=` | öffentlich | Bild ausliefern, nur `image/*` |

## Zeitleiste und Drive

| Methode | Pfad | Zugriff | Zweck |
|---|---|---|---|
| GET | `/storage/timeline/events` | öffentlich | Ereignisse, Filter `tags`. `include_deleted` wirkt nur für den Admin |
| PUT | `/storage/timeline/events` | Admin | Ereignisse speichern |
| PATCH | `/storage/timeline/events/{id}/soft-delete`, `.../restore` | Admin | ausblenden, wiederherstellen |
| DELETE | `/storage/timeline/events/{id}` | Admin | endgültig löschen |
| GET | `/storage/timeline/tags` | öffentlich | Tags mit Farben |
| POST | `/storage/timeline/tags`, `.../rename` | Admin | anlegen, umbenennen |
| DELETE | `/storage/timeline/tags/{tag}` | Admin | löschen |
| GET | `/storage/drive/quota`, `/storage/drive/health` | Admin | Speicherplatz, Diagnose |

## Schach

| Methode | Pfad | Zugriff | Zweck |
|---|---|---|---|
| GET | `/chess/explorer/opening`, `/chess/explorer/tablebase` | öffentlich | Lichess-Daten |
| GET | `/chess/puzzles`, `/chess/puzzles/{id}` | öffentlich | Puzzles |
| GET | `/chess/puzzles/infinity/source`, `.../next` | öffentlich | endlose Puzzles |
| GET | `/chess/puzzles/progress/me` | öffentlich, ohne Token leer | eigener Fortschritt |
| POST | `/chess/puzzles/{id}/attempt` | öffentlich, gespeichert nur mit Token | Versuch melden |
| GET | `/chess/puzzles/admin` | Admin | alle, auch deaktivierte |
| POST | `/chess/puzzles`, `/chess/puzzles/admin/reorder` | Admin | speichern, sortieren |
| DELETE | `/chess/puzzles/{id}` | Admin | löschen |

## Slideshow und Umfragen

| Methode | Pfad | Zugriff | Zweck |
|---|---|---|---|
| POST | `/chess/slideshow/generate` | Helfer | Job starten |
| GET | `/chess/slideshow/status/{job_id}`, `.../result/{job_id}` | Helfer | Stand, Ergebnis |
| GET | `/chess/slideshow/video/{file_id}` | Helfer | Video |
| POST | `/chess/slideshow/cancel/{job_id}` | Helfer | abbrechen |
| GET | `/survey/schemas`, `/survey/schema` | Helfer | Fragebögen |
| POST | `/survey/schema` | Admin | speichern |

Die Slideshow läuft nur mit `ENABLE_SLIDESHOW=1` und den Paketen aus `backend/slideshow/requirements.txt`.

## Umgebungsvariablen

Vorlage: [backend/env.template](../backend/env.template). Geheimnisse gehören nie in Doku oder Git.

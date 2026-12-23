# 8. Module: alles wird eingebettet

## Ein neues Projekt anbinden

In der **Verwaltung** auf „Neues Projekt“ klicken. Startseite, Projektseite, Menü, Suche und AI übernehmen es nach höchstens fünf Minuten, ohne neuen Code.

| Art | Wann |
|---|---|
| Projektseite mit Text | Nichts zum Ausprobieren, oder nur ein Link zur Demo |
| Fremde Seite eingebettet | Die Web-App läuft schon woanders. Sie wird abgeschottet und sieht den Login der Seite nicht |
| Eigenes Modul | Eigenes Werkzeug in `frontend/modules/<name>`, teilt Design, Login, Sprache und Dark Mode |

## Eigenes Modul anlegen

1. Ordner `frontend/modules/fhe` als Vorlage kopieren, Namen in `next.config.ts` und `package.json` ändern.
2. Seiten unter `src/app/[locale]/<pfad>` anlegen, mit demselben Pfad wie auf der Hauptseite.
3. Eintrag in `frontend/src/modules/index.ts` ergänzen: Ordnername, Titel, Seiten, nötige Rolle.
4. Ist es ein Projekt, in der Verwaltung die Art „Eigenes Modul“ wählen. Die Adresse muss zur Seite passen.
5. Bauen mit `node scripts/build-modules.mjs <name>`.

## Technik

```mermaid
flowchart LR
  A[modules/schach] -->|next build| O[statische Dateien]
  O --> P[public/modules/schach]
  K[Kern: /chess/puzzles] -->|iframe| P
  P -->|aktuelle Seite| K
```

- Module liegen unter derselben Domain. Deshalb gelten Login und Dark Mode ohne Zusatzarbeit.
- Das Modul meldet, welche Seite offen ist. Adresse, Breadcrumbs und Sidebar bleiben so richtig.
- Links aus einem Modul heraus öffnet der Kern.
- Der Kern prüft die Rolle, bevor er ein Modul lädt. Verbindlich prüft das Backend.

## Stand

| Modul | Inhalt | Zustand |
|---|---|---|
| `schach` | Brett, Analyse, Puzzles | läuft, Stockfish kommt vom eigenen Server |
| `freizeit` | Umfrage, Bingo | läuft |
| `fhe` | interaktive Erklärung der Idee | läuft, Texte folgen deiner aktuellen Arbeit |
| `slideshow` | Fotofilm | Oberfläche läuft, braucht einen eigenen Python-Dienst |
| Ultimate TicTacToe | fremde Seite | eingebettet |

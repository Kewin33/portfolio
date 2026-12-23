# 8. Module: alles wird eingebettet

## Ein neues Projekt anbinden

Ein Eintrag in `frontend/src/modules/index.ts` genügt. Sidebar, Projektseite und Suche lesen dieselbe Liste.

```ts
{
  slug: 'mein-projekt', kind: 'embed', url: 'https://mein-projekt.vercel.app/',
  title: { de: 'Mein Projekt', en: 'My project' },
  summary: { de: 'Ein Satz dazu.', en: 'One sentence about it.' },
  access: 'public',   // oder 'helper', 'friend', 'admin'
  status: 'live',     // 'draft' sieht nur der Admin
}
```

| Art | Wann |
|---|---|
| `embed` | Die Web-App läuft schon woanders. Sie wird abgeschottet und sieht den Login der Seite nicht |
| `module` | Eigenes Werkzeug in `frontend/modules/<name>`, teilt Design, Login, Sprache und Dark Mode |
| `link` | Nichts zum Ausprobieren. Zeigt eine Projektseite mit Text aus `messages` unter `ProjectStories` |

Danach `npm run content`, damit die Suche das Projekt kennt.

## Eigenes Modul anlegen

1. Ordner `frontend/modules/fhe` als Vorlage kopieren, Namen in `next.config.ts` und `package.json` ändern.
2. Seiten unter `src/app/[locale]/<pfad>` anlegen, mit demselben Pfad wie auf der Hauptseite.
3. Eintrag mit `kind: 'module'`, `app` und `paths` ergänzen.
4. Bauen mit `node scripts/build-modules.mjs <name>`.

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

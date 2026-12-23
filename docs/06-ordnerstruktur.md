# 6. Ordnerstruktur

```
Portfolio/
├─ docs/                      diese Dokumentation
├─ frontend/                  Kern, Next.js
│  ├─ messages/               Texte des Kerns, de und en
│  ├─ modules/                ein Ordner pro Modul
│  │  ├─ schach/              Brett, Analyse, Puzzles
│  │  ├─ freizeit/            Umfrage, Bingo
│  │  ├─ slideshow/           Entwurf
│  │  └─ fhe/                 LLM mit FHE
│  ├─ scripts/                Module bauen, Inhalte für die Suche exportieren
│  └─ src/
│     ├─ app/[locale]/        Seiten des Kerns
│     ├─ app/cv/[file]/       Lebenslauf als PDF
│     ├─ components/          ui, core, home, projects, cv, timeline, board, extras, admin, chat, embed, content
│     ├─ content/             Kopie der Inhalte, Stellungen für „Matt in einem Zug“
│     ├─ lib/                 Inhalte, Navigation, Login, Rollen, API, Verschlüsselungs-Effekt
│     └─ modules/             Liste der eigenen Module
└─ backend/                   FastAPI
   ├─ db/                     Schema und Zugriff
   ├─ routers/                Endpunkte
   ├─ services/               Login, Drive
   ├─ slideshow/              Entwurf, nur mit ENABLE_SLIDESHOW=1
   ├─ ai/                     Suche, Anbieter, Limits
   ├─ scripts/                Inhalte abgleichen, lokaler Start
   └─ tests/                  pytest
```

`planning/` enthält private Notizen, Sicherungen und Zugangsdaten und ist nicht in Git.

## Regeln

- Ein Modul importiert nie aus einem anderen Modul. Gemeinsames kommt aus `frontend/src`.
- Der Kern kennt Module nur über `src/modules/index.ts`.
- Neue Dateien bleiben unter 300 Zeilen.
- Sichtbare Texte stehen in `messages/`.

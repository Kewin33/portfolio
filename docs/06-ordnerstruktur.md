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
│     ├─ components/          ui, core, home, projects, timeline, admin, chat, embed, content
│     ├─ lib/                 Navigation, Login, Rollen, API, Chat
│     └─ modules/             Modul-Liste: hier trägt man neue Projekte ein
└─ backend/                   FastAPI
   ├─ db/                     Schema und Zugriff
   ├─ routers/                Endpunkte
   ├─ services/               Login, Drive, Slideshow
   ├─ ai/                     Suche, Anbieter, Limits
   ├─ scripts/                Umzug, lokaler Start
   └─ tests/                  pytest
```

`planning/` enthält private Notizen, Sicherungen und Zugangsdaten und ist nicht in Git, bis auf einige alte Bilder. Der alte Chat liegt in `planning/alt/`.

## Regeln

- Ein Modul importiert nie aus einem anderen Modul. Gemeinsames kommt aus `frontend/src`.
- Der Kern kennt Module nur über `src/modules/index.ts`.
- Neue Dateien bleiben unter 300 Zeilen.
- Sichtbare Texte stehen in `messages/`.

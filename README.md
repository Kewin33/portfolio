# Portfolio: Alexander Chen

Persönliche Website mit Projekten, Lebenslauf und Schachwerkzeugen. Next.js-Frontend, FastAPI-Backend, Deutsch und Englisch.

## Starten

Backend, mit lokaler Testdatenbank und Passwort-Login:

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
copy env.template .env         # macOS/Linux: cp env.template .env, ADMIN_PASSWORD ausfüllen
python scripts/dev_local.py
```

Mit den echten Diensten aus `.env` stattdessen: `uvicorn main:app --reload`.

Frontend, in einem zweiten Terminal:

```bash
cd frontend
npm install
npm run build:modules          # einmal, und nach Änderungen an einem Modul
npm run dev
```

In `frontend/.env.local` steht `NEXT_PUBLIC_BACKEND_URL=http://localhost:8000`, für den Passwort-Login zusätzlich `NEXT_PUBLIC_LOGIN=password`. Die Seite läuft auf <http://localhost:3000>.

## Prüfen

```bash
cd frontend && npx tsc --noEmit && npm run lint && node --test tests/*.test.mts && npm run build
cd backend && pip install pytest httpx && pytest
```

## Dokumentation

Einstieg: [docs/README.md](docs/README.md). Dort stehen Architektur, Datenbank, Corporate Design, API, Ordnerstruktur, AI, Module, Navigation, Anmeldung, Meilensteine und das Veröffentlichen.

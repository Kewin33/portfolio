# 12. Veröffentlichen

Reihenfolge einhalten, sonst ist die Seite kurz ohne Daten.

1. **Render**, Umgebungsvariablen eintragen. Die Werte stehen in deiner `backend/.env`:
   `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `FIREBASE_PROJECT_ID`, `ADMIN_EMAILS`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`.
2. **Mergen.** Render und Vercel bauen von selbst. Vercel braucht keine neuen Variablen, `NEXT_PUBLIC_SITE_URL` nur bei einer eigenen Domain. Fehlt auf Render eine Einstellung oder antwortet die Datenbank nicht, bricht der Start ab (`check_settings` in `main.py`) und die alte Version läuft weiter.
3. **Inhalte übertragen**, einmal: `python scripts/content.py push --write` im Ordner `backend`. Bis dahin zeigt die Seite die Kopie aus dem Repo, die AI kennt die neuen Texte aber noch nicht.
4. **Prüfen:** Startseite, Lebenslauf und PDF, ein Puzzle, Login mit Google, Rolle im Admin ändern, eine Frage im Chat.
5. **Aufräumen** auf Render: `ADMIN_PASSWORD`, `GLOBAL_PASSWORD` und `SECRET_KEY` löschen. Sie werden nicht mehr gebraucht. Das alte Admin-Passwort steht in der öffentlichen Git-Historie und darf nirgends mehr verwendet werden.

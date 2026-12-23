# 12. Veröffentlichen

Reihenfolge einhalten, sonst ist die Seite kurz ohne Daten.

1. **Abgleichen**, falls auf der Live-Seite noch etwas geändert wurde:
   `python scripts/migrate_from_drive.py --write` im Ordner `backend`. Das setzt Swiss Life und Siemens auf den alten Stand zurück, beides danach im Zeitstrahl wieder anpassen.
2. **Render**, Umgebungsvariablen eintragen. Die Werte stehen in deiner `backend/.env`:
   `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `FIREBASE_PROJECT_ID`, `ADMIN_EMAILS`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`.
3. **Pushen.** Render und Vercel bauen von selbst. Vercel braucht keine neuen Variablen. Fehlt auf Render die Datenbank, startet die neue Version nicht und die alte läuft weiter.
4. **Prüfen:** Startseite, CV, ein Puzzle, Login mit Google, Rolle im Admin ändern, eine Frage im Chat.
5. **Aufräumen** auf Render: `ADMIN_PASSWORD`, `GLOBAL_PASSWORD` und `SECRET_KEY` löschen. Sie werden nicht mehr gebraucht. Das alte Admin-Passwort steht in der öffentlichen Git-Historie und darf nirgends mehr verwendet werden.

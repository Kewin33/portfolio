# 11. Anmeldung und Rollen

Entscheidung vom 23.12.2026: **Ein Login für alles, nur mit Google, über Firebase.** Das gemeinsame Passwort, das Admin-Passwort und die eigene Registrierung fallen weg. Was jemand darf, bestimmt allein die Rolle.

## Rollen

| Rolle | Wer | Darf |
|---|---|---|
| ohne Login | Besucher | öffentliche Seiten |
| `pending` | neu angemeldet | wie Besucher, dazu eigener Puzzle-Fortschritt |
| `helper` | Helfer der Schachfreizeit | Umfragen, Bingo, Slideshow |
| `friend` | Freunde | wie `helper`, dazu private Seiten wie Musik und Sport |
| `admin` | Alex | alles, auch Rollen vergeben |

Jedes Modul nennt in der Modul-Liste die Rolle, die es braucht. Slideshow ist noch ein Entwurf und deshalb nur für den Admin sichtbar.

## Rollen vergeben

Die Admin-Seite zeigt eine Liste, wartende Konten zuerst:

| Name | E-Mail | Rolle |
|---|---|---|
| Mia Muster | mia@example.com | Auswahlfeld: `pending` ▾ |
| Ben Beispiel | ben@example.com | Auswahlfeld: `helper` ▾ |

- Auswahl ändern speichert sofort, mit „Rückgängig“ für einige Sekunden.
- Einladen vorab: E-Mail und Rolle eintragen. Beim ersten Login gilt die Rolle direkt.
- Suche und Filter nach Rolle. Entfernen fragt nach.
- Der letzte Admin kann sich die Rolle nicht selbst nehmen. Der erste Admin kommt aus `ADMIN_EMAILS`.

## Ablauf

```mermaid
sequenceDiagram
  actor U as Nutzer
  participant N as Next.js
  participant G as Firebase
  participant F as FastAPI
  participant T as Turso
  U->>N: Mit Google anmelden
  N->>G: Anmeldefenster
  G-->>N: ID-Token
  N->>F: Anfrage mit ID-Token
  F->>F: Signatur, Projekt und E-Mail prüfen
  F->>T: Rolle nachschlagen
  T-->>F: Rolle
  F-->>N: Antwort oder 403
```

Die Rolle steht in Turso und wird bei jeder Anfrage gelesen. Entziehst du sie, wirkt das sofort. Eingebettete eigene Module nutzen denselben Login.

## Kosten

Der kostenlose Tarif reicht: Die Firebase-Doku nennt 3.000 aktive Nutzer pro Tag. Quellen: [Limits](https://firebase.google.com/docs/auth/limits), [Preise](https://firebase.google.com/pricing).

## Eingerichtet

- Firebase-Projekt `alexander-chen-portfolio` im Gratis-Tarif, nur Google als Anmeldung, ohne Analytics
- Erlaubte Adressen: `localhost` und `portfolio-kewin33-dev.vercel.app`. Eine neue Domain muss in der Firebase-Konsole ergänzt werden
- Die Firebase-Werte im Code sind öffentlich gedacht und kein Geheimnis
- Alte Passwort-Logins sind abgeschaltet, sobald `FIREBASE_PROJECT_ID` gesetzt ist. Ein alter Passwort-Hash verschwindet beim ersten Google-Login

## Geprüft

Tests decken ab: gefälschte, unbestätigte und fremde Token, sofortiger Entzug einer Rolle, Einladungen, Schutz vor dem Aussperren des Admins und dass jede ändernde Route einen Login verlangt. Offen ist nur der erste echte Login mit einem Google-Konto.

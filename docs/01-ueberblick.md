# 1. Überblick

Stand: 23.12.2026

Das Portfolio von Alexander Chen zeigt Projekte, Lebenslauf und Schachwerkzeuge auf Deutsch und Englisch.

## Prinzip

**Der Kern bleibt klein, alles andere wird eingebettet.** Startseite, Projekte, Lebenslauf, Verwaltung und Login gehören zum Kern. Jedes Werkzeug und jedes ausprobierbare Projekt ist ein eigenes Modul.

## Was es gibt

| Bereich | Pfad | Zugriff | Art |
|---|---|---|---|
| Hero | `/` | öffentlich | Kern |
| 3D-Schachbrett | `/home` | öffentlich | Kern |
| Über mich | `/about` | öffentlich | Kern |
| Lebenslauf | `/cv`, als PDF unter `/cv/Alexander-Chen-Lebenslauf.pdf` | öffentlich | Kern |
| Projekte | `/projects` | öffentlich | Kern, Projekte eingebettet |
| Brett, Analyse, Puzzles | `/chess/analysis`, `/chess/puzzles` | öffentlich | Modul `schach` |
| Bingo | `/chess/kjem/bingo-generator` | öffentlich | Modul `freizeit` |
| Umfrage | `/chess/kjem/umfrage` | Helfer | Modul `freizeit` |
| Slideshow | `/chess/kjem/slideshowmaker` | Admin, Entwurf | Modul `slideshow` |
| Verwaltung | `/admin` | Admin | Kern |
| Musik, Studium, Hobbys, Sport | `/music` und weitere | Admin | geplant, noch leer |

Kurze Adressen zum Weitersagen: `/bingo`, `/puzzles`, `/analyse`, `/umfrage`, `/lebenslauf`.

## Technik

| Teil | Technik |
|---|---|
| Frontend | Next.js 16, React 19, Tailwind 4, Radix UI, next-intl, auf Vercel |
| Backend | FastAPI, auf Render im Gratis-Tarif |
| Daten | Turso (gehostetes SQLite), Region Frankfurt |
| Bilder | `frontend/public/img`, hochgeladene auf Google Drive |
| Anmeldung | Google über Firebase, Rollen in Turso |
| AI | Qwen 3.8 über Morpheus (TUM), wahlweise ein kleines Modell im Browser |

## Entscheidungen vom 23.12.2026

| Entscheidung | Grund |
|---|---|
| Alles einbetten | Der Kern bleibt klein, ein kaputtes Modul stört den Rest nicht |
| Module als statische Dateien unter derselben Domain | Kein weiteres Hosting, Login und Dark Mode gelten automatisch |
| Sidebar als Linie | Der Weg ist sichtbar, alle höheren Ebenen bleiben stehen |
| Farben, Verläufe und Übergänge bleiben | Das ist der Stil der Seite |
| Turso statt SQLite-Datei | Auf Render gehen lokale Dateien bei jedem Neustart verloren |
| Ein Google-Login, Rechte über Rollen | Vier Login-Wege waren unübersichtlich |

Weiter: [Architektur](02-architektur.md) · [Datenbank](03-datenbank.md) · [Corporate Design](04-corporate-design.md) · [API](05-api.md) · [Ordnerstruktur](06-ordnerstruktur.md) · [AI](07-ai-integration.md) · [Module](08-projektmodule.md) · [Meilensteine](09-meilensteine.md) · [Navigation](10-navigation.md) · [Anmeldung und Rollen](11-anmeldung.md) · [Veröffentlichen](12-veroeffentlichen.md) · [Bewertung](13-bewertung.md) · [Hero](14-plan-hero.md), [Home](15-plan-home.md), [Kiwin](16-plan-maskottchen.md), [Zeitstrahl](17-plan-zeitstrahl.md)

# 14. Plan: Hero-Seite

Status: Plan vom 23.12.2026, wartet auf deine Freigabe.

## Wozu

Die Hero-Seite unter `/` ist für Leute, die dich nicht kennen und wenig Zeit haben. Nach zehn Sekunden wissen sie, wer du bist, was du kannst und wie sie dich erreichen. Alles Weitere liegt auf der [Home-Seite](15-plan-home.md) unter `/home`.

| Zielgruppe | Will | Bekommt |
|---|---|---|
| Unternehmen | Können einschätzen, Kontakt | Beruf in einem Satz, drei Belege, PDF, E-Mail |
| Laien | verstehen, was du machst | ein Satz ohne Fachwörter |
| Freunde | stöbern | einen Klick zur Home-Seite |

## Was wir von juliushussl.at übernehmen

| Idee | Bei dir |
|---|---|
| Keine Leiste oben, viel Ruhe | genauso |
| Name groß, Foto daneben, getippte Rollen | genauso, das passt schon zu deiner Seite |
| Foto in einer eigenen Form mit farbigem Rand | runde Ecken wie ein Brettfeld, leicht gedreht |
| Feines Liniennetz im Hintergrund | ein **Springerweg**: dünne Linien im L-Zug, die sich langsam weiterzeichnen |
| Werdegang als Git-Graph | kommt auf die Lebenslauf-Seite, siehe [Zeitstrahl](17-plan-zeitstrahl.md) |

Das Liniennetz selbst kopieren wir nicht. Der Springerweg gehört zu dir und erklärt sich beim zweiten Hinsehen.

## Aufbau

```
┌──────────────────────────────────────────────────────┐
│                                            DE · Hell │
│                                                      │
│  Hey, ich heiße                         ┌─────────┐  │
│  Alexander Chen.                        │  Foto   │  │
│  Ich bin Informatiker|                  └─────────┘  │
│                                                      │
│  Ich baue KI, die Fragen beantwortet,                │
│  ohne sie lesen zu können.                           │
│                                                      │
│  [ Lebenslauf als PDF ]  [ Schreib mir ]  GitHub in  │
│                                                      │
│  Bachelorarbeit 1,7 · Deutschlandstipendium ·        │
│  Preis im Bundeswettbewerb Mathematik                │
│                                                      │
│  Sidequest →    LLM mit FHE →    IMDL-Roboter →      │
│                                                      │
│              Mehr entdecken  Kiwin →  /home              │
│                              Impressum · Datenschutz │
└──────────────────────────────────────────────────────┘
```

- **Ein Bildschirm, kein Scrollen** am Laptop. Am Handy steht das Foto über dem Namen, die drei Projekte folgen darunter.
- Höchstens zwei Knöpfe und drei Projekte. Kommt etwas dazu, fliegt etwas raus.
- Neben „Mehr entdecken“ steht [Kiwin](16-plan-maskottchen.md) und zeigt mit dem Schnabel auf den Knopf.
- Beim Klick öffnet sich die [Home-Seite](15-plan-home.md) mit dem 3D-Brett. Das heutige Brett auf der Startseite entfällt.

## Technik

- Fertig ausgeliefertes HTML, kein three.js. Die Seite ist da, bevor jemand blinzelt.
- Der Hintergrund ist ein Canvas mit höchstens 30 Bildern pro Sekunde. Er pausiert, wenn der Tab verdeckt ist, und steht bei `prefers-reduced-motion` still.
- Texte und Projekte kommen aus derselben Quelle wie heute.
- Wer die Home-Seite schon kennt, landet trotzdem auf der Hero-Seite. Automatisches Weiterleiten verwirrt.

## Schritte

1. Heutige Startseite in `/` (Hero) und `/home` aufteilen, alte Links prüfen
2. Hero mit Foto, Belegen und drei Projekten
3. Springerweg im Hintergrund
4. Übergang zum Brett, sobald die Home-Seite steht

**Fertig ist sie, wenn** drei Leute, die dich nicht kennen, nach zehn Sekunden sagen können, was du machst.

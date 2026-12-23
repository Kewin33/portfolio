# 7. AI

Der Chat „Frag mich“ hilft beim Finden und stellt Alex begeistert vor, aber nur mit Fakten von der Seite.

## So funktioniert er

1. Die Frage durchsucht alle öffentlichen Inhalte: Projekte, Lebenslauf, Werkzeuge.
2. Passende Seiten erscheinen sofort als Links.
3. Qwen 3.8 schreibt aus den Funden eine kurze Antwort.
4. Antwortet das Modell nicht innerhalb von 40 Sekunden, bleiben die Links stehen.

**Suche statt großem RAG:** Die Inhalte sind klein, deshalb reicht Volltextsuche (SQLite FTS5) mit Wortanfängen und einer kleinen Synonymliste. Embeddings lohnen sich erst, wenn echte Fragen nichts finden. Statt vier einzelner Tools sucht das Backend selbst vor jeder Antwort. Das spart Wartezeit, weil das Modell nur einmal gefragt wird.

Neue Texte landen in der Suche mit `npm run content` im Ordner `frontend`. Projekte und Ereignisse aus der Datenbank sind nach höchstens fünf Minuten dabei.

## Modell

`AI_BASE_URL`, `AI_API_KEY` und `AI_MODEL` bestimmen den Anbieter, jede OpenAI-kompatible API passt. Eingestellt ist Morpheus der TUM.

**Offen:** Morpheus brauchte im Test am 23.12.2026 rund 25 Sekunden bis zum ersten Wort und antwortete zeitweise gar nicht. Vor dem Livegang klären, ob die TUM eine öffentliche Seite erlaubt. Sonst nur die drei Variablen auf einen anderen Anbieter ändern.

Auf Wunsch rechnet ein kleines Qwen-Modell im Browser. Es lädt rund 1 GB und nur nach einem Klick.

## Schutz

- 8 Fragen in 10 Minuten pro Besucher, 400 am Tag insgesamt, 500 Zeichen pro Frage
- Nur öffentliche Inhalte. Entwürfe, gelöschte Einträge und Konten sind nicht in der Suche, das prüft ein Test
- Texte von der Seite und vom Besucher gelten als Daten, nicht als Anweisungen
- Fragen werden nicht gespeichert, aber an den Anbieter des Modells geschickt

## Später: MCP

Mit einem MCP-Server könnten andere ihren eigenen Assistenten nach Alex fragen lassen. Er würde dieselbe Suche nutzen.

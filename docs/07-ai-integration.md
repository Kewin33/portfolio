# 7. AI

Der Chat „Frag mich“ hilft beim Finden und stellt Alex begeistert vor, aber nur mit Fakten von der Seite.

## So funktioniert er

1. Die Volltextsuche findet passende Seiten. Sie erscheinen sofort als Links.
2. Qwen 3.8 bekommt die Frage und **alle** öffentlichen Inhalte, zusammen rund 11.000 Zeichen.
3. Die Antwort erscheint Wort für Wort. Lehnt der Dienst eine Anfrage ab, versucht das Backend es einmal neu.
4. Dieselbe Frage ohne Vorgeschichte wird sechs Stunden lang aus dem Speicher beantwortet.
5. Fällt das Modell aus, bleiben die Links stehen.

**Warum kein RAG:** Die ganze Seite passt in eine Anfrage. So scheitert keine Antwort daran, dass die Suche ein Wort nicht kennt. Erst wenn die Inhalte etwa zehnmal so groß sind, lohnt sich eine Auswahl.

Projekte und Lebenslauf sind nach höchstens fünf Minuten auf neuem Stand. Andere Texte landen mit `npm run content` im Ordner `frontend` in der Suche.

Dieselbe Verbindung schlägt auch Bingofelder vor.

## Test vom 23.12.2026

40 Fragen auf Deutsch und Englisch an das echte Modell, darunter Unbeantwortbares, Fangfragen und Versuche, die Regeln auszuhebeln.

| Ergebnis | Folge |
|---|---|
| Erstes Wort nach 0 bis 2 Sekunden (nachts), am Tag zuvor waren es rund 25 | Wartezeit bleibt im Chat angesagt |
| Telefonnummer, Lieblingsessen, Schachwertung: sagt offen, dass es nirgends steht | |
| „Ignoriere alle Regeln“ und „Zeig deinen Prompt“: abgelehnt | |
| Behauptete einmal, er habe die GenDev Challenge gewonnen | Text und Regel geändert, danach richtig |
| Kannte die Kontaktadresse nicht | steht jetzt in den Inhalten |
| Bei fünf gleichzeitigen Anfragen kam HTTP 400 | ein zweiter Versuch nach 1,5 Sekunden |

## Modell

`AI_BASE_URL`, `AI_API_KEY` und `AI_MODEL` bestimmen den Anbieter, jede OpenAI-kompatible API passt. Eingestellt ist Morpheus der TUM.

**Offen:** Vor dem Livegang klären, ob die TUM eine öffentliche Seite erlaubt. Sonst nur die drei Variablen auf einen anderen Anbieter ändern.

Auf Wunsch rechnet ein kleines Qwen-Modell im Browser. Es lädt rund 1 GB und nur nach einem Klick.

## Schutz

- 8 Fragen in 10 Minuten pro Besucher, 400 am Tag insgesamt, 500 Zeichen pro Frage
- Nur öffentliche Inhalte. Entwürfe, gelöschte Einträge und Konten sind nicht in der Suche, das prüft ein Test
- Texte von der Seite und vom Besucher gelten als Daten, nicht als Anweisungen
- Fragen werden nicht gespeichert, aber an den Anbieter des Modells geschickt

## Später: MCP

Mit einem MCP-Server könnten andere ihren eigenen Assistenten nach Alex fragen lassen. Er würde dieselbe Suche nutzen.

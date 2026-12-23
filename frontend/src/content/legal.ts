import type { Locale } from '@/lib/content';

/** Texts of /impressum and /datenschutz. Change them whenever a service is added or removed. */
export const LEGAL: Record<'impressum' | 'datenschutz', Record<Locale, { title: string; text: string }>> = {
  impressum: {
    de: {
      title: 'Impressum',
      text: `## Verantwortlich
Alexander (Qingzhi) Chen
Freisinger Landstraße 47A
85748 Garching bei München
Deutschland

## Kontakt
E-Mail: [qingzhi1002@gmail.com](mailto:qingzhi1002@gmail.com)

## Zu dieser Seite
Dies ist meine persönliche Website. Sie zeigt eigene Projekte und kostenlose Werkzeuge, verkauft nichts und enthält keine Werbung.

## Links und eingebettete Seiten
Für Inhalte auf fremden Seiten sind deren Betreiber verantwortlich. Findest du einen Link, der nicht in Ordnung ist, schreib mir, dann nehme ich ihn heraus.

## Antworten der KI
Der Assistent Kiwin ist eine KI. Er antwortet automatisch und kann sich irren. Verbindlich ist, was auf den Seiten selbst steht.`,
    },
    en: {
      title: 'Legal notice',
      text: `## Responsible
Alexander (Qingzhi) Chen
Freisinger Landstraße 47A
85748 Garching bei München
Germany

## Contact
Email: [qingzhi1002@gmail.com](mailto:qingzhi1002@gmail.com)

## About this site
This is my personal website. It shows my own projects and free tools, sells nothing and carries no advertising.

## Links and embedded pages
The operators of other sites are responsible for their content. If you find a link that is not all right, write to me and I will remove it.

## Answers from the AI
The assistant Kiwin is an AI. He answers automatically and can be wrong. What counts is what the pages themselves say.`,
    },
  },
  datenschutz: {
    de: {
      title: 'Datenschutz',
      text: `Kurz gesagt: keine Werbung, keine Analyse deines Verhaltens, keine Tracking-Cookies. Daten entstehen nur dort, wo eine Funktion sie braucht.

## Verantwortlich
Alexander (Qingzhi) Chen, Freisinger Landstraße 47A, 85748 Garching bei München, [qingzhi1002@gmail.com](mailto:qingzhi1002@gmail.com)

## Wenn du die Seite aufrufst
Die Seite liegt bei Vercel, der Server für Login, Puzzles und KI bei Render. Beide verarbeiten dabei technisch notwendige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Seite und Browser. Ohne sie lässt sich eine Website nicht ausliefern und nicht vor Angriffen schützen (Art. 6 Abs. 1 Buchst. f DSGVO).

## Was in deinem Browser gespeichert wird
- ob du helle oder dunkle Farben magst
- gelöste Puzzles, wenn du ohne Anmeldung spielst
- deine Anmeldung, falls du dich anmeldest
- ob Kiwin still sein oder stehen bleiben soll
- das KI-Modell, falls du es auf dein Gerät lädst

Das alles braucht die jeweilige Funktion. Du kannst es jederzeit in den Einstellungen deines Browsers löschen.

## Anmeldung mit Google
Sie ist freiwillig und läuft über Google Firebase. Ich speichere deinen Namen, deine E-Mail-Adresse, deine Rolle, den letzten Login und deine gelösten Puzzles in einer Datenbank bei Turso in Frankfurt. Grundlage ist Art. 6 Abs. 1 Buchst. b DSGVO. Schreib mir, wenn ich dein Konto löschen soll.

## Kiwin und KI-Vorschläge
Deine Frage, die letzten Nachrichten des Gesprächs und bei Bingo deine Stichworte gehen an ein Sprachmodell, das die Technische Universität München betreibt. Dort gelten die Regeln der TUM. Ich selbst speichere die Fragen nicht dauerhaft. Antworten auf einzelne Fragen bleiben bis zu sechs Stunden im Arbeitsspeicher, damit dieselbe Frage schneller beantwortet wird. Deine IP-Adresse zähle ich kurz mit, um Missbrauch zu begrenzen. Bitte schreib nichts Vertrauliches hinein. Lädst du das Modell auf dein Gerät, kommt es von Hugging Face und GitHub, danach bleibt das Gespräch bei dir. Die Suche nach passenden Seiten läuft weiter über meinen Server.

## Schach
Die Analyse rechnet in deinem Browser. Für fertige Bewertungen fragt sie die Stellung bei lichess.org ab, dabei sieht Lichess deine IP-Adresse. Eröffnungen und Puzzles holt mein Server.

## Eingebettete Seiten und Links
Ultimate TicTacToe ist eine eigene Seite bei Vercel und wird geladen, sobald du die Projektseite öffnest. Links zu GitHub, LinkedIn und PayPal übertragen erst etwas, wenn du sie anklickst.

## Umfragen der Schachfreizeit
Helfer übertragen ausgefüllte Papierbögen. Gespeichert werden Anzahlen und Kommentare, ein Feld für Namen gibt es nicht. Nutzen sie die Spracheingabe, verarbeitet der Hersteller ihres Browsers die Aufnahme.

## Dienste außerhalb der EU
Vercel, Render und Google sitzen in den USA. Dabei können Daten dorthin gelangen.

## Deine Rechte
Du kannst Auskunft, Berichtigung, Löschung, Einschränkung und Übertragung deiner Daten verlangen und der Verarbeitung widersprechen. Eine E-Mail genügt. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, in Bayern beim Landesamt für Datenschutzaufsicht.

Stand: Dezember 2026`,
    },
    en: {
      title: 'Privacy',
      text: `In short: no advertising, no analysis of your behaviour, no tracking cookies. Data only arises where a feature needs it.

## Responsible
Alexander (Qingzhi) Chen, Freisinger Landstraße 47A, 85748 Garching bei München, Germany, [qingzhi1002@gmail.com](mailto:qingzhi1002@gmail.com)

## When you open the site
The site is hosted by Vercel, the server for sign-in, puzzles and AI by Render. Both process technically necessary data such as IP address, time, requested page and browser. Without it a website can neither be delivered nor protected against attacks (Art. 6(1)(f) GDPR).

## What is stored in your browser
- whether you prefer light or dark colours
- solved puzzles, if you play without signing in
- your sign-in, if you sign in
- whether Kiwin should stay quiet or stand still
- the AI model, if you download it to your device

Each of these is needed for the feature itself. You can delete them at any time in the settings of your browser.

## Signing in with Google
This is optional and runs through Google Firebase. I store your name, your email address, your role, the last sign-in and your solved puzzles in a database at Turso in Frankfurt, based on Art. 6(1)(b) GDPR. Write to me if you want your account deleted.

## Kiwin and AI suggestions
Your question, the latest messages of the conversation and, for bingo, your keywords go to a language model run by the Technical University of Munich. The rules of TUM apply there. I myself do not keep the questions permanently. Answers to single questions stay in memory for up to six hours, so that the same question is answered faster. I briefly count your IP address to limit abuse. Please do not write anything confidential. If you download the model to your device, it comes from Hugging Face and GitHub, and the conversation then stays with you. The search for matching pages still uses my server.

## Chess
The analysis runs in your browser. For ready-made evaluations it asks lichess.org about the position, and Lichess sees your IP address. Openings and puzzles are fetched by my server.

## Embedded pages and links
Ultimate Tic-Tac-Toe is a separate page at Vercel and is loaded as soon as you open its project page. Links to GitHub, LinkedIn and PayPal only transfer something when you click them.

## Chess camp surveys
Helpers copy completed paper forms. Counts and comments are stored, there is no field for names. If they use voice input, the maker of their browser processes the recording.

## Services outside the EU
Vercel, Render and Google are based in the USA, so data can end up there.

## Your rights
You can ask for access, correction, deletion, restriction and transfer of your data, and object to its processing. An email is enough. You can also complain to a data protection authority, in Bavaria the Landesamt für Datenschutzaufsicht.

As of December 2026`,
    },
  },
};

import { jsPDF } from 'jspdf';

export const BINGO_SIZE = 4;
export const MIN_QUESTIONS = BINGO_SIZE * BINGO_SIZE;
export const MAX_CARDS = 200;

/** Trims, joins double spaces and drops repeats, ignoring upper and lower case. */
export function sanitizeQuestions(input: string[]): string[] {
  const seen = new Set<string>();
  return input
    .map((raw) => raw.normalize('NFC').replace(/\s+/g, ' ').trim())
    .filter((question) => {
      const key = question.toLowerCase();
      if (!question || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

// The built-in PDF fonts only know Western European characters.
const UNPRINTABLE = /[^\x20-\x7E\xA0-\xFF€‚„“”‘’–—…•Œœ]/gu;

export const printable = (text: string) => text.replace(UNPRINTABLE, '').replace(/\s+/g, ' ').trim();

export const hasUnprintable = (text: string) => text.search(UNPRINTABLE) >= 0;

export function generateBingoCards(questions: string[], cardCount: number): string[][] {
  if (questions.length < MIN_QUESTIONS) throw new Error(`At least ${MIN_QUESTIONS} questions are required.`);
  return Array.from({ length: cardCount }, () => {
    const copy = [...questions];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, MIN_QUESTIONS);
  });
}

/** Writes the text centred in its field, smaller for long questions so that it never leaves the field. */
function drawCell(doc: jsPDF, text: string, x: number, y: number, width: number, height: number) {
  let size = 9;
  let lines: string[] = [];
  let lineHeight = 0;
  for (;;) {
    doc.setFontSize(size);
    lines = doc.splitTextToSize(printable(text), width - 3);
    lineHeight = (size * doc.getLineHeightFactor() * 25.4) / 72;
    if (lines.length * lineHeight <= height - 3 || size <= 4) break;
    size -= 0.5;
  }
  const max = Math.floor((height - 3) / lineHeight);
  if (lines.length > max) lines = [...lines.slice(0, max - 1), '...'];
  const top = y + (height - lines.length * lineHeight) / 2;
  doc.text(lines, x + width / 2, top, { align: 'center', baseline: 'top' });
}

/** Four cards on each A4 page. */
export function createBingoPdf(cards: string[][], title: string, subtitle: string): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 10;
  const gap = 8;
  const head = 13;
  const inset = 1.5;
  const cardWidth = (210 - margin * 2 - gap) / 2;
  const cardHeight = (297 - margin * 2 - gap) / 2;
  const cellWidth = (cardWidth - inset * 2) / BINGO_SIZE;
  const cellHeight = (cardHeight - head - inset) / BINGO_SIZE;

  cards.forEach((card, index) => {
    if (index > 0 && index % 4 === 0) doc.addPage();
    const x = margin + (index % 2) * (cardWidth + gap);
    const y = margin + Math.floor((index % 4) / 2) * (cardHeight + gap);

    doc.setLineWidth(0.3);
    doc.rect(x, y, cardWidth, cardHeight);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(printable(title), x + cardWidth / 2, y + 6, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(printable(subtitle), x + cardWidth / 2, y + 10.5, { align: 'center' });

    doc.setLineWidth(0.2);
    card.forEach((question, i) => {
      const cellX = x + inset + (i % BINGO_SIZE) * cellWidth;
      const cellY = y + head + Math.floor(i / BINGO_SIZE) * cellHeight;
      doc.rect(cellX, cellY, cellWidth, cellHeight);
      drawCell(doc, question, cellX, cellY, cellWidth, cellHeight);
    });
  });

  return doc;
}

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

function randomSample<T>(items: T[], size: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, size);
}

export function sanitizeQuestions(input: string[]): string[] {
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const raw of input) {
    const normalized = raw.replace(/\s+/g, ' ').trim();
    if (!normalized) continue;

    const key = normalized.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    cleaned.push(normalized);
  }

  return cleaned;
}

export function generateBingoCards(questions: string[], cardCount: number, size = 4): string[][] {
  const required = size * size;
  if (questions.length < required) {
    throw new Error(`At least ${required} questions are required.`);
  }

  const cards: string[][] = [];
  for (let i = 0; i < cardCount; i += 1) {
    cards.push(randomSample(questions, required));
  }

  return cards;
}

export function exportBingoCardsPdf(params: {
  cards: string[][];
  title: string;
  subtitle: string;
  size?: number;
  fileName?: string;
}): void {
  const { cards, title, subtitle, size = 4, fileName = 'bingo_cards.pdf' } = params;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 10;
  const gap = 8;

  const cardWidth = (pageWidth - margin * 2 - gap) / 2;
  const cardHeight = (pageHeight - margin * 2 - gap) / 2;

  cards.forEach((card, index) => {
    if (index > 0 && index % 4 === 0) {
      doc.addPage();
    }

    const positionInPage = index % 4;
    const row = Math.floor(positionInPage / 2);
    const col = positionInPage % 2;

    const x = margin + col * (cardWidth + gap);
    const y = margin + row * (cardHeight + gap);

    doc.setDrawColor(0);
    doc.rect(x, y, cardWidth, cardHeight);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(title, x + cardWidth / 2, y + 6, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(subtitle, x + cardWidth / 2, y + 10.5, { align: 'center' });

    const rows = [] as string[][];
    for (let i = 0; i < size; i += 1) {
      rows.push(card.slice(i * size, i * size + size));
    }

    autoTable(doc, {
      startY: y + 13,
      margin: { left: x + 1.5, right: pageWidth - (x + cardWidth - 1.5) },
      body: rows,
      theme: 'grid',
      styles: {
        cellPadding: 1.4,
        minCellHeight: 17,
        fontSize: 7,
        halign: 'center',
        valign: 'middle',
        overflow: 'linebreak',
        lineColor: [0, 0, 0],
        lineWidth: 0.2,
        font: 'helvetica'
      },
      tableWidth: cardWidth - 3
    });
  });

  doc.save(fileName);
}

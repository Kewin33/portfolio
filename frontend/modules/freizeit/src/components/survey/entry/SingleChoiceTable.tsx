import type { Question } from '../types';
import { input, td, th } from '../styles';

export default function SingleChoiceTable({ question, onChange }: { question: Question; onChange: (results: unknown[]) => void }) {
  const choices = question.choice ?? [];
  const results = choices.map((_, i) => Number(question.results?.[i]) || 0);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {choices.map((choice, i) => (
              <th key={i} className={th}>{choice}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {choices.map((choice, i) => (
              <td key={i} className={td}>
                <input
                  type="number"
                  aria-label={choice}
                  value={results[i]}
                  onChange={(e) => onChange(results.map((v, j) => (j === i ? Number(e.target.value) : v)))}
                  className={`${input} w-full min-w-16 text-center`}
                />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

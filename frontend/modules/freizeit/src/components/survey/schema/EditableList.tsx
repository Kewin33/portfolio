import { Plus, X } from 'lucide-react';
import { iconButton, input, secondary } from '../styles';

export default function EditableList({ title, items, addLabel, itemLabel, removeLabel, onChange, onRemove }: {
  title: string;
  items: string[];
  addLabel: string;
  itemLabel: (n: number) => string;
  removeLabel: (n: number) => string;
  onChange: (items: string[]) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <div className="mt-4">
      <h3 className="mb-2 text-sm font-semibold text-blue-700 dark:text-blue-300">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <div key={i} className="flex min-w-0 items-center">
            <input
              value={item}
              aria-label={itemLabel(i + 1)}
              placeholder={itemLabel(i + 1)}
              onChange={(e) => onChange(items.map((v, j) => (j === i ? e.target.value : v)))}
              className={`${input} w-40 min-w-0`}
            />
            <button type="button" aria-label={removeLabel(i + 1)} onClick={() => onRemove(i)} className={iconButton}>
              <X size={16} aria-hidden />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...items, ''])} className={secondary}>
          <Plus size={16} aria-hidden />
          {addLabel}
        </button>
      </div>
    </div>
  );
}

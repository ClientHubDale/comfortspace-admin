import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';

/** Edits an ordered list of short text lines (service features, project scope). */
export default function ListEditor({ id, items, onChange, placeholder = 'Add an item…', max = 30 }) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const value = draft.trim();
    if (!value || items.length >= max) return;
    onChange([...items, value]);
    setDraft('');
  };
  const update = (i, value) => onChange(items.map((it, idx) => (idx === i ? value : it)));
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));
  const move = (i, dir) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <span className="w-6 shrink-0 text-center text-xs font-bold text-ink-soft">{i + 1}</span>
          <input className="input" value={item} onChange={(e) => update(i, e.target.value)} aria-label={`Item ${i + 1}`} />
          <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
            <ArrowUp className="size-4" />
          </button>
          <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down">
            <ArrowDown className="size-4" />
          </button>
          <button type="button" className="icon-btn hover:bg-red-50 hover:text-red-600" onClick={() => remove(i)} aria-label="Remove">
            <X className="size-4" />
          </button>
        </div>
      ))}

      <div className="flex gap-2">
        <input
          id={id}
          className="input"
          value={draft}
          placeholder={items.length >= max ? `Maximum ${max} items` : placeholder}
          disabled={items.length >= max}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="btn-ghost shrink-0" onClick={add} disabled={!draft.trim()}>
          <Plus className="size-4" /> Add
        </button>
      </div>
    </div>
  );
}

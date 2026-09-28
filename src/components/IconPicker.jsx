import { ICON_CHOICES } from '../lib/constants';

/** Pick a Font Awesome icon from the grid, or type any other fa-* name. */
export default function IconPicker({ id, value, onChange, error }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-600 text-lg text-white shadow-md shadow-brand-600/30">
          <i className={`fa-solid ${value}`} aria-hidden="true" />
        </span>
        <input
          id={id}
          className={`input font-mono ${error ? 'input-error' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value.trim())}
          placeholder="fa-key"
          aria-invalid={!!error}
        />
      </div>
      <div className="mt-3 grid grid-cols-8 gap-1.5 sm:grid-cols-10">
        {ICON_CHOICES.map((icon) => (
          <button
            key={icon}
            type="button"
            title={icon}
            aria-label={icon}
            aria-pressed={value === icon}
            onClick={() => onChange(icon)}
            className={`grid aspect-square place-items-center rounded-lg border text-sm transition ${
              value === icon ? 'border-brand-600 bg-brand-50 text-brand-600' : 'border-line bg-white text-ink-soft hover:border-brand-600/40 hover:text-ink'
            }`}
          >
            <i className={`fa-solid ${icon}`} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

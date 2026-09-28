import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2, Save } from 'lucide-react';

/** Page chrome for the service/project forms: back link, title, sticky save bar. */
export default function FormShell({ backTo, backLabel, title, subtitle, onSubmit, saving, dirty, isNew, children }) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <Link to={backTo} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" /> {backLabel}
      </Link>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
      </div>

      {children}

      <div className="sticky bottom-0 z-20 -mx-4 mt-8 flex items-center justify-end gap-3 border-t border-line bg-page/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        {dirty && <span className="mr-auto text-xs font-semibold text-brand-700">Unsaved changes</span>}
        <Link to={backTo} className="btn-ghost">
          Cancel
        </Link>
        <button type="submit" className="btn-primary" disabled={saving || (!isNew && !dirty)}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? 'Saving…' : isNew ? 'Create' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}

export function Section({ title, description, children }) {
  return (
    <section className="card grid gap-5 p-5 sm:p-6 lg:grid-cols-[220px_1fr] lg:gap-8">
      <div>
        <h2 className="font-bold">{title}</h2>
        {description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

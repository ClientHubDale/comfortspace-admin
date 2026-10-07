import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Crown, Plus, Search, Star } from 'lucide-react';
import { projectsApi } from '../lib/api';
import { assetUrl } from '../lib/assetUrl';
import { useCollection } from '../lib/useCollection';
import { PROJECT_CATEGORIES, PROJECT_STATUSES, categoryLabel } from '../lib/constants';
import PageHeader from '../components/PageHeader';
import SortableTable from '../components/SortableTable';
import Spinner from '../components/Spinner';
import { ErrorBox } from './Dashboard';

export default function ProjectsList() {
  const { items, setItems, loading, error } = useCollection(projectsApi);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (p) =>
        (!category || p.category === category) &&
        (!status || p.status === status) &&
        (!q || `${p.title} ${p.client} ${p.city}`.toLowerCase().includes(q))
    );
  }, [items, category, status, query]);
  const isFiltered = Boolean(category || status || query.trim());

  const toggleFeatured = async (p) => {
    const prev = items;
    setItems(prev.map((i) => (i._id === p._id ? { ...i, featured: !i.featured } : i)));
    try {
      await projectsApi.toggle(p._id, { featured: !p.featured });
    } catch (err) {
      setItems(prev);
      toast.error(err.message);
    }
  };

  /* only one flagship: the server clears the others, the list mirrors that at once */
  const makeFlagship = async (p) => {
    if (p.isFlagship) return;
    const prev = items;
    setItems(prev.map((i) => ({ ...i, isFlagship: i._id === p._id })));
    try {
      await projectsApi.toggle(p._id, { isFlagship: true });
      toast.success(`"${p.title}" is now the flagship case study`);
    } catch (err) {
      setItems(prev);
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Projects" subtitle="The Project Gallery on the website. Starred projects are featured on the home page.">
        <Link to="/projects/new" className="btn-primary">
          <Plus className="size-4" /> New project
        </Link>
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <label className="relative min-w-52 flex-1">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" />
          <input className="input pl-10" placeholder="Search title, client or city" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {isFiltered && <p className="mb-3 text-xs text-ink-soft">Clear the filters to reorder projects.</p>}

      {error && <ErrorBox message={error} />}
      {loading && <Spinner />}
      {!loading && !error && !filtered.length && (
        <div className="card p-10 text-center text-sm text-ink-soft">{items.length ? 'No projects match these filters.' : 'No projects yet — create one, or run “npm run seed” in comfortspace-backend.'}</div>
      )}
      {!loading && !!filtered.length && (
        <SortableTable
          noun="Project"
          resource={projectsApi}
          rows={filtered}
          allItems={items}
          setItems={setItems}
          canReorder={!isFiltered}
          editPath={(p) => `/projects/${p._id}`}
          renderMain={(p) => (
            <>
              <span className="size-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                {p.image?.url && <img src={assetUrl(p.image.url)} alt="" className="size-full object-cover" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold text-ink">{p.title}</span>
                <span className="block truncate text-sm text-ink-soft">
                  {[p.client, [p.city, p.state].filter(Boolean).join(', ')].filter(Boolean).join(' · ') || '—'}
                </span>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  <Badge>{categoryLabel(p.category)}</Badge>
                  <Badge tone={p.status === 'Ongoing' ? 'orange' : 'green'}>
                    {p.status === 'Ongoing' ? `Ongoing · ${p.progress ?? 0}%` : p.status}
                  </Badge>
                  {p.isFlagship && <Badge tone="amber">Flagship</Badge>}
                </span>
              </span>
            </>
          )}
          renderExtra={(p) => (
            <>
            <button
              className={`icon-btn ${p.isFlagship ? 'text-amber-500 hover:text-amber-600' : ''}`}
              onClick={() => makeFlagship(p)}
              aria-pressed={p.isFlagship}
              title={p.isFlagship ? 'Flagship case study' : 'Make this the flagship case study'}
            >
              <Crown className={`size-4 ${p.isFlagship ? 'fill-current' : ''}`} />
            </button>
            <button
              className={`icon-btn ${p.featured ? 'text-amber-500 hover:text-amber-600' : ''}`}
              onClick={() => toggleFeatured(p)}
              aria-pressed={p.featured}
              title={p.featured ? 'Featured on the home page — click to unfeature' : 'Feature on the home page'}
            >
              <Star className={`size-4 ${p.featured ? 'fill-current' : ''}`} />
            </button>
            </>
          )}
        />
      )}
    </>
  );
}

function Badge({ children, tone = 'slate' }) {
  const tones = {
    slate: 'bg-slate-100 text-ink-soft',
    green: 'bg-green-50 text-green-700',
    orange: 'bg-brand-50 text-brand-700',
    amber: 'bg-amber-50 text-amber-700',
  };
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${tones[tone]}`}>{children}</span>;
}

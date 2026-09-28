import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { servicesApi } from '../lib/api';
import { assetUrl } from '../lib/assetUrl';
import { useCollection } from '../lib/useCollection';
import PageHeader from '../components/PageHeader';
import SortableTable from '../components/SortableTable';
import Spinner from '../components/Spinner';
import { ErrorBox } from './Dashboard';

export default function ServicesList() {
  const { items, setItems, loading, error } = useCollection(servicesApi);

  return (
    <>
      <PageHeader title="Services" subtitle="The order here is the order on the website. Hidden services are not shown.">
        <Link to="/services/new" className="btn-primary">
          <Plus className="size-4" /> New service
        </Link>
      </PageHeader>

      {error && <ErrorBox message={error} />}
      {loading && <Spinner />}
      {!loading && !error && !items.length && <Empty />}
      {!loading && !!items.length && (
        <SortableTable
          noun="Service"
          resource={servicesApi}
          rows={items}
          allItems={items}
          setItems={setItems}
          editPath={(s) => `/services/${s._id}`}
          renderMain={(s) => (
            <>
              <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                {s.image?.url && <img src={assetUrl(s.image.url)} alt="" className="size-full object-cover" />}
                <span className="absolute right-1 bottom-1 grid size-6 place-items-center rounded-md bg-brand-600 text-[11px] text-white">
                  <i className={`fa-solid ${s.icon}`} aria-hidden="true" />
                </span>
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold text-ink">{s.title}</span>
                <span className="block truncate text-sm text-ink-soft">{s.subtitle || '—'}</span>
              </span>
            </>
          )}
        />
      )}
    </>
  );
}

function Empty() {
  return (
    <div className="card p-10 text-center">
      <p className="font-bold">No services yet</p>
      <p className="mt-1 text-sm text-ink-soft">Create one, or run “npm run seed” in comfortspace-backend to load the current website content.</p>
      <Link to="/services/new" className="btn-primary mt-5">
        <Plus className="size-4" /> New service
      </Link>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Download, Inbox, MapPin, Search } from 'lucide-react';
import { leadsApi } from '../lib/api';
import { useLeadSummary } from '../lib/useLeadSummary';
import { LEAD_STATUSES, LEAD_TONES, timeAgo } from '../lib/constants';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import { ErrorBox } from './Dashboard';

export default function LeadsList() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const page = Number(params.get('page')) || 1;
  const [query, setQuery] = useState(params.get('q') || '');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const { summary } = useLeadSummary();

  const setParam = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const load = useCallback(() => {
    setError('');
    leadsApi
      .list({ status, page, q: params.get('q') || '' })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [status, page, params]);

  useEffect(() => {
    load();
  }, [load]);

  // search as you type, with a short pause
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('q') || '') !== query.trim()) setParam({ q: query.trim(), page: '' });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const exportCsv = async () => {
    setExporting(true);
    try {
      await leadsApi.exportCsv({ status, q: params.get('q') || '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExporting(false);
    }
  };

  const counts = summary?.counts || {};
  const tabs = [{ value: '', label: 'All', count: summary?.total }, ...LEAD_STATUSES.map((s) => ({ value: s, label: s, count: counts[s] }))];

  return (
    <>
      <PageHeader title="Enquiries" subtitle="Project inquiries sent from the website's Project Inquiry form.">
        <button className="btn-ghost" onClick={exportCsv} disabled={exporting || !data?.total}>
          <Download className="size-4" /> {exporting ? 'Exporting…' : 'Export CSV'}
        </button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-1" role="tablist" aria-label="Filter by status">
          {tabs.map((t) => (
            <button
              key={t.label}
              role="tab"
              aria-selected={status === t.value}
              onClick={() => setParam({ status: t.value, page: '' })}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                status === t.value ? 'bg-ink text-white' : 'text-ink-soft hover:bg-slate-100 hover:text-ink'
              }`}
            >
              {t.label}
              {t.count !== undefined && (
                <span
                  className={`rounded-full px-1.5 text-[11px] font-bold ${
                    status === t.value ? 'bg-white/20 text-white' : t.value === 'New' && t.count ? 'bg-brand-600 text-white' : 'bg-slate-100 text-ink-soft'
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>
        <label className="relative min-w-52 flex-1">
          <span className="sr-only">Search enquiries</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" />
          <input className="input pl-10" placeholder="Search name, phone, email, company or city" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      {error && <ErrorBox message={error} />}
      {!data && !error && <Spinner />}

      {data && !data.items.length && (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <Inbox className="size-6" />
          </span>
          <p className="font-bold">{status || params.get('q') ? 'No enquiries match' : 'No enquiries yet'}</p>
          <p className="max-w-sm text-sm text-ink-soft">
            {status || params.get('q')
              ? 'Try another status or search.'
              : "When someone fills in the website's Project Inquiry form, it appears here — and you'll get an email alert if SMTP is set up."}
          </p>
        </div>
      )}

      {data && !!data.items.length && (
        <>
          <ul className="card divide-y divide-line overflow-hidden">
            {data.items.map((l) => {
              const isNew = l.status === 'New';
              return (
                <li key={l._id}>
                  <Link
                    to={`/enquiries/${l._id}`}
                    className={`grid gap-x-5 gap-y-1.5 px-5 py-4 transition hover:bg-slate-50 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] sm:items-center ${
                      isNew ? 'bg-brand-50/40' : ''
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={`size-2 shrink-0 rounded-full ${isNew ? 'bg-brand-600' : 'bg-transparent'}`} aria-hidden="true" />
                      <div className="min-w-0">
                        <p className={`truncate ${isNew ? 'font-extrabold' : 'font-semibold'} text-ink`}>
                          {l.name}
                          {l.company && l.company !== 'Individual Client' && <span className="font-medium text-ink-soft"> · {l.company}</span>}
                        </p>
                        <p className="truncate text-sm text-ink-soft">
                          {l.phone} · {l.email}
                        </p>
                      </div>
                    </div>
                    <div className="min-w-0 pl-5 text-sm sm:pl-0">
                      <p className="truncate font-medium text-ink">{l.service}</p>
                      <p className="flex items-center gap-1 truncate text-ink-soft">
                        {l.budget}
                        {l.location && (
                          <>
                            <span aria-hidden="true">·</span>
                            <MapPin className="size-3.5 shrink-0" /> <span className="truncate">{l.location}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pl-5 sm:flex-col sm:items-end sm:gap-1 sm:pl-0">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${LEAD_TONES[l.status]}`}>{l.status}</span>
                      <span className="text-xs text-ink-soft" title={new Date(l.createdAt).toLocaleString('en-IN')}>
                        {timeAgo(l.createdAt)}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          {data.pages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm text-ink-soft">
              <span>
                Page {data.page} of {data.pages} · {data.total} enquiries
              </span>
              <div className="flex gap-2">
                <button className="btn-ghost py-1.5" disabled={page <= 1} onClick={() => setParam({ page: page - 1 > 1 ? page - 1 : '' })}>
                  <ChevronLeft className="size-4" /> Previous
                </button>
                <button className="btn-ghost py-1.5" disabled={page >= data.pages} onClick={() => setParam({ page: page + 1 })}>
                  Next <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}

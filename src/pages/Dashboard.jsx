import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Crown, FileText, FolderKanban, HardHat, Inbox, Plus, Wrench } from 'lucide-react';
import { projectsApi, servicesApi } from '../lib/api';
import { assetUrl } from '../lib/assetUrl';
import { useLeadSummary } from '../lib/useLeadSummary';
import { LEAD_TONES, timeAgo } from '../lib/constants';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { summary: leads } = useLeadSummary();

  useEffect(() => {
    Promise.all([servicesApi.list(), projectsApi.list()])
      .then(([services, projects]) => setData({ services, projects }))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;

  const { services, projects } = data;

  const stats = [
    { label: 'New enquiries', value: leads ? leads.counts.New : '–', icon: Inbox, to: '/enquiries?status=New', hot: leads?.counts.New > 0 },
    { label: 'Services', value: services.length, icon: Wrench, to: '/services' },
    { label: 'Projects', value: projects.length, icon: FolderKanban, to: '/projects' },
    { label: 'Ongoing projects', value: projects.filter((p) => p.status === 'Ongoing').length, icon: HardHat, to: '/projects' },
  ];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Everything published here appears on the Comfort Space website.">
        <Link to="/company-pdf" className="btn-ghost">
          <FileText className="size-4" /> Company PDF
        </Link>
        <Link to="/services/new" className="btn-ghost">
          <Plus className="size-4" /> New service
        </Link>
        <Link to="/projects/new" className="btn-primary">
          <Plus className="size-4" /> New project
        </Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, to, hot }) => (
          <Link
            key={label}
            to={to}
            className={`card group p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5 ${hot ? 'border-brand-600/40 bg-brand-50/60' : ''}`}
          >
            <span
              className={`grid size-10 place-items-center rounded-xl transition group-hover:bg-brand-600 group-hover:text-white ${
                hot ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-600'
              }`}
            >
              <Icon className="size-5" />
            </span>
            <p className="mt-4 text-3xl font-extrabold tracking-tight">{value}</p>
            <p className="text-sm text-ink-soft">{label}</p>
          </Link>
        ))}
      </div>

      <LatestEnquiries leads={leads} />

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <LiveSites projects={projects} />
        <Flagship project={projects.find((p) => p.isFlagship)} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <RecentList title="Services" to="/services" items={services.slice(0, 6)} render={(s) => s.title} edit={(s) => `/services/${s._id}`} />
        <RecentList title="Latest projects" to="/projects" items={[...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6)} render={(p) => p.title} edit={(p) => `/projects/${p._id}`} />
      </div>
    </>
  );
}

function LatestEnquiries({ leads }) {
  return (
    <section className="card mt-8 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold">
          <Inbox className="size-4 text-brand-600" /> Latest enquiries
        </h2>
        <Link to="/enquiries" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
          View all <ArrowRight className="size-4" />
        </Link>
      </div>
      <ul className="divide-y divide-line">
        {(leads?.latest || []).map((l) => (
          <li key={l._id}>
            <Link to={`/enquiries/${l._id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-brand-600">
              <span className="min-w-0 truncate">
                <span className={l.status === 'New' ? 'font-extrabold' : 'font-semibold'}>{l.name}</span>
                <span className="text-ink-soft"> · {l.service}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2.5">
                <span className="hidden text-xs text-ink-soft sm:inline">{timeAgo(l.createdAt)}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${LEAD_TONES[l.status]}`}>{l.status}</span>
              </span>
            </Link>
          </li>
        ))}
        {leads && !leads.latest.length && <li className="py-4 text-sm text-ink-soft">No enquiries yet — they appear here as soon as someone uses the website form.</li>}
        {!leads && <li className="py-4 text-sm text-ink-soft">Loading…</li>}
      </ul>
    </section>
  );
}

/** Ongoing projects as shown in the website's Turnkey tracker */
function LiveSites({ projects }) {
  const live = projects.filter((p) => p.status === 'Ongoing' && p.isPublished);
  return (
    <section className="card p-5">
      <h2 className="mb-1 font-bold">Live on site</h2>
      <p className="mb-4 text-xs text-ink-soft">Ongoing projects — these fill the Turnkey page's live tracker.</p>
      <ul className="space-y-3.5">
        {live.map((p) => (
          <li key={p._id}>
            <Link to={`/projects/${p._id}`} className="group block">
              <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-semibold group-hover:text-brand-600">{p.title}</span>
                <span className="shrink-0 font-bold text-brand-600">{p.progress ?? 0}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-brand-600" style={{ width: `${p.progress ?? 0}%` }} />
              </div>
              {p.stage && <p className="mt-1 text-xs text-ink-soft">{p.stage}</p>}
            </Link>
          </li>
        ))}
        {!live.length && <li className="text-sm text-ink-soft">No ongoing projects — set a project's status to Ongoing to show it in the tracker.</li>}
      </ul>
    </section>
  );
}

function Flagship({ project }) {
  return (
    <section className="card p-5">
      <h2 className="mb-1 flex items-center gap-2 font-bold">
        <Crown className="size-4 text-amber-500" /> Flagship case study
      </h2>
      <p className="mb-4 text-xs text-ink-soft">Spotlighted on the Home page and at the top of the Project Gallery.</p>
      {project ? (
        <Link to={`/projects/${project._id}`} className="group flex items-center gap-4">
          <span className="size-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
            {project.image?.url && <img src={assetUrl(project.image.url)} alt="" className="size-full object-cover" />}
          </span>
          <span className="min-w-0">
            <span className="block font-bold group-hover:text-brand-600">{project.title}</span>
            <span className="block text-sm text-ink-soft">{[project.city, project.state].filter(Boolean).join(', ')}</span>
            <span className="mt-1 block text-xs text-ink-soft">{(project.gallery || []).length} gallery photos</span>
          </span>
        </Link>
      ) : (
        <p className="text-sm text-ink-soft">None chosen — the first featured project is used. Pick one with the crown in Projects.</p>
      )}
    </section>
  );
}

function RecentList({ title, to, items, render, edit }) {
  return (
    <section className="card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold">{title}</h2>
        <Link to={to} className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
          View all <ArrowRight className="size-4" />
        </Link>
      </div>
      <ul className="divide-y divide-line">
        {items.map((it) => (
          <li key={it._id}>
            <Link to={edit(it)} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-brand-600">
              <span className="truncate font-medium">{render(it)}</span>
              {!it.isPublished && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-ink-soft">Hidden</span>}
            </Link>
          </li>
        ))}
        {!items.length && <li className="py-4 text-sm text-ink-soft">Nothing yet.</li>}
      </ul>
    </section>
  );
}

export function ErrorBox({ message }) {
  return (
    <div role="alert" className="card border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
      {message}
    </div>
  );
}

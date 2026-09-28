import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, EyeOff, FolderKanban, HardHat, Plus, Star, Wrench } from 'lucide-react';
import { projectsApi, servicesApi } from '../lib/api';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([servicesApi.list(), projectsApi.list()])
      .then(([services, projects]) => setData({ services, projects }))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;

  const { services, projects } = data;
  const drafts = services.filter((s) => !s.isPublished).length + projects.filter((p) => !p.isPublished).length;

  const stats = [
    { label: 'Services', value: services.length, icon: Wrench, to: '/services' },
    { label: 'Projects', value: projects.length, icon: FolderKanban, to: '/projects' },
    { label: 'Featured projects', value: projects.filter((p) => p.featured).length, icon: Star, to: '/projects' },
    { label: 'Ongoing projects', value: projects.filter((p) => p.status === 'Ongoing').length, icon: HardHat, to: '/projects' },
    { label: 'Hidden (drafts)', value: drafts, icon: EyeOff, to: '/projects' },
  ];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Everything published here appears on the Comfort Space website.">
        <Link to="/services/new" className="btn-ghost">
          <Plus className="size-4" /> New service
        </Link>
        <Link to="/projects/new" className="btn-primary">
          <Plus className="size-4" /> New project
        </Link>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, to }) => (
          <Link key={label} to={to} className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5">
            <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
              <Icon className="size-5" />
            </span>
            <p className="mt-4 text-3xl font-extrabold tracking-tight">{value}</p>
            <p className="text-sm text-ink-soft">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <RecentList title="Services" to="/services" items={services.slice(0, 6)} render={(s) => s.title} edit={(s) => `/services/${s._id}`} />
        <RecentList title="Latest projects" to="/projects" items={[...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6)} render={(p) => p.title} edit={(p) => `/projects/${p._id}`} />
      </div>
    </>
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

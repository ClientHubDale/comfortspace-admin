import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Wrench, FolderKanban, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SITE_URL = import.meta.env.VITE_SITE_URL || 'http://localhost:5173';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/services', label: 'Services', icon: Wrench },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
];

export default function Layout() {
  const { admin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // close the mobile menu whenever the route changes
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <div className="min-h-screen lg:flex">
      {/* mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu className="size-5" />
        </button>
      </header>

      {open && <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ink text-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Brand light />
          <button className="icon-btn text-white/70 hover:bg-white/10 hover:text-white lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="size-4.5" />
              {label}
            </NavLink>
          ))}
          <a
            href={SITE_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="size-4.5" />
            View website
          </a>
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-xs text-white/50">Signed in as</p>
          <p className="truncate text-sm font-semibold">{admin?.email}</p>
          <button onClick={logout} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold transition hover:bg-white/15">
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <Outlet />
      </main>
    </div>
  );
}

/** The website's logo lockup: logo in a white badge + italic gradient wordmark. */
export function Brand({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="inline-flex shrink-0 items-center justify-center rounded-xl border border-line bg-white px-2 py-1.5 shadow-[0_3px_12px_rgba(30,37,56,0.08)]">
        <img src="/logo.png" alt="Comfort Space" className="h-7 w-auto object-contain" />
      </span>
      <div className="min-w-0 leading-tight">
        <p className={`brand-wordmark ${light ? 'brand-wordmark-light' : ''}`}>Comfort Space</p>
        <p className={`text-[10px] font-bold tracking-[0.18em] uppercase ${light ? 'text-white/50' : 'text-ink-soft'}`}>Admin Panel</p>
      </div>
    </div>
  );
}

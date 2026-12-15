import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ExternalLink, FileText, LayoutDashboard, LogOut, Menu, Trophy, X } from 'lucide-react';
import { useAuth } from '@/admin/auth-context';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/opportunities', label: 'Opportunities', icon: Trophy, end: false },
  { to: '/admin/blog', label: 'Blog posts', icon: FileText, end: false },
];

export default function AdminLayout() {
  const { email, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-6 py-6">
        <img src="/header_logo.png" alt="Global Services Consult" className="h-12 w-auto" />
        <button type="button" className="admin-icon-btn lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="px-6 pb-2 font-montserrat text-[11px] font-semibold uppercase tracking-[2px] text-gsc-orange">
        Admin
      </p>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 font-inter text-sm font-semibold transition-colors ${
                isActive ? 'bg-gsc-blue text-white' : 'text-gsc-dark-gray hover:bg-gsc-light-blue hover:text-gsc-blue'
              }`
            }
          >
            <Icon className="h-4 w-4" /> {label}
          </NavLink>
        ))}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-inter text-sm font-semibold text-gsc-dark-gray transition-colors hover:bg-gsc-light-blue hover:text-gsc-blue"
        >
          <ExternalLink className="h-4 w-4" /> View website
        </a>
      </nav>
      <div className="border-t border-gsc-border-gray px-6 py-5">
        <p className="mb-0.5 font-inter text-xs text-gsc-medium-gray">Signed in as</p>
        <p className="mb-4 truncate font-inter text-sm font-semibold text-gsc-dark-gray" title={email ?? undefined}>
          {email}
        </p>
        <button type="button" onClick={() => void signOut()} className="admin-btn-secondary w-full">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gsc-light-gray">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-gsc-border-gray bg-white lg:block">{sidebar}</aside>

      {/* Mobile top bar + drawer */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gsc-border-gray bg-white px-4 py-3 lg:hidden">
        <img src="/header_logo.png" alt="Global Services Consult" className="h-9 w-auto" />
        <button type="button" className="admin-icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </header>
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">{sidebar}</aside>
        </div>
      )}

      <main className="px-4 py-8 sm:px-8 lg:ml-64 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

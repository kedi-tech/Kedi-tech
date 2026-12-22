import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, Inbox, Layers, FolderKanban, MessageSquareQuote, Users, HelpCircle, PartyPopper,
  Mail, Settings, ShieldCheck, History, LogOut, Menu, ExternalLink, Moon, Sun, UserCircle,
} from 'lucide-react';
import Logo from '../layout/Logo';
import PageLoader from '../ui/PageLoader';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

const NAV = [
  { group: 'Général', items: [
    { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
    { to: '/admin/messages', label: 'Messages', icon: Inbox },
  ] },
  { group: 'Contenus', items: [
    { to: '/admin/services', label: 'Services', icon: Layers },
    { to: '/admin/projects', label: 'Réalisations', icon: FolderKanban },
    { to: '/admin/testimonials', label: 'Témoignages', icon: MessageSquareQuote },
    { to: '/admin/team', label: 'Équipe', icon: Users },
    { to: '/admin/faqs', label: 'FAQ', icon: HelpCircle },
    { to: '/admin/subscribers', label: 'Newsletter', icon: Mail },
  ] },
  { group: 'Administration', adminOnly: true, items: [
    { to: '/admin/events', label: 'Animations festives', icon: PartyPopper },
    { to: '/admin/settings', label: 'Réglages du site', icon: Settings },
    { to: '/admin/users', label: 'Utilisateurs', icon: ShieldCheck },
    { to: '/admin/audit', label: "Journal d'activité", icon: History },
  ] },
];

function Sidebar({ onNavigate }) {
  const { isAdmin } = useAuth();
  return (
    <nav className="flex h-full flex-col gap-6 overflow-y-auto p-5">
      <Logo to="/admin" onClick={onNavigate} />
      {NAV.filter((g) => !g.adminOnly || isAdmin).map((group) => (
        <div key={group.group}>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted/70">{group.group}</p>
          <ul className="space-y-1">
            {group.items.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} onClick={onNavigate}
                  className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-gradient-to-r from-primary/20 to-transparent text-fg ring-1 ring-primary/20' : 'text-muted hover:bg-surface-2 hover:text-fg'}`}>
                  <Icon className="size-4" />{label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useSite();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-screen bg-bg">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-surface lg:block"><Sidebar /></aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/60 lg:hidden" />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'tween' }} className="fixed inset-y-0 left-0 z-50 w-64 border-r border-line bg-surface lg:hidden">
              <Sidebar onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="glass sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-line px-5 py-3">
          <button type="button" onClick={() => setOpen(true)} className="btn-ghost !p-2.5 lg:hidden" aria-label="Menu"><Menu className="size-5" /></button>
          <div className="ml-auto flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener" className="btn-ghost !px-3 !py-2 text-xs"><ExternalLink className="size-4" /> Voir le site</a>
            <button type="button" onClick={toggleTheme} className="btn-ghost !p-2.5" aria-label="Changer de thème">{theme === 'light' ? <Moon className="size-4" /> : <Sun className="size-4" />}</button>
            <Link to="/admin/profile" className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-surface-2">
              <UserCircle className="size-7 text-primary" />
              <span className="hidden text-left text-xs sm:block"><span className="block font-semibold text-fg">{user.name}</span><span className="text-muted">{user.role === 'ADMIN' ? 'Administrateur' : 'Éditeur'}</span></span>
            </Link>
            <button type="button" onClick={logout} className="btn-ghost !p-2.5" aria-label="Se déconnecter" title="Se déconnecter"><LogOut className="size-4" /></button>
          </div>
        </header>
        <main className="p-5 md:p-8">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

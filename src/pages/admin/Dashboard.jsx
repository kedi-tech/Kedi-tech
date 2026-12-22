import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Eye, Users, Inbox, Mail, Layers, FolderKanban, TrendingUp, ArrowRight, PartyPopper,
} from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { MESSAGE_STATUS, formatDate, formatDateTime } from '../../lib/constants';
import { PageHeader, StatusBadge } from '../../components/admin/ui';
import { Skeleton } from '../../components/ui';

function Kpi({ icon: Icon, label, value, hint, to, color, index }) {
  const content = (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="card h-full p-5 transition hover:border-primary/40">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        <span className={`grid size-9 place-items-center rounded-xl ${color}`}><Icon className="size-4" /></span>
      </div>
      <p className="mt-3 text-3xl font-extrabold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </motion.div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

/** Graphique en aires SVG léger (vues + messages sur 30 jours), avec info-bulle. */
function TrafficChart({ series }) {
  const [hover, setHover] = useState(null);
  const W = 720;
  const H = 220;
  const P = { t: 16, r: 12, b: 28, l: 36 };
  const max = Math.max(5, ...series.map((d) => d.views));
  const x = (i) => P.l + (i * (W - P.l - P.r)) / (series.length - 1);
  const y = (v) => P.t + (H - P.t - P.b) * (1 - v / max);

  const { line, area, msgLine } = useMemo(() => {
    const pts = series.map((d, i) => `${x(i)},${y(d.views)}`);
    const maxMsg = Math.max(1, ...series.map((d) => d.messages));
    const mpts = series.map((d, i) => `${x(i)},${y((d.messages / maxMsg) * max * 0.6)}`);
    return {
      line: `M${pts.join(' L')}`,
      area: `M${x(0)},${H - P.b} L${pts.join(' L')} L${x(series.length - 1)},${H - P.b} Z`,
      msgLine: `M${mpts.join(' L')}`,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series, max]);

  const ticks = [0, 0.5, 1].map((r) => Math.round(max * r));

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Visites et messages sur 30 jours" onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="area-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="var(--border)" />
            <text x={P.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{t}</text>
          </g>
        ))}
        <path d={area} fill="url(#area-g)" />
        <path d={line} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d={msgLine} fill="none" stroke="var(--primary-2)" strokeWidth="2" strokeDasharray="4 4" />
        {series.map((d, i) => (i % 5 === 0 || i === series.length - 1) && (
          <text key={d.day} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--muted)">{formatDate(d.day, { day: 'numeric', month: 'short' })}</text>
        ))}
        {series.map((d, i) => (
          <rect key={d.day} x={x(i) - 10} y={P.t} width={20} height={H - P.t - P.b} fill="transparent" onMouseEnter={() => setHover(i)} />
        ))}
        {hover != null && (
          <>
            <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="var(--muted)" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(series[hover].views)} r="5" fill="var(--primary)" stroke="var(--surface)" strokeWidth="2" />
          </>
        )}
      </svg>
      {hover != null && (
        <div className="card pointer-events-none absolute top-0 px-3 py-2 text-xs shadow-xl" style={{ left: `${(x(hover) / W) * 100}%`, transform: 'translateX(-50%)' }}>
          <p className="font-semibold">{formatDate(series[hover].day, { weekday: 'short', day: 'numeric', month: 'long' })}</p>
          <p className="text-primary">{series[hover].views} vue(s)</p>
          <p className="text-primary-2">{series[hover].messages} message(s)</p>
        </div>
      )}
      <div className="mt-2 flex gap-5 text-xs text-muted">
        <span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-primary" />Pages vues</span>
        <span className="flex items-center gap-2"><span className="h-0.5 w-4 border-t-2 border-dashed border-primary-2" />Messages (échelle relative)</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { activeEvent } = useSite();
  const { data, loading, error } = useApi('/api/admin/dashboard');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';

  if (error) return <p className="text-red-400">Impossible de charger le tableau de bord : {error.message}</p>;
  if (loading || !data) return <div className="grid gap-4 md:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-32" />)}</div>;

  const { kpis, series, latestMessages, topPages } = data;
  const cards = [
    { icon: Inbox, label: 'Nouveaux messages', value: kpis.messagesNew, hint: `${kpis.messagesTotal} au total`, to: '/admin/messages?status=NEW', color: 'bg-blue-500/15 text-blue-400' },
    { icon: Eye, label: 'Pages vues (30 j)', value: kpis.views30.toLocaleString('fr-FR'), color: 'bg-violet-500/15 text-violet-400' },
    { icon: Users, label: 'Visiteurs uniques (30 j)', value: kpis.visitors30.toLocaleString('fr-FR'), color: 'bg-cyan-500/15 text-cyan-400' },
    { icon: TrendingUp, label: 'Taux de conversion', value: `${kpis.conversionRate} %`, hint: `${kpis.messages30} demandes sur 30 j`, color: 'bg-emerald-500/15 text-emerald-400' },
    { icon: Mail, label: 'Abonnés newsletter', value: kpis.subscribers, to: '/admin/subscribers', color: 'bg-amber-500/15 text-amber-400' },
    { icon: Layers, label: 'Services publiés', value: kpis.services, to: '/admin/services', color: 'bg-pink-500/15 text-pink-400' },
    { icon: FolderKanban, label: 'Réalisations publiées', value: kpis.projects, to: '/admin/projects', color: 'bg-indigo-500/15 text-indigo-400' },
    { icon: PartyPopper, label: 'Animation en cours', value: activeEvent ? activeEvent.name : 'Aucune', to: user.role === 'ADMIN' ? '/admin/events' : undefined, color: 'bg-rose-500/15 text-rose-400' },
  ];

  return (
    <>
      <PageHeader title={`${greeting}, ${user.name.split(' ')[0]} 👋`} subtitle="Voici l'activité de votre site." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c, i) => <Kpi key={c.label} {...c} index={i} />)}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-2">
          <h2 className="mb-4 font-bold">Trafic des 30 derniers jours</h2>
          <TrafficChart series={series} />
        </div>
        <div className="card p-6">
          <h2 className="mb-4 font-bold">Pages les plus vues (7 j)</h2>
          {topPages.length ? (
            <ul className="space-y-3">
              {topPages.map((p) => {
                const pct = Math.round((p.views / topPages[0].views) * 100);
                return (
                  <li key={p.path}>
                    <div className="mb-1 flex justify-between text-sm"><span className="truncate">{p.path}</span><span className="text-muted">{p.views}</span></div>
                    <div className="h-1.5 rounded-full bg-surface-2"><div className="h-full rounded-full bg-gradient-to-r from-primary to-primary-2" style={{ width: `${pct}%` }} /></div>
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-sm text-muted">Pas encore de données.</p>}
        </div>
      </div>

      <div className="card mt-6 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">Derniers messages</h2>
          <Link to="/admin/messages" className="inline-flex items-center gap-1 text-sm text-primary">Tout voir <ArrowRight className="size-4" /></Link>
        </div>
        {latestMessages.length ? (
          <ul className="divide-y divide-line">
            {latestMessages.map((m) => (
              <li key={m.id}>
                <Link to={`/admin/messages/${m.id}`} className="flex items-center justify-between gap-4 py-3 hover:opacity-80">
                  <div className="min-w-0">
                    <p className={`truncate ${m.status === 'NEW' ? 'font-bold' : ''}`}>{m.name} <span className="font-normal text-muted">— {m.projectType || m.email}</span></p>
                    <p className="text-xs text-muted">{formatDateTime(m.createdAt)}</p>
                  </div>
                  <StatusBadge className={MESSAGE_STATUS[m.status].className}>{MESSAGE_STATUS[m.status].label}</StatusBadge>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted">Aucun message pour l'instant.</p>}
      </div>
    </>
  );
}

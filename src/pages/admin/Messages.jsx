import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Inbox, Search } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { MESSAGE_STATUS, formatDateTime } from '../../lib/constants';
import { PageHeader, Pagination, StatusBadge } from '../../components/admin/ui';
import { EmptyState, Skeleton } from '../../components/ui';

export default function Messages() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const page = params.get('page') || '1';
  const [q, setQ] = useState(params.get('q') || '');

  // Recherche avec léger délai (debounce)
  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (q) next.set('q', q); else next.delete('q');
      next.delete('page');
      if (next.toString() !== params.toString()) setParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const query = new URLSearchParams({ page, limit: '20', ...(status && { status }), ...(params.get('q') && { q: params.get('q') }) });
  const { data, loading } = useApi(`/api/admin/messages?${query}`);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const tabs = [['', 'Tous'], ...Object.entries(MESSAGE_STATUS).map(([k, v]) => [k, v.label])];

  return (
    <>
      <PageHeader title="Messages" subtitle="Demandes reçues via le formulaire de contact." />
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" onClick={() => setFilter('status', key)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${status === key ? 'bg-primary text-white' : 'border border-line text-muted hover:text-fg'}`}>
              {label}{key && data?.byStatus?.[key] ? <span className="ml-1.5 opacity-70">{data.byStatus[key]}</span> : null}
            </button>
          ))}
        </div>
        <div className="relative md:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" className="input !pl-9" aria-label="Rechercher" />
        </div>
      </div>

      {loading && !data ? <Skeleton className="h-96" /> : data?.items.length ? (
        <div className="card overflow-hidden">
          <ul className="divide-y divide-line">
            {data.items.map((m) => (
              <li key={m.id}>
                <Link to={`/admin/messages/${m.id}`} className="flex flex-col gap-2 p-4 transition hover:bg-surface-2/60 md:flex-row md:items-center md:gap-6">
                  <div className="flex items-center gap-3 md:w-56">
                    {m.status === 'NEW' && <span className="size-2 shrink-0 rounded-full bg-primary" />}
                    <div className="min-w-0">
                      <p className={`truncate ${m.status === 'NEW' ? 'font-bold' : 'font-medium'}`}>{m.name}</p>
                      <p className="truncate text-xs text-muted">{m.email}</p>
                    </div>
                  </div>
                  <p className="min-w-0 flex-1 truncate text-sm text-muted">
                    {m.projectType && <span className="mr-2 font-medium text-fg">{m.projectType}</span>}{m.message}
                  </p>
                  <div className="flex items-center gap-3">
                    <StatusBadge className={MESSAGE_STATUS[m.status].className}>{MESSAGE_STATUS[m.status].label}</StatusBadge>
                    <span className="whitespace-nowrap text-xs text-muted">{formatDateTime(m.createdAt)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : <EmptyState icon={Inbox} title="Aucun message" text="Les demandes envoyées depuis le site apparaîtront ici." />}
      <Pagination meta={data?.meta} onPage={(p) => setFilter('page', String(p))} />
    </>
  );
}

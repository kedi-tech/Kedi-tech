import { useState } from 'react';
import { History } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { formatDateTime } from '../../lib/constants';
import { PageHeader, Pagination, StatusBadge } from '../../components/admin/ui';
import { EmptyState, Skeleton } from '../../components/ui';

const ACTIONS = {
  CREATE: ['Création', 'bg-emerald-500/15 text-emerald-400'],
  UPDATE: ['Modification', 'bg-blue-500/15 text-blue-400'],
  DELETE: ['Suppression', 'bg-red-500/15 text-red-400'],
  REORDER: ['Réorganisation', 'bg-violet-500/15 text-violet-400'],
  REPLY: ['Réponse', 'bg-cyan-500/15 text-cyan-400'],
  UPLOAD: ['Téléversement', 'bg-amber-500/15 text-amber-400'],
};

export default function AuditLogs() {
  const [page, setPage] = useState(1);
  const { data, loading } = useApi(`/api/admin/audit-logs?page=${page}&limit=50`);

  return (
    <>
      <PageHeader title="Journal d'activité" subtitle="Traçabilité de toutes les actions effectuées dans le back-office." />
      {loading && !data ? <Skeleton className="h-96" /> : data?.items.length ? (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line text-left text-xs uppercase text-muted">
              <tr><th className="p-4">Date</th><th className="p-4">Utilisateur</th><th className="p-4">Action</th><th className="p-4">Élément</th><th className="p-4">IP</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.items.map((log) => {
                const [label, cls] = ACTIONS[log.action] || [log.action, 'bg-slate-500/15 text-muted'];
                return (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap p-4 text-muted">{formatDateTime(log.createdAt)}</td>
                    <td className="p-4">{log.user?.name || '—'}</td>
                    <td className="p-4"><StatusBadge className={cls}>{label}</StatusBadge></td>
                    <td className="p-4">{log.entity}{log.entityId ? ` #${log.entityId}` : ''}</td>
                    <td className="p-4 text-xs text-muted">{log.ip}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <EmptyState icon={History} title="Aucune activité enregistrée" />}
      <Pagination meta={data?.meta} onPage={setPage} />
    </>
  );
}

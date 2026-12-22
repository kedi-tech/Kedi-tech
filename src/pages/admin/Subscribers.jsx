import { useState } from 'react';
import { Download, Mail } from 'lucide-react';
import { api } from '../../api/client';
import { useApi } from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../lib/constants';
import {
  ConfirmButton, PageHeader, Pagination, StatusBadge,
} from '../../components/admin/ui';
import { EmptyState, Skeleton, Spinner } from '../../components/ui';

export default function Subscribers() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const { data, loading, reload } = useApi(`/api/admin/subscribers?page=${page}&limit=50`);
  const [exporting, setExporting] = useState(false);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const blob = await api('/api/admin/subscribers/export');
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: `abonnes-${new Date().toISOString().slice(0, 10)}.csv` });
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) { toast.error(err.message); } finally { setExporting(false); }
  };

  return (
    <>
      <PageHeader title="Newsletter" subtitle={data ? `${data.meta.total} abonné(s)` : ''}
        actions={<button type="button" onClick={exportCsv} disabled={exporting} className="btn-ghost">{exporting ? <Spinner className="size-4" /> : <Download className="size-4" />} Exporter en CSV</button>} />
      {loading && !data ? <Skeleton className="h-80" /> : data?.items.length ? (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line text-left text-xs uppercase text-muted">
              <tr><th className="p-4">Email</th><th className="p-4">Statut</th><th className="p-4">Inscription</th><th className="p-4" /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.items.map((s) => (
                <tr key={s.id}>
                  <td className="p-4 font-medium">{s.email}</td>
                  <td className="p-4">{s.isActive ? <StatusBadge className="bg-emerald-500/15 text-emerald-400">Actif</StatusBadge> : <StatusBadge className="bg-slate-500/15 text-muted">Désabonné</StatusBadge>}</td>
                  <td className="p-4 text-muted">{formatDateTime(s.createdAt)}</td>
                  <td className="p-4 text-right">
                    <ConfirmButton message={`Supprimer ${s.email} ?`} onConfirm={async () => { await api(`/api/admin/subscribers/${s.id}`, { method: 'DELETE' }); reload(); }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState icon={Mail} title="Aucun abonné pour le moment" />}
      <Pagination meta={data?.meta} onPage={setPage} />
    </>
  );
}

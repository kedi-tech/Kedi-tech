import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Archive, Building2, Mail, MessageCircle, Phone, Send, Wallet, Tag,
} from 'lucide-react';
import { api } from '../../api/client';
import { useApi } from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { MESSAGE_STATUS, formatDateTime } from '../../lib/constants';
import { ConfirmButton, StatusBadge } from '../../components/admin/ui';
import { Skeleton, Spinner } from '../../components/ui';

export default function MessageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: msg, loading, error, setData } = useApi(`/api/admin/messages/${id}`);
  const [reply, setReply] = useState('');
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => { if (msg) setNotes(msg.notes || ''); }, [msg?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <p className="text-red-400">{error.message}</p>;
  if (loading || !msg) return <Skeleton className="h-96" />;

  const patch = async (body, success) => {
    try {
      setData(await api(`/api/admin/messages/${id}`, { method: 'PATCH', body }));
      toast.success(success);
    } catch (err) { toast.error(err.message); }
  };

  const sendReply = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const updated = await api(`/api/admin/messages/${id}/reply`, { method: 'POST', body: { content: reply } });
      setData(updated);
      setNotes(updated.notes || '');
      setReply('');
      toast.success('Réponse envoyée par email.');
    } catch (err) { toast.error(err.message); } finally { setSending(false); }
  };

  const phoneDigits = msg.phone?.replace(/[^0-9]/g, '');
  const infos = [
    { icon: Mail, value: msg.email, href: `mailto:${msg.email}` },
    msg.phone && { icon: Phone, value: msg.phone, href: `tel:${msg.phone}` },
    msg.company && { icon: Building2, value: msg.company },
    msg.projectType && { icon: Tag, value: msg.projectType },
    msg.budget && { icon: Wallet, value: msg.budget },
  ].filter(Boolean);

  return (
    <>
      <Link to="/admin/messages" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft className="size-4" /> Retour aux messages</Link>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="card p-6 md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold">{msg.name}</h1>
                <p className="mt-1 text-sm text-muted">Reçu le {formatDateTime(msg.createdAt)}</p>
              </div>
              <StatusBadge className={MESSAGE_STATUS[msg.status].className}>{MESSAGE_STATUS[msg.status].label}</StatusBadge>
            </div>
            <p className="mt-6 whitespace-pre-wrap rounded-xl bg-surface-2/60 p-5 leading-relaxed">{msg.message}</p>
          </div>

          <form onSubmit={sendReply} className="card p-6">
            <h2 className="mb-3 font-bold">Répondre par email</h2>
            <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={6} minLength={5} required className="input" placeholder={`Bonjour ${msg.name},\n\n…`} />
            <div className="mt-3 flex justify-end">
              <button type="submit" disabled={sending || reply.trim().length < 5} className="btn-primary">{sending ? <Spinner /> : <Send className="size-4" />} Envoyer la réponse</button>
            </div>
          </form>

          <div className="card p-6">
            <h2 className="mb-3 font-bold">Notes internes</h2>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={5} className="input" placeholder="Suivi, rappel, montant du devis…" />
            <div className="mt-3 flex justify-end">
              <button type="button" onClick={() => patch({ notes }, 'Notes enregistrées.')} className="btn-ghost">Enregistrer les notes</button>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="card space-y-3 p-6">
            {infos.map(({ icon: Icon, value, href }) => (
              <div key={value} className="flex items-center gap-3 text-sm">
                <Icon className="size-4 shrink-0 text-primary" />
                {href ? <a href={href} className="truncate hover:underline">{value}</a> : <span>{value}</span>}
              </div>
            ))}
            {phoneDigits && (
              <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer" className="btn mt-2 w-full bg-[#25D366] text-white"><MessageCircle className="size-4" /> Écrire sur WhatsApp</a>
            )}
          </div>
          <div className="card space-y-3 p-6">
            <h2 className="font-bold">Statut</h2>
            <select value={msg.status} onChange={(e) => patch({ status: e.target.value }, 'Statut mis à jour.')} className="input">
              {Object.entries(MESSAGE_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => patch({ status: 'ARCHIVED' }, 'Message archivé.')} className="btn-ghost flex-1 !py-2"><Archive className="size-4" /> Archiver</button>
              <ConfirmButton message="Supprimer définitivement ce message ?" className="btn-ghost !py-2 text-red-400"
                onConfirm={async () => { await api(`/api/admin/messages/${id}`, { method: 'DELETE' }); toast.success('Message supprimé.'); navigate('/admin/messages'); }} />
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

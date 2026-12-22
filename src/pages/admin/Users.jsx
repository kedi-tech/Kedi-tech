import { useState } from 'react';
import { Pencil, Plus, ShieldCheck } from 'lucide-react';
import { api } from '../../api/client';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../lib/constants';
import {
  ConfirmButton, Field, Modal, PageHeader, StatusBadge, Toggle,
} from '../../components/admin/ui';
import { Skeleton, Spinner } from '../../components/ui';

function UserForm({ user, onClose, onSaved }) {
  const toast = useToast();
  const isNew = !user?.id;
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', role: user?.role || 'EDITOR', isActive: user?.isActive ?? true, password: '' });
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { ...form };
      if (!isNew && !body.password) delete body.password;
      await api(isNew ? '/api/admin/users' : `/api/admin/users/${user.id}`, { method: isNew ? 'POST' : 'PATCH', body });
      toast.success(isNew ? 'Utilisateur créé.' : 'Utilisateur mis à jour.');
      onSaved();
    } catch (err) {
      toast.error(err.details?.some((d) => d.field === 'password') ? 'Mot de passe : 10 caractères minimum, avec lettres et chiffres.' : err.message);
    } finally { setSaving(false); }
  };

  return (
    <Modal open onClose={onClose} title={isNew ? 'Nouvel utilisateur' : `Modifier ${user.name}`}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Nom *"><input className="input" required minLength={2} value={form.name} onChange={set('name')} /></Field>
        <Field label="Email *"><input className="input" type="email" required value={form.email} onChange={set('email')} /></Field>
        <Field label="Rôle" hint="Éditeur : contenus et messages. Administrateur : accès complet (réglages, animations, utilisateurs).">
          <select className="input" value={form.role} onChange={set('role')}><option value="EDITOR">Éditeur</option><option value="ADMIN">Administrateur</option></select>
        </Field>
        <Field label={isNew ? 'Mot de passe *' : 'Nouveau mot de passe'} hint="10 caractères minimum, avec lettres et chiffres.">
          <input className="input" type="password" autoComplete="new-password" required={isNew} minLength={10} value={form.password} onChange={set('password')} placeholder={isNew ? '' : 'Laisser vide pour ne pas changer'} />
        </Field>
        <Toggle checked={form.isActive} onChange={set('isActive')} label="Compte actif" />
        <div className="flex justify-end gap-3 border-t border-line pt-5">
          <button type="button" onClick={onClose} className="btn-ghost">Annuler</button>
          <button type="submit" disabled={saving} className="btn-primary">{saving && <Spinner className="size-4" />} Enregistrer</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const { data, loading, reload } = useApi('/api/admin/users');
  const [editing, setEditing] = useState(null);

  return (
    <>
      <PageHeader title="Utilisateurs" subtitle="Comptes ayant accès au back-office."
        actions={<button type="button" onClick={() => setEditing({})} className="btn-primary"><Plus className="size-4" /> Ajouter</button>} />
      {loading && !data ? <Skeleton className="h-64" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line text-left text-xs uppercase text-muted">
              <tr><th className="p-4">Utilisateur</th><th className="p-4">Rôle</th><th className="p-4">Statut</th><th className="p-4">Dernière connexion</th><th className="p-4" /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data?.map((u) => (
                <tr key={u.id}>
                  <td className="p-4"><p className="font-semibold">{u.name}{u.id === me.id && <span className="ml-2 text-xs text-muted">(vous)</span>}</p><p className="text-xs text-muted">{u.email}</p></td>
                  <td className="p-4">{u.role === 'ADMIN' ? <StatusBadge className="bg-violet-500/15 text-violet-400"><ShieldCheck className="mr-1 size-3" />Admin</StatusBadge> : <StatusBadge className="bg-blue-500/15 text-blue-400">Éditeur</StatusBadge>}</td>
                  <td className="p-4">{u.isActive ? <StatusBadge className="bg-emerald-500/15 text-emerald-400">Actif</StatusBadge> : <StatusBadge className="bg-slate-500/15 text-muted">Désactivé</StatusBadge>}</td>
                  <td className="p-4 text-muted">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Jamais'}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => setEditing(u)} className="btn-ghost !p-2" aria-label="Modifier"><Pencil className="size-4" /></button>
                      {u.id !== me.id && (
                        <ConfirmButton message={`Supprimer le compte de ${u.name} ?`} onConfirm={async () => {
                          try { await api(`/api/admin/users/${u.id}`, { method: 'DELETE' }); reload(); toast.success('Utilisateur supprimé.'); } catch (err) { toast.error(err.message); }
                        }} />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <UserForm user={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

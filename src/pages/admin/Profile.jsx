import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../lib/constants';
import { Field, PageHeader } from '../../components/admin/ui';
import { Spinner } from '../../components/ui';

export default function Profile() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) { toast.error('Les mots de passe ne correspondent pas.'); return; }
    if (!/^(?=.*[a-zA-Z])(?=.*[0-9]).{10,}$/.test(form.newPassword)) { toast.error('10 caractères minimum, avec lettres et chiffres.'); return; }
    setSaving(true);
    try {
      const res = await api('/api/auth/me/password', { method: 'PATCH', body: { currentPassword: form.currentPassword, newPassword: form.newPassword } });
      toast.success(res.message);
      await logout();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader title="Mon profil" />
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <div className="card space-y-3 p-6 text-sm">
          <p><span className="text-muted">Nom :</span> <strong>{user.name}</strong></p>
          <p><span className="text-muted">Email :</span> {user.email}</p>
          <p><span className="text-muted">Rôle :</span> {user.role === 'ADMIN' ? 'Administrateur' : 'Éditeur'}</p>
          {user.lastLoginAt && <p><span className="text-muted">Dernière connexion :</span> {formatDateTime(user.lastLoginAt)}</p>}
        </div>
        <form onSubmit={submit} className="card space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-bold"><KeyRound className="size-4 text-primary" /> Changer de mot de passe</h2>
          <Field label="Mot de passe actuel"><input className="input" type="password" autoComplete="current-password" required value={form.currentPassword} onChange={set('currentPassword')} /></Field>
          <Field label="Nouveau mot de passe" hint="10 caractères minimum, avec lettres et chiffres."><input className="input" type="password" autoComplete="new-password" required minLength={10} value={form.newPassword} onChange={set('newPassword')} /></Field>
          <Field label="Confirmation"><input className="input" type="password" autoComplete="new-password" required value={form.confirm} onChange={set('confirm')} /></Field>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving && <Spinner className="size-4" />} Mettre à jour</button>
          <p className="text-xs text-muted">Par sécurité, toutes vos sessions seront déconnectées.</p>
        </form>
      </div>
    </>
  );
}

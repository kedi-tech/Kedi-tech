import { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { api } from '../../api/client';
import { useApi, invalidateCache } from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { useSite } from '../../context/SiteContext';
import { Field, PageHeader, Toggle } from '../../components/admin/ui';
import { Skeleton, Spinner } from '../../components/ui';

const TABS = [
  ['company', 'Entreprise'], ['hero', "Page d'accueil"], ['stats', 'Chiffres clés'], ['socials', 'Réseaux sociaux'],
  ['seo', 'SEO'], ['features', 'Fonctionnalités'], ['notifications', 'Notifications'],
];

const TEXT_FIELDS = {
  company: [['name', "Nom de l'entreprise"], ['tagline', 'Slogan'], ['email', 'Email de contact'], ['phone', 'Téléphone'],
    ['whatsapp', 'WhatsApp (chiffres uniquement, indicatif inclus : 224620000000)'], ['address', 'Adresse'], ['openingHours', "Horaires d'ouverture"]],
  hero: [['badge', 'Badge'], ['title', 'Titre principal'], ['highlight', 'Mot mis en valeur (dégradé)'], ['subtitle', 'Sous-titre', true],
    ['primaryCta', 'Bouton principal'], ['secondaryCta', 'Bouton secondaire']],
  socials: [['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['x', 'X (Twitter)'], ['youtube', 'YouTube'], ['tiktok', 'TikTok'], ['github', 'GitHub']],
  seo: [['title', 'Titre du site (70 car. max)'], ['description', 'Description (170 car. max)', true], ['keywords', 'Mots-clés']],
};

const TOGGLES = {
  features: [
    ['eventAnimations', 'Animations festives', 'Affiche les animations des événements programmés.'],
    ['whatsappButton', 'Bouton WhatsApp flottant', 'Nécessite un numéro WhatsApp dans « Entreprise ».'],
    ['newsletter', 'Inscription à la newsletter', 'Formulaire dans le pied de page.'],
    ['showTeam', 'Afficher la section « Notre équipe »', 'Désactivé = identité de l’équipe anonyme : ni la page À propos ni l’API ne montrent les membres.'],
    ['maintenanceMode', 'Mode maintenance', '⚠️ Le site public affiche une page de maintenance.'],
  ],
  notifications: [
    ['emailOnContact', 'Email à chaque nouveau message', "Envoyé à l'adresse ADMIN_NOTIFY_EMAIL du serveur."],
    ['smsOnContact', 'SMS à chaque nouveau message', 'Via Nimba SMS, au numéro ADMIN_NOTIFY_PHONE du serveur.'],
    ['autoReply', 'Accusé de réception automatique', 'Le visiteur reçoit un email de confirmation.'],
  ],
};

export default function Settings() {
  const toast = useToast();
  const { refresh: refreshSite } = useSite();
  const { data, loading } = useApi('/api/admin/settings');
  const [form, setForm] = useState(null);
  const [tab, setTab] = useState('company');
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (data) setForm(structuredClone(data)); }, [data]);

  if (loading || !form) return <Skeleton className="h-96" />;

  const setField = (section, key) => (v) => setForm((f) => ({ ...f, [section]: { ...f[section], [key]: v?.target ? v.target.value : v } }));
  const setStat = (i, key, v) => setForm((f) => ({ ...f, stats: f.stats.map((s, idx) => (idx === i ? { ...s, [key]: key === 'value' ? Number(v) || 0 : v } : s)) }));

  const save = async () => {
    setSaving(true);
    try {
      const saved = await api('/api/admin/settings', { method: 'PUT', body: form });
      setForm(structuredClone(saved));
      invalidateCache();
      refreshSite();
      toast.success(saved.features.maintenanceMode
        ? 'Réglages enregistrés. ⚠️ Le mode maintenance est ACTIVÉ : les visiteurs voient la page de maintenance.'
        : 'Réglages enregistrés et appliqués sur le site.');
    } catch (err) {
      toast.error(err.details?.map((d) => `${d.field} : ${d.message}`).join(', ') || err.message);
    } finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader title="Réglages du site" subtitle="Modifiez les textes, coordonnées et fonctionnalités sans toucher au code."
        actions={<button type="button" onClick={save} disabled={saving} className="btn-primary">{saving ? <Spinner className="size-4" /> : <Save className="size-4" />} Enregistrer</button>} />
      {form.features.maintenanceMode && (
        <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-400" role="status">
          ⚠️ Mode maintenance coché : après enregistrement, le site public affichera la page de maintenance (le back-office reste accessible).
        </div>
      )}
      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === k ? 'bg-primary text-white' : 'border border-line text-muted hover:text-fg'}`}>{label}</button>
        ))}
      </div>

      <div className="card max-w-3xl p-6 md:p-8">
        {TEXT_FIELDS[tab] && (
          <div className="grid gap-5">
            {TEXT_FIELDS[tab].map(([key, label, multiline]) => (
              <Field key={key} label={label}>
                {multiline
                  ? <textarea className="input" rows={3} value={form[tab][key] ?? ''} onChange={setField(tab, key)} />
                  : <input className="input" value={form[tab][key] ?? ''} onChange={setField(tab, key)} placeholder={tab === 'socials' ? 'https://' : ''} />}
              </Field>
            ))}
          </div>
        )}

        {TOGGLES[tab] && (
          <div className="grid gap-3">
            {TOGGLES[tab].map(([key, label, desc]) => <Toggle key={key} checked={Boolean(form[tab][key])} onChange={setField(tab, key)} label={label} description={desc} />)}
          </div>
        )}

        {tab === 'stats' && (
          <div className="space-y-3">
            <p className="text-sm text-muted">Compteurs animés affichés sous l’en-tête de la page d’accueil.</p>
            {form.stats.map((s, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <div key={i} className="flex gap-2">
                <input className="input w-28" type="number" min={0} value={s.value} onChange={(e) => setStat(i, 'value', e.target.value)} aria-label="Valeur" />
                <input className="input w-20" value={s.suffix} maxLength={6} onChange={(e) => setStat(i, 'suffix', e.target.value)} placeholder="+" aria-label="Suffixe" />
                <input className="input" value={s.label} maxLength={40} onChange={(e) => setStat(i, 'label', e.target.value)} placeholder="Libellé" aria-label="Libellé" />
                <button type="button" onClick={() => setForm((f) => ({ ...f, stats: f.stats.filter((_, idx) => idx !== i) }))} className="btn-ghost !p-2.5 text-red-400" aria-label="Retirer"><X className="size-4" /></button>
              </div>
            ))}
            {form.stats.length < 6 && (
              <button type="button" onClick={() => setForm((f) => ({ ...f, stats: [...f.stats, { value: 0, suffix: '', label: '' }] }))} className="btn-ghost !py-2 text-xs"><Plus className="size-4" /> Ajouter un chiffre</button>
            )}
          </div>
        )}
      </div>
    </>
  );
}

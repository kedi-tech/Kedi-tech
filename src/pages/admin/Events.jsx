import { useState } from 'react';
import {
  CalendarClock, Pencil, PartyPopper, Plus, Repeat, Sparkles,
} from 'lucide-react';
import { api } from '../../api/client';
import { useApi, invalidateCache } from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { EVENT_EFFECTS, EVENT_THEMES, formatDate } from '../../lib/constants';
import {
  ConfirmButton, Field, Modal, PageHeader, StatusBadge, Toggle,
} from '../../components/admin/ui';
import { EmptyState, Skeleton, Spinner } from '../../components/ui';
import SeasonalEffects from '../../components/effects/SeasonalEffects';
import EventBanner from '../../components/effects/EventBanner';

// Préréglages : un clic remplit effet, couleurs et texte selon le thème choisi.
const PRESETS = {
  CHRISTMAS: { effect: 'SNOW', primaryColor: '#dc2626', secondaryColor: '#16a34a', bannerText: '🎄 Joyeuses fêtes de fin d’année !' },
  NEW_YEAR: { effect: 'FIREWORKS', primaryColor: '#f59e0b', secondaryColor: '#6366f1', bannerText: '🎆 Bonne et heureuse année !' },
  HALLOWEEN: { effect: 'BATS', primaryColor: '#f97316', secondaryColor: '#7c3aed', bannerText: '🎃 Joyeux Halloween !' },
  VALENTINE: { effect: 'HEARTS', primaryColor: '#ec4899', secondaryColor: '#f43f5e', bannerText: '💖 Joyeuse Saint-Valentin !' },
  RAMADAN: { effect: 'STARS', primaryColor: '#0ea5e9', secondaryColor: '#fbbf24', bannerText: '🌙 Ramadan Moubarak !' },
  TABASKI: { effect: 'CONFETTI', primaryColor: '#16a34a', secondaryColor: '#fbbf24', bannerText: '🐑 Bonne fête de Tabaski !' },
  INDEPENDENCE: { effect: 'CONFETTI', primaryColor: '#ce1126', secondaryColor: '#009460', bannerText: '🇬🇳 Bonne fête de l’indépendance !' },
  BLACK_FRIDAY: { effect: 'STARS', primaryColor: '#111827', secondaryColor: '#f59e0b', bannerText: '🛍️ Black Friday : offres exceptionnelles !' },
  ANNIVERSARY: { effect: 'BALLOONS', primaryColor: '#3b82f6', secondaryColor: '#22d3ee', bannerText: '🎂 Kedi Tech fête son anniversaire !' },
  CUSTOM: {},
};

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
const today = new Date().toISOString().slice(0, 10);

const EMPTY = {
  name: '', theme: 'CUSTOM', effect: 'CONFETTI', startDate: today, endDate: today, recurringYearly: true, intensity: 50,
  primaryColor: '#3b82f6', secondaryColor: '#22d3ee', bannerEnabled: true, bannerText: '', bannerCtaLabel: '', bannerCtaLink: '', priority: 5, isActive: true,
};

function EventForm({ event, onClose, onSaved }) {
  const toast = useToast();
  const isNew = !event?.id;
  const [form, setForm] = useState(() => (isNew ? EMPTY : {
    ...EMPTY, ...event, startDate: toDateInput(event.startDate), endDate: toDateInput(event.endDate),
    bannerText: event.bannerText || '', bannerCtaLabel: event.bannerCtaLabel || '', bannerCtaLink: event.bannerCtaLink || '',
    primaryColor: event.primaryColor || '#3b82f6', secondaryColor: event.secondaryColor || '#22d3ee',
  }));
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));

  const applyTheme = (theme) => {
    const preset = PRESETS[theme] || {};
    setForm((f) => ({ ...f, theme, ...preset, name: f.name || EVENT_THEMES[theme].replace(/^\S+\s/, '') }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = {
        ...form,
        intensity: Number(form.intensity),
        priority: Number(form.priority),
        startDate: new Date(`${form.startDate}T00:00:00.000Z`).toISOString(),
        endDate: new Date(`${form.endDate}T23:59:59.000Z`).toISOString(),
        bannerText: form.bannerText || null,
        bannerCtaLabel: form.bannerCtaLabel || null,
        bannerCtaLink: form.bannerCtaLink || null,
      };
      delete body.id; delete body.createdAt; delete body.updatedAt; delete body.isRunning;
      const saved = await api(isNew ? '/api/admin/events' : `/api/admin/events/${event.id}`, { method: isNew ? 'POST' : 'PATCH', body });
      toast.success('Événement enregistré.');
      onSaved(saved);
    } catch (err) {
      toast.error(err.details?.map((d) => `${d.field} : ${d.message}`).join(', ') || err.message);
    } finally { setSaving(false); }
  };

  const preview = { ...form, id: 'preview' };

  return (
    <Modal open onClose={onClose} title={isNew ? 'Nouvelle animation festive' : `Modifier : ${event.name}`} wide>
      <form onSubmit={submit} className="space-y-6">
        {/* Aperçu en direct */}
        <div className="relative h-56 overflow-hidden rounded-2xl border border-line bg-bg">
          {form.bannerEnabled && form.bannerText && <EventBanner event={preview} preview />}
          <div className="bg-hex absolute inset-0 -z-0" />
          <div className="relative grid h-full place-items-center pb-10 text-center">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted">Aperçu en direct</p>
              <p className="mt-1 text-2xl font-extrabold">{form.name || 'Votre événement'}</p>
            </div>
          </div>
          {form.effect !== 'NONE' && <SeasonalEffects key={`${form.effect}-${form.intensity}-${form.primaryColor}-${form.secondaryColor}`} contained effect={form.effect} intensity={Number(form.intensity)} colors={[form.primaryColor, form.secondaryColor]} />}
        </div>

        <div>
          <span className="label">Thème (applique un préréglage)</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {Object.entries(EVENT_THEMES).map(([k, label]) => (
              <button key={k} type="button" onClick={() => applyTheme(k)}
                className={`rounded-xl border px-2 py-2 text-xs font-medium transition ${form.theme === k ? 'border-primary bg-primary/15 text-fg' : 'border-line text-muted hover:text-fg'}`}>{label}</button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nom *"><input className="input" required maxLength={120} value={form.name} onChange={set('name')} /></Field>
          <Field label="Effet animé">
            <select className="input" value={form.effect} onChange={set('effect')}>{Object.entries(EVENT_EFFECTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          </Field>
          <Field label="Date de début *"><input type="date" className="input" required value={form.startDate} onChange={set('startDate')} /></Field>
          <Field label="Date de fin *"><input type="date" className="input" required value={form.endDate} onChange={set('endDate')} /></Field>
          <Field label={`Intensité : ${form.intensity} %`}><input type="range" min={1} max={100} value={form.intensity} onChange={set('intensity')} className="w-full accent-[var(--primary)]" /></Field>
          <Field label="Priorité (0–100)" hint="Si plusieurs événements se chevauchent, le plus prioritaire s’affiche.">
            <input type="number" min={0} max={100} className="input" value={form.priority} onChange={set('priority')} />
          </Field>
          <Field label="Couleur principale"><div className="flex gap-2"><input type="color" value={form.primaryColor} onChange={set('primaryColor')} className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-transparent" /><input className="input" value={form.primaryColor} onChange={set('primaryColor')} pattern="#[0-9a-fA-F]{6}" /></div></Field>
          <Field label="Couleur secondaire"><div className="flex gap-2"><input type="color" value={form.secondaryColor} onChange={set('secondaryColor')} className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-transparent" /><input className="input" value={form.secondaryColor} onChange={set('secondaryColor')} pattern="#[0-9a-fA-F]{6}" /></div></Field>
          <div className="sm:col-span-2"><Toggle checked={form.recurringYearly} onChange={set('recurringYearly')} label="Se répète chaque année" description="Seuls le jour et le mois sont pris en compte (idéal pour Noël, Halloween…). Désactivez pour les fêtes à date variable (Ramadan, Tabaski)." /></div>
          <div className="sm:col-span-2"><Toggle checked={form.bannerEnabled} onChange={set('bannerEnabled')} label="Afficher une bannière promotionnelle" /></div>
          {form.bannerEnabled && (
            <>
              <Field label="Texte de la bannière" className="sm:col-span-2"><input className="input" maxLength={200} value={form.bannerText} onChange={set('bannerText')} /></Field>
              <Field label="Bouton : libellé"><input className="input" maxLength={60} value={form.bannerCtaLabel} onChange={set('bannerCtaLabel')} placeholder="En profiter" /></Field>
              <Field label="Bouton : lien" hint="Ex : /contact ou https://…"><input className="input" maxLength={255} value={form.bannerCtaLink} onChange={set('bannerCtaLink')} placeholder="/contact" /></Field>
            </>
          )}
          <div className="sm:col-span-2"><Toggle checked={form.isActive} onChange={set('isActive')} label="Événement activé" /></div>
        </div>
        <div className="flex justify-end gap-3 border-t border-line pt-5">
          <button type="button" onClick={onClose} className="btn-ghost">Annuler</button>
          <button type="submit" disabled={saving} className="btn-primary">{saving && <Spinner className="size-4" />} Enregistrer</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Events() {
  const toast = useToast();
  const { data, loading, reload } = useApi('/api/admin/events');
  const [editing, setEditing] = useState(null);

  const onSaved = () => { setEditing(null); reload(); invalidateCache(); };

  const toggle = async (ev) => {
    try {
      await api(`/api/admin/events/${ev.id}`, { method: 'PATCH', body: { isActive: !ev.isActive } });
      reload();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <>
      <PageHeader title="Animations festives" subtitle="Neige à Noël, feux d’artifice au Nouvel An, chauves-souris à Halloween… elles s’activent automatiquement aux dates choisies."
        actions={<button type="button" onClick={() => setEditing({})} className="btn-primary"><Plus className="size-4" /> Nouvel événement</button>} />

      {loading && !data ? <Skeleton className="h-80" /> : data?.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((ev) => (
            <div key={ev.id} className={`card relative overflow-hidden p-5 ${ev.isRunning ? 'ring-2 ring-emerald-500/50' : ''}`}>
              <div className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${ev.primaryColor || '#3b82f6'}, ${ev.secondaryColor || '#22d3ee'})` }} />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-muted">{EVENT_THEMES[ev.theme]}</p>
                  <h3 className="mt-1 font-bold">{ev.name}</h3>
                </div>
                {ev.isRunning ? <StatusBadge className="bg-emerald-500/15 text-emerald-400"><Sparkles className="mr-1 size-3" />En cours</StatusBadge>
                  : !ev.isActive ? <StatusBadge className="bg-slate-500/15 text-muted">Désactivé</StatusBadge>
                    : <StatusBadge className="bg-blue-500/15 text-blue-400">Programmé</StatusBadge>}
              </div>
              <div className="mt-4 space-y-1.5 text-sm text-muted">
                <p className="flex items-center gap-2"><CalendarClock className="size-4" />
                  {ev.recurringYearly
                    ? `Du ${formatDate(ev.startDate, { day: 'numeric', month: 'long', timeZone: 'UTC' })} au ${formatDate(ev.endDate, { day: 'numeric', month: 'long', timeZone: 'UTC' })}`
                    : `Du ${formatDate(ev.startDate, { dateStyle: 'medium', timeZone: 'UTC' })} au ${formatDate(ev.endDate, { dateStyle: 'medium', timeZone: 'UTC' })}`}
                </p>
                {ev.recurringYearly && <p className="flex items-center gap-2"><Repeat className="size-4" />Chaque année</p>}
                <p className="flex items-center gap-2"><PartyPopper className="size-4" />{EVENT_EFFECTS[ev.effect]} · intensité {ev.intensity} %</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                <button type="button" onClick={() => toggle(ev)} className="text-sm font-medium text-primary hover:underline">{ev.isActive ? 'Désactiver' : 'Activer'}</button>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setEditing(ev)} className="btn-ghost !p-2" aria-label="Modifier"><Pencil className="size-4" /></button>
                  <ConfirmButton message={`Supprimer « ${ev.name} » ?`} onConfirm={async () => { await api(`/api/admin/events/${ev.id}`, { method: 'DELETE' }); reload(); toast.success('Événement supprimé.'); }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : <EmptyState icon={PartyPopper} title="Aucun événement" text="Créez votre première animation festive." />}

      {editing && <EventForm event={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={onSaved} />}
    </>
  );
}

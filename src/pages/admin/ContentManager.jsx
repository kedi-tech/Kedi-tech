import { useEffect, useMemo, useState } from 'react';
import {
  Eye, EyeOff, ExternalLink, GripVertical, Pencil, Plus, Search, FileText,
} from 'lucide-react';
import { api, mediaUrl } from '../../api/client';
import { useApi, invalidateCache } from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { getIcon } from '../../lib/constants';
import {
  ConfirmButton, Field, GalleryInput, ImageInput, Modal, PageHeader, PairsInput, TagInput, Toggle,
} from '../../components/admin/ui';
import { EmptyState, Skeleton, Spinner } from '../../components/ui';
import { CONTENT_TYPES } from './contentConfig';

const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Nettoie le formulaire avant envoi : chaînes vides → null pour les champs optionnels. */
function toPayload(form, fields) {
  const out = {};
  for (const f of fields) {
    let v = form[f.name];
    if (v === undefined) continue;
    if (f.type === 'number') v = v === '' || v === null ? null : Number(v);
    else if (f.numeric) v = Number(v);
    else if (typeof v === 'string' && !f.required && f.type !== 'slug') v = v.trim() === '' ? null : v.trim();
    else if (typeof v === 'string') v = v.trim();
    out[f.name] = v;
  }
  return out;
}

function FormField({ field, value, onChange, form }) {
  const common = { id: field.name, value: value ?? '', onChange: (e) => onChange(e.target.value), className: 'input', maxLength: field.max };
  switch (field.type) {
    case 'textarea':
      return (
        <>
          <textarea {...common} rows={field.rows || 4} required={field.required} />
          {field.max && <p className="mt-1 text-right text-xs text-muted">{(value || '').length}/{field.max}</p>}
        </>
      );
    case 'number':
      return <input {...common} type="number" min={0} />;
    case 'url':
      return <input {...common} type="url" placeholder="https://" />;
    case 'select':
      return <select {...common}>{field.options.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>;
    case 'toggle':
      return <Toggle checked={Boolean(value)} onChange={onChange} label={field.label} />;
    case 'image':
      return <ImageInput value={value} onChange={onChange} />;
    case 'gallery':
      return <GalleryInput value={value || []} onChange={onChange} />;
    case 'tags':
      return <TagInput value={value || []} onChange={onChange} />;
    case 'pairs':
      return <PairsInput value={value || []} onChange={onChange} />;
    case 'slug':
      return (
        <>
          <input {...common} onChange={(e) => onChange(slugify(e.target.value))} placeholder={slugify(form.title || '') || 'auto'} />
        </>
      );
    case 'icon':
      return (
        <div className="grid grid-cols-10 gap-1.5">
          {field.options.map((name) => {
            const Icon = getIcon(name);
            return (
              <button key={name} type="button" onClick={() => onChange(name)} title={name} aria-label={name}
                className={`grid aspect-square place-items-center rounded-lg border transition ${value === name ? 'border-primary bg-primary/15 text-primary' : 'border-line text-muted hover:text-fg'}`}>
                <Icon className="size-4" />
              </button>
            );
          })}
        </div>
      );
    default:
      return <input {...common} type="text" required={field.required} />;
  }
}

function EditorModal({ config, type, item, onClose, onSaved }) {
  const toast = useToast();
  const isNew = !item?.id;
  const [form, setForm] = useState(() => ({ ...config.defaults, ...(item || {}) }));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);

  const set = (name) => (v) => setForm((f) => ({ ...f, [name]: v }));
  const main = config.fields.filter((f) => !f.group);
  const seo = config.fields.filter((f) => f.group === 'SEO');

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors([]);
    try {
      const payload = toPayload(form, config.fields);
      // Ne renvoie le slug que s'il a été modifié volontairement
      if ('slug' in payload && !isNew && payload.slug === item.slug) delete payload.slug;
      if ('slug' in payload && isNew && !payload.slug) delete payload.slug;
      const saved = await api(isNew ? `/api/admin/${type}` : `/api/admin/${type}/${item.id}`, { method: isNew ? 'POST' : 'PATCH', body: payload });
      toast.success(isNew ? 'Élément créé.' : 'Modifications enregistrées.');
      onSaved(saved, isNew);
    } catch (err) {
      setErrors(err.details?.map((d) => `${d.field} : ${d.message}`) || [err.message]);
    } finally {
      setSaving(false);
    }
  };

  const renderField = (f) => (
    <Field key={f.name} label={f.type === 'toggle' ? null : `${f.label}${f.required ? ' *' : ''}`} hint={f.hint} className={f.full || f.type === 'toggle' ? 'sm:col-span-2' : ''}>
      <FormField field={f} value={form[f.name]} onChange={set(f.name)} form={form} />
    </Field>
  );

  return (
    <Modal open onClose={onClose} title={isNew ? `Nouveau ${config.singular}` : `Modifier : ${form.title || form.name || form.authorName || form.question || ''}`} wide>
      <form onSubmit={submit} className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">{main.map(renderField)}</div>
        {seo.length > 0 && (
          <details className="rounded-xl border border-line p-4">
            <summary className="cursor-pointer text-sm font-semibold">Référencement (SEO)</summary>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">{seo.map(renderField)}</div>
          </details>
        )}
        {errors.length > 0 && (
          <ul className="rounded-xl bg-red-500/10 p-4 text-sm text-red-400" role="alert">{errors.map((er) => <li key={er}>• {er}</li>)}</ul>
        )}
        <div className="flex justify-end gap-3 border-t border-line pt-5">
          <button type="button" onClick={onClose} className="btn-ghost">Annuler</button>
          <button type="submit" disabled={saving} className="btn-primary">{saving && <Spinner className="size-4" />} {isNew ? 'Créer' : 'Enregistrer'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function ContentManager({ type }) {
  const config = CONTENT_TYPES[type];
  const toast = useToast();
  const { data, loading, setData, reload } = useApi(`/api/admin/${type}?limit=100`);
  const [editing, setEditing] = useState(null); // null | {} (nouveau) | item
  const [q, setQ] = useState('');
  const [dragId, setDragId] = useState(null);

  useEffect(() => { setEditing(null); setQ(''); }, [type]);

  const items = useMemo(() => data?.items ?? [], [data]);
  const filtered = q ? items.filter((i) => JSON.stringify(config.display(i)).toLowerCase().includes(q.toLowerCase())) : items;

  const replaceItems = (next) => setData((d) => ({ ...d, items: next }));
  const afterChange = () => invalidateCache('/api/public');

  const togglePublish = async (item) => {
    try {
      const updated = await api(`/api/admin/${type}/${item.id}`, { method: 'PATCH', body: { isPublished: !item.isPublished } });
      replaceItems(items.map((i) => (i.id === item.id ? updated : i)));
      afterChange();
      toast.success(updated.isPublished ? 'Publié sur le site.' : 'Masqué du site.');
    } catch (err) { toast.error(err.message); }
  };

  const remove = async (item) => {
    try {
      await api(`/api/admin/${type}/${item.id}`, { method: 'DELETE' });
      replaceItems(items.filter((i) => i.id !== item.id));
      afterChange();
      toast.success('Élément supprimé.');
    } catch (err) { toast.error(err.message); }
  };

  // Réordonnancement par glisser-déposer
  const onDrop = async (targetId) => {
    if (!dragId || dragId === targetId) return;
    const next = [...items];
    const from = next.findIndex((i) => i.id === dragId);
    const to = next.findIndex((i) => i.id === targetId);
    next.splice(to, 0, next.splice(from, 1)[0]);
    replaceItems(next);
    setDragId(null);
    try {
      await api(`/api/admin/${type}/reorder`, { method: 'PUT', body: { ids: next.map((i) => i.id) } });
      afterChange();
      toast.success('Ordre mis à jour.');
    } catch (err) { toast.error(err.message); reload(); }
  };

  const onSaved = (saved, isNew) => {
    replaceItems(isNew ? [...items, saved] : items.map((i) => (i.id === saved.id ? saved : i)));
    afterChange();
    setEditing(null);
  };

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle}
        actions={<button type="button" onClick={() => setEditing({})} className="btn-primary"><Plus className="size-4" /> Ajouter</button>} />

      {items.length > 5 && (
        <div className="relative mb-4 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer…" className="input !pl-9" aria-label="Filtrer" />
        </div>
      )}

      {loading && !data ? <Skeleton className="h-80" /> : filtered.length ? (
        <ul className="space-y-2">
          {filtered.map((item) => {
            const d = config.display(item);
            const Icon = d.icon ? getIcon(d.icon) : null;
            return (
              <li key={item.id} draggable={!q} onDragStart={() => setDragId(item.id)} onDragOver={(e) => e.preventDefault()} onDrop={() => onDrop(item.id)}
                className={`card flex items-center gap-4 p-3 pr-4 transition ${dragId === item.id ? 'opacity-50' : ''} ${item.isPublished ? '' : 'opacity-60'}`}>
                {!q && <GripVertical className="size-4 shrink-0 cursor-grab text-muted" aria-hidden />}
                <div className={`grid size-12 shrink-0 place-items-center overflow-hidden bg-surface-2 ${d.round ? 'rounded-full' : 'rounded-xl'}`}>
                  {d.image ? <img src={mediaUrl(d.image)} alt="" className="size-full object-cover" loading="lazy" /> : Icon ? <Icon className="size-5 text-primary" /> : <FileText className="size-5 text-muted" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate font-semibold">
                    {d.title}
                    {d.badge && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-400">{d.badge}</span>}
                    {!item.isPublished && <span className="rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-muted">Brouillon</span>}
                  </p>
                  <p className="truncate text-sm text-muted">{d.subtitle}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {config.publicPath && item.isPublished && (
                    <a href={config.publicPath(item)} target="_blank" rel="noopener" className="btn-ghost !p-2" title="Voir sur le site" aria-label="Voir sur le site"><ExternalLink className="size-4" /></a>
                  )}
                  <button type="button" onClick={() => togglePublish(item)} className="btn-ghost !p-2" title={item.isPublished ? 'Masquer' : 'Publier'} aria-label={item.isPublished ? 'Masquer' : 'Publier'}>
                    {item.isPublished ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </button>
                  <button type="button" onClick={() => setEditing(item)} className="btn-ghost !p-2" title="Modifier" aria-label="Modifier"><Pencil className="size-4" /></button>
                  <ConfirmButton onConfirm={() => remove(item)} message={`Supprimer « ${d.title} » ?`} />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={FileText} title={`Aucun ${config.singular}`} text="Commencez par ajouter un premier élément."
          action={<button type="button" onClick={() => setEditing({})} className="btn-primary"><Plus className="size-4" /> Ajouter</button>} />
      )}

      {editing && <EditorModal key={editing.id || 'new'} config={config} type={type} item={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={onSaved} />}
    </>
  );
}

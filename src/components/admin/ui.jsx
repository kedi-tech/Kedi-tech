import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { api, mediaUrl } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { Spinner } from '../ui';

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm md:p-10" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            className={`card w-full ${wide ? 'max-w-4xl' : 'max-w-xl'} shadow-2xl`}>
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="text-lg font-bold">{title}</h2>
              <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Fermer"><X className="size-5" /></button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmButton({ onConfirm, label = 'Supprimer', message = 'Confirmer la suppression ?', className = 'btn-ghost !p-2 text-red-400' }) {
  const [busy, setBusy] = useState(false);
  const click = async () => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(message)) return;
    setBusy(true);
    try { await onConfirm(); } finally { setBusy(false); }
  };
  return (
    <button type="button" onClick={click} disabled={busy} className={className} title={label} aria-label={label}>
      {busy ? <Spinner className="size-4" /> : <Trash2 className="size-4" />}
    </button>
  );
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-line p-4">
      <span><span className="block text-sm font-medium">{label}</span>{description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}</span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-primary' : 'bg-surface-2 ring-1 ring-line'}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  );
}

export function Field({ label, hint, children, className = '' }) {
  return (
    <div className={className}>
      {label && <span className="label">{label}</span>}
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** Upload d'une image vers l'API, avec aperçu. */
export function ImageInput({ value, onChange }) {
  const toast = useToast();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image trop lourde (5 Mo maximum).'); return; }
    const form = new FormData();
    form.append('file', file);
    setUploading(true);
    try {
      const res = await api('/api/admin/uploads', { method: 'POST', body: form });
      onChange(res.url);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-line bg-surface-2">
        {value ? <img src={mediaUrl(value)} alt="" className="size-full object-cover" /> : <ImagePlus className="size-7 text-muted" />}
      </div>
      <div className="flex flex-col gap-2">
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
        <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="btn-ghost !py-2 text-xs">
          {uploading ? <Spinner className="size-4" /> : <Upload className="size-4" />} {value ? 'Remplacer' : 'Téléverser'}
        </button>
        {value && <button type="button" onClick={() => onChange(null)} className="text-left text-xs text-red-400 hover:underline">Retirer l'image</button>}
      </div>
    </div>
  );
}

/** Saisie d'une liste de chaînes (étiquettes). */
export function TagInput({ value = [], onChange, placeholder = 'Ajouter puis Entrée' }) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const v = draft.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setDraft('');
  };
  return (
    <div className="input flex flex-wrap items-center gap-2 !py-2">
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-lg bg-primary/15 px-2 py-1 text-xs text-primary">
          {tag}
          <button type="button" onClick={() => onChange(value.filter((t) => t !== tag))} aria-label={`Retirer ${tag}`}><X className="size-3" /></button>
        </span>
      ))}
      <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } }} onBlur={add}
        className="min-w-32 flex-1 bg-transparent text-sm outline-none" />
    </div>
  );
}

/** Liste d'images (galerie). */
export function GalleryInput({ value = [], onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {value.map((src) => (
          <div key={src} className="group relative size-24 overflow-hidden rounded-xl border border-line">
            <img src={mediaUrl(src)} alt="" className="size-full object-cover" />
            <button type="button" onClick={() => onChange(value.filter((s) => s !== src))} className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white opacity-0 group-hover:opacity-100" aria-label="Retirer"><X className="size-3" /></button>
          </div>
        ))}
      </div>
      {value.length < 12 && <ImageInput value={null} onChange={(url) => url && onChange([...value, url])} />}
    </div>
  );
}

/** Liste de paires libellé / valeur (ex: résultats d'un projet). */
export function PairsInput({ value = [], onChange }) {
  const update = (i, key, v) => onChange(value.map((row, idx) => (idx === i ? { ...row, [key]: v } : row)));
  return (
    <div className="space-y-2">
      {value.map((row, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <div key={i} className="flex gap-2">
          <input className="input" placeholder="Valeur (ex: +40 %)" value={row.value} onChange={(e) => update(i, 'value', e.target.value)} maxLength={30} />
          <input className="input" placeholder="Libellé (ex: de ventes)" value={row.label} onChange={(e) => update(i, 'label', e.target.value)} maxLength={60} />
          <button type="button" onClick={() => onChange(value.filter((_, idx) => idx !== i))} className="btn-ghost !p-2.5 text-red-400" aria-label="Retirer"><X className="size-4" /></button>
        </div>
      ))}
      {value.length < 6 && (
        <button type="button" onClick={() => onChange([...value, { value: '', label: '' }])} className="btn-ghost !py-2 text-xs"><Plus className="size-4" /> Ajouter un résultat</button>
      )}
    </div>
  );
}

export function StatusBadge({ className, children }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>{children}</span>;
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.pages <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-between text-sm text-muted">
      <span>{meta.total} élément(s) — page {meta.page}/{meta.pages}</span>
      <div className="flex gap-2">
        <button type="button" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} className="btn-ghost !py-2">Précédent</button>
        <button type="button" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)} className="btn-ghost !py-2">Suivant</button>
      </div>
    </div>
  );
}

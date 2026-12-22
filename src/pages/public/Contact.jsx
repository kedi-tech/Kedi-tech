import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send,
} from 'lucide-react';
import { api } from '../../api/client';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../../context/ToastContext';
import { BUDGETS, PROJECT_TYPES } from '../../lib/constants';
import { Reveal, Seo, Spinner } from '../../components/ui';
import { PageHero } from '../../components/sections';

const EMPTY = {
  name: '', email: '', phone: '', company: '', projectType: '', budget: '', message: '', website: '',
};

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Veuillez indiquer votre nom.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Adresse email invalide.';
  if (form.phone && !/^[0-9+()\s.-]{6,40}$/.test(form.phone)) errors.phone = 'Numéro invalide.';
  if (form.message.trim().length < 10) errors.message = 'Votre message doit contenir au moins 10 caractères.';
  return errors;
}

export default function Contact() {
  const { settings } = useSite();
  const { company } = settings;
  const toast = useToast();
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => ({ ...EMPTY, projectType: params.get('service') ? 'Autre' : '', message: params.get('service') ? `Bonjour, je suis intéressé(e) par votre service « ${params.get('service')} ».\n\n` : '' }));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const body = Object.fromEntries(Object.entries(form).filter(([, val]) => val !== ''));
      await api('/api/public/contact', { method: 'POST', body });
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      toast.error(err.status === 429 ? 'Trop de tentatives, réessayez dans quelques minutes.' : 'Envoi impossible pour le moment. Réessayez ou écrivez-nous par email.');
    } finally {
      setLoading(false);
    }
  };

  const infos = [
    company.email && { icon: Mail, label: 'Email', value: company.email, href: `mailto:${company.email}` },
    company.phone && { icon: Phone, label: 'Téléphone', value: company.phone, href: `tel:${company.phone.replace(/\s/g, '')}` },
    company.whatsapp && { icon: MessageCircle, label: 'WhatsApp', value: `+${company.whatsapp}`, href: `https://wa.me/${company.whatsapp}` },
    company.address && { icon: MapPin, label: 'Adresse', value: company.address },
    company.openingHours && { icon: Clock, label: 'Horaires', value: company.openingHours },
  ].filter(Boolean);

  const field = (name) => ({
    id: name, name, value: form[name], onChange: set(name),
    'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `${name}-error` : undefined,
    className: `input ${errors[name] ? '!border-red-500' : ''}`,
  });
  const ErrorText = ({ name }) => (errors[name] ? <p id={`${name}-error`} className="mt-1 text-xs text-red-400">{errors[name]}</p> : null);

  return (
    <>
      <Seo title="Contact" description="Contactez Kedi Tech pour votre projet web, mobile ou SaaS. Devis gratuit et réponse sous 24 heures." />
      <PageHero eyebrow="Contact" title="Parlons de" highlight="votre projet"
        subtitle="Remplissez le formulaire ci-dessous : nous vous répondons sous 24 heures ouvrées avec un premier avis gratuit." />

      <section className="container-x grid gap-10 pb-20 lg:grid-cols-5">
        <Reveal className="space-y-4 lg:col-span-2">
          {infos.map(({ icon: Icon, label, value, href }) => {
            const content = (
              <>
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-primary-2/10 text-primary"><Icon className="size-5" /></span>
                <div><p className="text-xs text-muted">{label}</p><p className="font-semibold">{value}</p></div>
              </>
            );
            return href ? (
              <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:border-primary/40">{content}</a>
            ) : (
              <div key={label} className="card flex items-center gap-4 p-5">{content}</div>
            );
          })}
          <div className="card bg-hex p-6">
            <p className="font-semibold">💡 Le saviez-vous ?</p>
            <p className="mt-2 text-sm text-muted">Plus votre description est précise (objectifs, délais, exemples de sites que vous aimez), plus notre devis sera juste.</p>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-3">
          <div className="card relative overflow-hidden p-7 md:p-10">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-16 text-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}>
                    <CheckCircle2 className="mx-auto size-20 text-emerald-400" />
                  </motion.div>
                  <h2 className="mt-6 text-2xl font-bold">Message envoyé !</h2>
                  <p className="mx-auto mt-3 max-w-md text-muted">Merci pour votre confiance. Un membre de notre équipe vous recontacte sous 24 heures. Un email de confirmation vous a été envoyé.</p>
                  <button type="button" onClick={() => setSent(false)} className="btn-ghost mt-8">Envoyer un autre message</button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2" exit={{ opacity: 0 }}>
                  {/* Champ piège anti-spam, invisible pour les humains */}
                  <div className="absolute -left-[9999px]" aria-hidden>
                    <label htmlFor="website">Ne pas remplir</label>
                    <input id="website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                  </div>
                  <div><label htmlFor="name" className="label">Nom complet *</label><input {...field('name')} autoComplete="name" placeholder="Mamadou Diallo" /><ErrorText name="name" /></div>
                  <div><label htmlFor="email" className="label">Email *</label><input {...field('email')} type="email" autoComplete="email" placeholder="vous@entreprise.com" /><ErrorText name="email" /></div>
                  <div><label htmlFor="phone" className="label">WhatsApp / Téléphone</label><input {...field('phone')} type="tel" autoComplete="tel" placeholder="+224 6XX XX XX XX" /><ErrorText name="phone" /></div>
                  <div><label htmlFor="company" className="label">Entreprise</label><input {...field('company')} autoComplete="organization" placeholder="Nom de votre structure" /></div>
                  <div>
                    <label htmlFor="projectType" className="label">Type de projet</label>
                    <select {...field('projectType')}><option value="">Sélectionner…</option>{PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
                  </div>
                  <div>
                    <label htmlFor="budget" className="label">Budget estimé</label>
                    <select {...field('budget')}><option value="">Sélectionner…</option>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="message" className="label">Votre message *</label>
                    <textarea {...field('message')} rows={6} maxLength={5000} placeholder="Décrivez votre projet, vos objectifs et vos délais…" />
                    <div className="mt-1 flex justify-between"><ErrorText name="message" /><span className="ml-auto text-xs text-muted">{form.message.length}/5000</span></div>
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" disabled={loading} className="btn-primary w-full !py-4 text-base">
                      {loading ? <><Spinner /> Envoi en cours…</> : <>Envoyer le message <Send className="size-5" /></>}
                    </button>
                    <p className="mt-3 text-center text-xs text-muted">Vos données sont uniquement utilisées pour répondre à votre demande.</p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </section>
    </>
  );
}

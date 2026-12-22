import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail, Phone, MapPin, Send, Facebook, Linkedin, Instagram, Youtube, Github, Twitter, Music2, Clock,
} from 'lucide-react';
import Logo from './Logo';
import { NAV_LINKS } from './Navbar';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../api/client';
import { Spinner } from '../ui';

const SOCIAL_ICONS = {
  facebook: Facebook, linkedin: Linkedin, instagram: Instagram, x: Twitter, youtube: Youtube, tiktok: Music2, github: Github,
};

function NewsletterForm() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api('/api/public/newsletter', { method: 'POST', body: { email, website } });
      toast.success(res.message);
      setEmail('');
    } catch (err) {
      toast.error(err.status === 400 ? 'Adresse email invalide.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 flex gap-2">
      <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <label htmlFor="newsletter-email" className="sr-only">Votre email</label>
      <input id="newsletter-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@email.com" className="input" />
      <button type="submit" disabled={loading} className="btn-primary !px-4" aria-label="S'abonner">
        {loading ? <Spinner className="size-4" /> : <Send className="size-4" />}
      </button>
    </form>
  );
}

export default function Footer() {
  const { settings } = useSite();
  const { company, socials = {}, features } = settings;
  const year = new Date().getFullYear();
  const activeSocials = Object.entries(socials).filter(([, url]) => url);

  return (
    <footer className="relative mt-20 border-t border-line bg-surface/40">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted">{company.tagline}</p>
          {activeSocials.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {activeSocials.map(([key, url]) => {
                const Icon = SOCIAL_ICONS[key];
                return (
                  <a key={key} href={url} target="_blank" rel="noopener noreferrer" aria-label={key}
                    className="grid size-10 place-items-center rounded-xl border border-line text-muted transition hover:-translate-y-0.5 hover:border-primary hover:text-primary">
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider">Navigation</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV_LINKS.map(({ to, label }) => (
              <li key={to}><Link to={to} className="text-muted transition hover:text-primary">{label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            {company.email && (
              <li className="flex items-center gap-3"><Mail className="size-4 text-primary" /><a href={`mailto:${company.email}`} className="hover:text-fg">{company.email}</a></li>
            )}
            {company.phone && (
              <li className="flex items-center gap-3"><Phone className="size-4 text-primary" /><a href={`tel:${company.phone.replace(/\s/g, '')}`} className="hover:text-fg">{company.phone}</a></li>
            )}
            {company.address && <li className="flex items-center gap-3"><MapPin className="size-4 text-primary" />{company.address}</li>}
            {company.openingHours && <li className="flex items-center gap-3"><Clock className="size-4 text-primary" />{company.openingHours}</li>}
          </ul>
        </div>

        {features.newsletter && (
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider">Restez informé</h3>
            <p className="mt-4 text-sm text-muted">Nos actualités, projets et conseils digitaux. Pas de spam, promis.</p>
            <NewsletterForm />
          </div>
        )}
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted sm:flex-row">
          <p>© {year} {company.name}. Tous droits réservés.</p>
          <Link to="/mentions-legales" className="hover:text-fg">Mentions légales & confidentialité</Link>
        </div>
      </div>
    </footer>
  );
}

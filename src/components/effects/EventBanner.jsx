import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';

/** Bannière promotionnelle de l'événement en cours (fermable, mémorisée pour la session). */
export default function EventBanner({ event, preview = false }) {
  const storageKey = `kt-banner-${event.id}`;
  const [visible, setVisible] = useState(() => {
    if (preview) return true;
    try { return sessionStorage.getItem(storageKey) !== 'closed'; } catch { return true; }
  });

  const close = () => {
    setVisible(false);
    try { sessionStorage.setItem(storageKey, 'closed'); } catch { /* ignore */ }
  };

  const link = event.bannerCtaLink;
  const isExternal = link && /^https?:\/\//.test(link);
  const c1 = event.primaryColor || 'var(--primary)';
  const c2 = event.secondaryColor || 'var(--primary-2)';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="relative z-[55] overflow-hidden text-white"
          style={{ background: `linear-gradient(90deg, ${c1}, ${c2}, ${c1})`, backgroundSize: '200% 100%', animation: 'shine 8s linear infinite' }}
        >
          <div className="container-x flex items-center justify-center gap-3 py-2.5 pr-10 text-center text-sm font-medium">
            <span>{event.bannerText}</span>
            {link && event.bannerCtaLabel && (
              isExternal ? (
                <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur hover:bg-white/30">
                  {event.bannerCtaLabel} <ArrowRight className="size-3" />
                </a>
              ) : (
                <Link to={link} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur hover:bg-white/30">
                  {event.bannerCtaLabel} <ArrowRight className="size-3" />
                </Link>
              )
            )}
          </div>
          <button type="button" onClick={close} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-white/20" aria-label="Fermer la bannière">
            <X className="size-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

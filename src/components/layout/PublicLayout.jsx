import { Suspense, lazy, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp, MessageCircle, Wrench } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import EventBanner from '../effects/EventBanner';
import PageLoader from '../ui/PageLoader';
import { useSite } from '../../context/SiteContext';
import { api } from '../../api/client';
import { Seo } from '../ui';

// Les effets saisonniers (canvas) ne sont chargés que si un événement est actif.
const SeasonalEffects = lazy(() => import('../effects/SeasonalEffects'));

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-primary via-primary-2 to-accent" />;
}

function FloatingActions() {
  const { settings } = useSite();
  const [showTop, setShowTop] = useState(false);
  const whatsapp = settings.features.whatsappButton && settings.company.whatsapp;

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
            type="button" onClick={() => window.scrollTo({ top: 0 })}
            className="glass grid size-11 place-items-center rounded-full border border-line shadow-lg" aria-label="Revenir en haut"
          >
            <ArrowUp className="size-5" />
          </motion.button>
        )}
      </AnimatePresence>
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Bonjour Kedi Tech, je souhaite discuter d’un projet.')}`}
          target="_blank" rel="noopener noreferrer" aria-label="Discuter sur WhatsApp"
          className="group relative grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition hover:scale-110"
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30" />
          <MessageCircle className="relative size-7" />
          <span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-lg bg-surface px-3 py-1.5 text-sm text-fg opacity-0 shadow-lg transition group-hover:opacity-100">
            Discutons sur WhatsApp
          </span>
        </a>
      )}
    </div>
  );
}

function Maintenance() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
      <Seo title="Maintenance" />
      <Wrench className="mb-6 size-12 animate-bounce text-primary" />
      <h1 className="text-3xl font-extrabold">Site en maintenance</h1>
      <p className="mt-3 max-w-md text-muted">Nous améliorons notre site pour mieux vous servir. Revenez très bientôt !</p>
    </div>
  );
}

export default function PublicLayout() {
  const { pathname } = useLocation();
  const { settings, activeEvent, ready } = useSite();

  // Remonte en haut + statistiques de visite (anonymes) à chaque changement de page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const timer = setTimeout(() => {
      api('/api/public/track', { method: 'POST', body: { path: pathname, referrer: document.referrer || undefined } }).catch(() => {});
    }, 800);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Attend les réglages avant d'afficher quoi que ce soit (évite d'entrevoir le site en mode maintenance)
  if (!ready) return <PageLoader />;
  if (settings.features.maintenanceMode) return <Maintenance />;

  return (
    <div
      className="flex min-h-screen flex-col"
      style={activeEvent ? { '--event-1': activeEvent.primaryColor || undefined, '--event-2': activeEvent.secondaryColor || undefined } : undefined}
    >
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white">
        Aller au contenu
      </a>
      <ScrollProgress />
      {activeEvent?.bannerEnabled && activeEvent.bannerText && <EventBanner event={activeEvent} />}
      <Navbar />
      <main id="contenu" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }}>
            <Outlet />
          </motion.div>
        </Suspense>
      </main>
      <Footer />
      <FloatingActions />
      {activeEvent && activeEvent.effect !== 'NONE' && (
        <Suspense fallback={null}>
          <SeasonalEffects effect={activeEvent.effect} intensity={activeEvent.intensity} colors={[activeEvent.primaryColor, activeEvent.secondaryColor]} />
        </Suspense>
      )}
    </div>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const SiteContext = createContext(null);

// Valeurs de secours si l'API est momentanément indisponible : le site reste affichable.
const FALLBACK = {
  settings: {
    company: { name: 'Kedi Tech', tagline: "Construire l'avenir du logiciel, une ligne de code à la fois.", email: 'infos@kedi-tech.com', phone: '', whatsapp: '', address: 'Conakry, Guinée', openingHours: '' },
    hero: {
      badge: 'Disponible pour de nouveaux projets', title: "Nous construisons l'avenir", highlight: 'numérique',
      subtitle: 'Sites web, applications mobiles, SaaS et automatisation IA : nous transformons vos idées en solutions logicielles performantes.',
      primaryCta: 'Démarrer votre projet', secondaryCta: 'Voir nos réalisations',
    },
    stats: [],
    socials: {},
    seo: { title: 'Kedi Tech', description: '' },
    features: { eventAnimations: true, whatsappButton: true, newsletter: true, maintenanceMode: false, showTeam: false },
  },
  activeEvent: null,
};

export function SiteProvider({ children }) {
  const [state, setState] = useState(FALLBACK);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState(() => (document.documentElement.classList.contains('light') ? 'light' : 'dark'));
  // Aperçu d'un événement depuis le back-office (?previewEvent=...) sans le publier
  const [previewEvent, setPreviewEvent] = useState(null);

  const refresh = useCallback(() => api('/api/public/bootstrap')
    .then((data) => setState({ settings: { ...FALLBACK.settings, ...data.settings }, activeEvent: data.activeEvent }))
    .catch(() => {})
    .finally(() => setReady(true)), []);

  // Chargement initial, puis relecture quand l'onglet redevient visible et toutes les minutes :
  // le mode maintenance, les textes et les animations s'appliquent sans recharger la page.
  useEffect(() => {
    refresh();
    const onVisible = () => { if (!document.hidden) refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    const timer = setInterval(onVisible, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(timer);
    };
  }, [refresh]);

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    try { localStorage.setItem('kt-theme', theme); } catch { /* stockage indisponible */ }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), []);

  const value = useMemo(() => ({
    ...state,
    activeEvent: previewEvent ?? state.activeEvent,
    ready,
    theme,
    toggleTheme,
    setPreviewEvent,
    refresh,
  }), [state, ready, theme, toggleTheme, previewEvent, refresh]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);

import {
  Globe, Smartphone, Cloud, Palette, Plug, Bot, Code, Database, ShieldCheck, ShoppingCart,
  BarChart3, Megaphone, Server, Cpu, Layers, Rocket, Wrench, PenTool, Search, Zap,
} from 'lucide-react';

/** Icônes disponibles pour les services (choisies dans le back-office). */
export const ICONS = {
  Globe, Smartphone, Cloud, Palette, Plug, Bot, Code, Database, ShieldCheck, ShoppingCart,
  BarChart3, Megaphone, Server, Cpu, Layers, Rocket, Wrench, PenTool, Search, Zap,
};
export const getIcon = (name) => ICONS[name] || Code;

export const PROJECT_CATEGORIES = {
  WEB: 'Application web',
  MOBILE: 'Application mobile',
  SAAS: 'SaaS',
  ECOMMERCE: 'E-commerce',
  DESIGN: 'Design',
  OTHER: 'Autre',
};

export const EVENT_THEMES = {
  CHRISTMAS: '🎄 Noël',
  NEW_YEAR: '🎆 Nouvel An',
  HALLOWEEN: '🎃 Halloween',
  VALENTINE: '💖 Saint-Valentin',
  RAMADAN: '🌙 Ramadan',
  TABASKI: '🐑 Tabaski',
  INDEPENDENCE: "🇬🇳 Fête de l'indépendance",
  BLACK_FRIDAY: '🛍️ Black Friday',
  ANNIVERSARY: '🎂 Anniversaire',
  CUSTOM: '✨ Personnalisé',
};

export const EVENT_EFFECTS = {
  SNOW: '❄️ Neige',
  FIREWORKS: '🎆 Feux d’artifice',
  CONFETTI: '🎊 Confettis',
  BATS: '🦇 Chauves-souris',
  HEARTS: '💖 Cœurs',
  STARS: '✨ Étoiles',
  LEAVES: '🍂 Feuilles',
  BALLOONS: '🎈 Ballons',
  NONE: 'Aucun (bannière seule)',
};

export const MESSAGE_STATUS = {
  NEW: { label: 'Nouveau', className: 'bg-blue-500/15 text-blue-400' },
  READ: { label: 'Lu', className: 'bg-slate-500/15 text-slate-400' },
  REPLIED: { label: 'Répondu', className: 'bg-emerald-500/15 text-emerald-400' },
  ARCHIVED: { label: 'Archivé', className: 'bg-amber-500/15 text-amber-400' },
};

export const PROJECT_TYPES = [
  'Site web / vitrine', 'Application web', 'Application mobile', 'Plateforme SaaS', 'E-commerce',
  'Design UI/UX', 'Automatisation IA', 'Autre',
];
export const BUDGETS = [
  'Moins de 5 000 000 GNF', '5 – 15 millions GNF', '15 – 50 millions GNF', 'Plus de 50 millions GNF', 'À définir ensemble',
];

export const formatDate = (d, opts = { dateStyle: 'medium' }) => new Intl.DateTimeFormat('fr-FR', opts).format(new Date(d));
export const formatDateTime = (d) => formatDate(d, { dateStyle: 'medium', timeStyle: 'short' });

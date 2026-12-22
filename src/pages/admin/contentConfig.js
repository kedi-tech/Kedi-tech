import { ICONS, PROJECT_CATEGORIES } from '../../lib/constants';

/**
 * Configuration déclarative des contenus du back-office.
 * Ajouter un champ ici suffit à l'afficher dans le formulaire (le backend valide de son côté).
 */
const seoFields = [
  { name: 'metaTitle', label: 'Titre SEO', type: 'text', max: 70, group: 'SEO', hint: 'Laisser vide pour utiliser le titre.' },
  { name: 'metaDescription', label: 'Description SEO', type: 'textarea', rows: 2, max: 170, group: 'SEO' },
];
const publication = [
  { name: 'isPublished', label: 'Publié sur le site', type: 'toggle' },
];

export const CONTENT_TYPES = {
  services: {
    title: 'Services',
    singular: 'service',
    subtitle: 'Les prestations affichées sur le site. Glissez-déposez pour changer l’ordre.',
    publicPath: (i) => `/services/${i.slug}`,
    display: (i) => ({ title: i.title, subtitle: i.shortDescription, icon: i.icon, badge: i.isFeatured ? 'À la une' : null }),
    defaults: { title: '', slug: '', icon: 'Code', shortDescription: '', description: '', features: [], technologies: [], image: null, priceFrom: null, isPublished: true, isFeatured: false, metaTitle: '', metaDescription: '' },
    fields: [
      { name: 'title', label: 'Titre', type: 'text', required: true, max: 150 },
      { name: 'icon', label: 'Icône', type: 'icon', options: Object.keys(ICONS) },
      { name: 'shortDescription', label: 'Résumé (cartes)', type: 'textarea', rows: 2, required: true, max: 300, full: true },
      { name: 'description', label: 'Description complète', type: 'textarea', rows: 7, required: true, max: 20000, full: true, hint: 'Séparez les paragraphes par une ligne vide.' },
      { name: 'features', label: 'Points forts', type: 'tags', full: true },
      { name: 'technologies', label: 'Technologies', type: 'tags', full: true },
      { name: 'priceFrom', label: 'Prix à partir de (GNF)', type: 'number', hint: 'Optionnel' },
      { name: 'slug', label: 'Adresse URL (slug)', type: 'slug', hint: 'Générée automatiquement. Videz pour régénérer.' },
      { name: 'image', label: 'Image d’illustration', type: 'image', full: true },
      { name: 'isFeatured', label: 'Mettre à la une (page d’accueil)', type: 'toggle' },
      ...publication,
      ...seoFields,
    ],
  },
  projects: {
    title: 'Réalisations',
    singular: 'réalisation',
    subtitle: 'Votre portfolio. Les projets « à la une » apparaissent sur la page d’accueil.',
    publicPath: (i) => `/realisations/${i.slug}`,
    display: (i) => ({ title: i.title, subtitle: `${PROJECT_CATEGORIES[i.category]}${i.client ? ` · ${i.client}` : ''}`, image: i.coverImage, badge: i.isFeatured ? 'À la une' : null }),
    defaults: { title: '', slug: '', client: '', category: 'WEB', summary: '', description: '', coverImage: null, gallery: [], technologies: [], results: [], liveUrl: '', year: new Date().getFullYear(), isPublished: true, isFeatured: false, metaTitle: '', metaDescription: '' },
    fields: [
      { name: 'title', label: 'Nom du projet', type: 'text', required: true, max: 150 },
      { name: 'client', label: 'Client', type: 'text', max: 150 },
      { name: 'category', label: 'Catégorie', type: 'select', options: Object.entries(PROJECT_CATEGORIES) },
      { name: 'year', label: 'Année', type: 'number' },
      { name: 'summary', label: 'Résumé', type: 'textarea', rows: 2, required: true, max: 300, full: true },
      { name: 'description', label: 'Description / étude de cas', type: 'textarea', rows: 7, required: true, max: 20000, full: true },
      { name: 'coverImage', label: 'Image de couverture', type: 'image', full: true },
      { name: 'gallery', label: 'Galerie', type: 'gallery', full: true },
      { name: 'technologies', label: 'Technologies', type: 'tags', full: true },
      { name: 'results', label: 'Résultats chiffrés', type: 'pairs', full: true },
      { name: 'liveUrl', label: 'Lien du projet en ligne', type: 'url', max: 255 },
      { name: 'slug', label: 'Adresse URL (slug)', type: 'slug' },
      { name: 'isFeatured', label: 'Mettre à la une', type: 'toggle' },
      ...publication,
      ...seoFields,
    ],
  },
  testimonials: {
    title: 'Témoignages',
    singular: 'témoignage',
    subtitle: 'Les avis clients affichés en page d’accueil.',
    display: (i) => ({ title: i.authorName, subtitle: `${i.authorRole}${i.company ? `, ${i.company}` : ''} · ${'★'.repeat(i.rating)}`, image: i.avatar, round: true }),
    defaults: { authorName: '', authorRole: '', company: '', avatar: null, content: '', rating: 5, isPublished: true },
    fields: [
      { name: 'authorName', label: 'Nom', type: 'text', required: true, max: 120 },
      { name: 'authorRole', label: 'Fonction', type: 'text', required: true, max: 120 },
      { name: 'company', label: 'Entreprise', type: 'text', max: 120 },
      { name: 'rating', label: 'Note', type: 'select', options: [5, 4, 3, 2, 1].map((n) => [n, '★'.repeat(n)]), numeric: true },
      { name: 'content', label: 'Témoignage', type: 'textarea', rows: 4, required: true, max: 1500, full: true },
      { name: 'avatar', label: 'Photo', type: 'image', full: true },
      ...publication,
    ],
  },
  team: {
    title: 'Équipe',
    singular: 'membre',
    subtitle: 'Les membres présentés sur la page « À propos ».',
    display: (i) => ({ title: i.name, subtitle: i.role, image: i.photo, round: true }),
    defaults: { name: '', role: '', bio: '', photo: null, linkedinUrl: '', githubUrl: '', isPublished: true },
    fields: [
      { name: 'name', label: 'Nom', type: 'text', required: true, max: 120 },
      { name: 'role', label: 'Poste', type: 'text', required: true, max: 120 },
      { name: 'bio', label: 'Biographie', type: 'textarea', rows: 3, max: 2000, full: true },
      { name: 'photo', label: 'Photo', type: 'image', full: true },
      { name: 'linkedinUrl', label: 'LinkedIn', type: 'url' },
      { name: 'githubUrl', label: 'GitHub', type: 'url' },
      ...publication,
    ],
  },
  faqs: {
    title: 'FAQ',
    singular: 'question',
    subtitle: 'Questions fréquentes affichées en page d’accueil.',
    display: (i) => ({ title: i.question, subtitle: i.answer }),
    defaults: { question: '', answer: '', isPublished: true },
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true, max: 255, full: true },
      { name: 'answer', label: 'Réponse', type: 'textarea', rows: 5, required: true, max: 5000, full: true },
      ...publication,
    ],
  },
};

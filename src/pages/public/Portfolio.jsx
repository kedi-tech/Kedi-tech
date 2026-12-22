import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FolderOpen } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { PROJECT_CATEGORIES } from '../../lib/constants';
import { EmptyState, Seo, Skeleton } from '../../components/ui';
import { CtaBand, PageHero, ProjectCard } from '../../components/sections';

export default function Portfolio() {
  const { data, loading } = useApi('/api/public/projects', { cacheable: true });
  const [filter, setFilter] = useState('ALL');

  // N'affiche que les catégories réellement utilisées
  const categories = useMemo(() => ['ALL', ...new Set((data ?? []).map((p) => p.category))], [data]);
  const visible = filter === 'ALL' ? data ?? [] : (data ?? []).filter((p) => p.category === filter);

  return (
    <>
      <Seo title="Nos réalisations" description="Découvrez les sites web, applications mobiles et plateformes SaaS réalisés par Kedi Tech." />
      <PageHero eyebrow="Portfolio" title="Nos" highlight="réalisations"
        subtitle="Une vitrine de nos meilleurs travaux : des produits numériques qui génèrent des résultats." />

      <section className="container-x pb-10">
        {categories.length > 2 && (
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {categories.map((c) => (
              <button key={c} type="button" onClick={() => setFilter(c)}
                className={`relative rounded-full px-5 py-2 text-sm font-medium transition ${filter === c ? 'text-white' : 'border border-line text-muted hover:text-fg'}`}>
                {filter === c && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-gradient-to-r from-primary to-primary-2" />}
                <span className="relative">{c === 'ALL' ? 'Tous' : PROJECT_CATEGORIES[c]}</span>
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-96" />)}</div>
        ) : visible.length ? (
          <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visible.map((p, i) => (
                <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                  <ProjectCard project={p} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <EmptyState icon={FolderOpen} title="Aucun projet pour le moment" />
        )}
      </section>
      <CtaBand title="Votre projet pourrait être le prochain" />
    </>
  );
}

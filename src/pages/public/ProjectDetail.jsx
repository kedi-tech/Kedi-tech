import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, Calendar, ExternalLink, Layers, User, X,
} from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { PROJECT_CATEGORIES } from '../../lib/constants';
import {
  Img, Reveal, Seo, Skeleton,
} from '../../components/ui';
import { CtaBand, PageHero } from '../../components/sections';
import NotFound from './NotFound';
import { mediaUrl } from '../../api/client';

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, loading, error } = useApi(`/api/public/projects/${slug}`, { cacheable: true });
  const [lightbox, setLightbox] = useState(null);

  if (error?.status === 404) return <NotFound />;
  if (loading || !project) return <div className="container-x space-y-6 py-24"><Skeleton className="h-16 w-2/3" /><Skeleton className="h-96" /></div>;

  const meta = [
    project.client && { icon: User, label: 'Client', value: project.client },
    { icon: Layers, label: 'Catégorie', value: PROJECT_CATEGORIES[project.category] },
    project.year && { icon: Calendar, label: 'Année', value: project.year },
  ].filter(Boolean);

  return (
    <>
      <Seo title={project.metaTitle || project.title} description={project.metaDescription || project.summary} image={project.coverImage} />
      <PageHero eyebrow={PROJECT_CATEGORIES[project.category]} title={project.title} subtitle={project.summary} />

      <section className="container-x pb-16">
        {project.coverImage && (
          <Reveal>
            <div className="card overflow-hidden p-2 shadow-2xl shadow-primary/10">
              <Img src={project.coverImage} alt={project.title} eager className="w-full rounded-xl object-cover" />
            </div>
          </Reveal>
        )}

        <div className="mt-14 grid gap-12 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <h2 className="mb-5 text-2xl font-bold">Le projet</h2>
            <div className="prose-kt text-lg">
              {project.description.split(/\n{2,}/).map((para) => <p key={para.slice(0, 40)}>{para}</p>)}
            </div>
            {project.results?.length > 0 && (
              <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {project.results.map((r) => (
                  <div key={r.label} className="card p-5 text-center">
                    <p className="gradient-text text-3xl font-extrabold">{r.value}</p>
                    <p className="mt-1 text-sm text-muted">{r.label}</p>
                  </div>
                ))}
              </div>
            )}
          </Reveal>

          <Reveal delay={0.15}>
            <aside className="card space-y-5 p-7">
              {meta.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-4">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
                  <div><p className="text-xs text-muted">{label}</p><p className="font-semibold">{value}</p></div>
                </div>
              ))}
              {project.technologies?.length > 0 && (
                <div className="border-t border-line pt-5">
                  <p className="mb-3 text-xs text-muted">Technologies</p>
                  <div className="flex flex-wrap gap-2">{project.technologies.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                </div>
              )}
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                  Voir le projet en ligne <ExternalLink className="size-4" />
                </a>
              )}
            </aside>
          </Reveal>
        </div>

        {project.gallery?.length > 0 && (
          <div className="mt-16">
            <h2 className="mb-6 text-2xl font-bold">Galerie</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.gallery.map((src, i) => (
                <Reveal key={src} delay={i * 0.05}>
                  <button type="button" onClick={() => setLightbox(src)} className="card group block w-full overflow-hidden" aria-label="Agrandir l'image">
                    <Img src={src} alt={`${project.title} — capture ${i + 1}`} className="aspect-[4/3] w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105" />
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        )}

        <Link to="/realisations" className="mt-14 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> Toutes les réalisations</Link>
      </section>

      <AnimatePresence>
        {lightbox && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-6 backdrop-blur" role="dialog" aria-modal="true">
            <button type="button" className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white" aria-label="Fermer"><X className="size-6" /></button>
            <motion.img initial={{ scale: 0.9 }} animate={{ scale: 1 }} src={mediaUrl(lightbox)} alt="" className="max-h-full max-w-full rounded-xl object-contain" />
          </motion.div>
        )}
      </AnimatePresence>
      <CtaBand />
    </>
  );
}

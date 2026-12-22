import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Quote, Star,
} from 'lucide-react';
import { Img, Reveal, SpotlightCard } from '../ui';
import { getIcon, PROJECT_CATEGORIES } from '../../lib/constants';

export function ServiceCard({ service, index = 0 }) {
  const Icon = getIcon(service.icon);
  return (
    <Reveal delay={index * 0.08} className="h-full">
      <SpotlightCard className="h-full p-7">
        <div className="mb-6 inline-grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary-2/10 text-primary ring-1 ring-primary/20 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110">
          <Icon className="size-7" />
        </div>
        <h3 className="text-xl font-bold">{service.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">{service.shortDescription}</p>
        {service.features?.length > 0 && (
          <ul className="mt-5 space-y-2">
            {service.features.slice(0, 4).map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm"><Check className="size-4 shrink-0 text-primary-2" />{f}</li>
            ))}
          </ul>
        )}
        <Link to={`/services/${service.slug}`} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary after:absolute after:inset-0">
          En savoir plus <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </SpotlightCard>
    </Reveal>
  );
}

export function ProjectCard({ project, index = 0 }) {
  return (
    <Reveal delay={index * 0.08} className="h-full">
      <Link to={`/realisations/${project.slug}`} className="card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10">
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
          <Img src={project.coverImage} alt={project.title} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <span className="chip glass absolute left-4 top-4 !text-fg">{PROJECT_CATEGORIES[project.category]}</span>
          <span className="absolute bottom-4 right-4 grid size-11 translate-y-4 place-items-center rounded-full bg-white text-slate-900 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="size-5" />
          </span>
        </div>
        <div className="flex flex-1 flex-col p-6">
          <h3 className="text-xl font-bold">{project.title}</h3>
          <p className="mt-2 flex-1 text-sm text-muted">{project.summary}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {project.technologies?.slice(0, 4).map((t) => <span key={t} className="chip">{t}</span>)}
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

export function Testimonials({ items }) {
  const [index, setIndex] = useState(0);
  const count = items?.length ?? 0;

  useEffect(() => {
    if (count < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(timer);
  }, [count]);

  if (!count) return null;
  const t = items[index];
  const go = (dir) => setIndex((i) => (i + dir + count) % count);

  return (
    <div className="card relative mx-auto max-w-4xl overflow-hidden p-8 md:p-14">
      <Quote className="absolute right-8 top-8 size-24 text-primary/10" />
      <AnimatePresence mode="wait">
        <motion.figure key={t.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.4 }}>
          <div className="mb-6 flex gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className={`size-5 ${i < t.rating ? 'fill-amber-400 text-amber-400' : 'text-line'}`} />
            ))}
          </div>
          <blockquote className="text-xl font-medium leading-relaxed md:text-2xl">« {t.content} »</blockquote>
          <figcaption className="mt-8 flex items-center gap-4">
            {t.avatar ? (
              <Img src={t.avatar} alt={t.authorName} className="size-14 rounded-full object-cover ring-2 ring-primary/30" />
            ) : (
              <span className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-primary to-primary-2 text-lg font-bold text-white">
                {t.authorName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
              </span>
            )}
            <div>
              <p className="font-bold">{t.authorName}</p>
              <p className="text-sm text-muted">{t.authorRole}{t.company ? `, ${t.company}` : ''}</p>
            </div>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      {count > 1 && (
        <div className="mt-10 flex items-center justify-between">
          <div className="flex gap-2">
            {items.map((item, i) => (
              <button key={item.id} type="button" onClick={() => setIndex(i)} aria-label={`Témoignage ${i + 1}`}
                className={`h-2 rounded-full transition-all ${i === index ? 'w-8 bg-primary' : 'w-2 bg-line'}`} />
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(-1)} className="btn-ghost !p-3" aria-label="Précédent"><ChevronLeft className="size-4" /></button>
            <button type="button" onClick={() => go(1)} className="btn-ghost !p-3" aria-label="Suivant"><ChevronRight className="size-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Faq({ items }) {
  const [open, setOpen] = useState(0);
  if (!items?.length) return null;
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <Reveal key={item.id} delay={i * 0.05}>
            <div className={`card overflow-hidden transition-colors ${isOpen ? 'border-primary/40' : ''}`}>
              <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold">
                {item.question}
                <ChevronDown className={`size-5 shrink-0 text-muted transition-transform duration-300 ${isOpen ? 'rotate-180 text-primary' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <p className="px-5 pb-5 text-muted">{item.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

export function CtaBand({ title = 'Prêt à démarrer votre projet ?', text = 'Parlons de vos objectifs. Devis gratuit et réponse sous 24 h.' }) {
  return (
    <section className="container-x py-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1e3a8a] via-primary to-primary-2 p-10 text-white md:p-16">
          <div className="bg-hex absolute inset-0 opacity-40" />
          <div className="animate-blob absolute -right-20 -top-20 size-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-extrabold md:text-4xl">{title}</h2>
              <p className="mt-3 max-w-xl text-white/80">{text}</p>
            </div>
            <Link to="/contact" className="btn shrink-0 bg-white !px-7 !py-4 text-base text-slate-900 shadow-xl hover:scale-105">
              Parlons de votre projet <ArrowRight className="size-5" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function PageHero({ eyebrow, title, highlight, subtitle, children }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-16 md:pt-24">
      <div className="bg-grid absolute inset-0" />
      <div className="animate-blob absolute -top-40 left-1/2 size-[500px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
      <div className="container-x relative text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          {eyebrow && <span className="chip mb-5 border-primary/30 text-primary-2">{eyebrow}</span>}
          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight md:text-6xl">
            {title} {highlight && <span className="gradient-text">{highlight}</span>}
          </h1>
          {subtitle && <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">{subtitle}</p>}
          {children}
        </motion.div>
      </div>
    </section>
  );
}

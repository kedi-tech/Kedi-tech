import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight, Sparkles, Zap, ShieldCheck, Rocket, HeartHandshake, Search, PenTool, Code2, LineChart,
  CheckCircle2, Clock,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useApi } from '../../hooks/useApi';
import {
  Counter, Img, Reveal, SectionHeading, Seo, Skeleton, SpotlightCard,
} from '../../components/ui';
import {
  CtaBand, Faq, ProjectCard, ServiceCard, Testimonials,
} from '../../components/sections';

const ROTATING = ['sites web', 'applications mobiles', 'plateformes SaaS', 'solutions IA'];
const TECHS = ['React', 'Next.js', 'Node.js', 'React Native', 'Flutter', 'TypeScript', 'Fastify', 'Prisma', 'MySQL', 'PostgreSQL', 'Docker', 'AWS', 'Tailwind CSS', 'Figma', 'Firebase'];

const PROCESS = [
  { icon: Search, title: 'Découverte', text: 'Nous analysons vos besoins, votre marché et vos objectifs pour définir la meilleure solution.' },
  { icon: PenTool, title: 'Conception', text: 'Maquettes et prototypes interactifs validés avec vous avant la moindre ligne de code.' },
  { icon: Code2, title: 'Développement', text: 'Sprints courts, démonstrations régulières et code de qualité, testé et sécurisé.' },
  { icon: LineChart, title: 'Lancement & suivi', text: 'Mise en ligne, formation, maintenance et accompagnement pour faire croître votre produit.' },
];

const WHY = [
  { icon: Zap, title: 'Rapidité', text: 'Des produits ultra-performants, optimisés pour le mobile et les connexions lentes.' },
  { icon: ShieldCheck, title: 'Sécurité', text: 'Bonnes pratiques OWASP, données chiffrées et sauvegardes automatiques.' },
  { icon: HeartHandshake, title: 'Proximité', text: 'Une équipe locale, réactive et disponible sur WhatsApp, en français.' },
  { icon: Rocket, title: 'Évolutivité', text: 'Des architectures modernes qui grandissent avec votre entreprise.' },
];

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % ROTATING.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative inline-flex h-[1.15em] overflow-hidden align-bottom">
      <AnimatePresence mode="wait">
        <motion.span key={ROTATING[i]} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="gradient-text whitespace-nowrap">
          {ROTATING[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Hero({ projects }) {
  const { settings } = useSite();
  const { hero } = settings;
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 120]);
  const cover = projects?.[0]?.coverImage || '/images/portfolio/cng-ept.webp';

  return (
    <section className="relative overflow-hidden pb-20 pt-10 md:pb-28 md:pt-16">
      <div className="bg-hex absolute inset-0" />
      <div className="animate-blob absolute -left-32 top-0 size-[420px] rounded-full bg-primary/25 blur-[110px]" />
      <div className="animate-blob absolute -right-20 top-40 size-[380px] rounded-full bg-accent/20 blur-[110px] [animation-delay:-6s]" />

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
        <div>
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="chip mb-6 border-emerald-500/30 !text-emerald-400">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-emerald-400" /></span>
            {hero.badge}
          </motion.span>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }} className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            {hero.title} <span className="gradient-text">{hero.highlight}</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} className="mt-6 text-xl font-semibold text-fg/90">
            Nous créons vos <RotatingWord />
          </motion.p>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }} className="mt-4 max-w-xl text-lg text-muted">
            {hero.subtitle}
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }} className="mt-9 flex flex-wrap gap-4">
            <Link to="/contact" className="btn-primary !px-7 !py-4 text-base">{hero.primaryCta} <ArrowRight className="size-5" /></Link>
            <Link to="/realisations" className="btn-ghost !px-7 !py-4 text-base">{hero.secondaryCta}</Link>
          </motion.div>

          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {['Devis gratuit sous 48 h', 'Paiement Mobile Money', 'Support réactif'].map((t) => (
              <li key={t} className="flex items-center gap-2"><CheckCircle2 className="size-4 text-primary-2" />{t}</li>
            ))}
          </motion.ul>
        </div>

        <motion.div style={{ y }} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.8 }} className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-6 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,var(--primary),transparent_30%,var(--primary-2),transparent_70%,var(--accent))] opacity-25 blur-2xl" />
          <div className="card relative overflow-hidden p-2 shadow-2xl shadow-primary/20">
            <div className="flex items-center gap-1.5 px-3 py-2">
              <span className="size-2.5 rounded-full bg-red-400" /><span className="size-2.5 rounded-full bg-amber-400" /><span className="size-2.5 rounded-full bg-emerald-400" />
              <span className="ml-3 h-5 flex-1 rounded-md bg-surface-2" />
            </div>
            <Img src={cover} alt="Exemple de réalisation Kedi Tech" eager className="aspect-[16/10] w-full rounded-xl object-cover" />
          </div>

          <div className="card glass animate-float absolute -left-6 bottom-10 flex items-center gap-3 p-4 shadow-xl sm:-left-10">
            <span className="grid size-11 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400"><Rocket className="size-5" /></span>
            <div><p className="text-xs text-muted">Score performance</p><p className="text-lg font-bold">98 / 100</p></div>
          </div>
          <div className="card glass animate-float absolute -right-4 -top-6 flex items-center gap-3 p-4 shadow-xl [animation-delay:-3s] sm:-right-8">
            <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary"><Clock className="size-5" /></span>
            <div><p className="text-xs text-muted">Réponse</p><p className="text-lg font-bold">&lt; 24 h</p></div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function TechMarquee() {
  return (
    <div className="pause-on-hover relative overflow-hidden border-y border-line bg-surface/40 py-6 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
      <div className="animate-marquee flex w-max gap-12">
        {[...TECHS, ...TECHS].map((t, i) => (
          <span key={i} className="flex items-center gap-2 text-lg font-semibold text-muted/80 transition hover:text-fg">
            <Sparkles className="size-4 text-primary/60" />{t}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { settings } = useSite();
  const services = useApi('/api/public/services', { cacheable: true });
  const projects = useApi('/api/public/projects?featured=true', { cacheable: true });
  const testimonials = useApi('/api/public/testimonials', { cacheable: true });
  const faqs = useApi('/api/public/faqs', { cacheable: true });

  return (
    <>
      <Seo />
      <Hero projects={projects.data} />
      <TechMarquee />

      {settings.stats?.length > 0 && (
        <section className="container-x py-16">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {settings.stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className="text-center">
                <p className="gradient-text text-4xl font-extrabold md:text-5xl"><Counter value={s.value} suffix={s.suffix} /></p>
                <p className="mt-2 text-sm text-muted">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="section container-x">
        <SectionHeading eyebrow="Nos services" title="Des solutions digitales" highlight="sur mesure"
          subtitle="Un éventail complet d'expertises pour faire croître votre entreprise à l'ère numérique." />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.loading
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-80" />)
            : services.data?.slice(0, 6).map((s, i) => <ServiceCard key={s.id} service={s} index={i} />)}
        </div>
        <div className="mt-12 text-center">
          <Link to="/services" className="btn-ghost">Tous nos services <ArrowRight className="size-4" /></Link>
        </div>
      </section>

      <section className="section relative overflow-hidden bg-surface/40">
        <div className="container-x">
          <SectionHeading eyebrow="Notre méthode" title="Un processus" highlight="clair et transparent"
            subtitle="Vous savez à chaque étape où en est votre projet." />
          <div className="relative grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent lg:block" />
            {PROCESS.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.12} className="relative text-center">
                <div className="relative mx-auto mb-6 grid size-16 place-items-center rounded-2xl border border-primary/30 bg-bg text-primary shadow-lg shadow-primary/10">
                  <Icon className="size-7" />
                  <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-gradient-to-br from-primary to-primary-2 text-xs font-bold text-white">{i + 1}</span>
                </div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-muted">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section container-x">
        <SectionHeading eyebrow="Réalisations" title="Des projets qui" highlight="font la différence"
          subtitle="Une sélection de produits numériques que nous avons conçus et développés." />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.loading
            ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-96" />)
            : projects.data?.slice(0, 6).map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
        </div>
        <div className="mt-12 text-center">
          <Link to="/realisations" className="btn-ghost">Voir tous les projets <ArrowRight className="size-4" /></Link>
        </div>
      </section>

      <section className="section bg-surface/40">
        <div className="container-x">
          <SectionHeading eyebrow="Pourquoi nous" title="Pourquoi choisir" highlight="Kedi Tech ?" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.08} className="h-full">
                <SpotlightCard className="h-full p-7">
                  <Icon className="mb-5 size-9 text-primary-2" />
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm text-muted">{text}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {testimonials.data?.length > 0 && (
        <section className="section container-x">
          <SectionHeading eyebrow="Témoignages" title="Ce que disent" highlight="nos clients" />
          <Testimonials items={testimonials.data} />
        </section>
      )}

      {faqs.data?.length > 0 && (
        <section className="section container-x">
          <SectionHeading eyebrow="FAQ" title="Questions" highlight="fréquentes" />
          <Faq items={faqs.data} />
        </section>
      )}

      <CtaBand />
    </>
  );
}

import { Flame, Github, Lightbulb, Linkedin, ShieldCheck, Users } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import {
  Img, Reveal, SectionHeading, Seo, Skeleton, SpotlightCard,
} from '../../components/ui';
import { CtaBand, PageHero } from '../../components/sections';
import { useSite } from '../../context/SiteContext';

const VALUES = [
  { icon: Flame, title: 'Passion', text: 'Nous aimons ce que nous faisons, et cela se voit dans chaque projet livré.' },
  { icon: ShieldCheck, title: 'Intégrité', text: 'Honnêteté, transparence et éthique dans toutes nos relations.' },
  { icon: Lightbulb, title: 'Innovation', text: 'Nous repoussons constamment les limites de ce qui est possible.' },
  { icon: Users, title: 'Collaboration', text: 'Votre réussite se construit avec vous, en véritable partenariat.' },
];

export default function About() {
  const { settings } = useSite();
  // Section équipe affichée uniquement si activée dans les réglages (anonymat par défaut)
  const showTeam = Boolean(settings.features?.showTeam);
  const { data: team, loading } = useApi('/api/public/team', { cacheable: true, enabled: showTeam });

  return (
    <>
      <Seo title="À propos" description="Kedi Tech : développeurs et designers passionnés basés en Guinée, au service de votre transformation numérique." />
      <PageHero eyebrow="À propos" title="Une équipe passionnée au service de" highlight="votre croissance"
        subtitle={`${settings.company.name} réunit développeurs, designers et chefs de projet dédiés à construire l'avenir du numérique en Afrique.`} />

      <section className="container-x pb-10">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <h2 className="text-3xl font-extrabold">Notre mission</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Rendre la technologie accessible et utile aux entreprises, institutions et entrepreneurs. Nous concevons des solutions
              numériques fiables, rapides et adaptées aux réalités locales — connexions mobiles, paiement Mobile Money, multilinguisme —
              tout en respectant les standards internationaux de qualité et de sécurité.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Chaque projet est une collaboration : nous écoutons, conseillons et livrons des produits qui créent une valeur mesurable.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-primary/30 to-accent/30 blur-2xl" />
              <img src="/images/tlc/deviceDisplays/all-devices-white.webp" alt="Réalisations Kedi Tech sur plusieurs écrans" loading="lazy" className="card relative w-full p-4" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section container-x">
        <SectionHeading eyebrow="Nos valeurs" title="Ce qui nous" highlight="guide" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08} className="h-full">
              <SpotlightCard className="h-full p-7 text-center">
                <span className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon className="size-7" /></span>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-muted">{text}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      {showTeam && team?.length > 0 && (
      <section className="section bg-surface/40">
        <div className="container-x">
          <SectionHeading eyebrow="L'équipe" title="Rencontrez" highlight="notre équipe"
            subtitle="Les personnes talentueuses derrière nos réalisations." />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-96" />)
              : team?.map((m, i) => (
                <Reveal key={m.id} delay={i * 0.1}>
                  <div className="card group overflow-hidden">
                    <div className="relative aspect-[4/4] overflow-hidden bg-surface-2">
                      <Img src={m.photo} alt={m.name} className="size-full object-cover object-top transition duration-700 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 flex gap-2 opacity-0 transition group-hover:opacity-100">
                        {m.linkedinUrl && <a href={m.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn de ${m.name}`} className="grid size-9 place-items-center rounded-full bg-white/90 text-slate-900"><Linkedin className="size-4" /></a>}
                        {m.githubUrl && <a href={m.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`GitHub de ${m.name}`} className="grid size-9 place-items-center rounded-full bg-white/90 text-slate-900"><Github className="size-4" /></a>}
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-bold">{m.name}</h3>
                      <p className="text-sm font-medium text-primary">{m.role}</p>
                      {m.bio && <p className="mt-3 text-sm text-muted">{m.bio}</p>}
                    </div>
                  </div>
                </Reveal>
              ))}
          </div>
        </div>
      </section>
      )}
      <CtaBand title="Envie de travailler avec nous ?" />
    </>
  );
}

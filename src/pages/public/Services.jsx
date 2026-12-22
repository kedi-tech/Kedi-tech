import { Layers } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { EmptyState, Seo, Skeleton } from '../../components/ui';
import { CtaBand, PageHero, ServiceCard } from '../../components/sections';

export default function Services() {
  const { data, loading } = useApi('/api/public/services', { cacheable: true });

  return (
    <>
      <Seo title="Nos services" description="Développement web, applications mobiles, SaaS, design UI/UX, intégration d'API et automatisation IA." />
      <PageHero eyebrow="Services" title="Tout ce qu'il faut pour" highlight="réussir en ligne"
        subtitle="De l'idée au lancement, nous vous accompagnons avec une expertise complète et des technologies modernes." />
      <section className="container-x pb-10">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-80" />)}</div>
        ) : data?.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.map((s, i) => <ServiceCard key={s.id} service={s} index={i} />)}
          </div>
        ) : (
          <EmptyState icon={Layers} title="Services bientôt disponibles" text="Revenez très vite ou contactez-nous directement." />
        )}
      </section>
      <CtaBand />
    </>
  );
}

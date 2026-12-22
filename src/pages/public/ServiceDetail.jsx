import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { getIcon } from '../../lib/constants';
import {
  Img, Reveal, Seo, Skeleton,
} from '../../components/ui';
import { CtaBand, PageHero, ServiceCard } from '../../components/sections';
import NotFound from './NotFound';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { data: service, loading, error } = useApi(`/api/public/services/${slug}`, { cacheable: true });
  const { data: all } = useApi('/api/public/services', { cacheable: true });

  if (error?.status === 404) return <NotFound />;
  if (loading || !service) return <div className="container-x space-y-6 py-24"><Skeleton className="h-16 w-2/3" /><Skeleton className="h-64" /></div>;

  const Icon = getIcon(service.icon);
  const others = all?.filter((s) => s.id !== service.id).slice(0, 3) ?? [];

  return (
    <>
      <Seo title={service.metaTitle || service.title} description={service.metaDescription || service.shortDescription} image={service.image} />
      <PageHero title={service.title} subtitle={service.shortDescription}>
        <div className="mx-auto mt-8 grid size-20 place-items-center rounded-3xl bg-gradient-to-br from-primary to-primary-2 text-white shadow-2xl shadow-primary/30">
          <Icon className="size-10" />
        </div>
      </PageHero>

      <section className="container-x grid gap-12 pb-16 lg:grid-cols-3">
        <Reveal className="lg:col-span-2">
          {service.image && <Img src={service.image} alt={service.title} className="mb-8 w-full rounded-2xl object-cover" />}
          <div className="prose-kt text-lg">
            {service.description.split(/\n{2,}/).map((para) => <p key={para.slice(0, 40)}>{para}</p>)}
          </div>
          {service.technologies?.length > 0 && (
            <>
              <h2 className="mb-4 mt-10 text-xl font-bold">Technologies utilisées</h2>
              <div className="flex flex-wrap gap-2">{service.technologies.map((t) => <span key={t} className="chip !text-sm">{t}</span>)}</div>
            </>
          )}
        </Reveal>

        <Reveal delay={0.15}>
          <aside className="card sticky top-28 p-7">
            <h2 className="text-lg font-bold">Ce qui est inclus</h2>
            <ul className="mt-5 space-y-3">
              {service.features?.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary/15 text-primary"><Check className="size-3" /></span>{f}</li>
              ))}
            </ul>
            {service.priceFrom != null && (
              <p className="mt-6 border-t border-line pt-6 text-sm text-muted">
                À partir de <span className="text-2xl font-extrabold text-fg">{service.priceFrom.toLocaleString('fr-FR')}</span> GNF
              </p>
            )}
            <Link to={`/contact?service=${encodeURIComponent(service.title)}`} className="btn-primary mt-6 w-full">
              Demander un devis <ArrowRight className="size-4" />
            </Link>
          </aside>
        </Reveal>
      </section>

      {others.length > 0 && (
        <section className="container-x py-10">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Autres services</h2>
            <Link to="/services" className="inline-flex items-center gap-1 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> Tous les services</Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">{others.map((s, i) => <ServiceCard key={s.id} service={s} index={i} />)}</div>
        </section>
      )}
      <CtaBand />
    </>
  );
}

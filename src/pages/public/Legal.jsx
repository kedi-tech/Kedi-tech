import { Seo } from '../../components/ui';
import { PageHero } from '../../components/sections';
import { useSite } from '../../context/SiteContext';

export default function Legal() {
  const { company } = useSite().settings;
  return (
    <>
      <Seo title="Mentions légales & confidentialité" />
      <PageHero title="Mentions légales &" highlight="confidentialité" />
      <section className="container-x max-w-3xl pb-16">
        <div className="card space-y-8 p-8 md:p-12">
          <div>
            <h2 className="text-xl font-bold">Éditeur du site</h2>
            <p className="mt-3 text-muted">{company.name} — {company.address}. Contact : {company.email}{company.phone ? ` — ${company.phone}` : ''}.</p>
          </div>
          <div>
            <h2 className="text-xl font-bold">Données personnelles</h2>
            <p className="mt-3 text-muted">
              Les informations transmises via le formulaire de contact (nom, email, téléphone, message) sont utilisées uniquement pour répondre à votre demande
              et ne sont jamais revendues. Vous pouvez demander leur consultation, rectification ou suppression en écrivant à {company.email}.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-bold">Statistiques de visite</h2>
            <p className="mt-3 text-muted">
              Ce site mesure son audience de façon anonyme, sans cookie publicitaire : aucune adresse IP n’est conservée et aucun profil n’est constitué.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-bold">Newsletter</h2>
            <p className="mt-3 text-muted">Chaque email contient un lien de désinscription immédiate.</p>
          </div>
        </div>
      </section>
    </>
  );
}

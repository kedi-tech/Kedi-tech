import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home } from 'lucide-react';
import { Seo } from '../../components/ui';

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[70vh] flex-col items-center justify-center text-center">
      <Seo title="Page introuvable" />
      <meta name="robots" content="noindex" />
      <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }} className="gradient-text text-[8rem] font-extrabold leading-none md:text-[12rem]">
        404
      </motion.p>
      <h1 className="mt-4 text-2xl font-bold">Cette page s’est perdue dans le cloud</h1>
      <p className="mt-3 max-w-md text-muted">La page que vous cherchez n’existe pas ou a été déplacée.</p>
      <Link to="/" className="btn-primary mt-8"><Home className="size-4" /> Retour à l’accueil</Link>
    </section>
  );
}

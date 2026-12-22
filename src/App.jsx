import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import PageLoader from './components/ui/PageLoader';
import Home from './pages/public/Home';

// Découpage du code : chaque page est chargée à la demande (site plus léger et plus rapide).
const Services = lazy(() => import('./pages/public/Services'));
const ServiceDetail = lazy(() => import('./pages/public/ServiceDetail'));
const Portfolio = lazy(() => import('./pages/public/Portfolio'));
const ProjectDetail = lazy(() => import('./pages/public/ProjectDetail'));
const About = lazy(() => import('./pages/public/About'));
const Contact = lazy(() => import('./pages/public/Contact'));
const Legal = lazy(() => import('./pages/public/Legal'));
const NotFound = lazy(() => import('./pages/public/NotFound'));

// Le back-office complet est isolé dans un chunk séparé, jamais chargé par les visiteurs.
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:slug" element={<ServiceDetail />} />
          <Route path="realisations" element={<Portfolio />} />
          <Route path="realisations/:slug" element={<ProjectDetail />} />
          <Route path="a-propos" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="mentions-legales" element={<Legal />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

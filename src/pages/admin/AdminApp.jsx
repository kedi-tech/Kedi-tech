import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import PageLoader from '../../components/ui/PageLoader';
import AdminLayout from '../../components/admin/AdminLayout';
import Login from './Login';

const Dashboard = lazy(() => import('./Dashboard'));
const Messages = lazy(() => import('./Messages'));
const MessageDetail = lazy(() => import('./MessageDetail'));
const ContentManager = lazy(() => import('./ContentManager'));
const Events = lazy(() => import('./Events'));
const Subscribers = lazy(() => import('./Subscribers'));
const Settings = lazy(() => import('./Settings'));
const Users = lazy(() => import('./Users'));
const AuditLogs = lazy(() => import('./AuditLogs'));
const Profile = lazy(() => import('./Profile'));

function RequireAuth({ children, role }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <PageLoader />;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/admin" replace />;
  return children;
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <meta name="robots" content="noindex, nofollow" />
      <title>Back-office | Kedi Tech</title>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
          <Route index element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
          <Route path="messages" element={<Messages />} />
          <Route path="messages/:id" element={<MessageDetail />} />
          <Route path="services" element={<ContentManager type="services" />} />
          <Route path="projects" element={<ContentManager type="projects" />} />
          <Route path="testimonials" element={<ContentManager type="testimonials" />} />
          <Route path="team" element={<ContentManager type="team" />} />
          <Route path="faqs" element={<ContentManager type="faqs" />} />
          <Route path="subscribers" element={<Subscribers />} />
          <Route path="profile" element={<Profile />} />
          <Route path="events" element={<RequireAuth role="ADMIN"><Events /></RequireAuth>} />
          <Route path="settings" element={<RequireAuth role="ADMIN"><Settings /></RequireAuth>} />
          <Route path="users" element={<RequireAuth role="ADMIN"><Users /></RequireAuth>} />
          <Route path="audit" element={<RequireAuth role="ADMIN"><AuditLogs /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

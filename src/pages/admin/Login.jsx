import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LogoMark } from '../../components/layout/Logo';
import { Spinner } from '../../components/ui';

export default function Login() {
  const { user, login, checking } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!checking && user) return <Navigate to={location.state?.from || '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (err) {
      setError(err.status === 400 ? 'Email ou mot de passe invalide.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <div className="bg-hex absolute inset-0" />
      <div className="animate-blob absolute -left-20 top-10 size-96 rounded-full bg-primary/25 blur-[120px]" />
      <div className="animate-blob absolute -right-20 bottom-10 size-96 rounded-full bg-accent/20 blur-[120px] [animation-delay:-5s]" />
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="card glass relative w-full max-w-md p-8 shadow-2xl md:p-10">
        <div className="mb-8 text-center">
          <LogoMark className="mx-auto size-14" />
          <h1 className="mt-4 text-2xl font-extrabold">Back-office Kedi Tech</h1>
          <p className="mt-1 text-sm text-muted">Connectez-vous pour gérer le site</p>
        </div>
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="password" className="label">Mot de passe</label>
            <div className="relative">
              <input id="password" type={show ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input pr-11" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label={show ? 'Masquer' : 'Afficher'}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400" role="alert">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full !py-3.5">
            {loading ? <Spinner /> : <LogIn className="size-4" />} Se connecter
          </button>
        </form>
        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted"><Lock className="size-3" /> Connexion sécurisée — accès réservé</p>
      </motion.div>
    </div>
  );
}

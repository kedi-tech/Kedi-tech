import { Link } from 'react-router-dom';

/** Logo vectoriel (léger, net à toutes les tailles) inspiré du globe hexagonal Kedi Tech. */
export function LogoMark({ className = 'size-9' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id="kt-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="var(--primary-2)" />
        </linearGradient>
      </defs>
      <path d="M20 2 35.6 11v18L20 38 4.4 29V11Z" fill="none" stroke="url(#kt-g)" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M20 10.5 27.8 15v9L20 28.5 12.2 24v-9Z" fill="url(#kt-g)" opacity="0.9" />
      <circle cx="20" cy="19.5" r="2.6" fill="var(--bg)" />
    </svg>
  );
}

export default function Logo({ to = '/', onClick }) {
  return (
    <Link to={to} onClick={onClick} className="group flex items-center gap-2.5" aria-label="Kedi Tech — accueil">
      <LogoMark className="size-9 transition-transform duration-500 group-hover:rotate-[60deg]" />
      <span className="text-lg font-extrabold tracking-tight">
        KEDI<span className="gradient-text">TECH</span>
      </span>
    </Link>
  );
}

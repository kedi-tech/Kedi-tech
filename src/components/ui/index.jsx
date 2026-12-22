import { useEffect, useRef, useState } from 'react';
import { motion, useInView, animate } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { mediaUrl } from '../../api/client';
import { useSite } from '../../context/SiteContext';

/** Balises SEO par page (React 19 les place automatiquement dans <head>). */
export function Seo({ title, description, image }) {
  const { settings } = useSite();
  const fullTitle = title ? `${title} | ${settings.company.name}` : settings.seo?.title || settings.company.name;
  const desc = description || settings.seo?.description;
  return (
    <>
      <title>{fullTitle}</title>
      {desc && <meta name="description" content={desc} />}
      <meta property="og:title" content={fullTitle} />
      {desc && <meta property="og:description" content={desc} />}
      {image && <meta property="og:image" content={mediaUrl(image)} />}
    </>
  );
}

/** Apparition animée au défilement. */
export function Reveal({ children, delay = 0, y = 24, className = '', as = 'div' }) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Component>
  );
}

export function SectionHeading({ eyebrow, title, highlight, subtitle, center = true }) {
  return (
    <Reveal className={`mb-14 max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <span className="chip mb-4 border-primary/30 text-primary-2">{eyebrow}</span>}
      <h2 className="text-3xl font-extrabold tracking-tight md:text-5xl">
        {title} {highlight && <span className="gradient-text">{highlight}</span>}
      </h2>
      {subtitle && <p className="mt-4 text-lg text-muted">{subtitle}</p>}
    </Reveal>
  );
}

/** Compteur animé lorsqu'il devient visible. */
export function Counter({ value, suffix = '', duration = 2 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    const controls = animate(0, value, { duration, ease: 'easeOut', onUpdate: (v) => setDisplay(Math.round(v)) });
    return () => controls.stop();
  }, [inView, value, duration]);
  return <span ref={ref}>{display.toLocaleString('fr-FR')}{suffix}</span>;
}

/** Image avec chargement différé et fondu. */
export function Img({ src, alt, className = '', eager = false, ...props }) {
  const [loaded, setLoaded] = useState(false);
  if (!src) return null;
  return (
    <img
      src={mediaUrl(src)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={`transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      {...props}
    />
  );
}

export function Spinner({ className = 'size-5' }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden />;
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-2xl bg-surface-2 ${className}`} />;
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      {Icon && <Icon className="mb-4 size-10 text-muted" />}
      <h3 className="text-lg font-semibold">{title}</h3>
      {text && <p className="mt-1 max-w-md text-sm text-muted">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Carte avec halo lumineux qui suit la souris. */
export function SpotlightCard({ children, className = '' }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--x', `${e.clientX - rect.left}px`);
    ref.current.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={`card group relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--x) var(--y), color-mix(in srgb, var(--primary) 14%, transparent), transparent 45%)' }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';

/**
 * Animations événementielles sur <canvas> (neige, feux d'artifice, confettis, chauves-souris…).
 * - une seule boucle requestAnimationFrame, mise en pause quand l'onglet est masqué
 * - désactivées si l'utilisateur préfère réduire les animations
 * - le visiteur peut les couper (mémorisé pour la session)
 * - `contained` : rendu dans un conteneur (aperçu du back-office) au lieu de plein écran
 */

const rand = (min, max) => Math.random() * (max - min) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const CONFETTI_COLORS = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#06b6d4', '#facc15'];

function drawHeart(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 30, size / 30);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(0, 5, -5, -4, -13, -4);
  ctx.bezierCurveTo(-25, -4, -25, 11, -25, 11);
  ctx.bezierCurveTo(-25, 18, -17, 26, 0, 35);
  ctx.bezierCurveTo(17, 26, 25, 18, 25, 11);
  ctx.bezierCurveTo(25, 11, 25, -4, 13, -4);
  ctx.bezierCurveTo(5, -4, 0, 5, 0, 8);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawStar(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.shadowColor = '#fde68a';
  ctx.shadowBlur = 8;
  ctx.fill();
  ctx.restore();
}

/** Fabrique de particules par effet : { create(w, h, initial), update(p, w, h, dt), draw(ctx, p) } */
function getSystem(effect, colors) {
  const palette = colors.filter(Boolean).length ? [...colors.filter(Boolean), ...CONFETTI_COLORS.slice(0, 3)] : CONFETTI_COLORS;

  switch (effect) {
    case 'SNOW':
      return {
        density: 1,
        create: (w, h, initial) => ({ x: rand(0, w), y: initial ? rand(0, h) : -10, r: rand(1, 4), vy: rand(20, 60), sway: rand(0, Math.PI * 2), o: rand(0.4, 0.95) }),
        update: (p, w, h, dt, t) => { p.y += p.vy * dt; p.x += Math.sin(t / 1000 + p.sway) * 0.4; return p.y < h + 10; },
        draw: (ctx, p) => { ctx.globalAlpha = p.o; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); },
      };
    case 'CONFETTI':
      return {
        density: 0.7,
        create: (w, h, initial) => ({ x: rand(0, w), y: initial ? rand(-h, 0) : -20, w: rand(6, 11), h: rand(3, 7), vy: rand(60, 140), vx: rand(-30, 30), rot: rand(0, Math.PI), vr: rand(-4, 4), c: pick(palette) }),
        update: (p, w, h, dt) => { p.y += p.vy * dt; p.x += p.vx * dt; p.rot += p.vr * dt; return p.y < h + 20; },
        draw: (ctx, p) => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.rot * 2)); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); },
      };
    case 'HEARTS':
      return {
        density: 0.35,
        create: (w, h, initial) => ({ x: rand(0, w), y: initial ? rand(0, h) : h + 20, s: rand(10, 24), vy: rand(30, 70), sway: rand(0, 6), o: rand(0.35, 0.8), c: pick(colors.filter(Boolean).length ? colors.filter(Boolean) : ['#ec4899', '#f43f5e']) }),
        update: (p, w, h, dt, t) => { p.y -= p.vy * dt; p.x += Math.sin(t / 700 + p.sway) * 0.6; return p.y > -40; },
        draw: (ctx, p) => { ctx.globalAlpha = p.o; drawHeart(ctx, p.x, p.y, p.s, p.c); },
      };
    case 'STARS':
      return {
        density: 0.5,
        create: (w, h) => ({ x: rand(0, w), y: rand(0, h), r: rand(1.5, 4), phase: rand(0, Math.PI * 2), life: rand(4, 10) }),
        update: (p, w, h, dt) => { p.life -= dt; p.phase += dt * 2; return p.life > 0; },
        draw: (ctx, p) => drawStar(ctx, p.x, p.y, p.r, Math.max(0, Math.min(1, p.life)) * (0.5 + Math.sin(p.phase) * 0.5)),
      };
    case 'LEAVES':
      return {
        density: 0.35,
        create: (w, h, initial) => ({ x: rand(0, w), y: initial ? rand(0, h) : -20, s: rand(6, 12), vy: rand(30, 70), rot: rand(0, 6), vr: rand(-2, 2), sway: rand(0, 6), c: pick(['#ea580c', '#d97706', '#b45309', '#dc2626', '#ca8a04']) }),
        update: (p, w, h, dt, t) => { p.y += p.vy * dt; p.x += Math.sin(t / 900 + p.sway) * 1.1; p.rot += p.vr * dt; return p.y < h + 20; },
        draw: (ctx, p) => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s / 2.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); },
      };
    case 'BALLOONS':
      return {
        density: 0.15,
        create: (w, h, initial) => ({ x: rand(0, w), y: initial ? rand(h / 2, h) : h + 60, r: rand(14, 24), vy: rand(40, 80), sway: rand(0, 6), c: pick(palette) }),
        update: (p, w, h, dt, t) => { p.y -= p.vy * dt; p.x += Math.sin(t / 1000 + p.sway) * 0.5; return p.y > -80; },
        draw: (ctx, p) => {
          ctx.globalAlpha = 0.85;
          ctx.strokeStyle = 'rgba(148,163,184,.6)';
          ctx.beginPath(); ctx.moveTo(p.x, p.y + p.r * 1.2); ctx.quadraticCurveTo(p.x + 6, p.y + p.r * 2, p.x, p.y + p.r * 3); ctx.stroke();
          ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 1.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(p.x - p.r / 3, p.y - p.r / 3, p.r / 5, p.r / 3, -0.5, 0, Math.PI * 2); ctx.fill();
        },
      };
    case 'BATS':
      return {
        density: 0.12,
        create: (w, h) => {
          const fromLeft = Math.random() > 0.5;
          return { x: fromLeft ? -40 : w + 40, y: rand(40, h * 0.7), vx: (fromLeft ? 1 : -1) * rand(60, 140), s: rand(18, 34), phase: rand(0, 6), glyph: Math.random() > 0.85 ? '🎃' : '🦇' };
        },
        update: (p, w, h, dt, t) => { p.x += p.vx * dt; p.y += Math.sin(t / 300 + p.phase) * 0.8; return p.x > -60 && p.x < w + 60; },
        draw: (ctx, p) => { ctx.globalAlpha = 0.9; ctx.font = `${p.s}px serif`; ctx.textAlign = 'center'; ctx.fillText(p.glyph, p.x, p.y); },
      };
    case 'FIREWORKS':
    default:
      return null; // géré à part (fusées + explosions)
  }
}

export default function SeasonalEffects({ effect, intensity = 50, colors = [], contained = false }) {
  const canvasRef = useRef(null);
  const [disabled, setDisabled] = useState(() => {
    if (contained) return false;
    try { return sessionStorage.getItem('kt-effects-off') === '1'; } catch { return false; }
  });
  const colorsKey = colors.join(',');

  useEffect(() => {
    if (disabled || effect === 'NONE') return undefined;
    if (!contained && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = contained ? canvas.parentElement.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = colors.filter(Boolean).length ? [...colors.filter(Boolean), '#ffffff', '#fde047'] : CONFETTI_COLORS;
    const mobileFactor = w < 640 ? 0.5 : 1;
    const system = getSystem(effect, colors);
    const target = Math.round(((intensity / 100) * 160) * (system?.density ?? 1) * mobileFactor) + 4;
    let particles = system ? Array.from({ length: target }, () => system.create(w, h, true)) : [];

    // Feux d'artifice : fusées qui explosent en étincelles soumises à la gravité
    let rockets = [];
    let sparks = [];
    let nextLaunch = 0;
    const launchEvery = 1600 - intensity * 12; // ms

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);

      if (system) {
        particles = particles.filter((p) => system.update(p, w, h, dt, now));
        while (particles.length < target) particles.push(system.create(w, h, false));
        for (const p of particles) system.draw(ctx, p);
        ctx.globalAlpha = 1;
      } else {
        if (now > nextLaunch) {
          rockets.push({ x: rand(w * 0.15, w * 0.85), y: h, vy: -rand(h * 0.7, h * 1.05), c: pick(palette), target: rand(h * 0.12, h * 0.45) });
          nextLaunch = now + rand(launchEvery * 0.5, launchEvery);
        }
        rockets = rockets.filter((r) => {
          r.y += r.vy * dt;
          ctx.globalAlpha = 1; ctx.fillStyle = r.c; ctx.fillRect(r.x - 1, r.y, 2, 8);
          if (r.y <= r.target) {
            const n = Math.round(40 + intensity / 2);
            for (let i = 0; i < n; i += 1) {
              const a = (Math.PI * 2 * i) / n;
              const s = rand(60, 200);
              sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: Math.random() > 0.3 ? r.c : pick(palette) });
            }
            return false;
          }
          return true;
        });
        sparks = sparks.filter((s) => {
          s.vy += 90 * dt; s.vx *= 0.985; s.vy *= 0.985;
          s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 0.7;
          ctx.globalAlpha = Math.max(0, s.life); ctx.fillStyle = s.c;
          ctx.beginPath(); ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2); ctx.fill();
          return s.life > 0;
        });
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effect, intensity, colorsKey, disabled, contained]);

  const toggle = () => {
    setDisabled((d) => {
      try { sessionStorage.setItem('kt-effects-off', d ? '0' : '1'); } catch { /* ignore */ }
      return !d;
    });
  };

  return (
    <>
      {!disabled && (
        <canvas ref={canvasRef} aria-hidden className={`pointer-events-none ${contained ? 'absolute' : 'fixed'} inset-0 z-[45]`} />
      )}
      {!contained && (
        <button
          type="button"
          onClick={toggle}
          className="glass fixed bottom-5 left-5 z-40 grid size-11 place-items-center rounded-full border border-line text-muted shadow-lg transition hover:text-fg"
          aria-label={disabled ? 'Activer les animations festives' : 'Désactiver les animations festives'}
          title={disabled ? 'Activer les animations festives' : 'Désactiver les animations festives'}
        >
          {disabled ? <Sparkles className="size-5" /> : <X className="size-5" />}
        </button>
      )}
    </>
  );
}

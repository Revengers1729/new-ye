import { useEffect, useRef } from 'react';

interface HeartEventDetail {
  type: 'burst' | 'shower' | 'fireworks';
  x?: number;
  y?: number;
  count?: number;
}

const HEART_EVENT_NAME = 'keepsake-heart-fx';

/** Emit a burst of hearts & sparkles at specific viewport coordinates */
export function triggerHeartBurst(x: number, y: number, count = 16) {
  window.dispatchEvent(
    new CustomEvent<HeartEventDetail>(HEART_EVENT_NAME, {
      detail: { type: 'burst', x, y, count },
    }),
  );
}

/** Emit a lush shower of floating hearts from across the screen */
export function triggerHeartShower(count = 42) {
  window.dispatchEvent(
    new CustomEvent<HeartEventDetail>(HEART_EVENT_NAME, {
      detail: { type: 'shower', count },
    }),
  );
}

/** Emit celebratory New Year fireworks mixed with glowing hearts */
export function triggerFireworks() {
  window.dispatchEvent(
    new CustomEvent<HeartEventDetail>(HEART_EVENT_NAME, {
      detail: { type: 'fireworks' },
    }),
  );
}

interface Particle {
  kind: 'ambient-heart' | 'burst-heart' | 'spark' | 'bokeh';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  maxAlpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  color: string;
  outline?: boolean;
}

const HEART_PALETTE = ['#e86f86', '#f29cb0', '#f4728c', '#e8c88c', '#f7b7c4', '#d85c77'];
const SPARK_PALETTE = ['#f5d9a1', '#f7b7c4', '#ffffff', '#e8c88c', '#e86f86'];

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number,
  outline = false,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  const s = size * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.65);
  ctx.bezierCurveTo(-s * 1.45, -s * 0.25, -s * 1.05, -s * 1.45, 0, -s * 0.55);
  ctx.bezierCurveTo(s * 1.05, -s * 1.45, s * 1.45, -s * 0.25, 0, s * 0.65);
  ctx.closePath();

  if (outline) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.1, size * 0.08);
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

export function HeartCanvas({ celebratory }: { celebratory?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];

    const createAmbientHeart = (randomY = false): Particle => {
      const isLarge = Math.random() > 0.78;
      const size = isLarge ? 16 + Math.random() * 14 : 7 + Math.random() * 10;
      return {
        kind: 'ambient-heart',
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 24 + Math.random() * 80,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.32 + Math.random() * 0.62),
        size,
        alpha: 0,
        maxAlpha: isLarge ? 0.14 + Math.random() * 0.14 : 0.2 + Math.random() * 0.28,
        life: 0,
        maxLife: 1,
        rotation: (Math.random() - 0.5) * 0.55,
        vRot: (Math.random() - 0.5) * 0.008,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.015,
        swayAmp: 0.28 + Math.random() * 0.55,
        color: HEART_PALETTE[Math.floor(Math.random() * HEART_PALETTE.length)],
        outline: Math.random() > 0.72,
      };
    };

    const createBokeh = (randomY = false): Particle => ({
      kind: 'bokeh',
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 20,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(0.12 + Math.random() * 0.28),
      size: 2 + Math.random() * 3.5,
      alpha: 0,
      maxAlpha: 0.2 + Math.random() * 0.35,
      life: 0,
      maxLife: 1,
      rotation: 0,
      vRot: 0,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.01,
      swayAmp: 0.2,
      color: Math.random() > 0.45 ? '#e8c88c' : '#f59eae',
    });

    // Seed generous floating hearts & warm sparkles across the canvas
    const ambientHeartCount = prefersReduced ? 12 : width < 640 ? 22 : 34;
    const bokehCount = prefersReduced ? 8 : width < 640 ? 18 : 30;
    for (let i = 0; i < ambientHeartCount; i++) particles.push(createAmbientHeart(true));
    for (let i = 0; i < bokehCount; i++) particles.push(createBokeh(true));

    const spawnBurst = (cx: number, cy: number, count = 16) => {
      const actualCount = prefersReduced ? Math.min(6, count) : count;
      for (let i = 0; i < actualCount; i++) {
        const angle = (Math.PI * 2 * i) / actualCount + (Math.random() - 0.5) * 0.55;
        const speed = 1.6 + Math.random() * 4.4;
        const isSpark = i % 3 === 0;
        if (isSpark) {
          particles.push({
            kind: 'spark',
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed * 1.15,
            vy: Math.sin(angle) * speed * 1.15 - 0.8,
            size: 1.8 + Math.random() * 2.6,
            alpha: 1,
            maxAlpha: 1,
            life: 0,
            maxLife: 45 + Math.random() * 35,
            rotation: 0,
            vRot: 0,
            swayPhase: 0,
            swaySpeed: 0,
            swayAmp: 0,
            color: SPARK_PALETTE[Math.floor(Math.random() * SPARK_PALETTE.length)],
          });
        } else {
          particles.push({
            kind: 'burst-heart',
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.6,
            size: 9 + Math.random() * 14,
            alpha: 1,
            maxAlpha: 0.95,
            life: 0,
            maxLife: 65 + Math.random() * 45,
            rotation: (Math.random() - 0.5) * 0.8,
            vRot: (Math.random() - 0.5) * 0.05,
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: 0.04,
            swayAmp: 0.2,
            color: HEART_PALETTE[Math.floor(Math.random() * HEART_PALETTE.length)],
            outline: Math.random() > 0.78,
          });
        }
      }
    };

    const spawnShower = (count = 42) => {
      const actualCount = prefersReduced ? 12 : count;
      for (let i = 0; i < actualCount; i++) {
        const startX = Math.random() * width;
        const startY = height * (0.65 + Math.random() * 0.45);
        particles.push({
          kind: 'burst-heart',
          x: startX,
          y: startY,
          vx: (Math.random() - 0.5) * 2.4,
          vy: -(3.6 + Math.random() * 5.2),
          size: 11 + Math.random() * 18,
          alpha: 0.95,
          maxAlpha: 0.95,
          life: 0,
          maxLife: 110 + Math.random() * 75,
          rotation: (Math.random() - 0.5) * 0.7,
          vRot: (Math.random() - 0.5) * 0.045,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.05,
          swayAmp: 0.5,
          color: HEART_PALETTE[Math.floor(Math.random() * HEART_PALETTE.length)],
          outline: Math.random() > 0.8,
        });
      }
    };

    const spawnFireworkBurst = () => {
      const centers = [
        { x: width * (0.2 + Math.random() * 0.6), y: height * (0.16 + Math.random() * 0.32) },
        { x: width * (0.18 + Math.random() * 0.64), y: height * (0.2 + Math.random() * 0.34) },
      ];
      centers.forEach((center, idx) => {
        window.setTimeout(() => {
          spawnBurst(center.x, center.y, 26);
          for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 * i) / 20 + Math.random() * 0.2;
            const speed = 2.4 + Math.random() * 3.8;
            particles.push({
              kind: 'spark',
              x: center.x,
              y: center.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              size: 2.2 + Math.random() * 2.5,
              alpha: 1,
              maxAlpha: 1,
              life: 0,
              maxLife: 58 + Math.random() * 36,
              rotation: 0,
              vRot: 0,
              swayPhase: 0,
              swaySpeed: 0,
              swayAmp: 0,
              color: idx % 2 === 0 ? '#f5d9a1' : '#f7b7c4',
            });
          }
        }, idx * 240);
      });
    };

    const handleFxEvent = (e: Event) => {
      const detail = (e as CustomEvent<HeartEventDetail>).detail;
      if (!detail) return;
      if (detail.type === 'burst') {
        spawnBurst(detail.x ?? width / 2, detail.y ?? height / 2, detail.count ?? 16);
      } else if (detail.type === 'shower') {
        spawnShower(detail.count ?? 42);
      } else if (detail.type === 'fireworks') {
        spawnFireworkBurst();
        spawnShower(32);
      }
    };

    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea, video, button, a')) {
        // Still allow a subtle micro-burst on buttons/links for joyful feel
        if (target.closest('button')) {
          spawnBurst(e.clientX, e.clientY, 10);
        }
        return;
      }
      spawnBurst(e.clientX, e.clientY, 14);
    };

    window.addEventListener(HEART_EVENT_NAME, handleFxEvent);
    window.addEventListener('click', handleGlobalClick);

    let fireworkInterval: number | undefined;
    if (celebratory && !prefersReduced) {
      spawnFireworkBurst();
      fireworkInterval = window.setInterval(spawnFireworkBurst, 3200);
    }

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        if (p.kind === 'ambient-heart') {
          p.swayPhase += p.swaySpeed;
          p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
          p.y += p.vy;
          p.rotation += p.vRot;

          // Fade in near bottom and fade out near top
          const progress = 1 - p.y / height;
          if (progress < 0.12) {
            p.alpha = p.maxAlpha * Math.max(0, progress / 0.12);
          } else if (progress > 0.85) {
            p.alpha = p.maxAlpha * Math.max(0, (1 - progress) / 0.15);
          } else {
            p.alpha = p.maxAlpha;
          }

          if (p.y < -40 || p.x < -40 || p.x > width + 40) {
            particles[i] = createAmbientHeart(false);
          } else {
            drawHeart(ctx, p.x, p.y, p.size, p.rotation, p.color, p.alpha, p.outline);
          }
          continue;
        }

        if (p.kind === 'bokeh') {
          p.swayPhase += p.swaySpeed;
          p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
          p.y += p.vy;
          const twinkle = 0.65 + Math.sin(p.swayPhase * 2.2) * 0.35;
          p.alpha = p.maxAlpha * twinkle;

          if (p.y < -20) {
            particles[i] = createBokeh(false);
          } else {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          continue;
        }

        // Transient burst particles
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const t = p.life / p.maxLife;
        p.alpha = p.maxAlpha * (1 - t * t);
        p.x += p.vx;
        p.y += p.vy;

        if (p.kind === 'burst-heart') {
          p.vy += 0.042; // delicate floaty gravity
          p.vx *= 0.985;
          p.swayPhase += p.swaySpeed;
          p.x += Math.sin(p.swayPhase) * p.swayAmp;
          p.rotation += p.vRot;
          drawHeart(ctx, p.x, p.y, p.size * (0.9 + t * 0.25), p.rotation, p.color, p.alpha, p.outline);
        } else {
          p.vy += 0.055;
          p.vx *= 0.97;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (fireworkInterval) window.clearInterval(fireworkInterval);
      window.removeEventListener('resize', resize);
      window.removeEventListener(HEART_EVENT_NAME, handleFxEvent);
      window.removeEventListener('click', handleGlobalClick);
    };
  }, [celebratory]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}

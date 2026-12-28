import { useEffect, useRef } from 'react';

interface AnimatedBackgroundProps {
  isDark: boolean;
}

interface ParticleNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  hue: 'blue' | 'indigo' | 'cyan' | 'violet';
}

interface ShootingStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  life: number;
  maxLife: number;
  hue: 'cyan' | 'blue' | 'violet';
}

export function AnimatedBackground({ isDark }: AnimatedBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let nodes: ParticleNode[] = [];
    let streaks: ShootingStreak[] = [];
    let time = 0;
    let streakTimer = 0;

    const createNodes = () => {
      const isMobile = width < 640;
      const count = isMobile ? 28 : Math.min(64, Math.floor((width * height) / 24000));
      const hues: ParticleNode['hue'][] = ['blue', 'indigo', 'cyan', 'violet'];
      nodes = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        radius: 1.4 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        hue: hues[idx % hues.length],
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
    };

    const getHueRgb = (hue: ParticleNode['hue']) => {
      if (isDark) {
        if (hue === 'cyan') return '56, 189, 248';
        if (hue === 'indigo') return '129, 140, 248';
        if (hue === 'violet') return '192, 132, 252';
        return '96, 165, 250';
      }
      if (hue === 'cyan') return '14, 165, 233';
      if (hue === 'indigo') return '99, 102, 241';
      if (hue === 'violet') return '168, 85, 247';
      return '37, 99, 235';
    };

    const drawFlowingWaves = () => {
      const waves = [
        {
          amp: width < 640 ? 28 : 48,
          freq: 0.0022,
          speed: 0.45,
          yRatio: 0.34,
          color: isDark ? 'rgba(56, 189, 248, 0.09)' : 'rgba(56, 189, 248, 0.11)',
          lineWidth: 2,
        },
        {
          amp: width < 640 ? 34 : 58,
          freq: 0.0017,
          speed: -0.35,
          yRatio: 0.56,
          color: isDark ? 'rgba(129, 140, 248, 0.09)' : 'rgba(99, 102, 241, 0.09)',
          lineWidth: 2.2,
        },
        {
          amp: width < 640 ? 24 : 42,
          freq: 0.0028,
          speed: 0.55,
          yRatio: 0.74,
          color: isDark ? 'rgba(192, 132, 252, 0.08)' : 'rgba(168, 85, 247, 0.08)',
          lineWidth: 1.6,
        },
      ];

      waves.forEach((wave, idx) => {
        ctx.beginPath();
        const baseY = height * wave.yRatio;
        for (let x = 0; x <= width + 24; x += 24) {
          const y =
            baseY +
            Math.sin(x * wave.freq + time * wave.speed + idx * 1.4) * wave.amp +
            Math.cos(x * wave.freq * 0.6 - time * wave.speed * 0.7) * (wave.amp * 0.45);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = wave.lineWidth;
        ctx.stroke();
      });
    };

    const spawnStreak = () => {
      const hues: ShootingStreak['hue'][] = ['cyan', 'blue', 'violet'];
      streaks.push({
        x: Math.random() * width * 0.75,
        y: Math.random() * height * 0.45,
        len: 90 + Math.random() * 110,
        speed: 7 + Math.random() * 5,
        life: 0,
        maxLife: 48 + Math.random() * 28,
        hue: hues[Math.floor(Math.random() * hues.length)],
      });
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.016;

      // Flowing silky aurora wave lines (no boxes or grid squares)
      drawFlowingWaves();

      const linkDist = width < 640 ? 115 : 160;
      const pointer = pointerRef.current;

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];

        if (!prefersReducedMotion) {
          node.x += node.vx;
          node.y += node.vy;

          if (node.x < 0 || node.x > width) node.vx *= -1;
          if (node.y < 0 || node.y > height) node.vy *= -1;

          // Interactive cursor pull on desktop
          if (pointer.active) {
            const dx = pointer.x - node.x;
            const dy = pointer.y - node.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 18 && dist < 210) {
              node.x += (dx / dist) * 0.45;
              node.y += (dy / dist) * 0.45;
            }
          }
        }

        const rgb = getHueRgb(node.hue);

        // Draw luminous constellation lines
        for (let j = i + 1; j < nodes.length; j += 1) {
          const other = nodes[j];
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * (isDark ? 0.24 : 0.16);
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.95;
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        }

        // Draw connection lines to cursor
        if (pointer.active) {
          const pdx = pointer.x - node.x;
          const pdy = pointer.y - node.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist < 190) {
            const alpha = (1 - pdist / 190) * (isDark ? 0.34 : 0.24);
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Pulsing soft halo around each glowing orb particle
        const pulse = 0.72 + Math.sin(time * 2.1 + node.phase) * 0.28;
        const glowRadius = node.radius * (2.8 + pulse * 1.4);
        const halo = ctx.createRadialGradient(
          node.x,
          node.y,
          0,
          node.x,
          node.y,
          glowRadius
        );
        halo.addColorStop(0, `rgba(${rgb}, ${(isDark ? 0.75 : 0.48) * pulse})`);
        halo.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.beginPath();
        ctx.fillStyle = halo;
        ctx.arc(node.x, node.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp core star dot
        ctx.beginPath();
        ctx.fillStyle = `rgba(${rgb}, ${isDark ? 0.92 : 0.68})`;
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle diagonal shooting light streaks
      if (!prefersReducedMotion) {
        streakTimer += 1;
        if (streakTimer > 150) {
          streakTimer = 0;
          if (streaks.length < 2) spawnStreak();
        }

        streaks = streaks.filter((s) => s.life < s.maxLife);
        streaks.forEach((s) => {
          s.x += s.speed;
          s.y += s.speed * 0.48;
          s.life += 1;
          const progress = s.life / s.maxLife;
          const fade = Math.sin(progress * Math.PI);
          const rgb = getHueRgb(s.hue);
          const tailX = s.x - s.len;
          const tailY = s.y - s.len * 0.48;

          const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
          grad.addColorStop(0, `rgba(${rgb}, 0)`);
          grad.addColorStop(1, `rgba(${rgb}, ${(fade * (isDark ? 0.68 : 0.45)).toFixed(3)})`);

          ctx.beginPath();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        });

        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    resize();
    drawFrame();

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [isDark]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Drifting luminous aurora gradient orbs (no square box grid) */}
      <div className="aurora-orb-a absolute -top-24 -left-24 h-[360px] w-[360px] rounded-full bg-gradient-to-br from-[#3B82F6]/30 via-[#38BDF8]/18 to-transparent blur-3xl sm:h-[580px] sm:w-[580px] dark:from-[#2563EB]/32 dark:via-[#38BDF8]/16 dark:to-transparent" />
      <div className="aurora-orb-b absolute top-[18%] -right-28 h-[340px] w-[340px] rounded-full bg-gradient-to-tl from-[#818CF8]/26 via-[#C084FC]/16 to-transparent blur-3xl sm:h-[540px] sm:w-[540px] dark:from-[#6366F1]/28 dark:via-[#A855F7]/16 dark:to-transparent" />
      <div className="aurora-orb-c absolute -bottom-24 left-[18%] h-[320px] w-[320px] rounded-full bg-gradient-to-tr from-[#06B6D4]/24 via-[#2DD4BF]/14 to-transparent blur-3xl sm:h-[500px] sm:w-[500px] dark:from-[#0EA5E9]/22 dark:via-[#14B8A6]/14 dark:to-transparent" />
      <div className="aurora-orb-d absolute bottom-[22%] right-[12%] h-[260px] w-[260px] rounded-full bg-gradient-to-bl from-[#F472B6]/18 via-[#818CF8]/14 to-transparent blur-3xl sm:h-[420px] sm:w-[420px] dark:from-[#EC4899]/16 dark:via-[#6366F1]/14 dark:to-transparent" />

      {/* Live flowing waves, glowing particles, cursor constellation & shooting streaks */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

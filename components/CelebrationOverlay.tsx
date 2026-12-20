"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  spin: number;
  life: number;
  maxLife: number;
  color: string;
  shape: "star" | "dot" | "ribbon";
}

const COLORS = [
  "#f2d492",
  "#e8b45a",
  "#fdf3d8",
  "#f9a8d4",
  "#6ee7b7",
  "#7dd3fc",
  "#fca5a5",
];

function starPath(context: CanvasRenderingContext2D, size: number) {
  context.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? size : size * 0.45;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  }
  context.closePath();
}

export default function CelebrationOverlay({ burstKey }: { burstKey: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!burstKey) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles: Particle[] = [];
    const originX = width * 0.5;
    const originY = height * 0.58;

    for (let i = 0; i < 150; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
      const speed = 140 + Math.random() * 380;
      const maxLife = 1.1 + Math.random() * 0.9;
      particles.push({
        x: originX + (Math.random() - 0.5) * width * 0.22,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 10,
        life: maxLife,
        maxLife,
        color: COLORS[i % COLORS.length] ?? COLORS[0],
        shape: i % 5 === 0 ? "star" : i % 3 === 0 ? "ribbon" : "dot",
      });
    }

    let frame = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      context.clearRect(0, 0, width, height);

      let alive = 0;
      for (const particle of particles) {
        if (particle.life <= 0) continue;
        alive += 1;
        particle.life -= dt;
        particle.vy += 260 * dt;
        particle.vx *= 1 - 0.6 * dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.rotation += particle.spin * dt;

        const alpha = Math.max(
          0,
          Math.min(1, particle.life / particle.maxLife),
        );
        context.save();
        context.globalAlpha = alpha;
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.fillStyle = particle.color;
        context.shadowColor = particle.color;
        context.shadowBlur = 6;

        if (particle.shape === "star") {
          starPath(context, particle.size);
          context.fill();
        } else if (particle.shape === "ribbon") {
          context.fillRect(
            -particle.size * 0.4,
            -particle.size * 1.2,
            particle.size * 0.8,
            particle.size * 2.4,
          );
        } else {
          context.beginPath();
          context.arc(0, 0, particle.size * 0.45, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      }

      if (alive > 0) {
        frame = requestAnimationFrame(draw);
      } else {
        context.clearRect(0, 0, width, height);
      }
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[120] h-full w-full"
    />
  );
}

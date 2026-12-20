"use client";

import { useEffect, useRef } from "react";
import { ORNAMENT_IDS, ORNAMENT_MAP, type OrnamentId } from "@/lib/ornaments";
import type { Wish } from "@/types";

interface TreeCanvasProps {
  wishes: Wish[];
  onSelect: (wish: Wish) => void;
  focusWishId?: number | null;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  size: number;
  color: number;
  phase: number;
  speed: number;
}

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  phase: number;
  layer: 0 | 1;
  alpha: number;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
}

interface Bokeh {
  x: number;
  y: number;
  radius: number;
  color: number;
  phase: number;
  speed: number;
}

interface OrnamentItem {
  wish: Wish;
  x: number;
  y: number;
  z: number;
  isCard: boolean;
  sprite: HTMLCanvasElement | null;
  tilt: number;
  phase: number;
}

interface Hit {
  x: number;
  y: number;
  radius: number;
  wish: Wish;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

interface Flurry {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  phase: number;
}

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const TREE_TOP = -1.55;
const TREE_BOTTOM = 0.98;
const TREE_HEIGHT = TREE_BOTTOM - TREE_TOP;
const TREE_CENTER_Y = (TREE_TOP + TREE_BOTTOM) / 2;
const CAMERA_DISTANCE = 3.6;
const MAX_CARDS = 32;

function treeRadius(t: number): number {
  const base = 0.07 + 0.78 * Math.pow(t, 0.92);
  const tier = 0.035 * Math.sin(t * Math.PI * 6);
  return base + tier * (1 - t * 0.35);
}

function positionForWish(id: number, isCard: boolean) {
  if (isCard) {
    const t = 0.16 + 0.68 * ((id * 0.7548776662466927) % 1);
    const angle = id * 1.7 + 0.4;
    const radius = treeRadius(t) * 1.02 + 0.09;
    return {
      x: Math.cos(angle) * radius,
      y: TREE_TOP + t * TREE_HEIGHT,
      z: Math.sin(angle) * radius,
    };
  }

  const t = 0.1 + 0.82 * ((id * 0.6180339887498949) % 1);
  const angle = id * GOLDEN_ANGLE + 0.8;
  const radius = treeRadius(t) * (1 + ((id * 0.13) % 1) * 0.08) + 0.02;
  return {
    x: Math.cos(angle) * radius,
    y: TREE_TOP + t * TREE_HEIGHT,
    z: Math.sin(angle) * radius,
  };
}

function roundRectPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function starPath(
  context: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  points: number,
  outerRadius: number,
  innerRadius: number,
) {
  context.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  }
  context.closePath();
}

function heartPath(
  context: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
) {
  context.beginPath();
  context.moveTo(cx, cy + size * 0.85);
  context.bezierCurveTo(
    cx - size * 1.1,
    cy + size * 0.1,
    cx - size * 0.95,
    cy - size * 0.85,
    cx - size * 0.3,
    cy - size * 0.85,
  );
  context.bezierCurveTo(
    cx - size * 0.05,
    cy - size * 0.85,
    cx,
    cy - size * 0.55,
    cx,
    cy - size * 0.45,
  );
  context.bezierCurveTo(
    cx,
    cy - size * 0.55,
    cx + size * 0.05,
    cy - size * 0.85,
    cx + size * 0.3,
    cy - size * 0.85,
  );
  context.bezierCurveTo(
    cx + size * 0.95,
    cy - size * 0.85,
    cx + size * 1.1,
    cy + size * 0.1,
    cx,
    cy + size * 0.85,
  );
  context.closePath();
}

function makeGlowSprite(inner: string, outer: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255, 255, 255, 0.75)");
  gradient.addColorStop(0.16, inner);
  gradient.addColorStop(0.5, outer);
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return canvas;
}

function makeBokehSprite(color: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.5, color.replace(/[\d.]+\)$/, "0.12)"));
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return canvas;
}

function makeSnowSprite(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.35, "rgba(255, 255, 255, 0.8)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 32, 32);
  return canvas;
}

function makeOrnamentSprite(id: OrnamentId): HTMLCanvasElement {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const style = ORNAMENT_MAP[id];
  context.translate(size / 2, size / 2);

  context.globalAlpha = 0.72;
  const glow = context.createRadialGradient(0, 0, 6, 0, 0, 60);
  glow.addColorStop(0, style.glow);
  glow.addColorStop(0.45, style.glow);
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(0, 0, 60, 0, TAU);
  context.fill();
  context.globalAlpha = 1;

  const drawBall = () => {
    const gradient = context.createRadialGradient(-11, -15, 4, 0, 0, 34);
    gradient.addColorStop(0, style.colorA);
    gradient.addColorStop(0.55, style.colorB);
    gradient.addColorStop(1, "#1a0a12");
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(0, 2, 32, 0, TAU);
    context.fill();
    context.strokeStyle = "rgba(255, 255, 255, 0.28)";
    context.lineWidth = 1.5;
    context.stroke();

    context.fillStyle = "#e8b45a";
    roundRectPath(context, -9, -42, 18, 13, 4);
    context.fill();
    context.strokeStyle = "#f7e3b2";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, -46, 6, 0, TAU);
    context.stroke();

    context.fillStyle = "rgba(255, 255, 255, 0.5)";
    context.beginPath();
    context.ellipse(-12, -10, 7, 11, -0.55, 0, TAU);
    context.fill();
  };

  switch (id) {
    case "red-bauble":
      drawBall();
      context.strokeStyle = "rgba(255, 255, 255, 0.22)";
      context.lineWidth = 3;
      context.beginPath();
      context.ellipse(0, 0, 21, 31, 0, -0.35, 1.7);
      context.stroke();
      break;
    case "gold-star": {
      const gradient = context.createLinearGradient(-32, -32, 32, 32);
      gradient.addColorStop(0, "#fff8dc");
      gradient.addColorStop(0.45, "#f2d492");
      gradient.addColorStop(1, "#d99a3a");
      context.fillStyle = gradient;
      starPath(context, 0, 2, 5, 39, 16);
      context.fill();
      context.strokeStyle = "rgba(255, 255, 255, 0.55)";
      context.lineWidth = 1.5;
      context.stroke();
      context.fillStyle = "rgba(255, 255, 255, 0.55)";
      starPath(context, 0, 2, 5, 14, 6);
      context.fill();
      break;
    }
    case "aurora":
      drawBall();
      context.fillStyle = "rgba(255, 255, 255, 0.7)";
      for (const [x, y, radius] of [
        [-8, 6, 2.2],
        [9, -4, 1.6],
        [2, 13, 1.3],
      ]) {
        context.beginPath();
        context.arc(x, y, radius, 0, TAU);
        context.fill();
      }
      break;
    case "bell": {
      const gradient = context.createLinearGradient(-28, -30, 28, 30);
      gradient.addColorStop(0, "#fff3c4");
      gradient.addColorStop(0.45, style.colorA);
      gradient.addColorStop(1, style.colorB);
      context.fillStyle = gradient;
      context.beginPath();
      context.moveTo(-24, 16);
      context.bezierCurveTo(-24, -4, -16, -28, 0, -28);
      context.bezierCurveTo(16, -28, 24, -4, 24, 16);
      context.quadraticCurveTo(26, 21, 32, 23);
      context.lineTo(-32, 23);
      context.quadraticCurveTo(-26, 21, -24, 16);
      context.closePath();
      context.fill();
      context.strokeStyle = "rgba(255, 255, 255, 0.35)";
      context.lineWidth = 1.5;
      context.stroke();

      context.fillStyle = "#f7e3b2";
      roundRectPath(context, -34, 21, 68, 8, 4);
      context.fill();
      context.fillStyle = "#8f5c16";
      context.beginPath();
      context.arc(0, 36, 7, 0, TAU);
      context.fill();
      context.strokeStyle = "#f2d492";
      context.lineWidth = 3;
      context.beginPath();
      context.arc(0, -32, 6, 0, TAU);
      context.stroke();

      context.fillStyle = "rgba(255, 255, 255, 0.4)";
      context.beginPath();
      context.ellipse(-10, -9, 5, 12, -0.4, 0, TAU);
      context.fill();
      break;
    }
    case "gingerbread": {
      const gradient = context.createLinearGradient(0, -32, 0, 34);
      gradient.addColorStop(0, style.colorA);
      gradient.addColorStop(1, style.colorB);
      context.fillStyle = gradient;
      heartPath(context, 0, 2, 34);
      context.fill();
      context.strokeStyle = "rgba(255, 247, 237, 0.85)";
      context.lineWidth = 3;
      context.setLineDash([3, 6]);
      heartPath(context, 0, 2, 27);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = "rgba(255, 247, 237, 0.75)";
      heartPath(context, 0, 4, 10);
      context.fill();
      break;
    }
    case "snowflake": {
      const gradient = context.createLinearGradient(0, -34, 0, 34);
      gradient.addColorStop(0, "#f0fdff");
      gradient.addColorStop(0.5, "#a5f3fc");
      gradient.addColorStop(1, "#0891b2");
      context.strokeStyle = gradient;
      context.lineWidth = 4.5;
      context.lineCap = "round";
      for (let i = 0; i < 6; i += 1) {
        const angle = (i * TAU) / 6;
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(Math.cos(angle) * 32, Math.sin(angle) * 32);
        context.stroke();
        for (const t of [0.55, 0.78]) {
          const branchX = Math.cos(angle) * 32 * t;
          const branchY = Math.sin(angle) * 32 * t;
          for (const direction of [-1, 1]) {
            const branchAngle = angle + direction * 0.7;
            context.beginPath();
            context.moveTo(branchX, branchY);
            context.lineTo(
              branchX + Math.cos(branchAngle) * 9,
              branchY + Math.sin(branchAngle) * 9,
            );
            context.stroke();
          }
        }
      }
      context.fillStyle = "rgba(255, 255, 255, 0.85)";
      context.beginPath();
      context.arc(0, 0, 5, 0, TAU);
      context.fill();
      break;
    }
  }

  return canvas;
}

function createParticles(count: number): Particle[] {
  const particles: Particle[] = [];

  for (let i = 0; i < count; i += 1) {
    const isSpiral = i < count * 0.14;
    let t: number;
    let angle: number;
    let radius: number;
    let color: number;
    let size: number;

    if (isSpiral) {
      const strand = i % 3;
      t = 0.04 + (i / (count * 0.14)) * 0.9;
      angle = t * TAU * 4.5 + strand * (TAU / 3);
      radius = treeRadius(t) * 0.99;
      color = 1;
      size = 0.015 + Math.random() * 0.01;
    } else {
      t = Math.pow(Math.random(), 0.72);
      angle = Math.random() * TAU;
      radius = treeRadius(t) * (0.84 + Math.random() * 0.18);
      if (Math.random() < 0.24) {
        radius *= 0.35 + Math.random() * 0.4;
      }
      const colorRoll = Math.random();
      color = colorRoll < 0.76 ? 0 : colorRoll < 0.94 ? 1 : 2;
      size = 0.013 + Math.random() * 0.021;
    }

    particles.push({
      x: Math.cos(angle) * radius,
      y: TREE_TOP + t * TREE_HEIGHT,
      z: Math.sin(angle) * radius,
      size,
      color,
      phase: Math.random() * TAU,
      speed: 0.5 + Math.random() * 1.4,
    });
  }

  return particles;
}

function createFlakes(count: number): Flake[] {
  return Array.from({ length: count }, (_, index) => ({
    x: Math.random(),
    y: Math.random(),
    radius: 0.8 + Math.random() * 2.2,
    speed: 0.018 + Math.random() * 0.032,
    phase: Math.random() * TAU,
    layer: (index % 3 === 0 ? 1 : 0) as 0 | 1,
    alpha: 0.25 + Math.random() * 0.5,
  }));
}

function createStars(count: number): Star[] {
  return Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random() * 0.72,
    radius: 0.4 + Math.random() * 1.1,
    phase: Math.random() * TAU,
    speed: 0.3 + Math.random() * 1.1,
  }));
}

function createBokeh(count: number): Bokeh[] {
  return Array.from({ length: count }, (_, index) => ({
    x: Math.random(),
    y: 0.12 + Math.random() * 0.8,
    radius: 50 + Math.random() * 110,
    color: index % 3,
    phase: Math.random() * TAU,
    speed: 0.04 + Math.random() * 0.08,
  }));
}

export default function TreeCanvas({
  wishes,
  onSelect,
  focusWishId = null,
  className = "",
}: TreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const itemsRef = useRef<OrnamentItem[]>([]);
  const spritesRef = useRef<Record<OrnamentId, HTMLCanvasElement> | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const particleCountRef = useRef(0);
  const onSelectRef = useRef(onSelect);
  const magicRef = useRef<() => void>(() => {});
  const angleRef = useRef(-0.4);
  const targetAngleRef = useRef<number | null>(null);
  const focusWishIdRef = useRef<number | null>(null);
  const focusStartedAtRef = useRef(0);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const particleSprites = [
      makeGlowSprite("rgba(52, 211, 153, 0.95)", "rgba(5, 120, 87, 0.4)"),
      makeGlowSprite("rgba(253, 230, 138, 0.95)", "rgba(202, 138, 4, 0.4)"),
      makeGlowSprite("rgba(224, 242, 254, 0.95)", "rgba(56, 189, 248, 0.35)"),
    ];
    const bokehSprites = [
      makeBokehSprite("rgba(232, 180, 90, 0.5)"),
      makeBokehSprite("rgba(16, 185, 129, 0.4)"),
      makeBokehSprite("rgba(59, 130, 246, 0.32)"),
    ];
    const snowSprite = makeSnowSprite();
    const ornamentSprites = Object.fromEntries(
      ORNAMENT_IDS.map((id) => [id, makeOrnamentSprite(id)]),
    ) as Record<OrnamentId, HTMLCanvasElement>;

    spritesRef.current = ornamentSprites;

    const particles = createParticles(window.innerWidth < 640 ? 680 : 900);
    particleCountRef.current = particles.length;
    const flakes = createFlakes(window.innerWidth < 640 ? 80 : 110);
    const stars = createStars(70);
    const bokeh = createBokeh(12);

    let width = 1;
    let height = 1;
    let scale = 1;
    let centerX = 0;
    let centerY = 0;
    let sizeScale = 1;
    let angle = -0.4;
    let dragging = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastInteraction = 0;
    let lastFrame = performance.now();
    let hoverCheckAt = 0;
    let animationFrame = 0;
    let reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let sparks: Spark[] = [];
    let flurries: Flurry[] = [];
    let glowWaveStart = -1;
    let starMagicAt = -1;

    let hits: Hit[] = [];
    let order: number[] = [];
    let depths = new Float32Array(0);
    let particleScreenX = new Float32Array(particles.length);
    let particleScreenY = new Float32Array(particles.length);
    let particlePerspective = new Float32Array(particles.length);
    let itemScreenX = new Float32Array(0);
    let itemScreenY = new Float32Array(0);
    let itemPerspective = new Float32Array(0);

    let bgGradient: CanvasGradient | null = null;
    let topGlow: CanvasGradient | null = null;
    let bottomFade: CanvasGradient | null = null;

    const getStarPosition = () => ({
      x: centerX,
      y: centerY + (-1.72 - TREE_CENTER_Y) * scale,
      radius: Math.max(26, scale * 0.19),
    });

    const triggerStarMagic = () => {
      const star = getStarPosition();
      glowWaveStart = performance.now();
      starMagicAt = glowWaveStart;

      if (reducedMotion) return;

      for (let i = 0; i < 120; i += 1) {
        const angle = Math.random() * TAU;
        const speed = 70 + Math.random() * 260;
        const maxLife = 0.8 + Math.random() * 0.9;
        sparks.push({
          x: star.x + (Math.random() - 0.5) * 12,
          y: star.y + (Math.random() - 0.5) * 12,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 50,
          life: maxLife,
          maxLife,
          size: 6 + Math.random() * 16,
          color: Math.random() < 0.7 ? 1 : Math.random() < 0.5 ? 0 : 2,
        });
      }

      for (let i = 0; i < 55; i += 1) {
        const maxLife = 1.6 + Math.random() * 1.2;
        flurries.push({
          x: centerX + (Math.random() - 0.5) * scale * 1.9,
          y: centerY - scale * 1.15 + Math.random() * scale * 0.4,
          vx: (Math.random() - 0.5) * 50,
          vy: 30 + Math.random() * 70,
          life: maxLife,
          maxLife,
          size: 3 + Math.random() * 7,
          phase: Math.random() * TAU,
        });
      }
    };

    magicRef.current = triggerStarMagic;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      scale = Math.min(height * 0.3, width * 0.42);
      centerX = width / 2;
      centerY = height * 0.5;
      sizeScale = Math.max(0.72, Math.min(1.15, Math.min(width, height) / 430));

      bgGradient = context.createLinearGradient(0, 0, 0, height);
      bgGradient.addColorStop(0, "#071019");
      bgGradient.addColorStop(0.5, "#0a1a1f");
      bgGradient.addColorStop(1, "#060d14");

      topGlow = context.createRadialGradient(
        width * 0.5,
        height * 0.3,
        0,
        width * 0.5,
        height * 0.3,
        Math.max(width, height) * 0.58,
      );
      topGlow.addColorStop(0, "rgba(232, 180, 90, 0.13)");
      topGlow.addColorStop(0.45, "rgba(232, 180, 90, 0.04)");
      topGlow.addColorStop(1, "rgba(232, 180, 90, 0)");

      bottomFade = context.createLinearGradient(0, height * 0.68, 0, height);
      bottomFade.addColorStop(0, "rgba(5, 10, 22, 0)");
      bottomFade.addColorStop(1, "rgba(5, 10, 22, 0.88)");
    };

    const drawSparks = (dt: number) => {
      if (sparks.length === 0) return;

      context.globalCompositeOperation = "lighter";
      for (const spark of sparks) {
        spark.life -= dt;
        if (spark.life <= 0) continue;
        spark.vy += 150 * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;

        context.globalAlpha = Math.max(0, spark.life / spark.maxLife);
        context.drawImage(
          particleSprites[spark.color],
          spark.x - spark.size / 2,
          spark.y - spark.size / 2,
          spark.size,
          spark.size,
        );
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      sparks = sparks.filter((spark) => spark.life > 0);
    };

    const drawFlurries = (dt: number, time: number) => {
      if (flurries.length === 0) return;

      context.globalCompositeOperation = "lighter";
      for (const flake of flurries) {
        flake.life -= dt;
        if (flake.life <= 0) continue;
        flake.vy += 25 * dt;
        flake.vx += Math.sin(time * 5 + flake.phase) * 55 * dt;
        flake.x += flake.vx * dt;
        flake.y += flake.vy * dt;

        context.globalAlpha = Math.min(
          0.85,
          (flake.life / flake.maxLife) * 0.9,
        );
        context.drawImage(
          snowSprite,
          flake.x - flake.size / 2,
          flake.y - flake.size / 2,
          flake.size,
          flake.size,
        );
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      flurries = flurries.filter((flake) => flake.life > 0);
    };

    const drawGlowWave = (timeMs: number) => {
      if (glowWaveStart < 0) return;

      const elapsed = timeMs - glowWaveStart;
      if (elapsed > 1700) {
        glowWaveStart = -1;
        return;
      }

      const progress = elapsed / 1700;
      const y =
        centerY + (TREE_TOP - TREE_CENTER_Y + progress * TREE_HEIGHT) * scale;
      const bandHeight = Math.max(60, scale * 0.42);
      const fade = Math.sin(Math.min(1, progress) * Math.PI);

      context.globalCompositeOperation = "lighter";
      context.save();
      context.translate(centerX, y);
      context.scale(1, bandHeight / (scale * 2.2));
      const wave = context.createRadialGradient(
        0,
        0,
        0,
        0,
        0,
        scale * 1.15,
      );
      wave.addColorStop(0, `rgba(255, 226, 160, ${0.26 * fade})`);
      wave.addColorStop(0.55, `rgba(255, 226, 160, ${0.12 * fade})`);
      wave.addColorStop(1, "rgba(255, 226, 160, 0)");
      context.fillStyle = wave;
      context.beginPath();
      context.arc(0, 0, scale * 1.15, 0, TAU);
      context.fill();
      context.globalCompositeOperation = "source-over";
      context.restore();
    };

    const updateSnow = (time: number, dt: number) => {
      for (const flake of flakes) {
        flake.y += flake.speed * dt * (flake.layer === 1 ? 1.55 : 1);
        flake.x +=
          Math.sin(time * 0.6 + flake.phase) *
          0.0008 *
          (flake.layer === 1 ? 1.5 : 1);
        if (flake.y > 1.04) {
          flake.y = -0.04;
          flake.x = Math.random();
        }
        if (flake.x > 1.02) flake.x = -0.02;
        if (flake.x < -0.02) flake.x = 1.02;
      }
    };

    const drawSnow = (layer: 0 | 1) => {
      context.globalCompositeOperation = "lighter";
      for (const flake of flakes) {
        if (flake.layer !== layer) continue;
        const x = flake.x * width;
        const y = flake.y * height;
        const size = flake.radius * (layer === 1 ? 7 : 5);
        context.globalAlpha = flake.alpha * (layer === 1 ? 0.9 : 0.5);
        context.drawImage(snowSprite, x - size / 2, y - size / 2, size, size);
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
    };

    const drawGround = () => {
      const groundY = centerY + (1.16 - TREE_CENTER_Y) * scale;

      context.save();
      context.translate(centerX, groundY);
      context.scale(1, 0.24);
      const groundGlow = context.createRadialGradient(0, 0, 0, 0, 0, scale);
      groundGlow.addColorStop(0, "rgba(16, 185, 129, 0.24)");
      groundGlow.addColorStop(0.55, "rgba(232, 180, 90, 0.1)");
      groundGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      context.fillStyle = groundGlow;
      context.beginPath();
      context.arc(0, 0, scale, 0, TAU);
      context.fill();
      context.restore();

      const topY = centerY + (TREE_TOP - TREE_CENTER_Y) * scale;
      const bottomY = centerY + (TREE_BOTTOM - TREE_CENTER_Y) * scale;
      const halfWidth = treeRadius(1) * scale * 1.02;
      const cone = context.createLinearGradient(0, topY, 0, bottomY);
      cone.addColorStop(0, "rgba(6, 40, 34, 0)");
      cone.addColorStop(0.35, "rgba(6, 45, 36, 0.32)");
      cone.addColorStop(1, "rgba(3, 20, 18, 0.5)");
      context.fillStyle = cone;
      context.beginPath();
      context.moveTo(centerX, topY);
      context.lineTo(centerX - halfWidth, bottomY);
      context.lineTo(centerX + halfWidth, bottomY);
      context.closePath();
      context.fill();

      const trunkTop = centerY + (0.93 - TREE_CENTER_Y) * scale;
      const trunkBottom = centerY + (1.16 - TREE_CENTER_Y) * scale;
      const trunkGradient = context.createLinearGradient(
        centerX - 0.1 * scale,
        0,
        centerX + 0.1 * scale,
        0,
      );
      trunkGradient.addColorStop(0, "#2a190d");
      trunkGradient.addColorStop(0.4, "#7a4a26");
      trunkGradient.addColorStop(0.65, "#5b3419");
      trunkGradient.addColorStop(1, "#1e120a");
      context.fillStyle = trunkGradient;
      context.beginPath();
      context.moveTo(centerX - 0.07 * scale, trunkTop);
      context.lineTo(centerX + 0.07 * scale, trunkTop);
      context.lineTo(centerX + 0.11 * scale, trunkBottom);
      context.lineTo(centerX - 0.11 * scale, trunkBottom);
      context.closePath();
      context.fill();

      context.fillStyle = "rgba(232, 180, 90, 0.5)";
      context.fillRect(
        centerX - 0.105 * scale,
        trunkBottom - 0.028 * scale,
        0.21 * scale,
        0.024 * scale,
      );
    };

    const drawCard = (
      item: OrnamentItem,
      x: number,
      y: number,
      perspective: number,
      time: number,
    ) => {
      const cardWidth = 64 * sizeScale * perspective;
      const cardHeight = cardWidth * 1.2;
      const rotation = item.tilt + Math.sin(time * 0.8 + item.phase) * 0.015;

      context.save();
      context.translate(x, y);
      context.rotate(rotation);

      context.globalCompositeOperation = "lighter";
      const glow = context.createRadialGradient(
        0,
        0,
        cardWidth * 0.1,
        0,
        0,
        cardWidth * 0.95,
      );
      glow.addColorStop(0, "rgba(255, 236, 190, 0.26)");
      glow.addColorStop(1, "rgba(255, 236, 190, 0)");
      context.fillStyle = glow;
      context.beginPath();
      context.arc(0, 0, cardWidth * 0.95, 0, TAU);
      context.fill();
      context.globalCompositeOperation = "source-over";

      context.shadowColor = "rgba(0, 0, 0, 0.5)";
      context.shadowBlur = 14;
      context.shadowOffsetY = 6;
      roundRectPath(
        context,
        -cardWidth / 2,
        -cardHeight / 2,
        cardWidth,
        cardHeight,
        cardWidth * 0.06,
      );
      context.fillStyle = "#f8f1e2";
      context.fill();
      context.shadowColor = "transparent";
      context.shadowBlur = 0;
      context.shadowOffsetY = 0;

      const padding = cardWidth * 0.065;
      const photoWidth = cardWidth - padding * 2;
      const photoHeight = cardHeight * 0.72;
      const photoX = -photoWidth / 2;
      const photoY = -cardHeight / 2 + padding;

      context.save();
      roundRectPath(
        context,
        photoX,
        photoY,
        photoWidth,
        photoHeight,
        cardWidth * 0.025,
      );
      context.clip();

      const thumbnail = item.wish.photoUrl
        ? imageCacheRef.current.get(item.wish.photoUrl)
        : undefined;

      if (thumbnail && thumbnail.width > 0) {
        const imageScale = Math.max(
          photoWidth / thumbnail.width,
          photoHeight / thumbnail.height,
        );
        const drawWidth = thumbnail.width * imageScale;
        const drawHeight = thumbnail.height * imageScale;
        context.drawImage(
          thumbnail,
          photoX + (photoWidth - drawWidth) / 2,
          photoY + (photoHeight - drawHeight) / 2,
          drawWidth,
          drawHeight,
        );
      } else {
        const placeholder = context.createLinearGradient(
          photoX,
          photoY,
          photoX + photoWidth,
          photoY + photoHeight,
        );
        placeholder.addColorStop(0, "#dbeafe");
        placeholder.addColorStop(0.5, "#a5b4fc");
        placeholder.addColorStop(1, "#fbcfe8");
        context.fillStyle = placeholder;
        context.fillRect(photoX, photoY, photoWidth, photoHeight);
        context.fillStyle = "rgba(255, 255, 255, 0.75)";
        context.beginPath();
        context.arc(
          photoX + photoWidth * 0.5,
          photoY + photoHeight * 0.45,
          cardWidth * 0.07,
          0,
          TAU,
        );
        context.fill();
      }
      context.restore();

      context.fillStyle = "rgba(90, 74, 54, 0.5)";
      context.fillRect(
        -cardWidth * 0.2,
        cardHeight / 2 - padding * 2.1,
        cardWidth * 0.4,
        Math.max(1, cardWidth * 0.018),
      );
      context.fillStyle = "rgba(90, 74, 54, 0.28)";
      context.fillRect(
        -cardWidth * 0.13,
        cardHeight / 2 - padding * 1.35,
        cardWidth * 0.26,
        Math.max(1, cardWidth * 0.014),
      );

      const pinRadius = Math.max(2.2, cardWidth * 0.05);
      context.shadowColor = "rgba(0, 0, 0, 0.45)";
      context.shadowBlur = 4;
      context.shadowOffsetY = 2;
      const pin = context.createRadialGradient(
        -pinRadius * 0.4,
        -pinRadius * 0.4,
        0,
        0,
        0,
        pinRadius * 2,
      );
      pin.addColorStop(0, "#fff8dc");
      pin.addColorStop(0.45, "#e8b45a");
      pin.addColorStop(1, "#8f5c16");
      context.fillStyle = pin;
      context.beginPath();
      context.arc(0, -cardHeight / 2 + padding * 0.5, pinRadius * 2, 0, TAU);
      context.fill();
      context.shadowColor = "transparent";
      context.shadowBlur = 0;
      context.shadowOffsetY = 0;
      context.restore();

      hits.push({
        x,
        y,
        radius: Math.max(cardWidth, cardHeight) * 0.55,
        wish: item.wish,
      });
    };

    const drawStar = (time: number) => {
      const x = centerX;
      const y = centerY + (-1.72 - TREE_CENTER_Y) * scale;
      const magicPulse =
        starMagicAt > 0 ? 0.2 * Math.exp(-(performance.now() - starMagicAt) / 380) : 0;
      const pulse =
        1 + (reducedMotion ? 0 : 0.06 * Math.sin(time * 2.2)) + magicPulse;
      const size = Math.max(26, scale * 0.19) * pulse;

      context.globalCompositeOperation = "lighter";
      const halo = context.createRadialGradient(x, y, 0, x, y, size * 3);
      halo.addColorStop(0, "rgba(255, 240, 190, 0.85)");
      halo.addColorStop(0.25, "rgba(242, 212, 146, 0.3)");
      halo.addColorStop(1, "rgba(242, 212, 146, 0)");
      context.fillStyle = halo;
      context.beginPath();
      context.arc(x, y, size * 3, 0, TAU);
      context.fill();

      context.strokeStyle = "rgba(255, 245, 210, 0.5)";
      context.lineWidth = 1.2;
      for (let i = 0; i < 4; i += 1) {
        const rayAngle = time * 0.35 + (i * TAU) / 4;
        const inner = size * 0.85;
        const outer = size * (1.8 + 0.2 * Math.sin(time * 1.7 + i));
        context.beginPath();
        context.moveTo(
          x + Math.cos(rayAngle) * inner,
          y + Math.sin(rayAngle) * inner,
        );
        context.lineTo(
          x + Math.cos(rayAngle) * outer,
          y + Math.sin(rayAngle) * outer,
        );
        context.stroke();
      }
      context.globalCompositeOperation = "source-over";

      const starGradient = context.createLinearGradient(
        x - size,
        y - size,
        x + size,
        y + size,
      );
      starGradient.addColorStop(0, "#fff8dc");
      starGradient.addColorStop(0.5, "#f2d492");
      starGradient.addColorStop(1, "#d99a3a");
      context.fillStyle = starGradient;
      starPath(context, x, y, 5, size, size * 0.42);
      context.fill();
      context.strokeStyle = "rgba(255, 255, 255, 0.6)";
      context.lineWidth = 1;
      context.stroke();

      context.fillStyle = "rgba(255, 250, 225, 0.9)";
      for (let i = 0; i < 5; i += 1) {
        const sparkleAngle = time * 0.6 + (i * TAU) / 5;
        const sparkleDistance =
          size * (1.5 + 0.35 * Math.sin(time * 2 + i * 1.7));
        context.beginPath();
        context.arc(
          x + Math.cos(sparkleAngle) * sparkleDistance,
          y + Math.sin(sparkleAngle) * sparkleDistance,
          Math.max(1, size * 0.05),
          0,
          TAU,
        );
        context.fill();
      }
    };

    const draw = (timeMs: number) => {
      const time = timeMs / 1000;
      const dt = Math.min(0.05, Math.max(0, (timeMs - lastFrame) / 1000));
      lastFrame = timeMs;

      if (!dragging && targetAngleRef.current !== null) {
        const target = targetAngleRef.current;
        angle += (target - angle) * Math.min(1, dt * 5.5);
        lastInteraction = timeMs;
        if (Math.abs(target - angle) < 0.012) {
          angle = target;
          targetAngleRef.current = null;
        }
      } else if (!dragging && timeMs - lastInteraction > 1400) {
        angle += dt * (reducedMotion ? 0.03 : 0.16);
      }
      angleRef.current = angle;

      updateSnow(time, dt);
      hits = [];

      context.clearRect(0, 0, width, height);
      if (bgGradient) {
        context.fillStyle = bgGradient;
        context.fillRect(0, 0, width, height);
      }
      if (topGlow) {
        context.fillStyle = topGlow;
        context.fillRect(0, 0, width, height);
      }

      context.globalCompositeOperation = "lighter";
      for (const star of stars) {
        const alpha =
          0.18 + 0.42 * (0.5 + 0.5 * Math.sin(time * star.speed + star.phase));
        const x = star.x * width;
        const y = star.y * height;
        context.globalAlpha = alpha;
        context.fillStyle = "rgba(247, 231, 178, 0.9)";
        context.beginPath();
        context.arc(x, y, star.radius, 0, TAU);
        context.fill();
        if (star.radius > 1.15) {
          context.strokeStyle = "rgba(247, 231, 178, 0.35)";
          context.lineWidth = 0.8;
          context.beginPath();
          context.moveTo(x - star.radius * 3, y);
          context.lineTo(x + star.radius * 3, y);
          context.moveTo(x, y - star.radius * 3);
          context.lineTo(x, y + star.radius * 3);
          context.stroke();
        }
      }

      for (const glow of bokeh) {
        const x =
          (glow.x + Math.sin(time * glow.speed + glow.phase) * 0.02) * width;
        const y =
          (glow.y +
            Math.cos(time * glow.speed * 0.8 + glow.phase) * 0.015) *
          height;
        const size = glow.radius * 2;
        context.globalAlpha = 0.13;
        context.drawImage(
          bokehSprites[glow.color],
          x - size / 2,
          y - size / 2,
          size,
          size,
        );
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";

      drawSnow(0);
      drawGround();

      const items = itemsRef.current;
      const total = particles.length + items.length;
      if (order.length !== total) {
        order = new Array(total);
        depths = new Float32Array(total);
      }
      if (itemScreenX.length !== items.length) {
        itemScreenX = new Float32Array(items.length);
        itemScreenY = new Float32Array(items.length);
        itemPerspective = new Float32Array(items.length);
      }

      for (let i = 0; i < total; i += 1) {
        order[i] = i;
      }

      const cosAngle = Math.cos(angle);
      const sinAngle = Math.sin(angle);

      for (let i = 0; i < particles.length; i += 1) {
        const particle = particles[i];
        const rotatedX =
          particle.x * cosAngle - particle.z * sinAngle;
        const rotatedZ =
          particle.x * sinAngle + particle.z * cosAngle;
        const perspective = CAMERA_DISTANCE / (CAMERA_DISTANCE - rotatedZ);
        particleScreenX[i] = centerX + rotatedX * scale * perspective;
        particleScreenY[i] =
          centerY + (particle.y - TREE_CENTER_Y) * scale * perspective;
        particlePerspective[i] = perspective;
        depths[i] = rotatedZ;
      }

      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        const rotatedX = item.x * cosAngle - item.z * sinAngle;
        const rotatedZ = item.x * sinAngle + item.z * cosAngle;
        const perspective = CAMERA_DISTANCE / (CAMERA_DISTANCE - rotatedZ);
        itemScreenX[i] = centerX + rotatedX * scale * perspective;
        itemScreenY[i] =
          centerY + (item.y - TREE_CENTER_Y) * scale * perspective;
        itemPerspective[i] = perspective;
        depths[particles.length + i] = rotatedZ;
      }

      order.sort((a, b) => depths[a] - depths[b]);

      let composite: GlobalCompositeOperation = "source-over";
      context.globalCompositeOperation = composite;

      for (let k = 0; k < total; k += 1) {
        const index = order[k];
        if (index < particles.length) {
          if (composite !== "lighter") {
            context.globalCompositeOperation = "lighter";
            composite = "lighter";
          }
          const particle = particles[index];
          const perspective = particlePerspective[index];
          const twinkle =
            0.55 + 0.45 * Math.sin(time * particle.speed + particle.phase);
          const size =
            particle.size * scale * perspective * (1.05 + twinkle * 0.35);
          context.globalAlpha = 0.3 + 0.5 * twinkle;
          const drawSize = size * 3.6;
          context.drawImage(
            particleSprites[particle.color],
            particleScreenX[index] - drawSize / 2,
            particleScreenY[index] - drawSize / 2,
            drawSize,
            drawSize,
          );
        } else {
          if (composite !== "source-over") {
            context.globalCompositeOperation = "source-over";
            composite = "source-over";
          }
          context.globalAlpha = 1;
          const itemIndex = index - particles.length;
          const item = items[itemIndex];
          const x = itemScreenX[itemIndex];
          const y = itemScreenY[itemIndex];
          const perspective = itemPerspective[itemIndex];

          if (item.isCard) {
            drawCard(item, x, y, perspective, time);
          } else {
            const pulse = 1 + 0.07 * Math.sin(time * 2.1 + item.phase);
            const size = 56 * sizeScale * perspective * pulse;
            if (item.sprite) {
              const sway = Math.sin(time * 1.3 + item.phase) * 0.055;
              context.save();
              context.translate(x, y);
              context.rotate(sway);
              context.drawImage(
                item.sprite,
                -size / 2,
                -size / 2,
                size,
                size,
              );
              context.restore();
            }
            hits.push({
              x,
              y,
              radius: Math.max(22, size * 0.5 + 8),
              wish: item.wish,
            });
          }
        }
      }

      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";

      drawGlowWave(timeMs);

      const focusId = focusWishIdRef.current;
      if (focusId !== null) {
        const focusElapsed = timeMs - focusStartedAtRef.current;
        const focusIndex = items.findIndex(
          (entry) => entry.wish.id === focusId,
        );

        if (focusElapsed > 5000) {
          focusWishIdRef.current = null;
        } else if (focusIndex >= 0) {
          const focusX = itemScreenX[focusIndex];
          const focusY = itemScreenY[focusIndex];
          const focusPerspective = itemPerspective[focusIndex];
          const focusRadius =
            Math.max(28, (items[focusIndex].isCard ? 40 : 34) * sizeScale) *
            focusPerspective;
          const focusPulse = 0.5 + 0.5 * Math.sin(time * 5);

          context.globalCompositeOperation = "lighter";
          const ring = context.createRadialGradient(
            focusX,
            focusY,
            focusRadius * 0.5,
            focusX,
            focusY,
            focusRadius * 1.8,
          );
          ring.addColorStop(
            0,
            `rgba(255, 236, 180, ${0.22 + focusPulse * 0.18})`,
          );
          ring.addColorStop(
            0.55,
            `rgba(242, 212, 146, ${0.12 + focusPulse * 0.1})`,
          );
          ring.addColorStop(1, "rgba(242, 212, 146, 0)");
          context.fillStyle = ring;
          context.beginPath();
          context.arc(focusX, focusY, focusRadius * 1.8, 0, TAU);
          context.fill();

          context.strokeStyle = `rgba(255, 245, 210, ${
            0.35 + focusPulse * 0.35
          })`;
          context.lineWidth = 1.5;
          context.beginPath();
          context.arc(
            focusX,
            focusY,
            focusRadius * (1.05 + focusPulse * 0.12),
            0,
            TAU,
          );
          context.stroke();

          context.fillStyle = "rgba(255, 250, 225, 0.9)";
          for (let i = 0; i < 6; i += 1) {
            const sparkleAngle = time * 1.4 + (i * TAU) / 6;
            const distance =
              focusRadius * (1.5 + 0.25 * Math.sin(time * 2 + i));
            context.beginPath();
            context.arc(
              focusX + Math.cos(sparkleAngle) * distance,
              focusY + Math.sin(sparkleAngle) * distance,
              2,
              0,
              TAU,
            );
            context.fill();
          }
          context.globalCompositeOperation = "source-over";
        }
      }

      drawStar(time);
      drawSnow(1);
      drawSparks(dt);
      drawFlurries(dt, time);

      if (bottomFade) {
        context.fillStyle = bottomFade;
        context.fillRect(0, height * 0.68, width, height * 0.32);
      }

      animationFrame = requestAnimationFrame(draw);
    };

    const hitTest = (x: number, y: number): Wish | null => {
      for (let i = hits.length - 1; i >= 0; i -= 1) {
        const hit = hits[i];
        const dx = x - hit.x;
        const dy = y - hit.y;
        if (dx * dx + dy * dy <= hit.radius * hit.radius) {
          return hit.wish;
        }
      }
      return null;
    };

    const isStarHit = (x: number, y: number): boolean => {
      const star = getStarPosition();
      return (
        Math.hypot(x - star.x, y - star.y) <= Math.max(30, star.radius * 1.25)
      );
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      targetAngleRef.current = null;
      dragging = true;
      downX = event.clientX;
      downY = event.clientY;
      lastX = event.clientX;
      lastInteraction = performance.now();
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
    };

    const onPointerMove = (event: PointerEvent) => {
      if (dragging) {
        angle += (event.clientX - lastX) * 0.0075;
        lastX = event.clientX;
        lastInteraction = performance.now();
        return;
      }

      const now = performance.now();
      if (now - hoverCheckAt > 80) {
        hoverCheckAt = now;
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        canvas.style.cursor = isStarHit(x, y) || hitTest(x, y)
          ? "pointer"
          : "grab";
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      lastInteraction = performance.now();
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch {
        // Pointer capture may already be released by the browser.
      }
      canvas.style.cursor = "grab";

      if (Math.hypot(event.clientX - downX, event.clientY - downY) < 8) {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        if (isStarHit(x, y)) {
          triggerStarMagic();
          return;
        }

        const wish = hitTest(
          x,
          y,
        );
        if (wish) {
          onSelectRef.current(wish);
        }
      }
    };

    const onPointerCancel = () => {
      dragging = false;
      canvas.style.cursor = "grab";
    };

    const onPointerLeave = () => {
      if (!dragging) {
        canvas.style.cursor = "grab";
      }
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
    };

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener?.("change", onMotionChange);

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerCancel);
    canvas.addEventListener("pointerleave", onPointerLeave);

    animationFrame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationFrame);
      magicRef.current = () => {};
      observer.disconnect();
      media.removeEventListener?.("change", onMotionChange);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  useEffect(() => {
    const sprites = spritesRef.current;
    if (!sprites) return;

    let cardCount = 0;
    const nextItems: OrnamentItem[] = wishes.map((wish) => {
      const useCard = Boolean(wish.photoUrl) && cardCount < MAX_CARDS;
      if (useCard) cardCount += 1;

      const position = positionForWish(wish.id, useCard);

      if (useCard && wish.photoUrl && !imageCacheRef.current.has(wish.photoUrl)) {
        const url = wish.photoUrl;
        const image = new Image();
        image.decoding = "async";
        image.onload = () => {
          const thumbnail = document.createElement("canvas");
          const ratio = Math.min(
            180 / image.naturalWidth,
            220 / image.naturalHeight,
            1,
          );
          thumbnail.width = Math.max(1, Math.round(image.naturalWidth * ratio));
          thumbnail.height = Math.max(
            1,
            Math.round(image.naturalHeight * ratio),
          );
          const thumbnailContext = thumbnail.getContext("2d");
          if (thumbnailContext) {
            thumbnailContext.drawImage(
              image,
              0,
              0,
              thumbnail.width,
              thumbnail.height,
            );
            imageCacheRef.current.set(url, thumbnail);
          }
        };
        image.src = url;
      }

      return {
        wish,
        x: position.x,
        y: position.y,
        z: position.z,
        isCard: useCard,
        sprite: useCard ? null : sprites[wish.ornament],
        tilt: ((((wish.id * 37) % 100) / 100) - 0.5) * 0.3,
        phase: ((wish.id % 100) / 100) * TAU,
      };
    });

    itemsRef.current = nextItems;
  }, [wishes]);

  useEffect(() => {
    if (!focusWishId) {
      focusWishIdRef.current = null;
      return;
    }

    const item = itemsRef.current.find(
      (entry) => entry.wish.id === focusWishId,
    );
    if (!item) return;

    focusWishIdRef.current = focusWishId;
    focusStartedAtRef.current = performance.now();

    const target = Math.PI / 2 - Math.atan2(item.z, item.x);
    const current = angleRef.current;
    const delta =
      ((((target - current + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
    targetAngleRef.current = current + delta;
  }, [focusWishId]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden ${className}`}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="可旋转的 3D 圣诞树，轻触挂饰或照片卡片可以查看祝福"
        className="block h-full w-full cursor-grab touch-none select-none"
      />
      <button
        type="button"
        onClick={() => magicRef.current()}
        aria-label="撒一场星光"
        className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-gold-300/25 bg-[#0a152c]/75 px-3 py-2 text-[11px] font-medium text-gold-100 shadow-glow backdrop-blur-md transition hover:border-gold-300/50 hover:text-gold-200 active:scale-95 sm:right-5 sm:top-4"
      >
        ✨ 撒星光
      </button>
      <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[10px] tracking-[0.22em] text-white/30">
        拖动旋转 · 轻触挂饰 · 点星星撒星光
      </p>
    </div>
  );
}

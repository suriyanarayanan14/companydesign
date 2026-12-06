"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react";
import { COGRISS_MARK_PATH } from "@/components/brand-mark";

interface Particle {
  hx: number;
  hy: number;
  hz: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  edge: boolean;
  color: string;
}

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  tint: string;
  phase: number;
}

function sampleEmblemParticles(count: number): Particle[] {
  const off = document.createElement("canvas");
  const S = 220;
  off.width = S;
  off.height = S;
  const octx = off.getContext("2d");
  if (!octx) return [];

  octx.clearRect(0, 0, S, S);
  octx.save();
  const scale = S / 64;
  octx.scale(scale, scale);
  const path = new Path2D(COGRISS_MARK_PATH);
  octx.fillStyle = "#ffffff";
  octx.fill(path);
  octx.lineWidth = 1.2;
  octx.strokeStyle = "#ffffff";
  octx.stroke(path);
  octx.restore();

  const img = octx.getImageData(0, 0, S, S).data;
  const inside: Array<{ x: number; y: number; edge: boolean }> = [];

  for (let py = 2; py < S - 2; py += 2) {
    for (let px = 2; px < S - 2; px += 2) {
      const a = img[(py * S + px) * 4 + 3];
      if (a > 128) {
        const left = img[(py * S + (px - 2)) * 4 + 3];
        const right = img[(py * S + (px + 2)) * 4 + 3];
        const up = img[((py - 2) * S + px) * 4 + 3];
        const down = img[((py + 2) * S + px) * 4 + 3];
        const isEdge = left < 128 || right < 128 || up < 128 || down < 128;
        inside.push({
          x: (px - S * 0.5) / (S * 0.5),
          y: (py - S * 0.5) / (S * 0.5),
          edge: isEdge,
        });
      }
    }
  }

  if (!inside.length) return [];

  const particles: Particle[] = [];
  for (let i = 0; i < count; i += 1) {
    const pick = inside[Math.floor(Math.random() * inside.length)];
    const jitter = pick.edge ? 0.008 : 0.025;
    const hx = pick.x + (Math.random() - 0.5) * jitter;
    const hy = pick.y + (Math.random() - 0.5) * jitter;
    const roll = Math.random();
    const color =
      roll > 0.8
        ? "183, 247, 107" // COGRISS electric lime
        : roll > 0.74
          ? "142, 232, 255" // subtle cool highlight
          : "245, 248, 250"; // crisp white

    // Start dispersed outward for a kinetic assembly burst on load
    const angle = Math.atan2(hy, hx) + (Math.random() - 0.5) * 0.8;
    const burst = 0.65 + Math.random() * 0.9;

    particles.push({
      hx,
      hy,
      hz: (Math.random() - 0.5) * 0.5,
      x: hx + Math.cos(angle) * burst,
      y: hy + Math.sin(angle) * burst,
      vx: 0,
      vy: 0,
      size: pick.edge ? 1.5 + Math.random() * 1.1 : 1.0 + Math.random() * 1.3,
      alpha: pick.edge ? 0.92 : 0.5 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      edge: pick.edge,
      color,
    });
  }

  return particles;
}

function createStars(count: number): Star[] {
  const tints = [
    "255, 255, 255",
    "183, 247, 107",
    "150, 215, 255",
    "255, 196, 176",
  ];
  return Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 2.2,
    y: (Math.random() - 0.5) * 2.2,
    z: 0.2 + Math.random() * 0.8,
    size: 0.7 + Math.random() * 2.1,
    tint: tints[Math.floor(Math.random() * tints.length)],
    phase: Math.random() * Math.PI * 2,
  }));
}

export function KineticHero() {
  const outerRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const titleTopRef = useRef<HTMLDivElement | null>(null);
  const titleBottomRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLAnchorElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const tickRef = useRef<HTMLSpanElement | null>(null);

  const [cursorVisible, setCursorVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const pointerRef = useRef({
    nx: 0,
    ny: 0,
    active: false,
    speed: 0,
    lastX: 0,
    lastY: 0,
  });
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Track scroll progress across the pinned hero fly-through
  useEffect(() => {
    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const outer = outerRef.current;
      if (!outer) return;

      const isDesktop = window.innerWidth >= 860 && !reducedMotion;
      if (!isDesktop) {
        scrollProgressRef.current = 0;
        return;
      }

      const rect = outer.getBoundingClientRect();
      const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / scrollable));
      scrollProgressRef.current = p;

      // Animate typography scale/opacity & scroll hint on scroll
      if (titleTopRef.current) {
        const fade = Math.max(0, 1 - p * 2.6);
        titleTopRef.current.style.opacity = String(fade);
        titleTopRef.current.style.transform = `translate3d(0, ${-p * 75}px, 0) scale(${1 + p * 0.25})`;
      }
      if (titleBottomRef.current) {
        const fade = Math.max(0, 1 - p * 2.2);
        titleBottomRef.current.style.opacity = String(fade);
        titleBottomRef.current.style.transform = `translate3d(0, ${p * 65}px, 0) scale(${1 + p * 0.18})`;
      }
      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = String(Math.max(0, 1 - p * 5));
      }
      if (tickRef.current) {
        tickRef.current.style.transform = `scaleY(${Math.min(1, 0.2 + p * 0.8)})`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  // 60fps Particle C Sculpture + Starfield + Mouse Fluid Turbulence
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particleCount = window.innerWidth < 700 ? 1500 : 2800;
    const particles = sampleEmblemParticles(particleCount);
    const stars = createStars(window.innerWidth < 700 ? 75 : 150);

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let t = 0;

    const renderFrame = () => {
      t += 0.018;
      const p = scrollProgressRef.current;

      // Deep space background with subtle violet-navy ambient core
      ctx.fillStyle = "#04080c";
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.4;
      const baseRadius = Math.min(width, height) * (window.innerWidth < 700 ? 0.2 : 0.145);
      const scrollZoom = 1 + p * p * 2.8;
      const radius = baseRadius * scrollZoom;

      // Soft ambient glow behind the particle C
      const glow = ctx.createRadialGradient(
        cx - radius * 0.45,
        cy - radius * 0.15,
        0,
        cx,
        cy,
        radius * 2.2,
      );
      glow.addColorStop(0, "rgba(183, 247, 107, 0.14)");
      glow.addColorStop(0.45, "rgba(38, 92, 128, 0.08)");
      glow.addColorStop(1, "rgba(4, 8, 12, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const ptr = pointerRef.current;
      const camTiltX = ptr.active ? ptr.nx * 18 : Math.sin(t * 0.4) * 6;
      const camTiltY = ptr.active ? ptr.ny * 14 : Math.cos(t * 0.35) * 5;

      // Draw drifting starfield & bokeh
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const driftX = reducedMotion ? 0 : Math.sin(t * 0.35 + s.phase) * 0.025;
        const driftY = reducedMotion ? 0 : Math.cos(t * 0.28 + s.phase) * 0.025;
        const sx =
          cx +
          (s.x + driftX) * width * 0.55 * (1 + p * 0.8 * s.z) -
          camTiltX * s.z;
        const sy =
          cy +
          (s.y + driftY) * height * 0.55 * (1 + p * 0.8 * s.z) -
          camTiltY * s.z;

        if (sx < -10 || sx > width + 10 || sy < -10 || sy > height + 10) {
          continue;
        }
        const twinkle = reducedMotion
          ? 0.55
          : 0.35 + 0.45 * Math.sin(t * 1.4 + s.phase);
        ctx.fillStyle = `rgba(${s.tint}, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * (0.7 + s.z * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // Pointer position in normalized emblem coordinates
      const pmx = ptr.active ? (ptr.nx * width * 0.5) / radius : 999;
      const pmy = ptr.active ? (ptr.ny * height * 0.5) / radius : 999;

      // Update & draw monumental COGRISS particle "C"
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];

        if (reducedMotion) {
          const px = cx + pt.hx * radius;
          const py = cy + pt.hy * radius;
          ctx.fillStyle = `rgba(${pt.color}, ${pt.alpha})`;
          ctx.fillRect(px, py, pt.size, pt.size);
          continue;
        }

        // Subtle organic ribbon wave + scroll dispersion
        const waveX =
          Math.sin(t * 1.3 + pt.hy * 4.5 + pt.phase) * (0.014 + p * 0.16);
        const waveY =
          Math.cos(t * 1.1 + pt.hx * 4.5 + pt.phase) * (0.014 + p * 0.16);

        const targetX = pt.hx * (1 + p * 0.42) + waveX;
        const targetY = pt.hy * (1 + p * 0.42) + waveY;

        // Spring pull back toward target emblem position
        pt.vx += (targetX - pt.x) * 0.085;
        pt.vy += (targetY - pt.y) * 0.085;

        // Mouse fluid swirl & repulsion
        if (ptr.active) {
          const dx = pt.x - pmx;
          const dy = pt.y - pmy;
          const distSq = dx * dx + dy * dy;
          const influence = 0.24;
          if (distSq < influence && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / Math.sqrt(influence)) * 0.032;
            // Radial push + tangential vortex curl
            pt.vx += (dx / dist) * force - (dy / dist) * force * 0.85;
            pt.vy += (dy / dist) * force + (dx / dist) * force * 0.85;
          }
        }

        pt.vx *= 0.84;
        pt.vy *= 0.84;
        pt.x += pt.vx;
        pt.y += pt.vy;

        const screenX =
          cx + pt.x * radius - camTiltX * (0.4 + pt.hz * 0.5);
        const screenY =
          cy + pt.y * radius - camTiltY * (0.4 + pt.hz * 0.5);

        if (
          screenX < -20 ||
          screenX > width + 20 ||
          screenY < -20 ||
          screenY > height + 20
        ) {
          continue;
        }

        const fadeOut = Math.max(0.08, 1 - p * 0.82);
        const speedBoost = Math.min(0.45, Math.hypot(pt.vx, pt.vy) * 6);
        const alpha = Math.min(1, (pt.alpha + speedBoost) * fadeOut);

        ctx.fillStyle = `rgba(${pt.color}, ${alpha.toFixed(2)})`;
        const dotSize = pt.size * (1 + p * 0.6);
        ctx.fillRect(screenX, screenY, dotSize, dotSize);
      }

      if (!reducedMotion) {
        raf = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current.nx = nx;
    pointerRef.current.ny = ny;
    pointerRef.current.active = true;

    if (!cursorVisible) setCursorVisible(true);
    if (cursorRef.current) {
      cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    setCursorVisible(false);
  };

  return (
    <section
      ref={outerRef}
      className="du-hero-outer"
      id="hero"
      aria-label="Cogriss interactive hero"
    >
      <div
        ref={frameRef}
        className="du-hero-sticky"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <canvas
          ref={canvasRef}
          className="du-hero-canvas"
          aria-hidden="true"
        />

        {/* Custom floating ring cursor (inspired by designup.io) */}
        <div
          ref={cursorRef}
          className={`du-hero-cursor ${cursorVisible ? "is-visible" : ""}`}
          aria-hidden="true"
        />

        {/* Top subtle studio bar */}
        <div className="du-hero-meta">
          <span>DIGITAL TRANSFORMATION &amp; PRODUCT ENGINEERING</span>
          <span>DESIGN · BUILD · AUTOMATE · SCALE</span>
        </div>

        {/* Centerpiece Typography framing the monumental Particle C */}
        <div className="du-hero-center">
          <div ref={titleTopRef} className="du-hero-topword">
            <span className="du-hero-eyebrow">COGRISS STUDIO</span>
            <h1>
              From <em>idea.</em>
            </h1>
          </div>

          <div className="du-emblem-spacer" aria-hidden="true" />

          <div ref={titleBottomRef} className="du-hero-bottomword">
            <p className="du-hero-impact">
              To <em>impact.</em>
            </p>
            <p className="du-hero-sub">
              Web, mobile, AI workflows &amp; product design — turning manual
              business habits into one connected digital system.
            </p>
            <div className="du-hero-actions">
              <Link href="/contact" className="pill lime">
                Start your project <ArrowUpRight size={18} />
              </Link>
              <a href="#transformation-stories" className="du-hero-ghost">
                See the transformation <ArrowDown size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom-center Scroll cue */}
        <a
          ref={scrollHintRef}
          href="#business-challenge"
          className="du-scroll-cue"
        >
          <span>Scroll</span>
          <ChevronDown size={18} />
        </a>

        {/* Right-edge chapter indicator (01 with animated tick rail) */}
        <div className="du-chapter-rail" aria-hidden="true">
          <span className="du-rail-line" />
          <strong>01</strong>
          <span className="du-rail-track">
            <span ref={tickRef} className="du-rail-fill" />
          </span>
        </div>
      </div>
    </section>
  );
}

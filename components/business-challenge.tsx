"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown } from "lucide-react";

const HELIX_PANELS = [
  {
    src: "/projects/gogoldo/website.png",
    label: "GoGoldo · Web & Fintech",
  },
  {
    src: "/projects/urban-rider/earnings.jpeg",
    label: "Urban Rider · Real-time App",
  },
  {
    src: "/projects/boothmaven/dashboard.jpeg",
    label: "BoothMaven · Lead Capture",
  },
  {
    src: "/projects/sparewares/website.png",
    label: "Sparewares · Commerce",
  },
  {
    src: "/projects/coffer/homepage.png",
    label: "Coffer · Corporate Web",
  },
  {
    src: "/projects/city-academy/homepage.png",
    label: "City Academy · Platform",
  },
  {
    src: "/projects/gogoldo/shop-dashboard.jpeg",
    label: "Shop Operations · Admin",
  },
  {
    src: "/projects/boothmaven/contacts.jpeg",
    label: "Connected Contacts · CRM",
  },
] as const;

const CHALLENGE_PHASES = [
  {
    id: "01",
    label: "Traditional Business",
    note: "Enquiries in notebooks, paper orders & separate spreadsheets.",
  },
  {
    id: "02",
    label: "Digital Transformation",
    note: "Websites, custom software, AI & UX shaped around your team.",
  },
  {
    id: "03",
    label: "Connected Modern Business",
    note: "Every customer screen, order & report synced in real time.",
  },
] as const;

export function BusinessChallenge() {
  const outerRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const tickRef = useRef<HTMLSpanElement | null>(null);

  const [activePhase, setActivePhase] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const progressRef = useRef(0);
  const idleSpinRef = useRef(0);
  const phaseBoostRef = useRef(0);
  const pointerRef = useRef({ nx: 0, ny: 0 });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Subtle ambient starfield background matching Hero 01
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const stars = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.6,
      a: 0.25 + Math.random() * 0.6,
      tint:
        Math.random() > 0.78
          ? "183, 247, 107"
          : Math.random() > 0.65
            ? "160, 210, 255"
            : "255, 255, 255",
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let t = 0;

    const draw = () => {
      t += 0.014;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      ctx.fillStyle = "#04080c";
      ctx.fillRect(0, 0, w, h);

      const g = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        0,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.62,
      );
      g.addColorStop(0, "rgba(183, 247, 107, 0.08)");
      g.addColorStop(0.55, "rgba(22, 48, 68, 0.08)");
      g.addColorStop(1, "rgba(4, 8, 12, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const alpha = reducedMotion
          ? s.a
          : s.a * (0.55 + 0.45 * Math.sin(t * 1.3 + s.phase));
        ctx.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  // 3D Helical Cylinder Orbit + Blur-in/out Centered Typography
  useEffect(() => {
    let scrollRaf = 0;
    let loopRaf = 0;

    const applyHelixTransforms = () => {
      const count = HELIX_PANELS.length;
      const isDesktop = window.innerWidth >= 860 && !reducedMotion;

      if (!isDesktop) {
        for (let i = 0; i < count; i += 1) {
          const panel = panelRefs.current[i];
          if (!panel) continue;
          panel.style.transform = "";
          panel.style.opacity = "";
          panel.style.zIndex = "";
        }
        return;
      }

      const p = progressRef.current;
      const radiusX = Math.min(540, window.innerWidth * 0.38);
      const radiusZ = 280;
      const orbitOffset =
        p * Math.PI * 2.1 + idleSpinRef.current + phaseBoostRef.current;
      const ptr = pointerRef.current;

      for (let i = 0; i < count; i += 1) {
        const panel = panelRefs.current[i];
        if (!panel) continue;

        const theta = (i / count) * Math.PI * 2 + orbitOffset;
        const x = Math.sin(theta) * radiusX + ptr.nx * 16;
        const z = Math.cos(theta) * radiusZ;
        const y =
          Math.sin(theta * 0.5) * 44 +
          (i % 2 === 0 ? -1 : 1) * 32 +
          ptr.ny * 10;
        const rotY = (theta * 180) / Math.PI;
        const depthNorm = (z + radiusZ) / (2 * radiusZ);

        const scale = 0.62 + depthNorm * 0.42;
        const opacity = 0.14 + Math.pow(depthNorm, 1.35) * 0.72;

        panel.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        panel.style.opacity = opacity.toFixed(3);
        panel.style.zIndex = String(Math.round(depthNorm * 20));
      }
    };

    const updateScroll = () => {
      scrollRaf = 0;
      const outer = outerRef.current;
      if (!outer) return;

      const isDesktop = window.innerWidth >= 860 && !reducedMotion;
      if (!isDesktop) {
        progressRef.current = 0.5;
        if (copyRef.current) {
          copyRef.current.style.opacity = "1";
          copyRef.current.style.filter = "none";
          copyRef.current.style.transform = "none";
        }
        applyHelixTransforms();
        return;
      }

      const rect = outer.getBoundingClientRect();
      const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / scrollable));
      progressRef.current = p;

      const phaseIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      setActivePhase((prev) => (prev === phaseIdx ? prev : phaseIdx));

      if (copyRef.current) {
        let opacity = 1;
        let blur = 0;
        let yShift = 0;

        if (p < 0.16) {
          const t = p / 0.16;
          opacity = 0.25 + t * 0.75;
          blur = (1 - t) * 10;
          yShift = (1 - t) * 24;
        } else if (p > 0.84) {
          const t = (p - 0.84) / 0.16;
          opacity = Math.max(0, 1 - t * 0.9);
          blur = t * 12;
          yShift = -t * 14;
        }

        copyRef.current.style.opacity = opacity.toFixed(3);
        copyRef.current.style.filter = `blur(${blur.toFixed(1)}px)`;
        copyRef.current.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0)`;
      }

      if (tickRef.current) {
        tickRef.current.style.transform = `scaleY(${Math.min(1, 0.15 + p * 0.85)})`;
      }

      applyHelixTransforms();
    };

    const animateHelix = () => {
      if (window.innerWidth < 860 || reducedMotion) {
        loopRaf = 0;
        return;
      }
      idleSpinRef.current += 0.0028;
      applyHelixTransforms();
      loopRaf = window.requestAnimationFrame(animateHelix);
    };

    const ensureLoop = () => {
      if (window.innerWidth >= 860 && !reducedMotion && !loopRaf) {
        loopRaf = window.requestAnimationFrame(animateHelix);
      }
    };

    const onScroll = () => {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScroll);
    };

    const onResize = () => {
      onScroll();
      ensureLoop();
    };

    updateScroll();
    ensureLoop();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      if (loopRaf) window.cancelAnimationFrame(loopRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerRef.current.ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const handleSelectPhase = (idx: number) => {
    setActivePhase(idx);
    phaseBoostRef.current = idx * 0.75;
    const outer = outerRef.current;
    if (!outer || window.innerWidth < 860 || reducedMotion) return;
    const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
    const outerDocTop = window.scrollY + outer.getBoundingClientRect().top;
    const targetP = idx === 0 ? 0.18 : idx === 1 ? 0.5 : 0.82;
    window.scrollTo({
      top: outerDocTop + targetP * scrollable,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={outerRef}
      className="du-helix-outer"
      id="business-challenge"
      aria-labelledby="challenge-heading"
    >
      <div className="du-helix-sticky" onPointerMove={handlePointerMove}>
        <canvas ref={canvasRef} className="du-helix-canvas" aria-hidden="true" />

        {/* Tilted 3D Orbital Cylindrical Ribbon */}
        <div className="du-helix-stage" aria-hidden="true">
          <div className="du-helix-tilt">
            {HELIX_PANELS.map((panel, i) => (
              <div
                key={panel.src}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                className="du-helix-panel"
              >
                <Image
                  src={panel.src}
                  alt={panel.label}
                  fill
                  sizes="(max-width: 860px) 220px, 340px"
                />
                <div className="du-helix-panel-scrim" />
                <span>{panel.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pinned Centered Editorial Statement */}
        <div ref={copyRef} className="du-helix-center">
          <div className="du-helix-eyebrow">02 / THE BUSINESS CHALLENGE</div>
          <h2 id="challenge-heading">
            GROWING BUSINESSES OUTGROW{" "}
            <em>disconnected ways of working.</em>
          </h2>
          <p className="du-helix-sub">
            Most friction isn&apos;t caused by lack of effort — it comes from
            tools that never talk to each other. We bridge manual work into one
            connected digital system.
          </p>

          <div
            className="du-helix-phases"
            role="tablist"
            aria-label="Business transformation phases"
          >
            {CHALLENGE_PHASES.map((phase, idx) => (
              <button
                key={phase.id}
                type="button"
                role="tab"
                aria-selected={activePhase === idx}
                className={activePhase === idx ? "is-active" : ""}
                onClick={() => handleSelectPhase(idx)}
              >
                <span>{phase.id}</span>
                <strong>{phase.label}</strong>
              </button>
            ))}
          </div>

          <p className="du-helix-phase-note">
            {CHALLENGE_PHASES[activePhase].note}
          </p>

          <Link href="#transformation-stories" className="du-helix-link">
            Explore the transformation <ArrowDown size={15} />
          </Link>
        </div>

        {/* Right-edge Chapter 02 Indicator */}
        <div className="du-chapter-rail" aria-hidden="true">
          <span className="du-rail-line" />
          <strong>02</strong>
          <span className="du-rail-track">
            <span ref={tickRef} className="du-rail-fill" />
          </span>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/content";

export function ProjectShowcase() {
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [hovering, setHovering] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Scroll-linked parallax, scale, and opacity modulation per card
  useEffect(() => {
    if (reducedMotion) {
      mediaRefs.current.forEach((media) => {
        if (!media) return;
        media.style.transform = "";
        media.style.opacity = "";
      });
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const vh = window.innerHeight || 900;

      for (let i = 0; i < cardRefs.current.length; i += 1) {
        const card = cardRefs.current[i];
        const media = mediaRefs.current[i];
        if (!card || !media) continue;

        const rect = card.getBoundingClientRect();
        // Progress: -1 (below viewport) -> 0 (centered) -> +1 (above viewport)
        const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
        const norm = Math.max(-1.2, Math.min(1.2, centerOffset / vh));

        const translateY = -norm * 90;
        const scale = 1.06 + (1 - Math.min(1, Math.abs(norm))) * 0.05;
        const opacity = 0.42 + (1 - Math.min(1, Math.abs(norm))) * 0.36;

        media.style.transform = `perspective(1200px) translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        media.style.opacity = opacity.toFixed(3);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !cursorRef.current) return;
    if (!hovering) setHovering(true);
    cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
  };

  return (
    <div
      className="bdsn-stack"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHovering(false)}
    >
      {/* Floating frosted-glass cursor pill on desktop hover */}
      <div
        ref={cursorRef}
        className={`bdsn-cursor ${hovering ? "is-visible" : ""}`}
        aria-hidden="true"
      >
        <span>VIEW PROJECT</span>
        <ArrowRight size={14} />
      </div>

      {projects.map((project, index) => {
        const isMobileVisual = project.filter === "Mobile";
        return (
          <Link
            key={project.slug}
            href={`/work/${project.slug}`}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            className={`bdsn-card ${isMobileVisual ? "is-mobile-art" : ""}`}
          >
            <div
              ref={(el) => {
                mediaRefs.current[index] = el;
              }}
              className="bdsn-media"
              aria-hidden="true"
            >
              <Image
                src={project.cover}
                alt={`${project.name} project preview`}
                fill
                sizes="100vw"
                priority={index < 2}
              />
            </div>

            <div className="bdsn-scrim" aria-hidden="true" />

            <div className="bdsn-content">
              <span className="bdsn-meta">
                {String(index + 1).padStart(2, "0")} / {project.category}
              </span>
              <h3>{project.name}</h3>
              <p>{project.headline}</p>
              <span className="bdsn-mobile-cta">
                View project <ArrowUpRight size={15} />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

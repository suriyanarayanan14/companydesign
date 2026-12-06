"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Lightweight, dependency-free motion layer shared across every route. */
export function MotionSystem() {
  const pathname = usePathname();

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const targets = document.querySelectorAll<HTMLElement>(
      "main > section:not(.hz-journey):not(.du-hero-outer):not(.du-helix-outer):not(.cap-blueprint-section):not(.c-hero), .approach-step, .why-card, .page-intro, .detail-section, .process-step, .package-card, .industry-card, .article-card, .team-card, .testimonial-card, .project-card, .cap-card, .service-list > a, .principles > div, .process-grid > div, .project-gallery-grid figure",
    );

    if (!reduceMotion && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("motion-visible");
              observer.unobserve(entry.target);
            }
          }),
        { threshold: 0.08, rootMargin: "0px 0px -5% 0px" },
      );

      targets.forEach((element, index) => {
        element.classList.remove("motion-visible");
        element.classList.add("motion-reveal");
        const siblings = element.parentElement?.children;
        if (siblings && siblings.length > 1) {
          element.style.setProperty(
            "--motion-delay",
            `${Math.min(index % 5, 4) * 65}ms`,
          );
        }
        observer.observe(element);
      });

      return () => observer.disconnect();
    }

    targets.forEach((element) => element.classList.add("motion-visible"));
  }, [pathname]);

  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".scroll-progress__bar");
    if (!bar) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? window.scrollY / max : 0;
        bar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
        document.documentElement.style.setProperty(
          "--scroll-y",
          `${window.scrollY}px`,
        );
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <span className="scroll-progress__bar" />
    </div>
  );
}

"use client";
import { useEffect } from "react";

/* Plays the services section entrance once each block scrolls into view. */
export function ServicesMotion({ id = "how-we-help" }: { id?: string }) {
  useEffect(() => {
    const root = document.getElementById(id);
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }),
      { threshold: 0, rootMargin: "0px 0px -18% 0px" },
    );
    root.dataset.anim = "on";
    root.querySelectorAll(".svc-head, .svc-group, .svc-card, .svc-foot").forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      delete root.dataset.anim;
    };
  }, [id]);
  return null;
}

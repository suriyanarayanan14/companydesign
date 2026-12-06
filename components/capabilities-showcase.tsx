"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Cloud,
  Code2,
  PenTool,
  ShieldCheck,
  Smartphone,
  Workflow,
} from "lucide-react";

const CAPABILITIES = [
  {
    name: "Web & software",
    eyebrow: "BUILT TO CONVERT & SCALE",
    slug: "web-development",
    icon: Code2,
    desc: "Websites, customer portals, and custom business platforms engineered around how your team actually operates.",
    stack: ["React", "Next.js", "Laravel", "Node.js"],
    flow: [
      { label: "Inputs", value: "Disconnected sheets & paper orders" },
      { label: "Build", value: "Portal, APIs & admin dashboard" },
      { label: "Result", value: "One live operational workflow" },
    ],
    deliverables: [
      "Business websites & conversion landing pages",
      "Customer portals & internal dashboards",
      "Backend APIs & database engineering",
      "Technical SEO & analytics setup",
    ],
  },
  {
    name: "Mobile applications",
    eyebrow: "IDEAS, IN YOUR HAND",
    slug: "mobile-app-development",
    icon: Smartphone,
    desc: "Thoughtful iOS and Android experiences that keep customers, field teams, and operations connected on the move.",
    stack: ["Flutter", "React Native", "REST APIs", "Expo"],
    flow: [
      { label: "Inputs", value: "Manual phone updates & field logs" },
      { label: "Build", value: "iOS & Android app + push alerts" },
      { label: "Result", value: "Real-time sync in every pocket" },
    ],
    deliverables: [
      "Product discovery & interactive prototypes",
      "Cross-platform iOS & Android builds",
      "Payments, notifications & API integration",
      "App store release & ongoing support",
    ],
  },
  {
    name: "AI & automation",
    eyebrow: "PRACTICAL INTELLIGENCE",
    slug: "ai-automation",
    icon: Workflow,
    desc: "Practical AI-assisted workflows that handle classification, extraction, and routing while your team stays in control.",
    stack: ["AI APIs", "Classification", "OCR", "Human Review"],
    flow: [
      { label: "Inputs", value: "Manual emails, PDFs & data entry" },
      { label: "Build", value: "Extraction + human approval gate" },
      { label: "Result", value: "Structured records with oversight" },
    ],
    deliverables: [
      "Workflow discovery & repetitive-task audit",
      "Document processing & OCR extraction",
      "AI assistants & internal knowledge search",
      "Human-in-the-loop review routing",
    ],
  },
  {
    name: "Cloud & DevOps",
    eyebrow: "BUILT FOR RELIABILITY",
    slug: "cloud-devops",
    icon: Cloud,
    desc: "Dependable cloud architecture, automated deployment pipelines, and live monitoring designed to scale calmly.",
    stack: ["AWS", "Docker", "CI/CD", "Monitoring"],
    flow: [
      { label: "Inputs", value: "Fragile servers & manual deploys" },
      { label: "Build", value: "Containerized CI/CD & cloud infra" },
      { label: "Result", value: "Predictable releases & uptime visibility" },
    ],
    deliverables: [
      "Cloud architecture & infrastructure setup",
      "Docker & automated CI/CD pipelines",
      "Automated backups & recovery plans",
      "Uptime monitoring & performance tuning",
    ],
  },
  {
    name: "UI/UX & product design",
    eyebrow: "CLARITY BY DESIGN",
    slug: "ui-ux-design",
    icon: PenTool,
    desc: "Research-led user journeys, wireframes, and scalable design systems that turn complex business flows into intuitive screens.",
    stack: ["Figma", "Prototypes", "Design Systems", "UX Audits"],
    flow: [
      { label: "Inputs", value: "Complex multi-step staff tools" },
      { label: "Build", value: "User flows, prototypes & UI system" },
      { label: "Result", value: "Clear interfaces teams adopt fast" },
    ],
    deliverables: [
      "User research & workflow mapping",
      "Low- and high-fidelity wireframes",
      "Interactive Figma prototypes",
      "Reusable component & design systems",
    ],
  },
  {
    name: "QA & testing",
    eyebrow: "CONFIDENCE IN EVERY RELEASE",
    slug: "qa-testing",
    icon: ShieldCheck,
    desc: "Functional, API, and cross-device testing tied directly to real customer and staff journeys before anything ships.",
    stack: ["Postman", "Regression", "API Checks", "Cross-Device"],
    flow: [
      { label: "Inputs", value: "Unverified updates & regressions" },
      { label: "Build", value: "Functional, API & device test suites" },
      { label: "Result", value: "Dependable launches without surprises" },
    ],
    deliverables: [
      "Functional & regression test coverage",
      "API contract & integration checks",
      "Cross-browser & mobile device QA",
      "Structured pre-release sign-off reports",
    ],
  },
] as const;

export function CapabilitiesShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const userLockedRef = useRef(false);

  // Follow scroll gently on desktop unless user hovered/focused a row manually
  useEffect(() => {
    const rows = rowRefs.current.filter(Boolean) as HTMLAnchorElement[];
    if (!rows.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (userLockedRef.current) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.capIndex);
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        });
      },
      { rootMargin: "-38% 0px -45% 0px", threshold: 0.1 },
    );

    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  const active = CAPABILITIES[activeIndex];
  const ActiveIcon = active.icon;

  return (
    <section
      className="section-pad cap-blueprint-section"
      id="capabilities"
      aria-labelledby="capabilities-heading"
    >
      <div
        className="cap-blueprint-grid"
        onMouseLeave={() => {
          userLockedRef.current = false;
        }}
      >
        {/* Left Sticky Editorial Anchor + Live Interactive System Console */}
        <div className="cap-blueprint-left">
          <span className="eyebrow">04 / WHAT WE BUILD</span>
          <h2 id="capabilities-heading">
            Everything it takes. <span>One committed partner.</span>
          </h2>
          <p className="cap-blueprint-lead">
            From discoverable websites and custom operations software to
            human-guided AI and product design, every discipline connects.
          </p>

          <div className="cap-console" aria-live="polite">
            <div className="cap-console-top">
              <span className="cap-console-kicker">
                0{activeIndex + 1} · {active.eyebrow}
              </span>
              <span className="cap-console-badge">
                <ActiveIcon size={14} />
                {active.name}
              </span>
            </div>

            <div className="cap-flow-strip" aria-label="How this capability transforms operations">
              {active.flow.map((node, idx) => (
                <div key={node.label} className="cap-flow-step">
                  <div className="cap-flow-node">
                    <small>{node.label}</small>
                    <strong>{node.value}</strong>
                  </div>
                  {idx < active.flow.length - 1 && (
                    <ArrowRight size={14} className="cap-flow-arrow" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>

            <ul className="cap-deliverables">
              {active.deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className="cap-console-foot">
              <div className="cap-console-stack">
                {active.stack.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
              <Link
                href={`/services/${active.slug}`}
                className="cap-console-link"
              >
                Explore {active.name} <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>

          <Link href="/services" className="text-link cap-all-link">
            Explore all services <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Right Interactive Discipline Index */}
        <div
          className="cap-index-list"
          role="list"
          aria-label="Core engineering and design capabilities"
        >
          {CAPABILITIES.map((cap, i) => {
            const Icon = cap.icon;
            const isActive = i === activeIndex;
            return (
              <Link
                key={cap.slug}
                href={`/services/${cap.slug}`}
                role="listitem"
                data-cap-index={i}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                onMouseEnter={() => {
                  userLockedRef.current = true;
                  setActiveIndex(i);
                }}
                onFocus={() => {
                  userLockedRef.current = true;
                  setActiveIndex(i);
                }}
                className={`cap-index-row${isActive ? " is-active" : ""}`}
              >
                <span className="cap-row-bar" aria-hidden="true" />
                <div className="cap-row-meta">
                  <span className="cap-row-num">0{i + 1}</span>
                  <span className="cap-row-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                </div>

                <div className="cap-row-body">
                  <div className="cap-row-head">
                    <h3>{cap.name}</h3>
                    <ArrowUpRight size={18} className="cap-row-arrow" aria-hidden="true" />
                  </div>
                  <p>{cap.desc}</p>
                  <div className="cap-row-tags">
                    {cap.stack.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

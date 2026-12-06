"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  ClipboardList,
  Code2,
  FileSpreadsheet,
  FileText,
  Globe,
  Laptop,
  Mail,
  Megaphone,
  Newspaper,
  Package,
  PhoneCall,
  PhoneMissed,
  Search,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Tablet,
  UserCheck,
} from "lucide-react";

interface SlideMeta {
  id: string;
  short: string;
  bg: [number, number, number];
  darkText: boolean;
  pathColor: string;
}

const SLIDES: SlideMeta[] = [
  {
    id: "fork",
    short: "Start",
    bg: [242, 242, 233], // #f2f2e9 warm paper
    darkText: true,
    pathColor: "#e85d44",
  },
  {
    id: "shift",
    short: "The Shift",
    bg: [10, 20, 28], // #0a141c cogriss navy
    darkText: false,
    pathColor: "#b7f76b",
  },
  {
    id: "marketing",
    short: "01 Leads",
    bg: [236, 229, 213], // #ece5d5 warm newsprint
    darkText: true,
    pathColor: "#4f6a16",
  },
  {
    id: "software",
    short: "02 Software",
    bg: [16, 32, 43], // #10202b slate navy
    darkText: false,
    pathColor: "#b7f76b",
  },
  {
    id: "ai",
    short: "03 AI",
    bg: [183, 247, 107], // #b7f76b electric lime
    darkText: true,
    pathColor: "#0a141c",
  },
  {
    id: "design",
    short: "04 UI/UX",
    bg: [244, 235, 229], // #f4ebe5 editorial blush
    darkText: true,
    pathColor: "#0a141c",
  },
  {
    id: "method",
    short: "Method",
    bg: [13, 43, 32], // #0d2b20 deep forest
    darkText: false,
    pathColor: "#b7f76b",
  },
  {
    id: "next",
    short: "Next",
    bg: [10, 20, 28], // #0a141c navy finale
    darkText: false,
    pathColor: "#b7f76b",
  },
];

const PIPELINE_STAGES = [
  "NEW ENQUIRY",
  "CONTACTED",
  "FOLLOW-UP",
  "QUALIFIED",
  "CONVERTED",
] as const;

const SOFTWARE_FLOW = [
  "CUSTOMER PLACES ORDER",
  "ORDER APPEARS IN ADMIN",
  "INVENTORY UPDATES",
  "PAYMENT RECORDED",
  "TEAM NOTIFIED",
  "REPORT UPDATES",
] as const;

const AI_FLOW = [
  "INCOMING REQUEST",
  "AI CLASSIFICATION",
  "DATA EXTRACTION",
  "HUMAN APPROVAL",
  "BUSINESS APP SYNC",
  "TEAM REPORTING",
] as const;

function lerpColor(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export function HorizontalJourney() {
  const outerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const clipRectRef = useRef<SVGRectElement | null>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [noNudge, setNoNudge] = useState(false);
  const [leadStep, setLeadStep] = useState(1);
  const [opsStep, setOpsStep] = useState(2);
  const [aiException, setAiException] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Gentle illustrative progression on active slides when motion is allowed
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setLeadStep((p) => (p + 1) % PIPELINE_STAGES.length);
      setOpsStep((p) => (p + 1) % SOFTWARE_FLOW.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  // 60fps scroll-driven left-to-right translation, color morphing & SVG path reveal
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const outer = outerRef.current;
      const stage = stageRef.current;
      const track = trackRef.current;
      if (!outer || !stage || !track) return;

      const isDesktop = window.innerWidth >= 900 && !reducedMotion;
      if (!isDesktop) {
        track.style.transform = "";
        stage.style.backgroundColor = "";
        return;
      }

      const rect = outer.getBoundingClientRect();
      const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
      const rawProgress = -rect.top / scrollable;
      const progress = Math.min(1, Math.max(0, rawProgress));

      const maxTranslate = Math.max(0, track.scrollWidth - stage.clientWidth);
      const translateX = progress * maxTranslate;
      track.style.transform = `translate3d(${-translateX}px, 0, 0)`;

      // Interpolate background color smoothly between slides
      const totalSegments = SLIDES.length - 1;
      const scaled = progress * totalSegments;
      const idx = Math.min(totalSegments - 1, Math.floor(scaled));
      const localT = scaled - idx;
      stage.style.backgroundColor = lerpColor(
        SLIDES[idx].bg,
        SLIDES[idx + 1].bg,
        localT,
      );

      // Reveal SVG dashed path from left to right
      if (clipRectRef.current) {
        const revealedWidth = 920 + progress * 7080;
        clipRectRef.current.setAttribute("width", String(revealedWidth));
      }

      const nearest = Math.round(scaled);
      setActiveSlide((prev) => (prev === nearest ? prev : nearest));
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

  const jumpToSlide = (index: number) => {
    const outer = outerRef.current;
    if (!outer) return;
    if (window.innerWidth < 900 || reducedMotion) {
      const targetEl = document.getElementById(`hz-slide-${SLIDES[index].id}`);
      targetEl?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
    const outerDocTop = window.scrollY + outer.getBoundingClientRect().top;
    const targetY = outerDocTop + (index / (SLIDES.length - 1)) * scrollable;
    window.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  };

  const currentMeta = SLIDES[activeSlide] ?? SLIDES[0];

  return (
    <section
      ref={outerRef}
      className="hz-journey"
      id="transformation-stories"
      aria-label="How COGRISS transforms businesses from the old way to the latest way"
    >
      <div
        ref={stageRef}
        className={`hz-sticky ${currentMeta.darkText ? "is-light-bg" : "is-dark-bg"}`}
      >
        <div ref={trackRef} className="hz-track">
          {/* Continuous self-drawing SVG dashed journey path spanning all 8 slides */}
          <svg
            className="hz-master-path"
            viewBox="0 0 8000 900"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="hz-path-clip">
                <rect ref={clipRectRef} x="0" y="0" width="920" height="900" />
              </clipPath>
            </defs>

            {/* Decision fork left "NO" branch on Slide 0 */}
            <path
              d="M 500 445 L 500 520 C 500 570, 440 585, 360 585 L 185 585"
              className="hz-fork-no"
            />
            <path d="M 172 573 L 194 597 M 194 573 L 172 597" className="hz-fork-x" />

            {/* Subtle ghost path ahead */}
            <path
              d="M 500 445 L 500 520 C 500 570, 560 585, 650 585 L 920 585 C 1220 585, 1340 690, 1680 690 C 2050 690, 2240 620, 2600 620 C 2960 620, 3150 700, 3550 700 C 3920 700, 4120 625, 4520 625 C 4920 625, 5140 695, 5540 695 C 5940 695, 6160 640, 6560 640 C 6960 640, 7250 560, 7640 560"
              className="hz-path-ghost"
            />

            {/* Active scroll-revealed dashed path */}
            <path
              d="M 500 445 L 500 520 C 500 570, 560 585, 650 585 L 920 585 C 1220 585, 1340 690, 1680 690 C 2050 690, 2240 620, 2600 620 C 2960 620, 3150 700, 3550 700 C 3920 700, 4120 625, 4520 625 C 4920 625, 5140 695, 5540 695 C 5940 695, 6160 640, 6560 640 C 6960 640, 7250 560, 7640 560"
              className="hz-path-active"
              style={{ stroke: currentMeta.pathColor }}
              clipPath="url(#hz-path-clip)"
            />

            {/* Endpoint target pulse on Slide 7 */}
            <circle
              cx="7660"
              cy="560"
              r="11"
              fill={currentMeta.pathColor}
              clipPath="url(#hz-path-clip)"
            />
            <circle
              cx="7660"
              cy="560"
              r="24"
              fill="none"
              stroke={currentMeta.pathColor}
              strokeWidth="2"
              className="hz-end-ring"
              clipPath="url(#hz-path-clip)"
            />
          </svg>

          {/* SLIDE 0: Decision Fork Opener (inspired by portresearch.co) */}
          <div className="hz-slide hz-slide-fork" id="hz-slide-fork">
            <div className="hz-fork-wrap">
              <span className="hz-kicker">OLD WAY VS. LATEST METHOD</span>
              <h2 className="hz-display-mega">
                IS YOUR BUSINESS READY TO LEAVE{" "}
                <em>THE OLD WAY</em> BEHIND?
              </h2>

              <div className="hz-fork-choices">
                <button
                  type="button"
                  className={`hz-fork-branch is-no ${noNudge ? "is-nudged" : ""}`}
                  onClick={() => setNoNudge((v) => !v)}
                >
                  <span className="hz-serif-big">NO</span>
                  <small>
                    {noNudge
                      ? "Already connected? See what’s next anyway →"
                      : "We love spreadsheets & paper"}
                  </small>
                </button>

                <button
                  type="button"
                  className="hz-fork-branch is-yes"
                  onClick={() => jumpToSlide(1)}
                >
                  <span className="hz-serif-big">YES</span>
                  <small>
                    Keep scrolling <ArrowRight size={13} />
                  </small>
                </button>
              </div>
            </div>
          </div>

          {/* SLIDE 1: The Shift Overview */}
          <div className="hz-slide hz-slide-shift" id="hz-slide-shift">
            <div className="hz-editorial-split">
              <div className="hz-col-left">
                <span className="hz-kicker is-lime">HOW COGRISS HELPS</span>
                <h2 className="hz-display-xl">
                  WE TURN <em>scattered</em> MANUAL WORK INTO{" "}
                  <span className="hz-lime-ink">CONNECTED SYSTEMS.</span>
                </h2>
                <p className="hz-lead-light">
                  As you scroll right along the path, watch four everyday
                  business workflows evolve from fragmented old habits into
                  modern, connected technology.
                </p>
              </div>

              <div className="hz-shift-diagram">
                <div className="hz-compare-pill is-old">
                  <span>THE OLD WAY</span>
                  <strong>Notebooks · Excel · Missed Calls · Silos</strong>
                </div>
                <div className="hz-compare-arrow">
                  <ArrowRight size={20} />
                  <span>COGRISS TRANSFORMATION</span>
                </div>
                <div className="hz-compare-pill is-new">
                  <span>THE LATEST WAY</span>
                  <strong>Search · Custom Software · Guided AI · Clear UX</strong>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE 2: Story 01 — Digital Marketing & Lead Management */}
          <div className="hz-slide hz-slide-marketing" id="hz-slide-marketing">
            <div className="hz-story-canvas">
              <header className="hz-story-head">
                <div>
                  <span className="hz-kicker">
                    01 / DIGITAL MARKETING &amp; LEAD MANAGEMENT
                  </span>
                  <h2>
                    From <em>scattered enquiries</em> to a trackable pipeline.
                  </h2>
                </div>
                <Link href="/services/digital-marketing" className="hz-cta-chip">
                  Explore Digital Marketing <ArrowUpRight size={15} />
                </Link>
              </header>

              <div className="hz-transform-pair">
                {/* OLD WAY */}
                <div className="hz-panel hz-panel-old">
                  <span className="hz-panel-tag">OLD WAY · SCATTERED</span>
                  <p className="hz-panel-quote">
                    &ldquo;Your business is getting attention. But are you
                    capturing every opportunity?&rdquo;
                  </p>
                  <div className="hz-old-collage">
                    <div className="hz-paper-piece">
                      <Newspaper size={14} />
                      <strong>Newspaper &amp; Flyers</strong>
                      <small>No click or source tracking</small>
                    </div>
                    <div className="hz-paper-piece">
                      <PhoneCall size={14} />
                      <strong>Calls &amp; Notebooks</strong>
                      <small>Written on loose paper pads</small>
                    </div>
                    <div className="hz-paper-piece is-warn">
                      <PhoneMissed size={14} />
                      <strong>Missed Follow-ups</strong>
                      <small>Business cards forgotten</small>
                    </div>
                  </div>
                </div>

                <div className="hz-bridge-badge" aria-hidden="true">
                  <span>SEO + WEBSITE + FORMS</span>
                  <ArrowRight size={16} />
                </div>

                {/* LATEST METHOD */}
                <div className="hz-panel hz-panel-new">
                  <span className="hz-panel-tag is-new">
                    LATEST WAY · ILLUSTRATIVE PIPELINE
                  </span>
                  <p className="hz-panel-quote">
                    &ldquo;Every enquiry becomes trackable. Every follow-up has
                    a place.&rdquo;
                  </p>
                  <div className="hz-discovery-row">
                    <span>
                      <Search size={13} /> Google Search &amp; SEO
                    </span>
                    <span>
                      <Globe size={13} /> Landing Form
                    </span>
                    <span>
                      <Megaphone size={13} /> Digital Campaigns
                    </span>
                  </div>
                  <div className="hz-mini-pipeline">
                    {PIPELINE_STAGES.map((label, idx) => (
                      <button
                        key={label}
                        type="button"
                        className={idx === leadStep ? "is-active" : ""}
                        onClick={() => setLeadStep(idx)}
                      >
                        <small>0{idx + 1}</small>
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="hz-live-status">
                    <UserCheck size={14} />
                    <span>
                      Sample Lead: <strong>Arun Kumar</strong> · Rep: Priya M. ·{" "}
                      <em>{PIPELINE_STAGES[leadStep]}</em>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE 3: Story 02 — Website & Custom Software */}
          <div className="hz-slide hz-slide-software" id="hz-slide-software">
            <div className="hz-story-canvas is-dark">
              <header className="hz-story-head">
                <div>
                  <span className="hz-kicker is-lime">
                    02 / WEBSITE &amp; CUSTOM SOFTWARE
                  </span>
                  <h2>
                    From <em>disconnected tools</em> to one shared system.
                  </h2>
                </div>
                <Link
                  href="/services/web-development"
                  className="hz-cta-chip is-lime"
                >
                  Explore Web &amp; Software Development{" "}
                  <ArrowUpRight size={15} />
                </Link>
              </header>

              <div className="hz-transform-pair">
                {/* OLD WAY */}
                <div className="hz-panel hz-panel-old-dark">
                  <span className="hz-panel-tag">OLD WAY · SILOS</span>
                  <p className="hz-panel-quote">
                    &ldquo;Too many manual steps. Too many disconnected tools.
                    Too much time managing info.&rdquo;
                  </p>
                  <div className="hz-silo-list">
                    <div>
                      <ClipboardList size={14} /> Paper order registers at desk
                    </div>
                    <div>
                      <FileSpreadsheet size={14} /> Separate Excel stock sheets
                    </div>
                    <div>
                      <FileText size={14} /> Printed invoices &amp; status calls
                    </div>
                  </div>
                </div>

                <div className="hz-bridge-badge is-lime" aria-hidden="true">
                  <span>CUSTOM PORTAL + APIs</span>
                  <ArrowRight size={16} />
                </div>

                {/* LATEST METHOD */}
                <div className="hz-panel hz-panel-new-dark">
                  <span className="hz-panel-tag is-new">
                    LATEST WAY · ILLUSTRATIVE FLOW
                  </span>
                  <p className="hz-panel-quote">
                    &ldquo;Your business deserves software designed around the
                    way it actually works.&rdquo;
                  </p>
                  <div className="hz-ops-grid">
                    {SOFTWARE_FLOW.map((step, i) => (
                      <button
                        key={step}
                        type="button"
                        className={i === opsStep ? "is-active" : ""}
                        onClick={() => setOpsStep(i)}
                      >
                        <small>0{i + 1}</small>
                        <span>{step}</span>
                      </button>
                    ))}
                  </div>
                  <div className="hz-live-status is-dark">
                    <Code2 size={14} />
                    <span>
                      Connected modules: Portal · Admin ·{" "}
                      <Package size={12} style={{ display: "inline" }} />{" "}
                      Inventory · Payments · Reports
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE 4: Story 03 — AI & Business Automation (High-contrast Acid Lime!) */}
          <div className="hz-slide hz-slide-ai" id="hz-slide-ai">
            <div className="hz-story-canvas">
              <header className="hz-story-head">
                <div>
                  <span className="hz-kicker">
                    03 / AI &amp; BUSINESS AUTOMATION
                  </span>
                  <h2>
                    From <em>repetitive copy-paste</em> to human-guided AI.
                  </h2>
                </div>
                <Link href="/services/ai-automation" className="hz-cta-chip">
                  Explore AI &amp; Automation <ArrowUpRight size={15} />
                </Link>
              </header>

              <div className="hz-transform-pair">
                {/* OLD WAY */}
                <div className="hz-panel hz-panel-old-lime">
                  <span className="hz-panel-tag">OLD WAY · MANUAL LOOPS</span>
                  <p className="hz-panel-quote">
                    &ldquo;Your team should not spend the entire day repeating
                    the same tasks.&rdquo;
                  </p>
                  <div className="hz-silo-list is-light">
                    <div>
                      <Mail size={14} /> Checking emails one by one
                    </div>
                    <div>
                      <FileText size={14} /> Typing PDF invoice numbers by hand
                    </div>
                    <div>
                      <FileSpreadsheet size={14} /> Copying data across apps
                    </div>
                  </div>
                </div>

                <div className="hz-bridge-badge is-dark" aria-hidden="true">
                  <span>AI LAYER + REVIEW</span>
                  <ArrowRight size={16} />
                </div>

                {/* LATEST METHOD */}
                <div className="hz-panel hz-panel-new-lime">
                  <div className="hz-panel-top-row">
                    <span className="hz-panel-tag is-new">
                      LATEST WAY · PEOPLE IN CONTROL
                    </span>
                    <button
                      type="button"
                      className="hz-toggle-btn"
                      onClick={() => setAiException((v) => !v)}
                    >
                      {aiException ? "Mode: Exception Review" : "Mode: Routine"}
                    </button>
                  </div>
                  <p className="hz-panel-quote">
                    &ldquo;Let automation handle repetitive steps while your team
                    stays in control.&rdquo;
                  </p>
                  <div className="hz-ai-chain">
                    {AI_FLOW.map((label, i) => {
                      const isGate = label === "HUMAN APPROVAL";
                      return (
                        <div
                          key={label}
                          className={`hz-ai-node ${
                            isGate && aiException ? "is-gate" : ""
                          }`}
                        >
                          <small>0{i + 1}</small>
                          <span>{label}</span>
                          {isGate && aiException ? (
                            <ShieldAlert size={13} />
                          ) : (
                            <CheckCircle2 size={13} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="hz-live-status">
                    <Bot size={14} />
                    <span>
                      {aiException
                        ? "Exceptions pause at Step 04 for human approval."
                        : "Routine extraction & routing logged transparently."}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE 5: Story 04 — UI/UX & Digital Product Design */}
          <div className="hz-slide hz-slide-design" id="hz-slide-design">
            <div className="hz-story-canvas">
              <header className="hz-story-head">
                <div>
                  <span className="hz-kicker">
                    04 / UI/UX &amp; DIGITAL PRODUCT DESIGN
                  </span>
                  <h2>
                    From <em>confusing screens</em> to effortless products.
                  </h2>
                </div>
                <Link href="/services/ui-ux-design" className="hz-cta-chip">
                  Explore UI/UX Design <ArrowUpRight size={15} />
                </Link>
              </header>

              <div className="hz-transform-pair">
                {/* OLD WAY */}
                <div className="hz-panel hz-panel-old">
                  <span className="hz-panel-tag">OLD WAY · FRICTION</span>
                  <p className="hz-panel-quote">
                    &ldquo;A digital product should not make customers work
                    harder.&rdquo;
                  </p>
                  <div className="hz-bad-ui-box">
                    <div className="hz-bad-bar">
                      <b>PORTAL24</b>
                      <span>HOME | FORMS | LINKS | HELP | MORE</span>
                    </div>
                    <div className="hz-bad-msg">
                      <strong>STEP 1 OF 7 · 14 FIELDS</strong>
                      <small>
                        Inconsistent buttons · Poor spacing · Broken mobile
                      </small>
                    </div>
                  </div>
                </div>

                <div className="hz-bridge-badge" aria-hidden="true">
                  <span>RESEARCH → WIREFRAME</span>
                  <ArrowRight size={16} />
                </div>

                {/* LATEST METHOD */}
                <div className="hz-panel hz-panel-new">
                  <span className="hz-panel-tag is-new">
                    LATEST WAY · RESPONSIVE SYSTEM
                  </span>
                  <p className="hz-panel-quote">
                    &ldquo;Beautiful interfaces are important. Clear, usable
                    experiences make them meaningful.&rdquo;
                  </p>
                  <div className="hz-devices-trio">
                    <div className="hz-dev-card">
                      <Laptop size={15} />
                      <strong>Desktop</strong>
                      <small>Clear nav &amp; hierarchy</small>
                    </div>
                    <div className="hz-dev-card">
                      <Tablet size={15} />
                      <strong>Tablet</strong>
                      <small>Accessible contrast</small>
                    </div>
                    <div className="hz-dev-card">
                      <Smartphone size={15} />
                      <strong>Mobile</strong>
                      <small>Intuitive 2-step flows</small>
                    </div>
                  </div>
                  <div className="hz-live-status">
                    <Check size={14} />
                    <span>
                      Unified design system across Desktop, Tablet &amp; Mobile
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE 6: Giant COGRISS Method Framework (inspired by giant P.O.R.T. slide) */}
          <div className="hz-slide hz-slide-method" id="hz-slide-method">
            <div className="hz-method-wrap">
              <span className="hz-kicker is-lime">
                OUR TRANSFORMATION FRAMEWORK
              </span>
              <h2 className="hz-method-title">
                USING OUR <em>five-step</em> METHOD
              </h2>

              <div className="hz-giant-letters">
                {[
                  ["U", "Understand", "Map workflows & real goals"],
                  ["P", "Plan", "Define clear architecture"],
                  ["D", "Design", "Simplify every user journey"],
                  ["B", "Build", "Ship connected systems"],
                  ["I", "Improve", "Evolve around real usage"],
                ].map(([letter, word, desc]) => (
                  <div className="hz-letter-col" key={word}>
                    <div className="hz-letter-callout">
                      <em>{word}</em>
                      <small>{desc}</small>
                    </div>
                    <div className="hz-stem" aria-hidden="true" />
                    <span className="hz-giant-char">{letter}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SLIDE 7: Finale Handoff to Selected Work & Contact */}
          <div className="hz-slide hz-slide-next" id="hz-slide-next">
            <div className="hz-finale-wrap">
              <span className="hz-kicker is-lime">
                READY FOR YOUR NEXT CHAPTER?
              </span>
              <h2 className="hz-display-mega is-light">
                ONE <em>connected</em> TECHNOLOGY PARTNER.
              </h2>
              <p className="hz-lead-light">
                Leave scattered spreadsheets and manual work behind. See real
                products we&apos;ve built below, or start a conversation about
                your system.
              </p>
              <div className="hz-finale-actions">
                <Link href="/contact" className="pill lime">
                  Start your transformation <ArrowUpRight size={18} />
                </Link>
                <a href="#selected-work" className="hz-scroll-down-link">
                  See selected work <ArrowDown size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Floating Horizontal Navigation & Progress Dock */}
        <div className="hz-dock" role="navigation" aria-label="Transformation chapters">
          <button
            type="button"
            className="hz-dock-arrow"
            aria-label="Previous chapter"
            disabled={activeSlide === 0}
            onClick={() => jumpToSlide(Math.max(0, activeSlide - 1))}
          >
            <ArrowLeft size={14} />
          </button>

          <div className="hz-dock-pills">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className={activeSlide === idx ? "is-active" : ""}
                onClick={() => jumpToSlide(idx)}
              >
                {slide.short}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="hz-dock-arrow"
            aria-label="Next chapter"
            disabled={activeSlide === SLIDES.length - 1}
            onClick={() =>
              jumpToSlide(Math.min(SLIDES.length - 1, activeSlide + 1))
            }
          >
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="hz-mobile-hint">
          <Sparkles size={13} />
          <span>Scroll vertically to travel left → right</span>
        </div>
      </div>
    </section>
  );
}

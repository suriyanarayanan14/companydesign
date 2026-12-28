"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { ArrowUpRight, Menu, Check } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { SiteTools } from "@/components/cogriss";
import { PortfolioGrid } from "@/components/portfolio";
import { services } from "@/lib/content";
// Add your business email here before launch.
const CONTACT_EMAIL: string = "";

export function Header() {
  const path = usePathname();
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="Cogriss home">
        <BrandMark size={34} className="brand-svg" />
        <span>
          cogriss<span className="brand-period">.</span>
        </span>
      </Link>
      <nav aria-label="Main navigation">
        {[["Services", "/services"], ["Our work", "/work"], ["How we work", "/process"], ["About", "/about"]].map(([t, h]) => (
          <Link href={h} key={h} aria-current={path.startsWith(h) ? "page" : undefined}>{t}</Link>
        ))}
      </nav>
      <div className="header-tools">
        <SiteTools />
        <Link className="pill header-cta" href="/contact">
          Talk to us <ArrowUpRight size={17} />
        </Link>
      </div>
      <Dialog>
        <DialogTrigger asChild>
          <button className="mobile-menu" aria-label="Open navigation">
            <Menu />
          </button>
        </DialogTrigger>
        <DialogContent className="menu-dialog">
          <DialogTitle>Explore Cogriss</DialogTitle>
          <DialogDescription>Websites, apps and business software.</DialogDescription>
          {[
            ["Services", "/services"],
            ["Work", "/work"],
            ["Process", "/process"],
            ["About", "/about"],
            ["Insights", "/blog"],
            ["Talk to us", "/contact"],
          ].map(([t, h]) => (
            <DialogClose asChild key={h}>
              <Link href={h}>
                {t}
                <ArrowUpRight />
              </Link>
            </DialogClose>
          ))}
        </DialogContent>
      </Dialog>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="ft">
      <div className="ft-grid">
        <div>
          <Link href="/" className="ft-logo">cogriss<span>.</span></Link>
          <p>We build websites, mobile apps and business software that help you reach customers and save time.</p>
          <p>Chennai, India</p>
          {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>}
        </div>
        <nav aria-label="Services">
          <h2>Services</h2>
          {services.map((s) => (
            <Link href={`/services/${s.slug}`} key={s.slug}>{s.name}</Link>
          ))}
        </nav>
        <nav aria-label="Company">
          <h2>Company</h2>
          <Link href="/about">About</Link>
          <Link href="/work">Our work</Link>
          <Link href="/process">How we work</Link>
          <Link href="/blog">Insights</Link>
        </nav>
        <div>
          <h2>Start a project</h2>
          <p>Tell us what you need. We’ll help you find the next step.</p>
          <Link href="/contact" className="pill lime">Talk to us <ArrowUpRight size={18} /></Link>
        </div>
      </div>
      <div className="ft-bottom">
        <span>© {new Date().getFullYear()} Cogriss</span>
        <div>
          <Link href="/legal/privacy-policy">Privacy policy</Link>
          <Link href="/legal/terms-of-service">Terms of use</Link>
        </div>
      </div>
    </footer>
  );
}
export function CTA() {
  return (
    <section className="cta-section">
      <div className="eyebrow">GREAT THINGS START WITH A CONVERSATION</div>
      <Link href="/contact" className="big-cta">
        Have a vision?
        <br />
        <span>Let’s build it.</span>
        <ArrowUpRight aria-hidden="true" />
      </Link>
      <p>Tell us what you’re thinking. We’ll help you find the next step.</p>
    </section>
  );
}
export function Reveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("seen");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);
  return null;
}
export function ProjectVisual({ kind }: { kind: string }) {
  return (
    <div className={"project-visual " + kind} aria-hidden="true">
      {kind === "learn" ? (
        <div className="learn-ui">
          <div className="learn-nav">
            learnwise<span>My learning / Courses</span>
          </div>
          <div className="learn-body">
            <small>MAKE ROOM FOR YOUR NEXT CHAPTER</small>
            <strong>
              Learn something
              <br />
              that moves you.
            </strong>
            <div className="learn-course">
              <span>01 / DESIGN FOUNDATIONS</span>
              <b>Your next lesson is ready.</b>
              <div className="learn-progress">
                <i />
              </div>
              <span>Course progress · Sample data</span>
            </div>
          </div>
        </div>
      ) : kind === "orbit" ? (
        <div className="orbit-ui">
          <div className="mock-side">
            <b>orbit.</b>
            <span>Overview</span>
            <span>Projects</span>
            <span>Team</span>
            <span>Reports</span>
          </div>
          <div className="mock-main">
            <div className="mock-heading">
              Your work, in focus.<span>+ New project</span>
            </div>
            <p>Monday, September 14</p>
            <div className="mock-stats">
              <div>
                <small>Projects in motion</small>
                <strong>24</strong>
              </div>
              <div>
                <small>Tasks completed</small>
                <strong>86%</strong>
              </div>
            </div>
            <div className="mock-chart">
              <span style={{ height: "30%" }} />
              <span style={{ height: "47%" }} />
              <span style={{ height: "40%" }} />
              <span style={{ height: "66%" }} />
              <span style={{ height: "58%" }} />
              <span style={{ height: "76%" }} />
              <span style={{ height: "92%" }} />
            </div>
            <div className="mock-row">
              Website launch <span>In progress</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="forma-ui">
          <div className="forma-nav">
            <b>forma.</b>
            <span>Objects &nbsp; About &nbsp; Bag (0)</span>
          </div>
          <div className="forma-body">
            <small>LESS, BUT BETTER.</small>
            <strong>
              Everyday.
              <br />
              Extraordinary.
            </strong>
            <div className="forma-rule" />
            <p>
              A considered collection
              <br />
              for the way you live.
            </p>
            <span className="forma-shop">Explore the collection ↗</span>
          </div>
          <div className="forma-bottom">Thoughtfully chosen. Made to stay.</div>
        </div>
      )}
    </div>
  );
}
export function ProjectGrid() {
  return <PortfolioGrid />;
}
export function ServiceList() {
  return (
    <div className="service-list">
      {services.map((s, i) => (
        <Link href={"/services/" + s.slug} key={s.slug}>
          <span className="service-num">0{i + 1}</span>
          <h3>{s.name}</h3>
          <span className="service-short">{s.eyebrow}</span>
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  );
}
export function FAQs() {
  return (
    <Accordion type="single" collapsible className="faq-list">
      {[
        [
          "What happens after I enquire?",
          "We start by understanding your goals, audience and current challenges. Then we agree on scope, priorities and a practical next step.",
        ],
        [
          "Can you work with an existing website or product?",
          "Yes. A focused review helps identify what to improve, what to keep and whether a phased redesign is right for your business.",
        ],
        [
          "How much does a project cost?",
          "Pricing depends on scope, integrations, content and timeline. Share your requirements and budget range so the proposal can match your priorities.",
        ],
        [
          "Will you support the product after launch?",
          "Maintenance, monitoring, fixes and future improvements can be included in an agreed support plan.",
        ],
        [
          "Do you work with clients outside Chennai?",
          "We support remote collaboration across India and internationally, with agreed meeting times and regular progress updates.",
        ],
      ].map(([q, a], i) => (
        <AccordionItem value={"" + i} key={q}>
          <AccordionTrigger>{q}</AccordionTrigger>
          <AccordionContent>{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
export function EnquiryForm() {
  const [selected, setSelected] = useState<string[]>([]);
  const [prepared, setPrepared] = useState("");
  const [requestedPackage, setRequestedPackage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [delivered, setDelivered] = useState<boolean | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setRequestedPackage(
        new URLSearchParams(window.location.search).get("package") || "",
      ),
    );
    return () => cancelAnimationFrame(frame);
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setDelivered(null);
    setSubmitting(true);

    const f = new FormData(e.currentTarget);
    const payload = {
      name: String(f.get("name") || ""),
      email: String(f.get("email") || ""),
      phone: String(f.get("phone") || ""),
      company: String(f.get("company") || ""),
      budget: String(f.get("budget") || ""),
      message: String(f.get("message") || ""),
      services: selected,
      requestedPackage,
    };

    const briefText = `COGRISS PROJECT ENQUIRY\nPackage: ${requestedPackage || "To discuss"}\nName: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone || "Not specified"}\nCompany: ${payload.company || "Not specified"}\nServices: ${selected.join(", ") || "Let’s discuss"}\nBudget: ${payload.budget || "To discuss"}\nProject: ${payload.message}`;

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        delivered?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(
          data.error ||
            "Could not send enquiry right now. You can still download your brief below.",
        );
        setPrepared(briefText);
        setDelivered(false);
        return;
      }

      setPrepared(briefText);
      setDelivered(Boolean(data.delivered));
    } catch {
      setError(
        "Network error while sending enquiry. You can still download your brief below.",
      );
      setPrepared(briefText);
      setDelivered(false);
    } finally {
      setSubmitting(false);
    }
  }

  function download() {
    const u = URL.createObjectURL(new Blob([prepared], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = u;
    a.download = "project-enquiry.txt";
    a.click();
    URL.revokeObjectURL(u);
  }
  return (
    <form onSubmit={submit} className="enquiry-form">
      <fieldset>
        {requestedPackage && (
          <p className="notice">
            Selected package: <strong>{requestedPackage}</strong>
          </p>
        )}
        <legend>I’m interested in…</legend>
        <div className="service-choices">
          {services.map((s) => (
            <button
              key={s.slug}
              type="button"
              aria-pressed={selected.includes(s.name)}
              onClick={() => {
                setSelected((v) =>
                  v.includes(s.name)
                    ? v.filter((x) => x !== s.name)
                    : [...v, s.name],
                );
                setPrepared("");
                setDelivered(null);
              }}
            >
              {s.name}
              {selected.includes(s.name) && <Check size={15} />}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="form-row">
        <label>
          Your name *
          <input
            name="name"
            autoComplete="name"
            placeholder="Alex Morgan"
            required
            maxLength={100}
            onChange={() => {
              setPrepared("");
              setDelivered(null);
            }}
          />
        </label>
        <label>
          Email address *
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="alex@company.com"
            required
            maxLength={200}
            onChange={() => {
              setPrepared("");
              setDelivered(null);
            }}
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          Phone (optional)
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Your contact number"
            maxLength={30}
            onChange={() => {
              setPrepared("");
              setDelivered(null);
            }}
          />
        </label>
        <label>
          Company
          <input
            name="company"
            autoComplete="organization"
            placeholder="Your company or idea"
            maxLength={150}
            onChange={() => {
              setPrepared("");
              setDelivered(null);
            }}
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          Approximate budget
          <input
            name="budget"
            placeholder="e.g. ₹2–5 lakh, or let’s discuss"
            maxLength={100}
            onChange={() => {
              setPrepared("");
              setDelivered(null);
            }}
          />
        </label>
      </div>
      <label>
        What would you like to build? *
        <textarea
          name="message"
          placeholder="A little about your goals, scope and timeline…"
          required
          minLength={15}
          maxLength={4000}
          rows={4}
          onChange={() => {
            setPrepared("");
            setDelivered(null);
          }}
        />
      </label>
      {error && (
        <p className="form-note" role="alert" style={{ color: "#ff7b7b" }}>
          {error}
        </p>
      )}
      <p className="form-note">
        Submit your brief directly to our team, or download a copy for your records.
      </p>
      <button className="pill lime" type="submit" disabled={submitting}>
        {submitting ? "Sending enquiry..." : "Send project enquiry"}{" "}
        <ArrowUpRight size={20} />
      </button>
      {prepared && (
        <div role="status" className="form-success">
          <Check />
          <div>
            <strong>
              {delivered
                ? "Your project enquiry has been sent."
                : "Your project brief is ready."}
            </strong>
            <p>
              {delivered
                ? "We’ve notified our team and sent a confirmation to your email."
                : "Email delivery is not configured yet—you can download or email your brief below."}
            </p>
            {!delivered && CONTACT_EMAIL && (
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Project enquiry&body=${encodeURIComponent(prepared)}`}
              >
                Send by email ↗
              </a>
            )}
            <button type="button" onClick={download}>
              Download enquiry ↓
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

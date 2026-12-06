import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CTA, FAQs } from "@/components/site";
import { Testimonials } from "@/components/portfolio";
import { KineticHero } from "@/components/kinetic-hero";
import { KineticStack } from "@/components/kinetic-stack";
import { BusinessChallenge } from "@/components/business-challenge";
import { HorizontalJourney } from "@/components/horizontal-journey";
import { CapabilitiesShowcase } from "@/components/capabilities-showcase";
import { ProjectShowcase } from "@/components/project-showcase";

const approachSteps = [
  [
    "01",
    "Understand",
    "Map your business goals, bottlenecks, users, and existing tools before proposing technology.",
  ],
  [
    "02",
    "Plan",
    "Define clear priorities, system architecture, integrations, and practical delivery milestones.",
  ],
  [
    "03",
    "Design",
    "Validate user journeys, wireframes, and interactive prototypes so every screen has purpose.",
  ],
  [
    "04",
    "Build",
    "Engineer web, mobile, backend, and automation systems in tested, transparent increments.",
  ],
  [
    "05",
    "Improve",
    "Launch carefully, measure real usage, and evolve the system as your business grows.",
  ],
] as const;

const partnerPillars = [
  [
    "01",
    "One partner across strategy, design & code",
    "No handoff gaps between marketing discovery, UX design, custom software, and automation.",
  ],
  [
    "02",
    "Built around real business workflows",
    "We design around how your sales, operations, accounts, and customers actually interact.",
  ],
  [
    "03",
    "Practical technology, transparent progress",
    "Honest scoping, readable dashboards, human-guided AI, and maintainable engineering from day one.",
  ],
] as const;

export default function Home() {
  return (
    <main>
      {/* 01 / HERO (designup.io-inspired kinetic 3D particle hero) */}
      <KineticHero />

      {/* Kinetic technology marquee bridging hero -> challenge */}
      <KineticStack />

      {/* 02 / THE BUSINESS CHALLENGE */}
      <BusinessChallenge />

      {/* 03 / BUSINESS TRANSFORMATION STORIES (LEFT-TO-RIGHT SCROLL JOURNEY) */}
      <HorizontalJourney />

      {/* 04 / WHAT WE BUILD (designup.io-style 3D runway pullback) */}
      <CapabilitiesShowcase />

      {/* 05 / SELECTED WORK (bdsn.club full-bleed parallax showcase) */}
      <section className="work-section work-showcase-section" id="selected-work">
        <div className="section-pad work-showcase-head">
          <div className="section-heading">
            <div>
              <div className="eyebrow">05 / SELECTED WORK</div>
              <h2>
                See the thinking.
                <br />
                <span>Feel the difference.</span>
              </h2>
            </div>
            <div>
              <p>
                Real product work across mobile, web, commerce, and internal
                platforms. Screens and contribution details come from our supplied
                portfolio.
              </p>
              <Link href="/work" className="text-link">
                Explore our work <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
        </div>
        <ProjectShowcase />
      </section>

      <Testimonials />

      {/* 06 / OUR APPROACH */}
      <section className="process-section section-pad" id="our-approach">
        <div className="section-heading">
          <div>
            <div className="eyebrow">06 / OUR APPROACH</div>
            <h2>
              Understand first.
              <br />
              <span>Build what lasts.</span>
            </h2>
          </div>
          <Link href="/process" className="text-link">
            Our full delivery process <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="approach-grid">
          {approachSteps.map(([num, title, desc]) => (
            <div className="approach-step" key={num}>
              <span>{num}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 07 / WHY COGRISS */}
      <section className="partner-section section-pad" id="why-cogriss">
        <div>
          <div className="eyebrow">07 / WHY COGRISS</div>
          <h2>
            One technology partner.
            <br />A clearer journey.
            <br />
            <span>A longer view.</span>
          </h2>
          <p className="partner-intro-copy">
            Instead of coordinating separate marketing freelancers, web
            agencies, software vendors, and automation consultants, work with
            one aligned team that connects strategy, engineering, and ongoing
            improvement.
          </p>
          <Link className="text-link" href="/about">
            Get to know COGRISS <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="principles">
          {partnerPillars.map(([n, t, d]) => (
            <div className="why-card" key={n}>
              <span>{n}</span>
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="industry-band section-pad">
        <div className="eyebrow">BUILT AROUND YOUR WORLD</div>
        <h2>
          Different industries.
          <br />
          <span>Shared ambition.</span>
        </h2>
        <div className="industry-links">
          {[
            "Startups",
            "SMEs",
            "Retail & e-commerce",
            "Education",
            "Healthcare",
            "Logistics",
            "Enterprises",
            "Agencies",
          ].map((x) => (
            <Link key={x} href="/industries">
              {x}
              <ArrowUpRight size={16} />
            </Link>
          ))}
        </div>
      </section>

      <section className="faq-section section-pad">
        <div>
          <div className="eyebrow">BEFORE WE BUILD</div>
          <h2>
            Good questions.
            <br />
            <span>Clear answers.</span>
          </h2>
        </div>
        <FAQs />
      </section>

      {/* 08 / FINAL CTA */}
      <CTA />
    </main>
  );
}

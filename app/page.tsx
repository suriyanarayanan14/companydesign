import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ServicesMotion } from "@/components/svc-motion";
import { CTA, FAQs } from "@/components/site";
import { KineticHero } from "@/components/kinetic-hero";
import { CapabilitiesShowcase } from "@/components/capabilities-showcase";
import { ProjectShowcase } from "@/components/project-showcase";

const approachSteps = [
  ["We listen", "We learn about your business, your customers and the problem.", "a clear requirement summary."],
  ["We plan", "We agree what to build first, the timeline and the cost.", "a written proposal."],
  ["We design", "You see the screens before development starts.", "a clickable prototype."],
  ["We build", "We develop in small stages and test as we go.", "regular working demos."],
  ["We support", "We launch, fix issues and improve with you.", "a live product and a support plan."],
] as const;

export default function Home() {
  return (
    <main>
      {/* 01 / HERO (designup.io-inspired kinetic 3D particle hero) */}
      <KineticHero />




      {/* 04 / WHAT WE BUILD (designup.io-style 3D runway pullback) */}
      <CapabilitiesShowcase />

      {/* 05 / SELECTED WORK (bdsn.club full-bleed parallax showcase) */}
      <section className="work-section work-showcase-section" id="selected-work">
        <div className="section-pad work-showcase-head">
          <div className="section-heading">
            <div>
              <div className="eyebrow">SELECTED WORK</div>
              <h2>
                See the thinking.
                <br />
                <span>Feel the difference.</span>
              </h2>
            </div>
            <div>
              <p>
                Real product work across mobile, web, commerce, and internal
                platforms. 
              </p>
              <Link href="/work" className="text-link">
                Explore our work <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
        </div>
        <ProjectShowcase />
      </section>


      <section className="svc section-pad" id="our-approach">
        <ServicesMotion id="our-approach" />
        <header className="svc-head">
          <h2>How we work with you</h2>
          <p>Five clear steps, so you always know what happens next and what you get.</p>
        </header>
        <ol className="steps">
          {approachSteps.map(([title, desc, result], i) => (
            <li className="svc-card" key={title}>
              <b>{i + 1}</b>
              <h3>{title}</h3>
              <p>{desc}</p>
              <small>You get: {result}</small>
            </li>
          ))}
        </ol>
        <Link href="/process" className="text-link">See the full process <ArrowUpRight size={18} /></Link>
      </section>

      <section className="svc section-pad" id="faq">
        <ServicesMotion id="faq" />
        <div className="faq-grid">
          <header className="svc-head">
            <h2>Questions before you start</h2>
            <p>Have a different question? Ask us directly.</p>
            <Link href="/contact" className="pill lime">Contact us <ArrowUpRight size={18} /></Link>
          </header>
          <div className="svc-foot"><FAQs /></div>
        </div>
      </section>

      {/* 08 / FINAL CTA */}
      <CTA />
    </main>
  );
}

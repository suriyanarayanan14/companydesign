import { CTA } from "@/components/site";
import { PortfolioGrid } from "@/components/portfolio";
import { WorkFilters } from "@/components/cogriss";
export const metadata = {
  title: "Selected work",
  description:
    "Explore delivered and development-stage web, mobile, commerce and education projects represented in the Cogriss portfolio.",
};
export default function Work() {
  return (
    <main>
      <section className="page-intro section-pad">
        <div className="eyebrow">SELECTED WORK</div>
        <h1>
          Digital products.
          <br />
          <span>Thought through.</span>
        </h1>
        <p>
          Web and mobile products we have worked on, and what we did on each.
        </p>
      </section>
      <section className="section-pad">
        <WorkFilters>
          <PortfolioGrid />
        </WorkFilters>
      </section>
      <CTA />
    </main>
  );
}

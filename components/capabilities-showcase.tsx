import Link from "next/link";
import { ServicesMotion } from "@/components/svc-motion";
import { ArrowUpRight, Check, Code2, Megaphone, ShoppingBag, LayoutDashboard, Smartphone, Workflow } from "lucide-react";

const groups = [
  {
    title: "Win more customers",
    intro: "Be easy to find, easy to trust and easy to buy from.",
    items: [
      { slug: "web-development", icon: Code2, name: "Websites", need: "You need a professional presence that brings enquiries.", points: ["Business websites and landing pages", "Customer portals", "Easy content updates"] },
      { slug: "digital-marketing", icon: Megaphone, name: "Digital marketing and SEO", need: "People can’t find you when they search.", points: ["Search and local SEO", "Content and paid campaign planning", "Tracking of what brings enquiries"] },
      { slug: "ecommerce", icon: ShoppingBag, name: "Online stores", need: "You want to sell your products online.", points: ["Store design and setup", "Payments and shipping", "Orders and inventory"] },
    ],
  },
  {
    title: "Run your business better",
    intro: "Spend less time on manual work and see what is happening.",
    items: [
      { slug: "custom-software", icon: LayoutDashboard, name: "Business software", need: "Your work is spread across spreadsheets and notebooks.", points: ["CRM and ERP systems", "Dashboards and reports", "Upgrades to old software"] },
      { slug: "mobile-app-development", icon: Smartphone, name: "Mobile apps", need: "Your customers or field team work from their phones.", points: ["Android and iOS apps", "Payments and notifications", "App store release and support"] },
      { slug: "ai-automation", icon: Workflow, name: "AI and automation", need: "Your team repeats the same tasks every day.", points: ["Automated workflows", "Document reading and data entry", "AI assistants with human review"] },
    ],
  },
];

export function CapabilitiesShowcase() {
  return (
    <section className="svc section-pad" id="how-we-help">
      <ServicesMotion />
      <header className="svc-head">
        <h2>How we help your business</h2>
        <p>Pick the problem that sounds like yours. We design, build and support the solution.</p>
      </header>
      {groups.map((group) => (
        <div className="svc-group" key={group.title}>
          <div>
            <h3>{group.title}</h3>
            <p>{group.intro}</p>
          </div>
          <div className="svc-grid">
            {group.items.map(({ slug, icon: Icon, name, need, points }) => (
              <Link href={`/services/${slug}`} className="svc-card" key={slug}>
                <Icon className="svc-icon" size={28} aria-hidden="true" />
                <h4>{name}</h4>
                <p>{need}</p>
                <ul>
                  {points.map((point) => (
                    <li key={point}><Check size={15} aria-hidden="true" />{point}</li>
                  ))}
                </ul>
                <span>View service <ArrowUpRight size={16} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
      ))}
      <div className="svc-foot">
        <p>Not sure which one you need?</p>
        <Link href="/contact" className="pill lime">Tell us your problem <ArrowUpRight size={18} /></Link>
      </div>
    </section>
  );
}

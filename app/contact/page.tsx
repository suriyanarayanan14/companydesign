import { ContactHub } from "@/components/contact-hub";

export const metadata = {
  title: "Start a project",
  description:
    "Schedule a meeting or prepare your Cogriss project brief with your goals, scope, service interests and budget.",
};

export default function Contact() {
  return (
    <main className="contact-page section-pad">
      <div className="contact-intro">
        <div className="eyebrow">START YOUR COGRISS PROJECT</div>
        <h1>
          Your next
          <br />
          chapter
          <br />
          <span>starts here.</span>
        </h1>
        <p>
          Have a challenge, an idea, or a product that needs a fresh
          perspective? Book a live call or send us your brief.
        </p>
        <div className="contact-meta">
          <span>BASED IN</span>
          <p>Chennai, India</p>
          <span>WORKING WITH</span>
          <p>
            Startups. Growing businesses.
            <br />
            People with a vision.
          </p>
        </div>
      </div>
      <div className="contact-form-wrap">
        <ContactHub initialMode="meeting" />
      </div>
    </main>
  );
}

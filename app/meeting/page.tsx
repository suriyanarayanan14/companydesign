import { MeetingScheduler } from "@/components/meeting-scheduler";

export const metadata = {
  title: "Schedule a meeting",
  description:
    "Book a discovery call, project scoping session, or technical consultation with the Cogriss team.",
};

export default function MeetingPage() {
  return (
    <main className="meeting-page section-pad">
      <div className="meeting-page-head">
        <div>
          <div className="eyebrow">BOOK A CALL</div>
          <h1>
            Let&apos;s plan your build <span>together.</span>
          </h1>
        </div>
        <div className="meeting-page-sub">
          <p>
            Choose a date and time that works for you to talk through your
            goals, architecture and timeline.
          </p>
          <span className="meeting-page-meta">
            Chennai, India · 30–45 min live video call
          </span>
        </div>
      </div>

      <MeetingScheduler />
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Calendar, FileText } from "lucide-react";
import { EnquiryForm } from "@/components/site";
import { MeetingScheduler } from "@/components/meeting-scheduler";

export function ContactHub({
  initialMode = "meeting",
}: {
  initialMode?: "meeting" | "brief";
}) {
  const [mode, setMode] = useState<"meeting" | "brief">(initialMode);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      const pkg = params.get("package");
      if (tab === "meeting") {
        setMode("meeting");
      } else if (tab === "brief" || pkg) {
        setMode("brief");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div>
      <div
        className="contact-mode-tabs"
        role="tablist"
        aria-label="Contact options"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "meeting"}
          className="contact-mode-tab"
          onClick={() => setMode("meeting")}
        >
          <Calendar size={15} /> Schedule a Meeting
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "brief"}
          className="contact-mode-tab"
          onClick={() => setMode("brief")}
        >
          <FileText size={15} /> Send Project Brief
        </button>
      </div>

      {mode === "meeting" ? <MeetingScheduler /> : <EnquiryForm />}
    </div>
  );
}

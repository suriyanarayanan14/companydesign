"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Globe,
  User,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import type { MeetingBooking, MeetingSlot } from "@/app/api/meetings/route";
import "@/app/meeting.css";

const TIME_SLOTS = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:30 PM",
  "04:00 PM",
  "05:30 PM",
  "06:30 PM",
];

const MEETING_TYPES = [
  "Discovery Call (30 min)",
  "Project Scoping (45 min)",
  "Technical Consultation (30 min)",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDefaultAvailableDate(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  return d;
}

function formatSidebarDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatSlotHeading(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function buildIcsContent(booking: MeetingBooking): string {
  const [timePart, meridiem] = booking.time.split(" ");
  const [rawH, rawM] = timePart.split(":").map(Number);
  let hours = rawH % 12;
  if (meridiem === "PM") hours += 12;

  const start = new Date(`${booking.date}T00:00:00`);
  start.setHours(hours, rawM, 0, 0);
  const durationMins = booking.meetingType.includes("45") ? 45 : 30;
  const end = new Date(start.getTime() + durationMins * 60_000);

  const fmtUtc = (dt: Date) =>
    dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Cogriss Studio//Meeting Scheduler//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@cogriss.com`,
    `DTSTAMP:${fmtUtc(new Date())}`,
    `DTSTART:${fmtUtc(start)}`,
    `DTEND:${fmtUtc(end)}`,
    `SUMMARY:Cogriss ${booking.meetingType} — ${booking.name}`,
    `DESCRIPTION:Booking ID: ${booking.id}\\nHost: ${booking.host.name}\\nCompany: ${booking.company}\\nAgenda: ${booking.notes}`,
    "LOCATION:Online Video Call (Link will be shared via email)",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function MeetingScheduler() {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const defaultDate = useMemo(() => getDefaultAvailableDate(), []);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(defaultDate.getFullYear(), defaultDate.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(() =>
    toIsoDate(defaultDate),
  );
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedStartIso, setSelectedStartIso] = useState<string>("");
  const [step, setStep] = useState<"datetime" | "details" | "confirmed">(
    "datetime",
  );
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [availableSlots, setAvailableSlots] = useState<MeetingSlot[]>(() =>
    TIME_SLOTS.map((label) => ({ label })),
  );
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadedKey, setLoadedKey] = useState<string>("");
  const currentSlotKey = `${selectedDate}|${timezone}`;
  const loadingSlots = loadedKey !== currentSlotKey;

  const [meetingType, setMeetingType] = useState(MEETING_TYPES[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] =
    useState<MeetingBooking | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz) setTimezone(tz);
      } catch {
        // keep default
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(
      `/api/meetings?date=${encodeURIComponent(selectedDate)}&timezone=${encodeURIComponent(timezone)}`,
    )
      .then((res) => res.json())
      .then(
        (data: {
          ok?: boolean;
          availableSlots?: MeetingSlot[];
          bookedSlots?: string[];
        }) => {
          if (cancelled) return;
          const booked = Array.isArray(data.bookedSlots)
            ? data.bookedSlots
            : [];
          setBookedSlots(booked);

          if (Array.isArray(data.availableSlots)) {
            setAvailableSlots(data.availableSlots);
            const stillAvailable = data.availableSlots.some(
              (s) => s.label === selectedTime,
            );
            if (!stillAvailable && selectedTime) {
              setSelectedTime("");
              setSelectedStartIso("");
            }
          } else {
            setAvailableSlots(TIME_SLOTS.map((label) => ({ label })));
            if (booked.includes(selectedTime)) {
              setSelectedTime("");
              setSelectedStartIso("");
            }
          }
        },
      )
      .catch(() => {
        if (!cancelled) {
          setBookedSlots([]);
          setAvailableSlots(TIME_SLOTS.map((label) => ({ label })));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadedKey(currentSlotKey);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDate, timezone, currentSlotKey, selectedTime]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDayIdx = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ date: Date | null; iso: string; available: boolean }> =
      [];
    for (let i = 0; i < firstDayIdx; i += 1) {
      cells.push({ date: null, iso: `empty-${i}`, available: false });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const d = new Date(year, month, day);
      d.setHours(0, 0, 0, 0);
      const isPast = d.getTime() < today.getTime();
      const isSunday = d.getDay() === 0;
      cells.push({
        date: d,
        iso: toIsoDate(d),
        available: !isPast && !isSunday,
      });
    }
    return cells;
  }, [viewMonth, today]);

  const canGoPrevMonth =
    viewMonth.getFullYear() > today.getFullYear() ||
    viewMonth.getMonth() > today.getMonth();

  const monthTitle = viewMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  function shiftMonth(delta: number) {
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1),
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedDate,
          time: selectedTime,
          startIso: selectedStartIso || undefined,
          timezone,
          meetingType,
          name,
          email,
          company,
          notes,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        booking?: MeetingBooking;
      };
      if (!res.ok || !data.ok || !data.booking) {
        setError(data.error || "Unable to schedule meeting. Please try again.");
        if (res.status === 409) {
          setBookedSlots((prev) => [...prev, selectedTime]);
        }
        return;
      }

      setConfirmedBooking(data.booking);
      setBookedSlots((prev) => [...prev, selectedTime]);
      setStep("confirmed");
    } catch {
      setError("Network error while scheduling. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function downloadIcs() {
    if (!confirmedBooking) return;
    const ics = buildIcsContent(confirmedBooking);
    const url = URL.createObjectURL(
      new Blob([ics], { type: "text/calendar;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `cogriss-meeting-${confirmedBooking.id.toLowerCase()}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetBooking() {
    setConfirmedBooking(null);
    setSelectedTime("");
    setSelectedStartIso("");
    setName("");
    setEmail("");
    setCompany("");
    setNotes("");
    setError("");
    setStep("datetime");
  }

  const step1Done = Boolean(selectedDate) && (Boolean(selectedTime) || step !== "datetime");
  const step2Done = step !== "datetime" && Boolean(selectedTime);
  const step3Done = step === "confirmed";

  return (
    <div className="mtg-card" aria-label="Schedule a meeting with Cogriss">
      {/* Left Sidebar matching reference layout */}
      <aside className="mtg-sidebar">
        <div className="mtg-brand">
          <BrandMark size={24} />
          <span>COGRISS</span>
        </div>

        <div className="mtg-host">
          <Image
            src="/team/suriya-narayanan.svg"
            alt="Suriya Narayanan"
            width={52}
            height={52}
            className="mtg-host-avatar"
          />
          <div>
            <div className="mtg-host-role">Full Stack & Mobile Lead</div>
            <div className="mtg-host-name">Suriya Narayanan</div>
          </div>
          <p className="mtg-host-desc">
            Pick a date and time for a live video call to discuss your product,
            timeline and architecture.
          </p>
        </div>

        <div className="mtg-steps" aria-label="Booking progress">
          <div
            className={`mtg-step ${step === "datetime" ? "is-active" : ""} ${step1Done ? "is-done" : ""}`}
          >
            <div className="mtg-step-icon">
              <Calendar size={14} />
            </div>
            <div className="mtg-step-text">
              <span className="mtg-step-label">Date</span>
              <span className="mtg-step-value">
                {selectedDate ? formatSidebarDate(selectedDate) : "Select date"}
              </span>
            </div>
          </div>

          <div
            className={`mtg-step ${step === "datetime" && selectedDate ? "is-active" : ""} ${step2Done ? "is-done" : ""}`}
          >
            <div className="mtg-step-icon">
              <Clock size={14} />
            </div>
            <div className="mtg-step-text">
              <span className="mtg-step-label">Time</span>
              <span className="mtg-step-value">
                {selectedTime || "Select time"}
              </span>
            </div>
          </div>

          <div
            className={`mtg-step ${step === "details" ? "is-active" : ""} ${step3Done ? "is-done" : ""}`}
          >
            <div className="mtg-step-icon">
              <User size={14} />
            </div>
            <div className="mtg-step-text">
              <span className="mtg-step-label">Enter details</span>
              {step === "confirmed" && confirmedBooking && (
                <span className="mtg-step-value">{confirmedBooking.name}</span>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Right Main Panel */}
      <div className="mtg-main">
        {step === "datetime" && (
          <>
            <div className="mtg-main-header">
              <h2>Select Date &amp; Time</h2>
              <span className="mtg-tz-pill">
                <Globe size={13} />
                {timezone}
              </span>
            </div>

            <div className="mtg-picker-grid">
              {/* Calendar */}
              <div className="mtg-calendar">
                <div className="mtg-cal-nav">
                  <button
                    type="button"
                    className="mtg-cal-btn"
                    onClick={() => shiftMonth(-1)}
                    disabled={!canGoPrevMonth}
                    aria-label="Previous month"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span>{monthTitle}</span>
                  <button
                    type="button"
                    className="mtg-cal-btn"
                    onClick={() => shiftMonth(1)}
                    aria-label="Next month"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <div className="mtg-cal-weekdays">
                  {WEEKDAYS.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>

                <div className="mtg-cal-grid" role="grid" aria-label={monthTitle}>
                  {calendarDays.map((cell) => {
                    if (!cell.date) {
                      return <span key={cell.iso} aria-hidden="true" />;
                    }
                    const isSelected = cell.iso === selectedDate;
                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={!cell.available}
                        aria-pressed={isSelected}
                        aria-label={cell.date.toDateString()}
                        className={`mtg-cal-day ${cell.available ? "is-available" : ""} ${isSelected ? "is-selected" : ""}`}
                        onClick={() => {
                          setSelectedDate(cell.iso);
                          setSelectedTime("");
                          setSelectedStartIso("");
                        }}
                      >
                        {cell.date.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots */}
              <div className="mtg-slots">
                <div className="mtg-slots-head">
                  {formatSlotHeading(selectedDate)}
                </div>
                <div className="mtg-slots-list">
                  {availableSlots.length === 0 && !loadingSlots ? (
                    <p className="mtg-host-desc" style={{ padding: "8px 0" }}>
                      No slots available on this date. Please choose another day.
                    </p>
                  ) : (
                    availableSlots.map((slot) => {
                      const isBooked = bookedSlots.includes(slot.label);
                      const isSelected = selectedTime === slot.label;
                      return (
                        <div key={slot.startIso || slot.label} className="mtg-slot-row">
                          <button
                            type="button"
                            disabled={isBooked || loadingSlots}
                            aria-pressed={isSelected}
                            className={`mtg-slot-btn ${isSelected ? "is-selected" : ""}`}
                            onClick={() => {
                              setSelectedTime(slot.label);
                              setSelectedStartIso(slot.startIso || "");
                            }}
                          >
                            {slot.label}
                          </button>
                          {isSelected && (
                            <button
                              type="button"
                              className="mtg-next-btn"
                              onClick={() => setStep("details")}
                            >
                              Next
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {step === "details" && (
          <>
            <div className="mtg-main-header">
              <button
                type="button"
                className="mtg-back-btn"
                onClick={() => {
                  setError("");
                  setStep("datetime");
                }}
              >
                <ArrowLeft size={14} /> Back
              </button>
              <h2>Enter Your Details</h2>
            </div>

            <div className="mtg-summary-bar">
              <span className="mtg-summary-chip">
                <Calendar size={14} /> {formatSidebarDate(selectedDate)}
              </span>
              <span className="mtg-summary-chip">
                <Clock size={14} /> {selectedTime} ({timezone})
              </span>
            </div>

            <form onSubmit={handleSubmit} className="mtg-details-form">
              <div className="mtg-field">
                <span>Meeting type</span>
                <div className="mtg-types">
                  {MEETING_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className="mtg-type-btn"
                      aria-pressed={meetingType === type}
                      onClick={() => setMeetingType(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mtg-details-grid">
                <label className="mtg-field">
                  Your name *
                  <input
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    autoComplete="name"
                  />
                </label>

                <label className="mtg-field">
                  Work email *
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    autoComplete="email"
                  />
                </label>
              </div>

              <label className="mtg-field">
                Company / Organization
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acme Labs"
                  autoComplete="organization"
                />
              </label>

              <label className="mtg-field">
                What would you like to discuss?
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share your project goals, timeline, or questions for the call..."
                />
              </label>

              {error && (
                <div className="mtg-error" role="alert">
                  {error}
                </div>
              )}

              <div>
                <button
                  type="submit"
                  className="pill lime"
                  disabled={submitting}
                >
                  {submitting ? "Scheduling..." : "Schedule Meeting"}
                </button>
              </div>
            </form>
          </>
        )}

        {step === "confirmed" && confirmedBooking && (
          <div className="mtg-confirm">
            <div className="mtg-confirm-badge">
              <Check size={22} />
            </div>
            <div>
              <h2>Meeting Confirmed</h2>
              <p className="mtg-host-desc" style={{ marginTop: 6 }}>
                Your meeting is booked with {confirmedBooking.host.name}.{" "}
                {confirmedBooking.emailSent
                  ? "A confirmation and calendar invite have been sent to your email."
                  : "Save the calendar invite below."}
              </p>
            </div>

            <div className="mtg-confirm-meta">
              <div>
                <span>Reference ID</span>
                <strong>{confirmedBooking.id}</strong>
              </div>
              <div>
                <span>Meeting Type</span>
                <strong>{confirmedBooking.meetingType}</strong>
              </div>
              <div>
                <span>Date &amp; Time</span>
                <strong>
                  {formatSidebarDate(confirmedBooking.date)} ·{" "}
                  {confirmedBooking.time}
                </strong>
              </div>
              <div>
                <span>Timezone</span>
                <strong>{confirmedBooking.timezone}</strong>
              </div>
              <div>
                <span>Attendee</span>
                <strong>
                  {confirmedBooking.name} ({confirmedBooking.email})
                </strong>
              </div>
              <div>
                <span>Company</span>
                <strong>{confirmedBooking.company}</strong>
              </div>
            </div>

            <div className="mtg-confirm-actions">
              {confirmedBooking.meetingUrl && (
                <a
                  href={confirmedBooking.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill lime"
                >
                  <ExternalLink size={16} /> Join Video Call
                </a>
              )}
              <button
                type="button"
                className={confirmedBooking.meetingUrl ? "mtg-back-btn" : "pill lime"}
                onClick={downloadIcs}
              >
                <Download size={16} /> Download Calendar Invite (.ics)
              </button>
              <button
                type="button"
                className="mtg-back-btn"
                onClick={resetBooking}
              >
                Book another meeting
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

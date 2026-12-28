import { NextResponse } from "next/server";
import {
  createCalBooking,
  getCalAvailableSlots,
  isCalConfigured,
} from "@/lib/cal";
import { sendMeetingEmails } from "@/lib/email";
import {
  getAdminSettings,
  getBookedSlotsForDate,
  saveMeeting,
} from "@/lib/store";

export interface MeetingSlot {
  label: string;
  startIso?: string;
}

export interface MeetingBooking {
  id: string;
  date: string;
  time: string;
  timezone: string;
  meetingType: string;
  host: {
    name: string;
    role: string;
  };
  name: string;
  email: string;
  company: string;
  notes: string;
  createdAt: string;
  provider: "cal.com" | "local";
  meetingUrl?: string;
  emailSent?: boolean;
}

interface MeetingPayload {
  date?: string;
  time?: string;
  startIso?: string;
  timezone?: string;
  meetingType?: string;
  name?: string;
  email?: string;
  company?: string;
  notes?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const DEFAULT_SLOTS = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:30 PM",
  "04:00 PM",
  "05:30 PM",
  "06:30 PM",
];

const VALID_SLOTS = new Set(DEFAULT_SLOTS);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = (searchParams.get("date") || "").trim();
  const timezone = (searchParams.get("timezone") || "Asia/Kolkata")
    .trim()
    .slice(0, 80);

  if (!DATE_RE.test(date)) {
    return NextResponse.json(
      { ok: false, error: "Please provide a valid date (YYYY-MM-DD)." },
      { status: 400 },
    );
  }

  if (isCalConfigured()) {
    try {
      const calSlots = await getCalAvailableSlots(date, timezone);
      if (calSlots) {
        return NextResponse.json({
          ok: true,
          date,
          provider: "cal.com",
          availableSlots: calSlots,
          bookedSlots: [],
        });
      }
    } catch {
      // Fall through to local slots if Cal.com API is temporarily unreachable
    }
  }

  const bookedSlots = getBookedSlotsForDate(date);
  const availableSlots: MeetingSlot[] = DEFAULT_SLOTS.filter(
    (s) => !bookedSlots.includes(s),
  ).map((label) => ({ label }));

  return NextResponse.json({
    ok: true,
    date,
    provider: "local",
    availableSlots,
    bookedSlots,
  });
}

export async function POST(req: Request) {
  let body: MeetingPayload;
  try {
    body = (await req.json()) as MeetingPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const date = (body.date || "").trim();
  const time = (body.time || "").trim();
  const startIso = (body.startIso || "").trim();
  const timezone = (body.timezone || "Asia/Kolkata").trim().slice(0, 80);
  const meetingType = (body.meetingType || "Discovery Call (30 min)")
    .trim()
    .slice(0, 100);
  const name = (body.name || "").trim();
  const email = (body.email || "").trim();
  const company = (body.company || "").trim().slice(0, 120);
  const notes = (body.notes || "").trim().slice(0, 2000);

  if (!DATE_RE.test(date)) {
    return NextResponse.json(
      { ok: false, error: "Please select a valid meeting date." },
      { status: 400 },
    );
  }

  const parsedDate = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.getDay() === 0) {
    return NextResponse.json(
      { ok: false, error: "Selected date is unavailable." },
      { status: 400 },
    );
  }

  if (!time) {
    return NextResponse.json(
      { ok: false, error: "Please select a valid time slot." },
      { status: 400 },
    );
  }

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name (at least 2 characters)." },
      { status: 400 },
    );
  }

  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  let provider: "cal.com" | "local" = "local";
  let bookingId = `MTG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  let meetingUrl: string | undefined;

  if (isCalConfigured() && startIso) {
    try {
      const calResult = await createCalBooking({
        startIso,
        timezone,
        meetingType,
        name,
        email,
        company,
        notes,
      });
      provider = "cal.com";
      bookingId = calResult.uid;
      meetingUrl = calResult.meetingUrl;
    } catch (err) {
      const status = (err as { status?: number }).status;
      const message =
        err instanceof Error
          ? err.message
          : "Unable to book slot on Cal.com.";
      if (status === 409) {
        return NextResponse.json(
          {
            ok: false,
            error: "That time slot was just booked. Please pick another slot.",
          },
          { status: 409 },
        );
      }
      return NextResponse.json({ ok: false, error: message }, { status: 502 });
    }
  } else {
    if (!VALID_SLOTS.has(time)) {
      return NextResponse.json(
        { ok: false, error: "Please select a valid time slot." },
        { status: 400 },
      );
    }

    const existing = getBookedSlotsForDate(date);
    if (existing.includes(time)) {
      return NextResponse.json(
        {
          ok: false,
          error: "That time slot was just booked. Please pick another slot.",
        },
        { status: 409 },
      );
    }
  }

  const settings = getAdminSettings();
  const host = {
    name: settings.hostName || "Suriya Narayanan",
    role: settings.hostRole || "Full Stack & Mobile Lead",
  };

  const booking: MeetingBooking = {
    id: bookingId,
    date,
    time,
    timezone,
    meetingType,
    host,
    name,
    email,
    company: company || "Not specified",
    notes: notes || "Not specified",
    createdAt: new Date().toISOString(),
    provider,
    meetingUrl,
  };

  const emailResult = await sendMeetingEmails(booking);
  booking.emailSent = emailResult.teamNotified || emailResult.attendeeNotified;

  saveMeeting({
    ...booking,
    startIso: startIso || undefined,
    status: "confirmed",
  });

  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "meeting", ...booking }),
      });
    } catch {
      // Non-fatal: booking still succeeds
    }
  }

  return NextResponse.json({ ok: true, booking }, { status: 201 });
}

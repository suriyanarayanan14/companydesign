import { NextResponse } from "next/server";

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
}

interface MeetingPayload {
  date?: string;
  time?: string;
  timezone?: string;
  meetingType?: string;
  name?: string;
  email?: string;
  company?: string;
  notes?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const VALID_SLOTS = new Set([
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:30 PM",
  "04:00 PM",
  "05:30 PM",
  "06:30 PM",
]);

const HOST = {
  name: "Suriya Narayanan",
  role: "Full Stack & Mobile Lead",
};

// In-memory store per server instance to prevent double-booking during a session.
const bookedByDate = new Map<string, Set<string>>();

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = (searchParams.get("date") || "").trim();

  if (!DATE_RE.test(date)) {
    return NextResponse.json(
      { ok: false, error: "Please provide a valid date (YYYY-MM-DD)." },
      { status: 400 },
    );
  }

  const bookedSlots = Array.from(bookedByDate.get(date) ?? []);
  return NextResponse.json({ ok: true, date, bookedSlots });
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

  if (!VALID_SLOTS.has(time)) {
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

  const existing = bookedByDate.get(date) ?? new Set<string>();
  if (existing.has(time)) {
    return NextResponse.json(
      {
        ok: false,
        error: "That time slot was just booked. Please pick another slot.",
      },
      { status: 409 },
    );
  }

  existing.add(time);
  bookedByDate.set(date, existing);

  const id = `MTG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const booking: MeetingBooking = {
    id,
    date,
    time,
    timezone,
    meetingType,
    host: HOST,
    name,
    email,
    company: company || "Not specified",
    notes: notes || "Not specified",
    createdAt: new Date().toISOString(),
  };

  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "meeting", ...booking }),
      });
    } catch {
      // Non-fatal: booking still succeeds and user can download .ics
    }
  }

  return NextResponse.json({ ok: true, booking }, { status: 201 });
}

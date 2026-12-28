import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { cancelCalBooking, isCalConfigured, listCalBookings } from "@/lib/cal";
import { sendCustomEmail, sendMeetingEmails } from "@/lib/email";
import {
  deleteMeetingRecord,
  getAdminSettings,
  listMeetings,
  saveMeeting,
  updateMeeting,
  type MeetingStatus,
} from "@/lib/store";

const VALID_STATUSES = new Set<MeetingStatus>([
  "confirmed",
  "completed",
  "cancelled",
]);

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ ok: true, meetings: listMeetings() });
}

// Sync recent bookings from Cal.com into the local store
export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (!isCalConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Cal.com is not configured in environment variables." },
      { status: 400 },
    );
  }

  try {
    const remote = await listCalBookings();
    const existingIds = new Set(listMeetings().map((m) => m.id));
    const settings = getAdminSettings();
    let syncedCount = 0;

    for (const item of remote) {
      const startDt = new Date(item.start);
      const tz = item.attendeeTimeZone || "UTC";
      const dateParts = new Intl.DateTimeFormat("en-CA", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        timeZone: tz,
      }).formatToParts(startDt);
      const date = `${dateParts.find((p) => p.type === "year")?.value ?? "2026"}-${dateParts.find((p) => p.type === "month")?.value ?? "01"}-${dateParts.find((p) => p.type === "day")?.value ?? "01"}`;
      const time = new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: tz,
      }).format(startDt);

      const status: MeetingStatus =
        item.status === "cancelled" || item.status === "rejected"
          ? "cancelled"
          : "confirmed";

      if (!existingIds.has(item.uid)) {
        syncedCount += 1;
      }

      saveMeeting({
        id: item.uid,
        date,
        time,
        startIso: item.start,
        timezone: tz,
        meetingType: item.title,
        host: {
          name: settings.hostName || "Suriya Narayanan",
          role: settings.hostRole || "Full Stack & Mobile Lead",
        },
        name: item.attendeeName,
        email: item.attendeeEmail,
        company: "Cal.com Booking",
        notes: item.notes || "Booked via Cal.com",
        createdAt: item.start,
        status,
        provider: "cal.com",
        meetingUrl: item.meetingUrl,
      });
    }

    return NextResponse.json({
      ok: true,
      syncedCount,
      meetings: listMeetings(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to sync Cal.com bookings.",
      },
      { status: 502 },
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    id?: string;
    action?: "status" | "resend_invite";
    status?: MeetingStatus;
    notes?: string;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const id = (body.id || "").trim();
  const target = listMeetings().find((m) => m.id === id);
  if (!target) {
    return NextResponse.json(
      { ok: false, error: "Meeting not found." },
      { status: 404 },
    );
  }

  if (body.action === "resend_invite") {
    const emailResult = await sendMeetingEmails(target);
    const updated = updateMeeting(id, {
      emailSent: emailResult.teamNotified || emailResult.attendeeNotified,
    });
    return NextResponse.json({
      ok: true,
      meeting: updated,
      emailSent: emailResult.attendeeNotified || emailResult.teamNotified,
    });
  }

  const patch: Partial<typeof target> = {};
  if (typeof body.notes === "string") {
    patch.notes = body.notes.trim().slice(0, 2000);
  }

  if (body.status && VALID_STATUSES.has(body.status)) {
    patch.status = body.status;

    if (
      body.status === "cancelled" &&
      target.status !== "cancelled" &&
      target.provider === "cal.com" &&
      isCalConfigured()
    ) {
      try {
        await cancelCalBooking(target.id);
      } catch {
        // Non-fatal: still update local status
      }
    }

    const settings = getAdminSettings();
    if (
      body.status === "cancelled" &&
      target.status !== "cancelled" &&
      settings.sendMeetingStatusEmails &&
      target.email
    ) {
      await sendCustomEmail({
        to: target.email,
        subject: `Meeting cancelled: ${target.meetingType} (${target.date})`,
        body: `Hi ${target.name},\n\nYour ${target.meetingType} scheduled for ${target.date} at ${target.time} (${target.timezone}) has been cancelled.\n\nIf you'd like to pick another time, please book a new slot on our website or reply to this email.\n\nBest,\n${target.host.name}\nCogriss Studio`,
        kind: "meeting",
        relatedId: target.id,
      });
    }
  }

  const updated = updateMeeting(id, patch);
  return NextResponse.json({ ok: true, meeting: updated });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id || !deleteMeetingRecord(id)) {
    return NextResponse.json(
      { ok: false, error: "Meeting not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}

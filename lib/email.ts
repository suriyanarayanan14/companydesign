import { Resend } from "resend";
import { addEmailLog, getAdminSettings, type EmailKind } from "@/lib/store";

export interface EnquiryEmailRecord {
  submittedAt: string;
  package: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  services: string[];
  budget: string;
  message: string;
}

export interface MeetingEmailRecord {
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
  meetingUrl?: string;
  provider?: "cal.com" | "local";
}

function getResendConfig() {
  const settings = getAdminSettings();
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const toEmail = (
    settings.enquiryToEmail ||
    process.env.ENQUIRY_TO_EMAIL ||
    process.env.RESEND_TO_EMAIL ||
    ""
  ).trim();
  const fromEmail = (
    settings.enquiryFromEmail ||
    process.env.ENQUIRY_FROM_EMAIL ||
    process.env.RESEND_FROM_EMAIL ||
    "Cogriss Studio <onboarding@resend.dev>"
  ).trim();

  return {
    apiKey,
    toEmail,
    fromEmail,
    sendClientAutoReply: settings.sendClientAutoReply,
  };
}

export function isResendConfigured(): boolean {
  const { apiKey, toEmail } = getResendConfig();
  return Boolean(apiKey && toEmail);
}

export function getResendStatus() {
  const { apiKey, toEmail, fromEmail } = getResendConfig();
  return {
    configured: Boolean(apiKey && toEmail),
    hasApiKey: Boolean(apiKey),
    toEmail,
    fromEmail,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildIcsContent(booking: MeetingEmailRecord): string {
  const [timePart, meridiem] = booking.time.split(" ");
  const [rawH, rawM] = (timePart || "10:00").split(":").map(Number);
  let hours = (rawH || 10) % 12;
  if (meridiem === "PM") hours += 12;

  const start = new Date(`${booking.date}T00:00:00`);
  start.setHours(hours, rawM || 0, 0, 0);
  const durationMins = booking.meetingType.includes("45") ? 45 : 30;
  const end = new Date(start.getTime() + durationMins * 60_000);

  const fmtUtc = (dt: Date) =>
    dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  const location = booking.meetingUrl
    ? booking.meetingUrl
    : "Online Video Call (Link will be shared via email)";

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
    `LOCATION:${location}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function renderEmailShell(title: string, badge: string, bodyHtml: string): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#0b0c0e; color:#f4f4f0; padding:32px 16px;">
      <div style="max-width:600px; margin:0 auto; background:#14161a; border:1px solid #262930; border-radius:16px; overflow:hidden;">
        <div style="padding:24px 28px; border-bottom:1px solid #262930; display:flex; align-items:center; justify-content:space-between;">
          <div style="font-size:13px; letter-spacing:0.12em; text-transform:uppercase; color:#d2ff4d; font-weight:700;">COGRISS STUDIO</div>
          <div style="font-size:12px; color:#a1a7b3;">${escapeHtml(badge)}</div>
        </div>
        <div style="padding:28px;">
          <h1 style="margin:0 0 18px; font-size:22px; line-height:1.3; color:#ffffff;">${escapeHtml(title)}</h1>
          ${bodyHtml}
        </div>
        <div style="padding:18px 28px; border-top:1px solid #262930; font-size:12px; color:#8b919d;">
          Cogriss Studio · Chennai, India · Digital Product &amp; Engineering
        </div>
      </div>
    </div>
  `;
}

async function sendViaResend(
  apiKey: string,
  payload: {
    from: string;
    to: string[];
    reply_to?: string;
    subject: string;
    text: string;
    html: string;
    attachments?: Array<{ filename: string; content: string }>;
  },
): Promise<{ ok: boolean; error?: string }> {
  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: payload.from,
      to: payload.to,
      replyTo: payload.reply_to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
      attachments: payload.attachments?.map((a) => ({
        filename: a.filename,
        content: Buffer.from(a.content, "base64"),
      })),
    });

    if (error) {
      return { ok: false, error: error.message || "Resend API error" };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Resend request failed",
    };
  }
}

export async function sendEnquiryEmails(
  record: EnquiryEmailRecord,
  relatedId?: string,
): Promise<{ delivered: boolean; error?: string }> {
  const { apiKey, toEmail, fromEmail, sendClientAutoReply } = getResendConfig();
  const subject = `Project enquiry from ${record.name}${record.company !== "Not specified" ? ` (${record.company})` : ""}`;

  if (!apiKey || !toEmail) {
    addEmailLog({
      kind: "enquiry",
      to: toEmail || "Unconfigured",
      subject,
      status: "skipped",
      error: "RESEND_API_KEY or recipient email is not configured.",
      relatedId,
    });
    return { delivered: false };
  }

  const text = [
    "New COGRISS Project Enquiry",
    `Package: ${record.package}`,
    `Name: ${record.name}`,
    `Email: ${record.email}`,
    `Phone: ${record.phone}`,
    `Company: ${record.company}`,
    `Services: ${record.services.join(", ")}`,
    `Budget: ${record.budget}`,
    "",
    record.message,
  ].join("\n");

  const rows = [
    ["Package", record.package],
    ["Name", record.name],
    ["Email", record.email],
    ["Phone", record.phone],
    ["Company", record.company],
    ["Services", record.services.join(", ")],
    ["Budget", record.budget],
  ]
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 0; color:#9aa1ad; width:130px; vertical-align:top; font-size:14px;">${escapeHtml(label)}</td><td style="padding:8px 0; color:#f4f4f0; font-size:14px;">${escapeHtml(val)}</td></tr>`,
    )
    .join("");

  const teamHtml = renderEmailShell(
    `New project enquiry from ${record.name}`,
    "Project Brief",
    `
      <table style="width:100%; border-collapse:collapse; margin-bottom:20px;">${rows}</table>
      <div style="background:#0f1114; border:1px solid #262930; border-radius:12px; padding:16px;">
        <div style="font-size:12px; text-transform:uppercase; letter-spacing:0.08em; color:#9aa1ad; margin-bottom:8px;">Project Summary</div>
        <div style="font-size:14px; line-height:1.6; color:#e5e7eb; white-space:pre-wrap;">${escapeHtml(record.message)}</div>
      </div>
    `,
  );

  const teamRes = await sendViaResend(apiKey, {
    from: fromEmail,
    to: [toEmail],
    reply_to: record.email,
    subject,
    text,
    html: teamHtml,
  });

  if (!teamRes.ok) {
    addEmailLog({
      kind: "enquiry",
      to: toEmail,
      subject,
      status: "failed",
      error: teamRes.error,
      relatedId,
    });
    return { delivered: false, error: teamRes.error };
  }

  addEmailLog({
    kind: "enquiry",
    to: toEmail,
    subject,
    status: "sent",
    relatedId,
  });

  // Best-effort confirmation email to the client
  if (sendClientAutoReply) {
    try {
      const clientHtml = renderEmailShell(
        "We received your project brief",
        "Confirmation",
        `
          <p style="margin:0 0 14px; font-size:15px; line-height:1.6; color:#d7dbe2;">
            Hi ${escapeHtml(record.name)}, thanks for reaching out to Cogriss. We’ve received your project details and will review them shortly.
          </p>
          <p style="margin:0 0 18px; font-size:14px; line-height:1.6; color:#a1a7b3;">
            Selected services: <strong style="color:#f4f4f0;">${escapeHtml(record.services.join(", "))}</strong><br/>
            Estimated budget: <strong style="color:#f4f4f0;">${escapeHtml(record.budget)}</strong>
          </p>
          <p style="margin:0; font-size:14px; line-height:1.6; color:#a1a7b3;">
            Need to jump on a call sooner? Reply directly to this email anytime.
          </p>
        `,
      );

      const clientSubject = "We received your project enquiry — Cogriss Studio";
      const clientRes = await sendViaResend(apiKey, {
        from: fromEmail,
        to: [record.email],
        reply_to: toEmail,
        subject: clientSubject,
        text: `Hi ${record.name},\n\nThanks for reaching out to Cogriss Studio. We received your project enquiry and will get back to you shortly.\n\nServices: ${record.services.join(", ")}\nBudget: ${record.budget}`,
        html: clientHtml,
      });
      addEmailLog({
        kind: "enquiry",
        to: record.email,
        subject: clientSubject,
        status: clientRes.ok ? "sent" : "failed",
        error: clientRes.error,
        relatedId,
      });
    } catch {
      // Non-fatal if client auto-reply cannot be sent (e.g. sandbox domain)
    }
  }

  return { delivered: true };
}

export async function sendMeetingEmails(
  booking: MeetingEmailRecord,
): Promise<{ teamNotified: boolean; attendeeNotified: boolean }> {
  const { apiKey, toEmail, fromEmail } = getResendConfig();
  if (!apiKey) {
    return { teamNotified: false, attendeeNotified: false };
  }

  const icsContent = buildIcsContent(booking);
  const icsAttachment = {
    filename: `cogriss-meeting-${booking.id.toLowerCase()}.ics`,
    content: Buffer.from(icsContent, "utf-8").toString("base64"),
  };

  const rows = [
    ["Reference ID", booking.id],
    ["Meeting Type", booking.meetingType],
    ["Date", booking.date],
    ["Time", `${booking.time} (${booking.timezone})`],
    ["Host", `${booking.host.name} (${booking.host.role})`],
    ["Attendee", `${booking.name} (${booking.email})`],
    ["Company", booking.company],
    ["Booking Source", booking.provider === "cal.com" ? "Cal.com" : "Website Scheduler"],
  ]
    .map(
      ([label, val]) =>
        `<tr><td style="padding:7px 0; color:#9aa1ad; width:135px; vertical-align:top; font-size:14px;">${escapeHtml(label)}</td><td style="padding:7px 0; color:#f4f4f0; font-size:14px;">${escapeHtml(val)}</td></tr>`,
    )
    .join("");

  const meetingLinkBlock = booking.meetingUrl
    ? `<div style="margin:18px 0;"><a href="${escapeHtml(booking.meetingUrl)}" style="display:inline-block; background:#d2ff4d; color:#0b0c0e; font-weight:700; text-decoration:none; padding:11px 18px; border-radius:999px; font-size:14px;">Join Video Call ↗</a></div>`
    : "";

  let teamNotified = false;
  if (toEmail) {
    try {
      const teamHtml = renderEmailShell(
        `New meeting booked with ${booking.name}`,
        booking.meetingType,
        `
          <table style="width:100%; border-collapse:collapse; margin-bottom:16px;">${rows}</table>
          ${meetingLinkBlock}
          <div style="background:#0f1114; border:1px solid #262930; border-radius:12px; padding:14px;">
            <div style="font-size:12px; text-transform:uppercase; letter-spacing:0.08em; color:#9aa1ad; margin-bottom:6px;">Agenda / Notes</div>
            <div style="font-size:14px; line-height:1.55; color:#e5e7eb; white-space:pre-wrap;">${escapeHtml(booking.notes)}</div>
          </div>
        `,
      );

      const teamSubject = `Meeting booked: ${booking.name} on ${booking.date} at ${booking.time}`;
      const res = await sendViaResend(apiKey, {
        from: fromEmail,
        to: [toEmail],
        reply_to: booking.email,
        subject: teamSubject,
        text: `New meeting booked (${booking.id})\nType: ${booking.meetingType}\nDate: ${booking.date} at ${booking.time} (${booking.timezone})\nAttendee: ${booking.name} <${booking.email}>\nCompany: ${booking.company}\nNotes: ${booking.notes}${booking.meetingUrl ? `\nMeeting URL: ${booking.meetingUrl}` : ""}`,
        html: teamHtml,
        attachments: [icsAttachment],
      });
      teamNotified = res.ok;
      addEmailLog({
        kind: "meeting",
        to: toEmail,
        subject: teamSubject,
        status: res.ok ? "sent" : "failed",
        error: res.error,
        relatedId: booking.id,
      });
    } catch {
      teamNotified = false;
    }
  }

  let attendeeNotified = false;
  try {
    const attendeeHtml = renderEmailShell(
      "Your meeting is confirmed",
      booking.id,
      `
        <p style="margin:0 0 16px; font-size:15px; line-height:1.6; color:#d7dbe2;">
          Hi ${escapeHtml(booking.name)}, your <strong style="color:#ffffff;">${escapeHtml(booking.meetingType)}</strong> with ${escapeHtml(booking.host.name)} is confirmed.
        </p>
        <table style="width:100%; border-collapse:collapse; margin-bottom:16px;">${rows}</table>
        ${meetingLinkBlock}
        <p style="margin:0; font-size:13px; line-height:1.6; color:#a1a7b3;">
          We’ve attached a calendar invite (.ics) to this email so you can add it to your calendar.
        </p>
      `,
    );

    const attendeeSubject = `Confirmed: ${booking.meetingType} with Cogriss (${booking.date})`;
    const res = await sendViaResend(apiKey, {
      from: fromEmail,
      to: [booking.email],
      reply_to: toEmail || undefined,
      subject: attendeeSubject,
      text: `Hi ${booking.name},\n\nYour ${booking.meetingType} with ${booking.host.name} is confirmed for ${booking.date} at ${booking.time} (${booking.timezone}).\nReference ID: ${booking.id}${booking.meetingUrl ? `\nJoin link: ${booking.meetingUrl}` : ""}\n\nA calendar invite (.ics) is attached.`,
      html: attendeeHtml,
      attachments: [icsAttachment],
    });
    attendeeNotified = res.ok;
    addEmailLog({
      kind: "meeting",
      to: booking.email,
      subject: attendeeSubject,
      status: res.ok ? "sent" : "failed",
      error: res.error,
      relatedId: booking.id,
    });
  } catch {
    attendeeNotified = false;
  }

  return { teamNotified, attendeeNotified };
}

export async function sendCustomEmail(input: {
  to: string;
  subject: string;
  body: string;
  kind?: EmailKind;
  relatedId?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { apiKey, toEmail, fromEmail } = getResendConfig();
  const kind = input.kind ?? "manual";

  if (!apiKey) {
    const error = "RESEND_API_KEY is not configured in environment variables.";
    addEmailLog({
      kind,
      to: input.to,
      subject: input.subject,
      status: "skipped",
      error,
      relatedId: input.relatedId,
    });
    return { ok: false, error };
  }

  const html = renderEmailShell(
    input.subject,
    kind === "reply" ? "Reply" : "Message",
    `<div style="font-size:15px; line-height:1.65; color:#e5e7eb; white-space:pre-wrap;">${escapeHtml(input.body)}</div>`,
  );

  const res = await sendViaResend(apiKey, {
    from: fromEmail,
    to: [input.to],
    reply_to: toEmail || undefined,
    subject: input.subject,
    text: input.body,
    html,
  });

  addEmailLog({
    kind,
    to: input.to,
    subject: input.subject,
    status: res.ok ? "sent" : "failed",
    error: res.error,
    relatedId: input.relatedId,
  });

  return res;
}

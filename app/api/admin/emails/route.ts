import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { sendCustomEmail } from "@/lib/email";
import { listEmailLogs, updateEnquiry } from "@/lib/store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ ok: true, emailLogs: listEmailLogs() });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    to?: string;
    subject?: string;
    body?: string;
    enquiryId?: string;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const to = (body.to || "").trim();
  const subject = (body.subject || "").trim();
  const messageBody = (body.body || "").trim();
  const enquiryId = (body.enquiryId || "").trim();

  if (!EMAIL_RE.test(to)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid recipient email address." },
      { status: 400 },
    );
  }
  if (subject.length < 2 || subject.length > 200) {
    return NextResponse.json(
      { ok: false, error: "Please enter an email subject." },
      { status: 400 },
    );
  }
  if (messageBody.length < 5 || messageBody.length > 10000) {
    return NextResponse.json(
      { ok: false, error: "Please enter a message body." },
      { status: 400 },
    );
  }

  const result = await sendCustomEmail({
    to,
    subject,
    body: messageBody,
    kind: enquiryId ? "reply" : "manual",
    relatedId: enquiryId || undefined,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error || "Failed to send email via Resend." },
      { status: 502 },
    );
  }

  if (enquiryId) {
    updateEnquiry(enquiryId, {
      status: "replied",
      repliedAt: new Date().toISOString(),
    });
  }

  return NextResponse.json({
    ok: true,
    emailLogs: listEmailLogs(),
  });
}

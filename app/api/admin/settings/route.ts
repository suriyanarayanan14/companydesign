import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCalStatus } from "@/lib/cal";
import { getResendStatus } from "@/lib/email";
import { getAdminSettings, updateAdminSettings } from "@/lib/store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    ok: true,
    settings: getAdminSettings(),
    integrations: {
      resend: getResendStatus(),
      cal: getCalStatus(),
    },
  });
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const updated = updateAdminSettings({
    ...(typeof body.enquiryToEmail === "string"
      ? { enquiryToEmail: body.enquiryToEmail.trim() }
      : {}),
    ...(typeof body.enquiryFromEmail === "string"
      ? { enquiryFromEmail: body.enquiryFromEmail.trim() }
      : {}),
    ...(typeof body.hostName === "string" && body.hostName.trim()
      ? { hostName: body.hostName.trim().slice(0, 100) }
      : {}),
    ...(typeof body.hostRole === "string" && body.hostRole.trim()
      ? { hostRole: body.hostRole.trim().slice(0, 120) }
      : {}),
    ...(typeof body.sendClientAutoReply === "boolean"
      ? { sendClientAutoReply: body.sendClientAutoReply }
      : {}),
    ...(typeof body.sendMeetingStatusEmails === "boolean"
      ? { sendMeetingStatusEmails: body.sendMeetingStatusEmails }
      : {}),
  });

  return NextResponse.json({
    ok: true,
    settings: updated,
    integrations: {
      resend: getResendStatus(),
      cal: getCalStatus(),
    },
  });
}

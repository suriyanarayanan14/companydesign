import { NextResponse } from "next/server";
import { sendEnquiryEmails } from "@/lib/email";
import { saveEnquiry } from "@/lib/store";

interface EnquiryPayload {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  budget?: string;
  message?: string;
  services?: string[];
  requestedPackage?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: EnquiryPayload;
  try {
    body = (await req.json()) as EnquiryPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const name = (body.name || "").trim();
  const email = (body.email || "").trim();
  const phone = (body.phone || "").trim();
  const company = (body.company || "").trim();
  const budget = (body.budget || "").trim();
  const message = (body.message || "").trim();
  const requestedPackage = (body.requestedPackage || "").trim();
  const services = Array.isArray(body.services)
    ? body.services.filter((s) => typeof s === "string").slice(0, 12)
    : [];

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
  if (message.length < 15 || message.length > 4000) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please share a short project summary (at least 15 characters).",
      },
      { status: 400 },
    );
  }

  const enquiryId = `ENQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const enquiryRecord = {
    submittedAt: new Date().toISOString(),
    package: requestedPackage || "To discuss",
    name,
    email,
    phone: phone || "Not specified",
    company: company || "Not specified",
    services: services.length ? services : ["Let’s discuss"],
    budget: budget || "To discuss",
    message,
  };

  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL;
  if (webhookUrl) {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiryRecord),
    });
    if (!res.ok) {
      saveEnquiry({
        id: enquiryId,
        ...enquiryRecord,
        status: "new",
        delivered: false,
      });
      return NextResponse.json(
        {
          ok: false,
          error:
            "Could not deliver your enquiry right now. You can still download your brief below.",
        },
        { status: 502 },
      );
    }
    saveEnquiry({
      id: enquiryId,
      ...enquiryRecord,
      status: "new",
      delivered: true,
    });
    return NextResponse.json({ ok: true, delivered: true });
  }

  const emailResult = await sendEnquiryEmails(enquiryRecord, enquiryId);
  saveEnquiry({
    id: enquiryId,
    ...enquiryRecord,
    status: "new",
    delivered: emailResult.delivered,
  });
  if (emailResult.error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Could not send email notification right now. You can still download your brief below.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, delivered: emailResult.delivered });
}

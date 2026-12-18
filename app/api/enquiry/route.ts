import { NextResponse } from "next/server";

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
      return NextResponse.json(
        {
          ok: false,
          error:
            "Could not deliver your enquiry right now. You can still download your brief below.",
        },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true, delivered: true });
  }

  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.ENQUIRY_TO_EMAIL;
  const fromEmail =
    process.env.ENQUIRY_FROM_EMAIL || "Cogriss Website <onboarding@resend.dev>";

  if (resendKey && toEmail) {
    const text = [
      `New COGRISS Project Enquiry`,
      `Package: ${enquiryRecord.package}`,
      `Name: ${enquiryRecord.name}`,
      `Email: ${enquiryRecord.email}`,
      `Phone: ${enquiryRecord.phone}`,
      `Company: ${enquiryRecord.company}`,
      `Services: ${enquiryRecord.services.join(", ")}`,
      `Budget: ${enquiryRecord.budget}`,
      ``,
      enquiryRecord.message,
    ].join("\n");

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `Project enquiry from ${name}${company ? ` (${company})` : ""}`,
        text,
      }),
    });
    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Could not send email notification right now. You can still download your brief below.",
        },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true, delivered: true });
  }

  return NextResponse.json({ ok: true, delivered: false });
}

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteEnquiryRecord,
  listEnquiries,
  updateEnquiry,
  type EnquiryStatus,
} from "@/lib/store";

const VALID_STATUSES = new Set<EnquiryStatus>([
  "new",
  "in-review",
  "replied",
  "archived",
]);

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ ok: true, enquiries: listEnquiries() });
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: { id?: string; status?: EnquiryStatus; adminNotes?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const id = (body.id || "").trim();
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Enquiry ID is required." },
      { status: 400 },
    );
  }

  const patch: { status?: EnquiryStatus; adminNotes?: string } = {};
  if (body.status && VALID_STATUSES.has(body.status)) {
    patch.status = body.status;
  }
  if (typeof body.adminNotes === "string") {
    patch.adminNotes = body.adminNotes.trim().slice(0, 2000);
  }

  const updated = updateEnquiry(id, patch);
  if (!updated) {
    return NextResponse.json(
      { ok: false, error: "Enquiry not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true, enquiry: updated });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id || !deleteEnquiryRecord(id)) {
    return NextResponse.json(
      { ok: false, error: "Enquiry not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}

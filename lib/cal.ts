const CAL_API_BASE = "https://api.cal.com/v2";

export interface CalSlotOption {
  label: string;
  startIso: string;
}

export interface CalBookingInput {
  startIso: string;
  timezone: string;
  meetingType: string;
  name: string;
  email: string;
  company: string;
  notes: string;
}

export interface CalBookingResult {
  uid: string;
  meetingUrl?: string;
}

function getCalConfig() {
  const apiKey = (process.env.CAL_API_KEY || "").trim();
  const eventTypeIdRaw = (process.env.CAL_EVENT_TYPE_ID || "").trim();
  const eventTypeId = eventTypeIdRaw ? Number(eventTypeIdRaw) : NaN;
  const username = (process.env.CAL_USERNAME || "").trim();
  const rawSlug = (process.env.CAL_EVENT_SLUG || "").trim();
  const eventSlug = rawSlug.includes("/")
    ? rawSlug.split("/").filter(Boolean).pop() || ""
    : rawSlug;

  return {
    apiKey,
    eventTypeId: Number.isFinite(eventTypeId) && eventTypeId > 0 ? eventTypeId : null,
    username,
    eventSlug,
  };
}

export function isCalConfigured(): boolean {
  const cfg = getCalConfig();
  return Boolean(
    cfg.apiKey && (cfg.eventTypeId || (cfg.username && cfg.eventSlug)),
  );
}

export function getCalStatus() {
  const cfg = getCalConfig();
  return {
    configured: isCalConfigured(),
    hasApiKey: Boolean(cfg.apiKey),
    eventTypeId: cfg.eventTypeId,
    username: cfg.username,
    eventSlug: cfg.eventSlug,
  };
}

function formatSlotLabel(iso: string, timeZone: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone,
  }).format(d);
}

function getIsoDateInZone(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).formatToParts(new Date(iso));

  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
}

export async function getCalAvailableSlots(
  date: string,
  timeZone: string,
): Promise<CalSlotOption[] | null> {
  const cfg = getCalConfig();
  if (!cfg.apiKey || (!cfg.eventTypeId && !(cfg.username && cfg.eventSlug))) {
    return null;
  }

  // Pad +/- 1 day in UTC so timezone offsets never miss boundary slots for `date`
  const baseDate = new Date(`${date}T00:00:00Z`);
  const start = new Date(baseDate.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const end = new Date(baseDate.getTime() + 48 * 60 * 60 * 1000).toISOString();

  const params = new URLSearchParams({
    startTime: start,
    endTime: end,
    timeZone,
  });

  if (cfg.eventTypeId) {
    params.set("eventTypeId", String(cfg.eventTypeId));
  } else {
    params.set("username", cfg.username);
    params.set("eventSlug", cfg.eventSlug);
  }

  const res = await fetch(`${CAL_API_BASE}/slots?${params.toString()}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      "cal-api-version": "2024-09-04",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Cal.com slots request failed (${res.status})`);
  }

  const payload = (await res.json()) as {
    status?: string;
    data?: Record<string, Array<{ start?: string; time?: string }>>;
  };

  const dayMap = payload.data ?? {};
  const slots: CalSlotOption[] = [];

  for (const entries of Object.values(dayMap)) {
    if (!Array.isArray(entries)) continue;
    for (const entry of entries) {
      const startIso = entry.start || entry.time;
      if (!startIso) continue;
      if (getIsoDateInZone(startIso, timeZone) !== date) continue;
      slots.push({
        label: formatSlotLabel(startIso, timeZone),
        startIso,
      });
    }
  }

  slots.sort(
    (a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime(),
  );

  return slots;
}

export async function createCalBooking(
  input: CalBookingInput,
): Promise<CalBookingResult> {
  const cfg = getCalConfig();
  if (!cfg.apiKey || (!cfg.eventTypeId && !(cfg.username && cfg.eventSlug))) {
    throw new Error("Cal.com is not configured.");
  }

  const noteParts = [
    `Meeting Type: ${input.meetingType}`,
    input.company ? `Company: ${input.company}` : null,
    input.notes ? `Agenda: ${input.notes}` : null,
  ].filter(Boolean);

  const body: Record<string, unknown> = {
    start: input.startIso,
    attendee: {
      name: input.name,
      email: input.email,
      timeZone: input.timezone,
    },
    bookingFieldsResponses: {
      notes: noteParts.join("\n"),
    },
    metadata: {
      company: input.company || "Not specified",
      meetingType: input.meetingType,
      source: "cogriss-website",
    },
  };

  if (cfg.eventTypeId) {
    body.eventTypeId = cfg.eventTypeId;
  } else {
    body.username = cfg.username;
    body.eventTypeSlug = cfg.eventSlug;
  }

  const res = await fetch(`${CAL_API_BASE}/bookings`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      "Content-Type": "application/json",
      "cal-api-version": "2024-08-13",
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as {
    status?: string;
    error?: { message?: string };
    message?: string;
    data?: {
      uid?: string;
      id?: number | string;
      meetingUrl?: string;
      location?: string;
      references?: Array<{ meetingUrl?: string }>;
    };
  };

  if (!res.ok || data.status === "error") {
    const msg =
      data.error?.message ||
      data.message ||
      `Cal.com booking failed (${res.status})`;
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  const uid = String(data.data?.uid || data.data?.id || `CAL-${Date.now()}`);
  const rawLocation =
    data.data?.meetingUrl ||
    data.data?.references?.[0]?.meetingUrl ||
    (data.data?.location?.startsWith("http") ? data.data.location : undefined);

  return {
    uid,
    meetingUrl: rawLocation,
  };
}

export interface CalRemoteBooking {
  uid: string;
  title: string;
  start: string;
  status: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeTimeZone: string;
  meetingUrl?: string;
  notes?: string;
}

export async function listCalBookings(): Promise<CalRemoteBooking[]> {
  const cfg = getCalConfig();
  if (!cfg.apiKey) {
    throw new Error("CAL_API_KEY is not configured.");
  }

  const res = await fetch(`${CAL_API_BASE}/bookings?take=50`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      "cal-api-version": "2024-08-13",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Cal.com bookings request failed (${res.status})`);
  }

  const payload = (await res.json()) as {
    data?: Array<{
      uid?: string;
      title?: string;
      start?: string;
      status?: string;
      meetingUrl?: string;
      location?: string;
      description?: string;
      attendees?: Array<{ name?: string; email?: string; timeZone?: string }>;
    }>;
  };

  const items = Array.isArray(payload.data) ? payload.data : [];
  return items
    .filter((b) => b.uid && b.start)
    .map((b) => {
      const attendee = b.attendees?.[0];
      return {
        uid: String(b.uid),
        title: b.title || "Cal.com Meeting",
        start: String(b.start),
        status: (b.status || "accepted").toLowerCase(),
        attendeeName: attendee?.name || "Guest",
        attendeeEmail: attendee?.email || "",
        attendeeTimeZone: attendee?.timeZone || "UTC",
        meetingUrl:
          b.meetingUrl ||
          (b.location?.startsWith("http") ? b.location : undefined),
        notes: b.description || "",
      };
    });
}

export async function cancelCalBooking(
  uid: string,
  cancellationReason = "Cancelled by host from Cogriss Admin",
): Promise<void> {
  const cfg = getCalConfig();
  if (!cfg.apiKey) return;

  const res = await fetch(
    `${CAL_API_BASE}/bookings/${encodeURIComponent(uid)}/cancel`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
        "cal-api-version": "2024-08-13",
      },
      body: JSON.stringify({ cancellationReason }),
    },
  );

  if (!res.ok) {
    throw new Error(`Cal.com cancel failed (${res.status})`);
  }
}

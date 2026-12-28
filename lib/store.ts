import fs from "node:fs";
import path from "node:path";

export type MeetingStatus = "confirmed" | "completed" | "cancelled";
export type EnquiryStatus = "new" | "in-review" | "replied" | "archived";
export type EmailKind = "enquiry" | "meeting" | "reply" | "manual";
export type EmailDeliveryStatus = "sent" | "failed" | "skipped";

export interface StoredMeeting {
  id: string;
  date: string;
  time: string;
  startIso?: string;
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
  updatedAt?: string;
  status: MeetingStatus;
  provider: "cal.com" | "local";
  meetingUrl?: string;
  emailSent?: boolean;
}

export interface StoredEnquiry {
  id: string;
  submittedAt: string;
  package: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  services: string[];
  budget: string;
  message: string;
  status: EnquiryStatus;
  delivered: boolean;
  adminNotes?: string;
  repliedAt?: string;
}

export interface EmailLogRecord {
  id: string;
  createdAt: string;
  kind: EmailKind;
  to: string;
  subject: string;
  status: EmailDeliveryStatus;
  error?: string;
  relatedId?: string;
}

export interface AdminSettings {
  enquiryToEmail: string;
  enquiryFromEmail: string;
  hostName: string;
  hostRole: string;
  sendClientAutoReply: boolean;
  sendMeetingStatusEmails: boolean;
}

interface AdminStoreData {
  meetings: StoredMeeting[];
  enquiries: StoredEnquiry[];
  emailLogs: EmailLogRecord[];
  settings: AdminSettings;
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "admin-store.json");

const DEFAULT_SETTINGS: AdminSettings = {
  enquiryToEmail: "",
  enquiryFromEmail: "",
  hostName: "Suriya Narayanan",
  hostRole: "Full Stack & Mobile Lead",
  sendClientAutoReply: true,
  sendMeetingStatusEmails: true,
};

let memoryStore: AdminStoreData | null = null;

function createEmptyStore(): AdminStoreData {
  return {
    meetings: [],
    enquiries: [],
    emailLogs: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function readStore(): AdminStoreData {
  if (memoryStore) return memoryStore;

  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<AdminStoreData>;
      memoryStore = {
        meetings: Array.isArray(parsed.meetings) ? parsed.meetings : [],
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        emailLogs: Array.isArray(parsed.emailLogs) ? parsed.emailLogs : [],
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      };
      return memoryStore;
    }
  } catch {
    // Fall back to empty in-memory store
  }

  memoryStore = createEmptyStore();
  return memoryStore;
}

function writeStore(data: AdminStoreData): void {
  memoryStore = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Read-only filesystem fallback: keep in memory
  }
}

export function getAdminSettings(): AdminSettings {
  return { ...readStore().settings };
}

export function updateAdminSettings(
  patch: Partial<AdminSettings>,
): AdminSettings {
  const store = readStore();
  store.settings = {
    ...store.settings,
    ...patch,
  };
  writeStore(store);
  return { ...store.settings };
}

export function listMeetings(): StoredMeeting[] {
  return [...readStore().meetings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getBookedSlotsForDate(date: string): string[] {
  return readStore()
    .meetings.filter((m) => m.date === date && m.status !== "cancelled")
    .map((m) => m.time);
}

export function saveMeeting(meeting: StoredMeeting): StoredMeeting {
  const store = readStore();
  const idx = store.meetings.findIndex((m) => m.id === meeting.id);
  if (idx >= 0) {
    store.meetings[idx] = meeting;
  } else {
    store.meetings.unshift(meeting);
  }
  writeStore(store);
  return meeting;
}

export function updateMeeting(
  id: string,
  patch: Partial<StoredMeeting>,
): StoredMeeting | null {
  const store = readStore();
  const idx = store.meetings.findIndex((m) => m.id === id);
  if (idx < 0) return null;
  store.meetings[idx] = {
    ...store.meetings[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);
  return store.meetings[idx];
}

export function deleteMeetingRecord(id: string): boolean {
  const store = readStore();
  const before = store.meetings.length;
  store.meetings = store.meetings.filter((m) => m.id !== id);
  if (store.meetings.length === before) return false;
  writeStore(store);
  return true;
}

export function listEnquiries(): StoredEnquiry[] {
  return [...readStore().enquiries].sort(
    (a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
  );
}

export function saveEnquiry(enquiry: StoredEnquiry): StoredEnquiry {
  const store = readStore();
  store.enquiries.unshift(enquiry);
  writeStore(store);
  return enquiry;
}

export function updateEnquiry(
  id: string,
  patch: Partial<StoredEnquiry>,
): StoredEnquiry | null {
  const store = readStore();
  const idx = store.enquiries.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  store.enquiries[idx] = {
    ...store.enquiries[idx],
    ...patch,
  };
  writeStore(store);
  return store.enquiries[idx];
}

export function deleteEnquiryRecord(id: string): boolean {
  const store = readStore();
  const before = store.enquiries.length;
  store.enquiries = store.enquiries.filter((e) => e.id !== id);
  if (store.enquiries.length === before) return false;
  writeStore(store);
  return true;
}

export function listEmailLogs(): EmailLogRecord[] {
  return [...readStore().emailLogs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function addEmailLog(
  entry: Omit<EmailLogRecord, "id" | "createdAt">,
): EmailLogRecord {
  const store = readStore();
  const record: EmailLogRecord = {
    id: `EML-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    ...entry,
  };
  store.emailLogs.unshift(record);
  if (store.emailLogs.length > 200) {
    store.emailLogs = store.emailLogs.slice(0, 200);
  }
  writeStore(store);
  return record;
}

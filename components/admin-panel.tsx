"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Inbox,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Send,
  Settings,
  Trash2,
} from "lucide-react";
import type {
  AdminSettings,
  EmailLogRecord,
  EnquiryStatus,
  MeetingStatus,
  StoredEnquiry,
  StoredMeeting,
} from "@/lib/store";
import "@/app/admin/admin.css";

interface IntegrationStatus {
  resend: {
    configured: boolean;
    hasApiKey: boolean;
    toEmail: string;
    fromEmail: string;
  };
  cal: {
    configured: boolean;
    hasApiKey: boolean;
    eventTypeId: number | null;
    username: string;
    eventSlug: string;
  };
}

type AdminTab = "meetings" | "enquiries" | "emails" | "settings";

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function AdminPanel() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<AdminTab>("meetings");
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(
    null,
  );

  const [meetings, setMeetings] = useState<StoredMeeting[]>([]);
  const [enquiries, setEnquiries] = useState<StoredEnquiry[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogRecord[]>([]);
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationStatus | null>(
    null,
  );

  const [meetingSearch, setMeetingSearch] = useState("");
  const [meetingStatusFilter, setMeetingStatusFilter] = useState<
    "all" | MeetingStatus
  >("all");

  const [enquirySearch, setEnquirySearch] = useState("");
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<
    "all" | EnquiryStatus
  >("all");

  const [replyTarget, setReplyTarget] = useState<StoredEnquiry | null>(null);
  const [replySubject, setReplySubject] = useState("");
  const [replyBody, setReplyBody] = useState("");

  const [composeTo, setComposeTo] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [syncingCal, setSyncingCal] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = useCallback((text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [mRes, eRes, lRes, sRes] = await Promise.all([
        fetch("/api/admin/meetings"),
        fetch("/api/admin/enquiries"),
        fetch("/api/admin/emails"),
        fetch("/api/admin/settings"),
      ]);

      if ([mRes, eRes, lRes, sRes].some((r) => r.status === 401)) {
        setAuthenticated(false);
        return;
      }

      const [mData, eData, lData, sData] = await Promise.all([
        mRes.json(),
        eRes.json(),
        lRes.json(),
        sRes.json(),
      ]);

      if (mData.ok) setMeetings(mData.meetings ?? []);
      if (eData.ok) setEnquiries(eData.enquiries ?? []);
      if (lData.ok) setEmailLogs(lData.emailLogs ?? []);
      if (sData.ok) {
        setSettings(sData.settings ?? null);
        setIntegrations(sData.integrations ?? null);
      }
    } catch {
      showToast("Failed to load admin data.", true);
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((res) => res.json())
      .then(
        (data: {
          authenticated?: boolean;
          usingDefaultPassword?: boolean;
        }) => {
          setAuthenticated(Boolean(data.authenticated));
          setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
          if (data.authenticated) {
            void loadAllData();
          }
        },
      )
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthLoading(false));
  }, [loadAllData]);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      error?: string;
      usingDefaultPassword?: boolean;
    };
    if (!res.ok || !data.ok) {
      setAuthError(data.error || "Sign in failed.");
      return;
    }
    setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
    setAuthenticated(true);
    setPassword("");
    void loadAllData();
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  }

  async function syncCalBookings() {
    setSyncingCal(true);
    try {
      const res = await fetch("/api/admin/meetings", { method: "POST" });
      const data = (await res.json()) as {
        ok?: boolean;
        syncedCount?: number;
        meetings?: StoredMeeting[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        showToast(data.error || "Could not sync Cal.com bookings.", true);
        return;
      }
      setMeetings(data.meetings ?? []);
      showToast(
        `Synced Cal.com bookings (${data.syncedCount ?? 0} new added).`,
      );
    } finally {
      setSyncingCal(false);
    }
  }

  async function updateMeetingStatus(id: string, status: MeetingStatus) {
    const res = await fetch("/api/admin/meetings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "status", status }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      meeting?: StoredMeeting;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.meeting) {
      showToast(data.error || "Failed to update meeting.", true);
      return;
    }
    setMeetings((prev) => prev.map((m) => (m.id === id ? data.meeting! : m)));
    showToast(`Meeting ${id} marked as ${status}.`);
    void loadAllData();
  }

  async function resendMeetingInvite(id: string) {
    const res = await fetch("/api/admin/meetings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "resend_invite" }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      emailSent?: boolean;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      showToast(data.error || "Failed to resend invite.", true);
      return;
    }
    showToast(
      data.emailSent
        ? `Confirmation email & .ics invite resent for ${id}.`
        : "Email was not sent—check Resend configuration.",
      !data.emailSent,
    );
    void loadAllData();
  }

  async function deleteMeeting(id: string) {
    const res = await fetch(
      `/api/admin/meetings?id=${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
    if (res.ok) {
      setMeetings((prev) => prev.filter((m) => m.id !== id));
      showToast(`Deleted meeting ${id}.`);
    }
  }

  async function updateEnquiryStatus(id: string, status: EnquiryStatus) {
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      enquiry?: StoredEnquiry;
    };
    if (res.ok && data.enquiry) {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? data.enquiry! : e)),
      );
      showToast(`Enquiry ${id} updated to ${status}.`);
    }
  }

  async function deleteEnquiry(id: string) {
    const res = await fetch(
      `/api/admin/enquiries?id=${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
    if (res.ok) {
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      showToast(`Deleted enquiry ${id}.`);
    }
  }

  async function sendReplyEmail(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!replyTarget) return;
    setSendingEmail(true);
    try {
      const res = await fetch("/api/admin/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: replyTarget.email,
          subject: replySubject,
          body: replyBody,
          enquiryId: replyTarget.id,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        emailLogs?: EmailLogRecord[];
      };
      if (!res.ok || !data.ok) {
        showToast(data.error || "Failed to send reply email.", true);
        return;
      }
      if (data.emailLogs) setEmailLogs(data.emailLogs);
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === replyTarget.id ? { ...item, status: "replied" } : item,
        ),
      );
      setReplyTarget(null);
      setReplySubject("");
      setReplyBody("");
      showToast(`Reply sent to ${replyTarget.email} via Resend.`);
    } finally {
      setSendingEmail(false);
    }
  }

  async function sendComposedEmail(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSendingEmail(true);
    try {
      const res = await fetch("/api/admin/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: composeTo,
          subject: composeSubject,
          body: composeBody,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        emailLogs?: EmailLogRecord[];
      };
      if (!res.ok || !data.ok) {
        showToast(data.error || "Failed to send email.", true);
        return;
      }
      if (data.emailLogs) setEmailLogs(data.emailLogs);
      setComposeTo("");
      setComposeSubject("");
      setComposeBody("");
      showToast("Email sent successfully via Resend.");
    } finally {
      setSendingEmail(false);
    }
  }

  async function saveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        settings?: AdminSettings;
        integrations?: IntegrationStatus;
      };
      if (res.ok && data.ok) {
        if (data.settings) setSettings(data.settings);
        if (data.integrations) setIntegrations(data.integrations);
        showToast("Admin settings saved.");
      } else {
        showToast("Failed to save settings.", true);
      }
    } finally {
      setSavingSettings(false);
    }
  }

  const filteredMeetings = useMemo(() => {
    const q = meetingSearch.trim().toLowerCase();
    return meetings.filter((m) => {
      if (meetingStatusFilter !== "all" && m.status !== meetingStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    });
  }, [meetings, meetingSearch, meetingStatusFilter]);

  const filteredEnquiries = useMemo(() => {
    const q = enquirySearch.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (enquiryStatusFilter !== "all" && item.status !== enquiryStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, enquirySearch, enquiryStatusFilter]);

  if (authLoading) {
    return (
      <div className="admin-shell">
        <div className="admin-empty">Checking admin session...</div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="admin-shell">
        <div className="admin-login-card">
          <div className="eyebrow">COGRISS ADMIN</div>
          <h1>Sign in to manage bookings &amp; email</h1>
          <p>
            Access meeting schedules, Cal.com sync, project enquiries, and
            Resend email logs.
          </p>
          {usingDefaultPassword && (
            <div className="admin-banner">
              <AlertTriangle size={16} />
              <span>
                Using default dev password (<code>cogriss-admin</code>). Set{" "}
                <code>ADMIN_PASSWORD</code> in <code>.env.local</code> for
                production.
              </span>
            </div>
          )}
          <form onSubmit={handleLogin}>
            <label className="admin-field">
              Admin password
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                autoFocus
              />
            </label>
            {authError && (
              <p
                style={{
                  color: "#fca5a5",
                  fontSize: "0.86rem",
                  marginBottom: 12,
                }}
                role="alert"
              >
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              style={{ width: "100%", justifyContent: "center", padding: 11 }}
            >
              <Lock size={15} /> Unlock Admin Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  const confirmedMeetingsCount = meetings.filter(
    (m) => m.status === "confirmed",
  ).length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === "new").length;
  const sentEmailsCount = emailLogs.filter((l) => l.status === "sent").length;

  return (
    <div className="admin-shell">
      <div className="admin-topbar">
        <div>
          <div className="eyebrow">OPERATIONS CONSOLE</div>
          <h1>Meetings &amp; Email Admin</h1>
        </div>
        <div className="admin-topbar-actions">
          <button
            type="button"
            className="admin-btn"
            onClick={() => void loadAllData()}
            disabled={loadingData}
          >
            <RefreshCw size={14} /> {loadingData ? "Refreshing..." : "Refresh"}
          </button>
          <button type="button" className="admin-btn" onClick={handleLogout}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>

      {usingDefaultPassword && (
        <div className="admin-banner">
          <AlertTriangle size={16} />
          <span>
            <code>ADMIN_PASSWORD</code> is not set in <code>.env.local</code>.
            Currently using the fallback password <code>cogriss-admin</code>.
          </span>
        </div>
      )}

      {toast && (
        <div
          className={`admin-toast ${toast.isError ? "is-error" : ""}`}
          role="status"
        >
          {toast.text}
        </div>
      )}

      <div className="admin-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-label">Upcoming Meetings</div>
          <div className="admin-stat-value">{confirmedMeetingsCount}</div>
          <div className="admin-stat-sub">{meetings.length} total logged</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-label">New Enquiries</div>
          <div className="admin-stat-value">{newEnquiriesCount}</div>
          <div className="admin-stat-sub">{enquiries.length} total briefs</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-label">Emails Sent</div>
          <div className="admin-stat-value">{sentEmailsCount}</div>
          <div className="admin-stat-sub">
            {emailLogs.filter((l) => l.status === "failed").length} failed
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-label">Integrations</div>
          <div className="admin-stat-value" style={{ fontSize: "1.1rem", marginTop: 10 }}>
            Resend: {integrations?.resend.configured ? "Ready" : "Setup needed"}
          </div>
          <div className="admin-stat-sub">
            Cal.com: {integrations?.cal.configured ? "Connected" : "Local mode"}
          </div>
        </div>
      </div>

      <div className="admin-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "meetings"}
          className={`admin-tab ${tab === "meetings" ? "is-active" : ""}`}
          onClick={() => setTab("meetings")}
        >
          <Calendar size={15} /> Meetings ({meetings.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "enquiries"}
          className={`admin-tab ${tab === "enquiries" ? "is-active" : ""}`}
          onClick={() => setTab("enquiries")}
        >
          <Inbox size={15} /> Enquiries ({enquiries.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "emails"}
          className={`admin-tab ${tab === "emails" ? "is-active" : ""}`}
          onClick={() => setTab("emails")}
        >
          <Mail size={15} /> Emails &amp; Logs ({emailLogs.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "settings"}
          className={`admin-tab ${tab === "settings" ? "is-active" : ""}`}
          onClick={() => setTab("settings")}
        >
          <Settings size={15} /> Settings
        </button>
      </div>

      {/* MEETINGS TAB */}
      {tab === "meetings" && (
        <section>
          <div className="admin-toolbar">
            <div className="admin-search">
              <Search size={15} />
              <input
                value={meetingSearch}
                onChange={(e) => setMeetingSearch(e.target.value)}
                placeholder="Search attendee, email, company or ID..."
              />
            </div>
            <div className="admin-filter-group">
              <select
                className="admin-select"
                value={meetingStatusFilter}
                onChange={(e) =>
                  setMeetingStatusFilter(
                    e.target.value as "all" | MeetingStatus,
                  )
                }
              >
                <option value="all">All statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={syncCalBookings}
                disabled={syncingCal || !integrations?.cal.configured}
                title={
                  integrations?.cal.configured
                    ? "Fetch latest bookings from Cal.com"
                    : "Configure CAL_API_KEY to enable Cal.com sync"
                }
              >
                <RefreshCw size={14} />{" "}
                {syncingCal ? "Syncing..." : "Sync Cal.com"}
              </button>
            </div>
          </div>

          {filteredMeetings.length === 0 ? (
            <div className="admin-empty">
              No meetings found. Bookings made on <code>/meeting</code> or
              synced from Cal.com will appear here.
            </div>
          ) : (
            <div className="admin-list">
              {filteredMeetings.map((m) => (
                <article key={m.id} className="admin-card">
                  <div className="admin-card-head">
                    <div>
                      <div className="admin-card-title">
                        <span>{m.name}</span>
                        <span
                          className={`admin-badge ${
                            m.status === "confirmed"
                              ? "is-green"
                              : m.status === "cancelled"
                                ? "is-red"
                                : "is-blue"
                          }`}
                        >
                          {m.status}
                        </span>
                        <span className="admin-badge is-muted">
                          {m.provider}
                        </span>
                      </div>
                      <div className="admin-card-meta">
                        <span>ID: {m.id}</span>
                        <span>
                          {m.date} · {m.time} ({m.timezone})
                        </span>
                        <span>{m.meetingType}</span>
                        <span>{m.email}</span>
                        <span>Company: {m.company}</span>
                      </div>
                    </div>

                    <div className="admin-card-actions">
                      {m.meetingUrl && (
                        <a
                          href={m.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-btn"
                        >
                          <ExternalLink size={13} /> Join
                        </a>
                      )}
                      <button
                        type="button"
                        className="admin-btn"
                        onClick={() => void resendMeetingInvite(m.id)}
                      >
                        <Mail size={13} /> Resend Invite
                      </button>
                      <select
                        className="admin-select"
                        aria-label={`Change status for ${m.name}`}
                        value={m.status}
                        onChange={(e) =>
                          void updateMeetingStatus(
                            m.id,
                            e.target.value as MeetingStatus,
                          )
                        }
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger"
                        aria-label={`Delete meeting ${m.id}`}
                        onClick={() => void deleteMeeting(m.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  {m.notes && m.notes !== "Not specified" && (
                    <div className="admin-card-notes">{m.notes}</div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ENQUIRIES TAB */}
      {tab === "enquiries" && (
        <section>
          <div className="admin-toolbar">
            <div className="admin-search">
              <Search size={15} />
              <input
                value={enquirySearch}
                onChange={(e) => setEnquirySearch(e.target.value)}
                placeholder="Search name, email, company or brief..."
              />
            </div>
            <div className="admin-filter-group">
              <select
                className="admin-select"
                value={enquiryStatusFilter}
                onChange={(e) =>
                  setEnquiryStatusFilter(
                    e.target.value as "all" | EnquiryStatus,
                  )
                }
              >
                <option value="all">All statuses</option>
                <option value="new">New</option>
                <option value="in-review">In Review</option>
                <option value="replied">Replied</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {replyTarget && (
            <form
              onSubmit={sendReplyEmail}
              className="admin-card"
              style={{ marginBottom: 16, borderColor: "rgba(210,255,77,0.45)" }}
            >
              <div className="admin-card-head" style={{ marginBottom: 12 }}>
                <div className="admin-card-title">
                  Reply to {replyTarget.name} ({replyTarget.email})
                </div>
                <button
                  type="button"
                  className="admin-btn"
                  onClick={() => setReplyTarget(null)}
                >
                  Cancel
                </button>
              </div>
              <label className="admin-field">
                Subject
                <input
                  required
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                />
              </label>
              <label className="admin-field">
                Message
                <textarea
                  rows={4}
                  required
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Write your reply..."
                />
              </label>
              <button
                type="submit"
                className="admin-btn admin-btn-primary"
                disabled={sendingEmail}
              >
                <Send size={14} />{" "}
                {sendingEmail ? "Sending..." : "Send Reply via Resend"}
              </button>
            </form>
          )}

          {filteredEnquiries.length === 0 ? (
            <div className="admin-empty">
              No enquiries yet. Project briefs submitted on <code>/contact</code>{" "}
              will appear here.
            </div>
          ) : (
            <div className="admin-list">
              {filteredEnquiries.map((item) => (
                <article key={item.id} className="admin-card">
                  <div className="admin-card-head">
                    <div>
                      <div className="admin-card-title">
                        <span>{item.name}</span>
                        <span
                          className={`admin-badge ${
                            item.status === "new"
                              ? "is-green"
                              : item.status === "replied"
                                ? "is-blue"
                                : "is-muted"
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="admin-badge is-muted">
                          {item.delivered ? "Email Delivered" : "Not Emailed"}
                        </span>
                      </div>
                      <div className="admin-card-meta">
                        <span>ID: {item.id}</span>
                        <span>{formatDateTime(item.submittedAt)}</span>
                        <span>{item.email}</span>
                        {item.phone !== "Not specified" && (
                          <span>{item.phone}</span>
                        )}
                        <span>Company: {item.company}</span>
                        <span>Budget: {item.budget}</span>
                        <span>Services: {item.services.join(", ")}</span>
                      </div>
                    </div>

                    <div className="admin-card-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn-primary"
                        onClick={() => {
                          setReplyTarget(item);
                          setReplySubject(
                            `Re: Your Cogriss project enquiry (${item.package})`,
                          );
                          setReplyBody(
                            `Hi ${item.name},\n\nThanks for sharing your project brief with Cogriss Studio.\n\n`,
                          );
                        }}
                      >
                        <Send size={13} /> Reply
                      </button>
                      <select
                        className="admin-select"
                        aria-label={`Change status for ${item.name}`}
                        value={item.status}
                        onChange={(e) =>
                          void updateEnquiryStatus(
                            item.id,
                            e.target.value as EnquiryStatus,
                          )
                        }
                      >
                        <option value="new">New</option>
                        <option value="in-review">In Review</option>
                        <option value="replied">Replied</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger"
                        aria-label={`Delete enquiry ${item.id}`}
                        onClick={() => void deleteEnquiry(item.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="admin-card-notes">{item.message}</div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* EMAILS TAB */}
      {tab === "emails" && (
        <section className="admin-grid-2">
          <form onSubmit={sendComposedEmail} className="admin-card">
            <h2 style={{ fontSize: "1.1rem", marginBottom: 14 }}>
              Compose Email via Resend
            </h2>
            <label className="admin-field">
              Recipient Email *
              <input
                type="email"
                required
                value={composeTo}
                onChange={(e) => setComposeTo(e.target.value)}
                placeholder="client@company.com"
              />
            </label>
            <label className="admin-field">
              Subject *
              <input
                required
                value={composeSubject}
                onChange={(e) => setComposeSubject(e.target.value)}
                placeholder="Follow-up from Cogriss Studio"
              />
            </label>
            <label className="admin-field">
              Message *
              <textarea
                rows={6}
                required
                value={composeBody}
                onChange={(e) => setComposeBody(e.target.value)}
                placeholder="Write your email message..."
              />
            </label>
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={sendingEmail}
            >
              <Send size={14} /> {sendingEmail ? "Sending..." : "Send Email"}
            </button>
          </form>

          <div className="admin-card">
            <h2 style={{ fontSize: "1.1rem", marginBottom: 14 }}>
              Recent Email Delivery Logs
            </h2>
            {emailLogs.length === 0 ? (
              <div className="admin-empty">No emails logged yet.</div>
            ) : (
              <div className="admin-list">
                {emailLogs.slice(0, 20).map((log) => (
                  <div
                    key={log.id}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: "rgba(11,12,14,0.65)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                        alignItems: "center",
                      }}
                    >
                      <strong style={{ fontSize: "0.88rem" }}>
                        {log.subject}
                      </strong>
                      <span
                        className={`admin-badge ${
                          log.status === "sent"
                            ? "is-green"
                            : log.status === "failed"
                              ? "is-red"
                              : "is-muted"
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                    <div
                      className="admin-card-meta"
                      style={{ marginTop: 4, fontSize: "0.8rem" }}
                    >
                      <span>To: {log.to}</span>
                      <span>Type: {log.kind}</span>
                      <span>{formatDateTime(log.createdAt)}</span>
                    </div>
                    {log.error && (
                      <div
                        style={{
                          marginTop: 6,
                          fontSize: "0.78rem",
                          color: "#fca5a5",
                        }}
                      >
                        {log.error}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* SETTINGS TAB */}
      {tab === "settings" && settings && (
        <section className="admin-grid-2">
          <form onSubmit={saveSettings} className="admin-card">
            <h2 style={{ fontSize: "1.1rem", marginBottom: 14 }}>
              Notification &amp; Scheduler Settings
            </h2>
            <label className="admin-field">
              Team Notification Email (ENQUIRY_TO_EMAIL override)
              <input
                type="email"
                value={settings.enquiryToEmail}
                onChange={(e) =>
                  setSettings({ ...settings, enquiryToEmail: e.target.value })
                }
                placeholder="team@cogriss.com"
              />
            </label>
            <label className="admin-field">
              Sender Email (ENQUIRY_FROM_EMAIL override)
              <input
                value={settings.enquiryFromEmail}
                onChange={(e) =>
                  setSettings({ ...settings, enquiryFromEmail: e.target.value })
                }
                placeholder="Cogriss Studio <onboarding@resend.dev>"
              />
            </label>
            <label className="admin-field">
              Default Meeting Host Name
              <input
                value={settings.hostName}
                onChange={(e) =>
                  setSettings({ ...settings, hostName: e.target.value })
                }
              />
            </label>
            <label className="admin-field">
              Default Meeting Host Role
              <input
                value={settings.hostRole}
                onChange={(e) =>
                  setSettings({ ...settings, hostRole: e.target.value })
                }
              />
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={settings.sendClientAutoReply}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    sendClientAutoReply: e.target.checked,
                  })
                }
              />
              Send automatic confirmation email to enquiry submitters
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={settings.sendMeetingStatusEmails}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    sendMeetingStatusEmails: e.target.checked,
                  })
                }
              />
              Email attendee when a meeting is cancelled from Admin
            </label>
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={savingSettings}
            >
              <CheckCircle2 size={14} />{" "}
              {savingSettings ? "Saving..." : "Save Settings"}
            </button>
          </form>

          <div className="admin-card">
            <h2 style={{ fontSize: "1.1rem", marginBottom: 14 }}>
              Connected Services Status
            </h2>
            <div className="admin-list">
              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: "rgba(11,12,14,0.65)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div className="admin-card-title">
                  <span>Resend Email API</span>
                  <span
                    className={`admin-badge ${
                      integrations?.resend.configured ? "is-green" : "is-red"
                    }`}
                  >
                    {integrations?.resend.configured
                      ? "Configured"
                      : "Missing Config"}
                  </span>
                </div>
                <div className="admin-card-meta">
                  <span>
                    API Key:{" "}
                    {integrations?.resend.hasApiKey ? "Present" : "Not set"}
                  </span>
                  <span>
                    To: {integrations?.resend.toEmail || "Not configured"}
                  </span>
                  <span>From: {integrations?.resend.fromEmail}</span>
                </div>
              </div>

              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: "rgba(11,12,14,0.65)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div className="admin-card-title">
                  <span>Cal.com Booking API v2</span>
                  <span
                    className={`admin-badge ${
                      integrations?.cal.configured ? "is-green" : "is-muted"
                    }`}
                  >
                    {integrations?.cal.configured ? "Connected" : "Local Mode"}
                  </span>
                </div>
                <div className="admin-card-meta">
                  <span>
                    API Key:{" "}
                    {integrations?.cal.hasApiKey ? "Present" : "Not set"}
                  </span>
                  <span>
                    Event Type ID:{" "}
                    {integrations?.cal.eventTypeId ?? "Not set"}
                  </span>
                  {integrations?.cal.username && (
                    <span>
                      Slug: {integrations.cal.username}/
                      {integrations.cal.eventSlug}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

import { AdminPanel } from "@/components/admin-panel";

export const metadata = {
  title: "Admin Panel",
  description:
    "Manage Cogriss meetings, Cal.com bookings, project enquiries, and Resend email notifications.",
};

export default function AdminPage() {
  return (
    <main className="admin-page section-pad">
      <AdminPanel />
    </main>
  );
}

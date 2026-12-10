import { StaffShell } from "@/components/ruang-cuci/staff-shell";
import { requireSession } from "@/lib/session";
import { getOutletSettings } from "@/services/outlet-settings.service";
import { getDashboardSummary } from "@/services/reports.service";

export const runtime = "nodejs";

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireSession();
  const [outlet, summary] = await Promise.all([
    getOutletSettings(),
    getDashboardSummary(),
  ]);

  return (
    <StaffShell
      user={{ name: user.name, email: user.email }}
      outletName={outlet.name}
      activeOrdersCount={summary.activeOrdersCount}
    >
      {children}
    </StaffShell>
  );
}

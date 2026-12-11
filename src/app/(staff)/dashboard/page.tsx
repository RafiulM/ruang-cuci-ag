import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { listOrders } from "@/services/orders.service";
import { getOutletSettings } from "@/services/outlet-settings.service";
import {
  getDashboardServiceEarnings,
  getDashboardSummary,
} from "@/services/reports.service";
import {
  DashboardClient,
  type DashboardOrderRow,
  type DashboardSummaryData,
} from "@/components/ruang-cuci/dashboard-client";

export const runtime = "nodejs";
export const metadata: Metadata = { title: "Dashboard Cucian Masuk" };

export default async function DashboardPage() {
  await requireSession();
  const [summary, initialOrders, outlet, initialServiceEarnings] =
    await Promise.all([
      getDashboardSummary(),
      listOrders({ scope: "active", limit: 50, offset: 0 }),
      getOutletSettings(),
      getDashboardServiceEarnings({ days: 7 }),
    ]);

  const serializedOrders: DashboardOrderRow[] = initialOrders.data.map(
    (row) => ({
      id: row.id,
      orderCode: row.orderCode,
      status: row.status,
      intakeDate: row.intakeDate.toISOString(),
      estimatedDone: row.estimatedDone ? row.estimatedDone.toISOString() : null,
      completedAt: row.completedAt ? row.completedAt.toISOString() : null,
      totalAmount: row.totalAmount,
      paymentStatus: row.paymentStatus,
      notes: row.notes,
      updatedAt: row.updatedAt.toISOString(),
      customer: row.customer,
      invoice: {
        id: row.invoice.id,
        invoiceNumber: row.invoice.invoiceNumber,
        paidAt: row.invoice.paidAt ? row.invoice.paidAt.toISOString() : null,
      },
      items: row.items,
    }),
  );

  const initialSummary: DashboardSummaryData = summary;

  return (
    <DashboardClient
      initialSummary={initialSummary}
      initialOrders={serializedOrders}
      initialServiceEarnings={initialServiceEarnings}
      outletName={outlet.name}
    />
  );
}

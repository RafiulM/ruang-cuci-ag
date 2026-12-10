import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { listOrders } from "@/services/orders.service";
import { getPeriodReport } from "@/services/reports.service";
import {
  LaporanClient,
  type ArchiveOrderRow,
  type PeriodReportData,
} from "@/components/ruang-cuci/laporan-client";

export const runtime = "nodejs";
export const metadata: Metadata = { title: "Riwayat & Laporan" };

export default async function LaporanPage() {
  await requireSession();
  const [report, historyRes] = await Promise.all([
    getPeriodReport({}),
    listOrders({ scope: "history", limit: 50, offset: 0 }),
  ]);

  const initialReport: PeriodReportData = {
    period: {
      from: report.period.from.toISOString(),
      to: report.period.to.toISOString(),
    },
    totalOrders: report.totalOrders,
    completedOrders: report.completedOrders,
    cancelledOrders: report.cancelledOrders,
    activeOrders: report.activeOrders,
    totalBilledAmount: report.totalBilledAmount,
    unpaidAmount: report.unpaidAmount,
    totalRevenue: report.totalRevenue,
    revenueByMethod: report.revenueByMethod,
    dailyBreakdown: report.dailyBreakdown,
  };

  const initialHistory: ArchiveOrderRow[] = historyRes.data.map((o) => ({
    id: o.id,
    orderCode: o.orderCode,
    invoiceNumber: o.invoice.invoiceNumber,
    customerName: o.customer.name,
    status: o.status,
    paymentStatus: o.paymentStatus,
    totalAmount: o.totalAmount,
    intakeDate: o.intakeDate.toISOString(),
    completedAt: o.completedAt ? o.completedAt.toISOString() : null,
    items: o.items.map((i) => ({
      serviceName: i.serviceName,
      qty: i.qty,
      unit: i.unit,
    })),
  }));

  return (
    <LaporanClient
      initialReport={initialReport}
      initialHistory={initialHistory}
    />
  );
}

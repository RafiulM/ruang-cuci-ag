import type { Metadata } from "next";
import Link from "next/link";
import { Plus, ReceiptText } from "lucide-react";
import { requireSession } from "@/lib/session";
import { getOrder, listOrders } from "@/services/orders.service";
import { getOutletSettings } from "@/services/outlet-settings.service";
import {
  PesananDetailClient,
  type OrderDetailData,
  type OrderSwitcherItem,
  type OutletInfo,
} from "@/components/ruang-cuci/pesanan-detail-client";

export const runtime = "nodejs";
export const metadata: Metadata = { title: "Detail Pesanan & Invoice" };

function serializeOrderDetail(
  order: NonNullable<Awaited<ReturnType<typeof getOrder>>>,
): OrderDetailData {
  return {
    id: order.id,
    orderCode: order.orderCode,
    status: order.status,
    intakeDate: order.intakeDate.toISOString(),
    estimatedDone: order.estimatedDone ? order.estimatedDone.toISOString() : null,
    completedAt: order.completedAt ? order.completedAt.toISOString() : null,
    totalAmount: order.totalAmount,
    paymentStatus: order.paymentStatus,
    notes: order.notes,
    staffName: order.staffName,
    customer: order.customer,
    items: order.items,
    statusHistory: order.statusHistory.map((h) => ({
      id: h.id,
      status: h.status,
      note: h.note,
      createdAt: h.createdAt.toISOString(),
      changedByName: h.changedByName,
    })),
    invoice: {
      id: order.invoice.id,
      invoiceNumber: order.invoice.invoiceNumber,
      issuedAt: order.invoice.issuedAt.toISOString(),
      totalAmount: order.invoice.totalAmount,
      paymentStatus: order.invoice.paymentStatus,
      paidAt: order.invoice.paidAt ? order.invoice.paidAt.toISOString() : null,
      payments: order.invoice.payments.map((p) => ({
        id: p.id,
        amount: p.amount,
        method: p.method,
        paidAt: p.paidAt.toISOString(),
        receivedByName: p.receivedByName,
      })),
    },
  };
}

export default async function PesananIndexPage() {
  await requireSession();
  const [recentRes, outlet] = await Promise.all([
    listOrders({ scope: "all", limit: 8, offset: 0 }),
    getOutletSettings(),
  ]);

  if (recentRes.data.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border px-6 py-16 text-center"
        style={{
          backgroundColor: "var(--color-surface-elevated)",
          borderColor: "var(--color-border)",
        }}
      >
        <ReceiptText
          className="size-9"
          style={{ color: "var(--color-text-muted)" }}
          aria-hidden="true"
        />
        <h1
          className="text-2xl font-semibold"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Belum ada pesanan atau invoice
        </h1>
        <p
          className="max-w-md text-sm"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Catat cucian pertama Anda untuk menerbitkan nomor invoice otomatis dan
          mengelola tahapan statusnya di sini.
        </p>
        <Link
          href="/cucian-baru"
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
          style={{
            backgroundColor: "var(--color-primary)",
            color: "var(--color-text-inverse)",
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Catat Cucian Baru</span>
        </Link>
      </div>
    );
  }

  const firstDetail = await getOrder(recentRes.data[0].id);
  if (!firstDetail) return null;

  const switcherItems: OrderSwitcherItem[] = recentRes.data.map((o) => ({
    id: o.id,
    orderCode: o.orderCode,
    customerName: o.customer.name,
    status: o.status,
  }));

  const outletInfo: OutletInfo = {
    name: outlet.name,
    address: outlet.address,
    phone: outlet.phone,
    invoiceFooter: outlet.invoiceFooter,
  };

  return (
    <PesananDetailClient
      initialOrder={serializeOrderDetail(firstDetail)}
      recentOrders={switcherItems}
      outlet={outletInfo}
    />
  );
}

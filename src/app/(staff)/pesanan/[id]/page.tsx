import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

export default async function PesananDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSession();
  const { id } = await params;

  const [order, recentRes, outlet] = await Promise.all([
    getOrder(id),
    listOrders({ scope: "all", limit: 8, offset: 0 }),
    getOutletSettings(),
  ]);

  if (!order) {
    notFound();
  }

  const serializedOrder: OrderDetailData = {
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
      key={serializedOrder.id}
      initialOrder={serializedOrder}
      recentOrders={switcherItems}
      outlet={outletInfo}
    />
  );
}

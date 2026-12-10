import "server-only";
import { and, asc, eq, or } from "drizzle-orm";
import { db } from "@/db";
import {
  customers,
  invoices,
  orderItems,
  orders,
  orderStatusHistory,
} from "@/db/schema";
import { normalizePhone } from "@/lib/laundry";
import { getOutletSettings } from "@/services/outlet-settings.service";
import type { TrackingLookupInput } from "@/validators/tracking";

/**
 * Public read-only lookup for customers using order code (or invoice number) + phone.
 * Customer PII (name, phone, address, notes) and staff identities are intentionally omitted.
 */
export async function lookupPublicOrder({ code, phone }: TrackingLookupInput) {
  const phoneNormalized = normalizePhone(phone);

  const [row] = await db
    .select({
      orderId: orders.id,
      orderCode: orders.orderCode,
      invoiceNumber: invoices.invoiceNumber,
      status: orders.status,
      intakeDate: orders.intakeDate,
      estimatedDone: orders.estimatedDone,
      completedAt: orders.completedAt,
      totalAmount: orders.totalAmount,
      paymentStatus: invoices.paymentStatus,
      paidAt: invoices.paidAt,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .innerJoin(invoices, eq(invoices.orderId, orders.id))
    .where(
      and(
        eq(customers.phoneNormalized, phoneNormalized),
        or(eq(orders.orderCode, code), eq(invoices.invoiceNumber, code)),
      ),
    )
    .limit(1);

  if (!row) return undefined;

  const [items, history, outlet] = await Promise.all([
    db
      .select({
        serviceName: orderItems.serviceName,
        unit: orderItems.unit,
        qty: orderItems.qty,
        unitPrice: orderItems.unitPrice,
        subtotal: orderItems.subtotal,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, row.orderId)),
    db
      .select({
        status: orderStatusHistory.status,
        note: orderStatusHistory.note,
        createdAt: orderStatusHistory.createdAt,
      })
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, row.orderId))
      .orderBy(asc(orderStatusHistory.createdAt), asc(orderStatusHistory.id)),
    getOutletSettings(),
  ]);

  return {
    orderCode: row.orderCode,
    invoiceNumber: row.invoiceNumber,
    status: row.status,
    intakeDate: row.intakeDate,
    estimatedDone: row.estimatedDone,
    completedAt: row.completedAt,
    totalAmount: row.totalAmount,
    paymentStatus: row.paymentStatus,
    paidAt: row.paidAt,
    items: items.map((item) => ({
      ...item,
      qty: Number(item.qty),
    })),
    statusHistory: history,
    outlet: {
      name: outlet.name,
      address: outlet.address,
      phone: outlet.phone,
      invoiceFooter: outlet.invoiceFooter,
    },
  };
}

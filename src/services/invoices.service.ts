import "server-only";
import { and, asc, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  customers,
  invoices,
  orderItems,
  orders,
  payments,
  user,
} from "@/db/schema";
import { ApiError } from "@/lib/api";
import { escapeLikePattern, normalizePhone } from "@/lib/laundry";
import { getOutletSettings } from "@/services/outlet-settings.service";
import type {
  CreatePaymentInput,
  ListInvoicesInput,
  UpdateInvoicePaymentStatusInput,
} from "@/validators/invoices";

export async function listInvoices({
  paymentStatus,
  search,
  from,
  to,
  limit,
  offset,
}: ListInvoicesInput) {
  const conditions = [];

  if (paymentStatus) {
    conditions.push(eq(invoices.paymentStatus, paymentStatus));
  }
  if (from) {
    conditions.push(gte(invoices.issuedAt, from));
  }
  if (to) {
    conditions.push(lte(invoices.issuedAt, to));
  }

  const trimmed = search?.trim();
  if (trimmed) {
    const pattern = `%${escapeLikePattern(trimmed)}%`;
    const normalized = normalizePhone(trimmed);
    const searchChecks = [
      ilike(invoices.invoiceNumber, pattern),
      ilike(orders.orderCode, pattern),
      ilike(customers.name, pattern),
      ilike(customers.phone, pattern),
    ];
    if (normalized.length > 0) {
      searchChecks.push(
        ilike(customers.phoneNormalized, `%${escapeLikePattern(normalized)}%`),
      );
    }
    conditions.push(or(...searchChecks));
  }

  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      issuedAt: invoices.issuedAt,
      totalAmount: invoices.totalAmount,
      paymentStatus: invoices.paymentStatus,
      paidAt: invoices.paidAt,
      orderId: orders.id,
      orderCode: orders.orderCode,
      orderStatus: orders.status,
      customerId: customers.id,
      customerName: customers.name,
      customerPhone: customers.phone,
    })
    .from(invoices)
    .innerJoin(orders, eq(orders.id, invoices.orderId))
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(invoices.issuedAt), desc(invoices.id))
    .limit(limit + 1)
    .offset(offset);

  return {
    data: rows.slice(0, limit).map((row) => ({
      id: row.id,
      invoiceNumber: row.invoiceNumber,
      issuedAt: row.issuedAt,
      totalAmount: row.totalAmount,
      paymentStatus: row.paymentStatus,
      paidAt: row.paidAt,
      order: {
        id: row.orderId,
        orderCode: row.orderCode,
        status: row.orderStatus,
      },
      customer: {
        id: row.customerId,
        name: row.customerName,
        phone: row.customerPhone,
      },
    })),
    meta: { limit, offset, hasMore: rows.length > limit },
  };
}

export async function getInvoice(id: string) {
  const [row] = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      issuedAt: invoices.issuedAt,
      totalAmount: invoices.totalAmount,
      paymentStatus: invoices.paymentStatus,
      paidAt: invoices.paidAt,
      orderId: orders.id,
      orderCode: orders.orderCode,
      orderStatus: orders.status,
      intakeDate: orders.intakeDate,
      estimatedDone: orders.estimatedDone,
      completedAt: orders.completedAt,
      orderNotes: orders.notes,
      customerId: customers.id,
      customerName: customers.name,
      customerPhone: customers.phone,
      customerAddress: customers.address,
    })
    .from(invoices)
    .innerJoin(orders, eq(orders.id, invoices.orderId))
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(eq(invoices.id, id))
    .limit(1);

  if (!row) return undefined;

  const [items, invoicePayments, outlet] = await Promise.all([
    db
      .select({
        id: orderItems.id,
        serviceId: orderItems.serviceId,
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
        id: payments.id,
        amount: payments.amount,
        method: payments.method,
        paidAt: payments.paidAt,
        receivedByName: user.name,
      })
      .from(payments)
      .innerJoin(user, eq(user.id, payments.receivedBy))
      .where(eq(payments.invoiceId, row.id))
      .orderBy(asc(payments.paidAt), asc(payments.id)),
    getOutletSettings(),
  ]);

  const paidAmount = invoicePayments.reduce((sum, p) => sum + p.amount, 0);
  const remainingAmount = Math.max(0, row.totalAmount - paidAmount);

  return {
    id: row.id,
    invoiceNumber: row.invoiceNumber,
    issuedAt: row.issuedAt,
    totalAmount: row.totalAmount,
    paidAmount,
    remainingAmount,
    paymentStatus: row.paymentStatus,
    paidAt: row.paidAt,
    order: {
      id: row.orderId,
      orderCode: row.orderCode,
      status: row.orderStatus,
      intakeDate: row.intakeDate,
      estimatedDone: row.estimatedDone,
      completedAt: row.completedAt,
      notes: row.orderNotes,
    },
    customer: {
      id: row.customerId,
      name: row.customerName,
      phone: row.customerPhone,
      address: row.customerAddress,
    },
    items: items.map((item) => ({
      ...item,
      qty: Number(item.qty),
    })),
    payments: invoicePayments,
    outlet: {
      name: outlet.name,
      address: outlet.address,
      phone: outlet.phone,
      invoiceFooter: outlet.invoiceFooter,
    },
  };
}

export async function recordPayment(
  staffId: string,
  invoiceId: string,
  input: CreatePaymentInput,
) {
  const paymentRecord = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({
        id: invoices.id,
        orderId: invoices.orderId,
        totalAmount: invoices.totalAmount,
        paymentStatus: invoices.paymentStatus,
        orderStatus: orders.status,
      })
      .from(invoices)
      .innerJoin(orders, eq(orders.id, invoices.orderId))
      .where(eq(invoices.id, invoiceId))
      .limit(1);

    if (!existing) return undefined;

    if (existing.orderStatus === "dibatalkan") {
      throw new ApiError(
        409,
        "ORDER_CANCELLED",
        "Cannot record payment for a cancelled order.",
      );
    }

    if (existing.paymentStatus === "lunas") {
      throw new ApiError(409, "ALREADY_PAID", "This invoice is already paid.");
    }

    const [paidAgg] = await tx
      .select({
        totalPaid: sql<number>`coalesce(sum(${payments.amount}), 0)::int`,
      })
      .from(payments)
      .where(eq(payments.invoiceId, invoiceId));

    const alreadyPaid = paidAgg?.totalPaid ?? 0;
    const remaining = Math.max(0, existing.totalAmount - alreadyPaid);
    const amount = input.amount ?? remaining;

    if (amount <= 0) {
      throw new ApiError(
        422,
        "INVALID_AMOUNT",
        "Payment amount must be greater than zero.",
      );
    }
    if (amount > remaining) {
      throw new ApiError(
        422,
        "EXCEEDS_REMAINING",
        "Payment amount exceeds the remaining balance.",
      );
    }

    const paidAt = input.paidAt ?? new Date();

    const [createdPayment] = await tx
      .insert(payments)
      .values({
        invoiceId,
        amount,
        method: input.method,
        receivedBy: staffId,
        paidAt,
      })
      .returning({
        id: payments.id,
        invoiceId: payments.invoiceId,
        amount: payments.amount,
        method: payments.method,
        paidAt: payments.paidAt,
      });

    if (alreadyPaid + amount >= existing.totalAmount) {
      await tx
        .update(invoices)
        .set({ paymentStatus: "lunas", paidAt })
        .where(eq(invoices.id, invoiceId));
      await tx
        .update(orders)
        .set({ paymentStatus: "lunas" })
        .where(eq(orders.id, existing.orderId));
    }

    return createdPayment;
  });

  if (!paymentRecord) return undefined;

  const invoice = await getInvoice(invoiceId);
  return { payment: paymentRecord, invoice: invoice! };
}

export async function updateInvoicePaymentStatus(
  staffId: string,
  invoiceId: string,
  input: UpdateInvoicePaymentStatusInput,
) {
  const updated = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({
        id: invoices.id,
        orderId: invoices.orderId,
        totalAmount: invoices.totalAmount,
        orderStatus: orders.status,
      })
      .from(invoices)
      .innerJoin(orders, eq(orders.id, invoices.orderId))
      .where(eq(invoices.id, invoiceId))
      .limit(1);

    if (!existing) return false;

    if (existing.orderStatus === "dibatalkan") {
      throw new ApiError(
        409,
        "ORDER_CANCELLED",
        "Cannot update payment status for a cancelled order.",
      );
    }

    if (input.paymentStatus === "lunas") {
      const [paidAgg] = await tx
        .select({
          totalPaid: sql<number>`coalesce(sum(${payments.amount}), 0)::int`,
        })
        .from(payments)
        .where(eq(payments.invoiceId, invoiceId));

      const alreadyPaid = paidAgg?.totalPaid ?? 0;
      const remaining = Math.max(0, existing.totalAmount - alreadyPaid);
      const paidAt = input.paidAt ?? new Date();

      if (remaining > 0) {
        await tx.insert(payments).values({
          invoiceId,
          amount: remaining,
          method: input.method!,
          receivedBy: staffId,
          paidAt,
        });
      }

      await tx
        .update(invoices)
        .set({ paymentStatus: "lunas", paidAt })
        .where(eq(invoices.id, invoiceId));
      await tx
        .update(orders)
        .set({ paymentStatus: "lunas" })
        .where(eq(orders.id, existing.orderId));
    } else {
      await tx.delete(payments).where(eq(payments.invoiceId, invoiceId));
      await tx
        .update(invoices)
        .set({ paymentStatus: "belum_lunas", paidAt: null })
        .where(eq(invoices.id, invoiceId));
      await tx
        .update(orders)
        .set({ paymentStatus: "belum_lunas" })
        .where(eq(orders.id, existing.orderId));
    }

    return true;
  });

  if (!updated) return undefined;
  return getInvoice(invoiceId);
}

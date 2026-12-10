import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, lte, or } from "drizzle-orm";
import { db } from "@/db";
import {
  customers,
  invoices,
  orderItems,
  orders,
  orderStatusHistory,
  payments,
  services,
  user,
} from "@/db/schema";
import { ApiError } from "@/lib/api";
import { generateInvoiceNumber, generateOrderCode } from "@/lib/codes";
import {
  ACTIVE_ORDER_STATUSES,
  canTransitionOrderStatus,
  escapeLikePattern,
  HISTORY_ORDER_STATUSES,
  normalizePhone,
  type OrderStatus,
} from "@/lib/laundry";
import { getPgErrorCode } from "@/lib/pg-error";
import type {
  CreateOrderInput,
  ListOrdersInput,
  UpdateOrderInput,
  UpdateOrderStatusInput,
} from "@/validators/orders";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function listOrders({
  scope,
  status,
  paymentStatus,
  customerId,
  search,
  from,
  to,
  limit,
  offset,
}: ListOrdersInput) {
  const conditions = [];

  if (status) {
    conditions.push(eq(orders.status, status));
  } else if (scope === "active") {
    conditions.push(inArray(orders.status, [...ACTIVE_ORDER_STATUSES]));
  } else if (scope === "history") {
    conditions.push(inArray(orders.status, [...HISTORY_ORDER_STATUSES]));
  }

  if (paymentStatus) {
    conditions.push(eq(orders.paymentStatus, paymentStatus));
  }
  if (customerId) {
    conditions.push(eq(orders.customerId, customerId));
  }
  if (from) {
    conditions.push(gte(orders.intakeDate, from));
  }
  if (to) {
    conditions.push(lte(orders.intakeDate, to));
  }

  const trimmed = search?.trim();
  if (trimmed) {
    const pattern = `%${escapeLikePattern(trimmed)}%`;
    const normalized = normalizePhone(trimmed);
    const searchChecks = [
      ilike(orders.orderCode, pattern),
      ilike(invoices.invoiceNumber, pattern),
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
      id: orders.id,
      orderCode: orders.orderCode,
      status: orders.status,
      intakeDate: orders.intakeDate,
      estimatedDone: orders.estimatedDone,
      completedAt: orders.completedAt,
      totalAmount: orders.totalAmount,
      paymentStatus: orders.paymentStatus,
      notes: orders.notes,
      createdAt: orders.createdAt,
      updatedAt: orders.updatedAt,
      customerId: customers.id,
      customerName: customers.name,
      customerPhone: customers.phone,
      invoiceId: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      invoicePaidAt: invoices.paidAt,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .innerJoin(invoices, eq(invoices.orderId, orders.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(orders.createdAt), desc(orders.id))
    .limit(limit + 1)
    .offset(offset);

  const pageRows = rows.slice(0, limit);
  const orderIds = pageRows.map((row) => row.id);

  const itemsByOrderId = new Map<
    string,
    Array<{
      id: string;
      serviceId: string;
      serviceName: string;
      unit: string;
      qty: number;
      unitPrice: number;
      subtotal: number;
    }>
  >();

  if (orderIds.length > 0) {
    const itemRows = await db
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        serviceId: orderItems.serviceId,
        serviceName: orderItems.serviceName,
        unit: orderItems.unit,
        qty: orderItems.qty,
        unitPrice: orderItems.unitPrice,
        subtotal: orderItems.subtotal,
      })
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    for (const item of itemRows) {
      const list = itemsByOrderId.get(item.orderId) ?? [];
      list.push({
        id: item.id,
        serviceId: item.serviceId,
        serviceName: item.serviceName,
        unit: item.unit,
        qty: Number(item.qty),
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      });
      itemsByOrderId.set(item.orderId, list);
    }
  }

  return {
    data: pageRows.map((row) => ({
      id: row.id,
      orderCode: row.orderCode,
      status: row.status,
      intakeDate: row.intakeDate,
      estimatedDone: row.estimatedDone,
      completedAt: row.completedAt,
      totalAmount: row.totalAmount,
      paymentStatus: row.paymentStatus,
      notes: row.notes,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      customer: {
        id: row.customerId,
        name: row.customerName,
        phone: row.customerPhone,
      },
      invoice: {
        id: row.invoiceId,
        invoiceNumber: row.invoiceNumber,
        paidAt: row.invoicePaidAt,
      },
      items: itemsByOrderId.get(row.id) ?? [],
    })),
    meta: { limit, offset, hasMore: rows.length > limit },
  };
}

export async function getOrder(id: string) {
  const [row] = await db
    .select({
      id: orders.id,
      orderCode: orders.orderCode,
      status: orders.status,
      intakeDate: orders.intakeDate,
      estimatedDone: orders.estimatedDone,
      completedAt: orders.completedAt,
      totalAmount: orders.totalAmount,
      paymentStatus: orders.paymentStatus,
      notes: orders.notes,
      createdAt: orders.createdAt,
      updatedAt: orders.updatedAt,
      staffName: user.name,
      customerId: customers.id,
      customerName: customers.name,
      customerPhone: customers.phone,
      customerAddress: customers.address,
      customerNotes: customers.notes,
      invoiceId: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      invoiceIssuedAt: invoices.issuedAt,
      invoiceTotalAmount: invoices.totalAmount,
      invoicePaymentStatus: invoices.paymentStatus,
      invoicePaidAt: invoices.paidAt,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .innerJoin(user, eq(user.id, orders.staffId))
    .innerJoin(invoices, eq(invoices.orderId, orders.id))
    .where(eq(orders.id, id))
    .limit(1);

  if (!row) return undefined;

  const [items, history, invoicePayments] = await Promise.all([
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
      .where(eq(orderItems.orderId, id)),
    db
      .select({
        id: orderStatusHistory.id,
        status: orderStatusHistory.status,
        note: orderStatusHistory.note,
        createdAt: orderStatusHistory.createdAt,
        changedByName: user.name,
      })
      .from(orderStatusHistory)
      .innerJoin(user, eq(user.id, orderStatusHistory.changedBy))
      .where(eq(orderStatusHistory.orderId, id))
      .orderBy(asc(orderStatusHistory.createdAt), asc(orderStatusHistory.id)),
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
      .where(eq(payments.invoiceId, row.invoiceId))
      .orderBy(asc(payments.paidAt), asc(payments.id)),
  ]);

  return {
    id: row.id,
    orderCode: row.orderCode,
    status: row.status,
    intakeDate: row.intakeDate,
    estimatedDone: row.estimatedDone,
    completedAt: row.completedAt,
    totalAmount: row.totalAmount,
    paymentStatus: row.paymentStatus,
    notes: row.notes,
    staffName: row.staffName,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    customer: {
      id: row.customerId,
      name: row.customerName,
      phone: row.customerPhone,
      address: row.customerAddress,
      notes: row.customerNotes,
    },
    items: items.map((item) => ({
      ...item,
      qty: Number(item.qty),
    })),
    statusHistory: history,
    invoice: {
      id: row.invoiceId,
      invoiceNumber: row.invoiceNumber,
      issuedAt: row.invoiceIssuedAt,
      totalAmount: row.invoiceTotalAmount,
      paymentStatus: row.invoicePaymentStatus,
      paidAt: row.invoicePaidAt,
      payments: invoicePayments,
    },
  };
}

export async function createOrder(staffId: string, input: CreateOrderInput) {
  const createdId = await db.transaction(async (tx) => {
    const [customer] = await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, input.customerId))
      .limit(1);

    if (!customer) {
      throw new ApiError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
    }

    const requestedServiceIds = [
      ...new Set(input.items.map((item) => item.serviceId)),
    ];
    const foundServices = await tx
      .select({
        id: services.id,
        name: services.name,
        unit: services.unit,
        price: services.price,
        estimatedDays: services.estimatedDays,
        isActive: services.isActive,
      })
      .from(services)
      .where(inArray(services.id, requestedServiceIds));

    const serviceMap = new Map(foundServices.map((s) => [s.id, s]));

    for (const serviceId of requestedServiceIds) {
      const svc = serviceMap.get(serviceId);
      if (!svc) {
        throw new ApiError(
          404,
          "SERVICE_NOT_FOUND",
          "One or more selected services were not found.",
        );
      }
      if (!svc.isActive) {
        throw new ApiError(
          422,
          "SERVICE_INACTIVE",
          `Service "${svc.name}" is inactive and cannot be ordered.`,
        );
      }
    }

    let totalAmount = 0;
    let maxEstimatedDays = 0;
    const preparedItems = input.items.map((item) => {
      const svc = serviceMap.get(item.serviceId)!;
      const subtotal = Math.round(item.qty * svc.price);
      totalAmount += subtotal;
      if (svc.estimatedDays > maxEstimatedDays) {
        maxEstimatedDays = svc.estimatedDays;
      }
      return {
        serviceId: svc.id,
        serviceName: svc.name,
        unit: svc.unit,
        qty: item.qty.toFixed(2),
        unitPrice: svc.price,
        subtotal,
      };
    });

    const intakeDate = input.intakeDate ?? new Date();
    const estimatedDone =
      input.estimatedDone !== undefined
        ? input.estimatedDone
        : new Date(intakeDate.getTime() + maxEstimatedDays * DAY_MS);

    let insertedOrder: { id: string } | undefined;
    for (let attempt = 0; attempt < 5; attempt++) {
      const orderCode = generateOrderCode(intakeDate);
      try {
        const [created] = await tx
          .insert(orders)
          .values({
            orderCode,
            customerId: customer.id,
            staffId,
            status: "diterima",
            intakeDate,
            estimatedDone,
            totalAmount,
            paymentStatus: "belum_lunas",
            notes: input.notes ?? null,
          })
          .returning({ id: orders.id });
        insertedOrder = created;
        break;
      } catch (error) {
        if (getPgErrorCode(error) === "23505" && attempt < 4) continue;
        throw error;
      }
    }

    if (!insertedOrder) {
      throw new ApiError(
        500,
        "CODE_GENERATION_FAILED",
        "Could not generate a unique order code.",
      );
    }

    await tx.insert(orderItems).values(
      preparedItems.map((item) => ({
        orderId: insertedOrder.id,
        ...item,
      })),
    );

    await tx.insert(orderStatusHistory).values({
      orderId: insertedOrder.id,
      status: "diterima",
      changedBy: staffId,
      note: "Pesanan diterima",
    });

    let invoiceInserted = false;
    for (let attempt = 0; attempt < 5; attempt++) {
      const invoiceNumber = generateInvoiceNumber(intakeDate);
      try {
        await tx.insert(invoices).values({
          invoiceNumber,
          orderId: insertedOrder.id,
          issuedAt: intakeDate,
          totalAmount,
          paymentStatus: "belum_lunas",
        });
        invoiceInserted = true;
        break;
      } catch (error) {
        if (getPgErrorCode(error) === "23505" && attempt < 4) continue;
        throw error;
      }
    }

    if (!invoiceInserted) {
      throw new ApiError(
        500,
        "CODE_GENERATION_FAILED",
        "Could not generate a unique invoice number.",
      );
    }

    return insertedOrder.id;
  });

  return (await getOrder(createdId))!;
}

export async function updateOrder(id: string, input: UpdateOrderInput) {
  const updates: Partial<typeof orders.$inferInsert> = {};
  if (input.estimatedDone !== undefined)
    updates.estimatedDone = input.estimatedDone;
  if (input.notes !== undefined) updates.notes = input.notes;

  const [updated] = await db
    .update(orders)
    .set(updates)
    .where(eq(orders.id, id))
    .returning({ id: orders.id });

  if (!updated) return undefined;
  return getOrder(updated.id);
}

export async function updateOrderStatus(
  staffId: string,
  id: string,
  input: UpdateOrderStatusInput,
) {
  const found = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: orders.id, status: orders.status })
      .from(orders)
      .where(eq(orders.id, id))
      .limit(1);

    if (!existing) return false;

    const currentStatus = existing.status as OrderStatus;
    if (!canTransitionOrderStatus(currentStatus, input.status)) {
      throw new ApiError(
        409,
        "INVALID_STATUS_TRANSITION",
        `Cannot change order status from "${currentStatus}" to "${input.status}".`,
      );
    }

    const updates: Partial<typeof orders.$inferInsert> = {
      status: input.status,
    };
    if (input.status === "sudah_diambil") {
      updates.completedAt = new Date();
    }

    await tx.update(orders).set(updates).where(eq(orders.id, id));

    await tx.insert(orderStatusHistory).values({
      orderId: id,
      status: input.status,
      changedBy: staffId,
      note: input.note ?? null,
    });

    return true;
  });

  if (!found) return undefined;
  return getOrder(id);
}

import "server-only";
import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { orders, payments } from "@/db/schema";
import {
  ACTIVE_ORDER_STATUSES,
  ORDER_STATUSES,
  type OrderStatus,
} from "@/lib/laundry";
import type { ReportQueryInput } from "@/validators/reports";

export async function getDashboardSummary() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [statusRows, unpaidRows, todayOrdersRows, todayRevenueRows] =
    await Promise.all([
      db
        .select({
          status: orders.status,
          count: sql<number>`count(*)::int`,
        })
        .from(orders)
        .groupBy(orders.status),
      db
        .select({
          count: sql<number>`count(*)::int`,
          totalAmount: sql<number>`coalesce(sum(${orders.totalAmount}), 0)::int`,
        })
        .from(orders)
        .where(
          and(
            eq(orders.paymentStatus, "belum_lunas"),
            ne(orders.status, "dibatalkan"),
          ),
        ),
      db
        .select({
          count: sql<number>`count(*)::int`,
        })
        .from(orders)
        .where(
          and(
            gte(orders.intakeDate, startOfToday),
            ne(orders.status, "dibatalkan"),
          ),
        ),
      db
        .select({
          totalRevenue: sql<number>`coalesce(sum(${payments.amount}), 0)::int`,
        })
        .from(payments)
        .where(gte(payments.paidAt, startOfToday)),
    ]);

  const countsByStatus = Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, 0]),
  ) as Record<OrderStatus, number>;

  for (const row of statusRows) {
    countsByStatus[row.status as OrderStatus] = row.count;
  }

  const activeTotal = ACTIVE_ORDER_STATUSES.reduce(
    (sum, status) => sum + countsByStatus[status],
    0,
  );

  return {
    statusCounts: countsByStatus,
    activeOrdersCount: activeTotal,
    unpaidOrdersCount: unpaidRows[0]?.count ?? 0,
    unpaidTotalAmount: unpaidRows[0]?.totalAmount ?? 0,
    todayOrdersCount: todayOrdersRows[0]?.count ?? 0,
    todayRevenue: todayRevenueRows[0]?.totalRevenue ?? 0,
  };
}

export async function getPeriodReport({ from, to }: ReportQueryInput) {
  const now = new Date();
  const rangeStart =
    from ?? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const rangeEnd = to ?? now;

  const orderRangeFilter = and(
    gte(orders.intakeDate, rangeStart),
    lte(orders.intakeDate, rangeEnd),
  );
  const paymentRangeFilter = and(
    gte(payments.paidAt, rangeStart),
    lte(payments.paidAt, rangeEnd),
  );

  const [
    orderSummaryRows,
    paymentMethodRows,
    dailyOrderRows,
    dailyPaymentRows,
  ] = await Promise.all([
    db
      .select({
        totalOrders: sql<number>`count(*)::int`,
        completedOrders: sql<number>`count(*) filter (where ${orders.status} = 'sudah_diambil')::int`,
        cancelledOrders: sql<number>`count(*) filter (where ${orders.status} = 'dibatalkan')::int`,
        activeOrders: sql<number>`count(*) filter (where ${orders.status} in ('diterima', 'dicuci', 'dikeringkan', 'siap_diambil'))::int`,
        totalBilledAmount: sql<number>`coalesce(sum(${orders.totalAmount}) filter (where ${orders.status} <> 'dibatalkan'), 0)::int`,
        unpaidAmount: sql<number>`coalesce(sum(${orders.totalAmount}) filter (where ${orders.paymentStatus} = 'belum_lunas' and ${orders.status} <> 'dibatalkan'), 0)::int`,
      })
      .from(orders)
      .where(orderRangeFilter),
    db
      .select({
        method: payments.method,
        total: sql<number>`coalesce(sum(${payments.amount}), 0)::int`,
      })
      .from(payments)
      .where(paymentRangeFilter)
      .groupBy(payments.method),
    db
      .select({
        date: sql<string>`to_char(date_trunc('day', ${orders.intakeDate} at time zone 'UTC'), 'YYYY-MM-DD')`,
        orderCount: sql<number>`count(*) filter (where ${orders.status} <> 'dibatalkan')::int`,
      })
      .from(orders)
      .where(orderRangeFilter)
      .groupBy(sql`date_trunc('day', ${orders.intakeDate} at time zone 'UTC')`),
    db
      .select({
        date: sql<string>`to_char(date_trunc('day', ${payments.paidAt} at time zone 'UTC'), 'YYYY-MM-DD')`,
        revenue: sql<number>`coalesce(sum(${payments.amount}), 0)::int`,
      })
      .from(payments)
      .where(paymentRangeFilter)
      .groupBy(sql`date_trunc('day', ${payments.paidAt} at time zone 'UTC')`),
  ]);

  const revenueByMethod = { tunai: 0, transfer: 0 };
  for (const row of paymentMethodRows) {
    if (row.method === "tunai") revenueByMethod.tunai = row.total;
    if (row.method === "transfer") revenueByMethod.transfer = row.total;
  }
  const totalRevenue = revenueByMethod.tunai + revenueByMethod.transfer;

  const dailyMap = new Map<
    string,
    { date: string; orderCount: number; revenue: number }
  >();
  for (const row of dailyOrderRows) {
    dailyMap.set(row.date, {
      date: row.date,
      orderCount: row.orderCount,
      revenue: 0,
    });
  }
  for (const row of dailyPaymentRows) {
    const entry = dailyMap.get(row.date) ?? {
      date: row.date,
      orderCount: 0,
      revenue: 0,
    };
    entry.revenue = row.revenue;
    dailyMap.set(row.date, entry);
  }
  const dailyBreakdown = [...dailyMap.values()].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  const summary = orderSummaryRows[0] ?? {
    totalOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    activeOrders: 0,
    totalBilledAmount: 0,
    unpaidAmount: 0,
  };

  return {
    period: { from: rangeStart, to: rangeEnd },
    ...summary,
    totalRevenue,
    revenueByMethod,
    dailyBreakdown,
  };
}

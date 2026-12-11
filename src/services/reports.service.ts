import "server-only";
import { and, eq, gt, gte, lte, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { invoices, orderItems, orders, payments, services } from "@/db/schema";
import {
  ACTIVE_ORDER_STATUSES,
  ORDER_STATUSES,
  type OrderStatus,
} from "@/lib/laundry";
import type {
  ReportQueryInput,
  ServiceEarningsQueryInput,
} from "@/validators/reports";

export interface ServiceEarningsSeries {
  serviceId: string;
  serviceName: string;
  unit: string;
  totalEarnings: number;
  daily: Array<{
    date: string;
    amount: number;
  }>;
}

export interface DashboardServiceEarningsData {
  days: number;
  from: string;
  to: string;
  dates: string[];
  totalEarnings: number;
  services: ServiceEarningsSeries[];
}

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

function formatUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function getDashboardServiceEarnings({
  days,
}: ServiceEarningsQueryInput): Promise<DashboardServiceEarningsData> {
  const now = new Date();
  const endUtc = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      23,
      59,
      59,
      999,
    ),
  );
  const startUtc = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() - (days - 1),
      0,
      0,
      0,
      0,
    ),
  );

  const dates: string[] = [];
  for (let offset = 0; offset < days; offset += 1) {
    const day = new Date(
      Date.UTC(
        startUtc.getUTCFullYear(),
        startUtc.getUTCMonth(),
        startUtc.getUTCDate() + offset,
      ),
    );
    dates.push(formatUtcDateKey(day));
  }

  const dayBucket = sql`date_trunc('day', ${payments.paidAt} at time zone 'UTC')`;

  const rows = await db
    .select({
      date: sql<string>`to_char(${dayBucket}, 'YYYY-MM-DD')`,
      serviceId: services.id,
      serviceName: services.name,
      unit: services.unit,
      amount: sql<number>`coalesce(round(sum((${payments.amount}::numeric * ${orderItems.subtotal}::numeric) / ${orders.totalAmount}::numeric)), 0)::int`,
    })
    .from(payments)
    .innerJoin(invoices, eq(invoices.id, payments.invoiceId))
    .innerJoin(orders, eq(orders.id, invoices.orderId))
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .innerJoin(services, eq(services.id, orderItems.serviceId))
    .where(
      and(
        gte(payments.paidAt, startUtc),
        lte(payments.paidAt, endUtc),
        ne(orders.status, "dibatalkan"),
        gt(orders.totalAmount, 0),
      ),
    )
    .groupBy(dayBucket, services.id, services.name, services.unit);

  const seriesMap = new Map<
    string,
    {
      serviceId: string;
      serviceName: string;
      unit: string;
      byDate: Map<string, number>;
      totalEarnings: number;
    }
  >();

  for (const row of rows) {
    if (row.amount <= 0) continue;
    let entry = seriesMap.get(row.serviceId);
    if (!entry) {
      entry = {
        serviceId: row.serviceId,
        serviceName: row.serviceName,
        unit: row.unit,
        byDate: new Map(),
        totalEarnings: 0,
      };
      seriesMap.set(row.serviceId, entry);
    }
    entry.byDate.set(row.date, (entry.byDate.get(row.date) ?? 0) + row.amount);
    entry.totalEarnings += row.amount;
  }

  const serviceSeries: ServiceEarningsSeries[] = [...seriesMap.values()]
    .sort(
      (a, b) =>
        b.totalEarnings - a.totalEarnings ||
        a.serviceName.localeCompare(b.serviceName, "id-ID"),
    )
    .map((entry) => ({
      serviceId: entry.serviceId,
      serviceName: entry.serviceName,
      unit: entry.unit,
      totalEarnings: entry.totalEarnings,
      daily: dates.map((date) => ({
        date,
        amount: entry.byDate.get(date) ?? 0,
      })),
    }));

  const totalEarnings = serviceSeries.reduce(
    (sum, item) => sum + item.totalEarnings,
    0,
  );

  return {
    days,
    from: dates[0],
    to: dates[dates.length - 1],
    dates,
    totalEarnings,
    services: serviceSeries,
  };
}

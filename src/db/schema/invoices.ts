import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { orders } from "./orders";

export const invoices = pgTable(
  "invoices",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    invoiceNumber: varchar("invoice_number", { length: 32 }).notNull().unique(),
    orderId: uuid("order_id")
      .notNull()
      .unique()
      .references(() => orders.id, { onDelete: "cascade" }),
    issuedAt: timestamp("issued_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    totalAmount: integer("total_amount").notNull(),
    paymentStatus: varchar("payment_status", { length: 24 })
      .default("belum_lunas")
      .notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
  },
  (table) => [
    index("invoices_payment_status_idx").on(table.paymentStatus),
    index("invoices_issued_at_idx").on(table.issuedAt.desc()),
    check(
      "invoices_payment_status_check",
      sql`${table.paymentStatus} in ('belum_lunas', 'lunas')`,
    ),
    check("invoices_total_amount_check", sql`${table.totalAmount} >= 0`),
  ],
);

import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { customers } from "./customers";
import { user } from "./user";

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderCode: varchar("order_code", { length: 32 }).notNull().unique(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    staffId: text("staff_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    status: varchar("status", { length: 32 }).default("diterima").notNull(),
    intakeDate: timestamp("intake_date", { withTimezone: true })
      .defaultNow()
      .notNull(),
    estimatedDone: timestamp("estimated_done", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    totalAmount: integer("total_amount").notNull(),
    paymentStatus: varchar("payment_status", { length: 24 })
      .default("belum_lunas")
      .notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("orders_status_created_id_idx").on(
      table.status,
      table.createdAt.desc(),
      table.id.desc(),
    ),
    index("orders_customer_created_idx").on(
      table.customerId,
      table.createdAt.desc(),
    ),
    index("orders_payment_status_idx").on(table.paymentStatus),
    index("orders_created_id_idx").on(table.createdAt.desc(), table.id.desc()),
    check(
      "orders_status_check",
      sql`${table.status} in ('diterima', 'dicuci', 'dikeringkan', 'siap_diambil', 'sudah_diambil', 'dibatalkan')`,
    ),
    check(
      "orders_payment_status_check",
      sql`${table.paymentStatus} in ('belum_lunas', 'lunas')`,
    ),
    check("orders_total_amount_check", sql`${table.totalAmount} >= 0`),
  ],
);

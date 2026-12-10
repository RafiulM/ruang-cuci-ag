import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  numeric,
  pgTable,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { orders } from "./orders";
import { services } from "./services";

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "restrict" }),
    serviceName: varchar("service_name", { length: 160 }).notNull(),
    unit: varchar("unit", { length: 16 }).notNull(),
    qty: numeric("qty", { precision: 10, scale: 2 }).notNull(),
    unitPrice: integer("unit_price").notNull(),
    subtotal: integer("subtotal").notNull(),
  },
  (table) => [
    index("order_items_order_id_idx").on(table.orderId),
    check("order_items_unit_check", sql`${table.unit} in ('kg', 'pcs')`),
    check("order_items_qty_check", sql`${table.qty} > 0`),
    check("order_items_unit_price_check", sql`${table.unitPrice} >= 0`),
    check("order_items_subtotal_check", sql`${table.subtotal} >= 0`),
  ],
);

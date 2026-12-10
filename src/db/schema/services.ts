import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const services = pgTable(
  "services",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 160 }).notNull(),
    unit: varchar("unit", { length: 16 }).notNull(),
    price: integer("price").notNull(),
    estimatedDays: integer("estimated_days").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("services_active_name_idx").on(table.isActive, table.name),
    check("services_unit_check", sql`${table.unit} in ('kg', 'pcs')`),
    check("services_price_check", sql`${table.price} >= 0`),
    check("services_estimated_days_check", sql`${table.estimatedDays} >= 0`),
  ],
);

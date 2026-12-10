import { pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const outletSettings = pgTable("outlet_settings", {
  id: varchar("id", { length: 32 }).primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  address: text("address").default("").notNull(),
  phone: varchar("phone", { length: 32 }).default("").notNull(),
  invoiceFooter: text("invoice_footer"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

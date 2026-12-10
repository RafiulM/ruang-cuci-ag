import { z } from "zod";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/laundry";

const isoDateString = z
  .string()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Provide a valid ISO date string.",
  })
  .transform((val) => new Date(val));

const nullableNote = z
  .string()
  .trim()
  .max(2_000)
  .transform((v) => (v.length === 0 ? null : v))
  .nullable();

export const orderIdSchema = z.string().uuid();

export const createOrderItemSchema = z
  .object({
    serviceId: z.string().uuid(),
    qty: z
      .number()
      .finite()
      .positive()
      .max(10_000)
      .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, {
        message: "Quantity can have at most 2 decimal places.",
      }),
  })
  .strict();

export const createOrderSchema = z
  .object({
    customerId: z.string().uuid(),
    items: z.array(createOrderItemSchema).min(1).max(50),
    intakeDate: isoDateString.optional(),
    estimatedDone: isoDateString.nullable().optional(),
    notes: nullableNote.optional(),
  })
  .strict();

export const updateOrderSchema = z
  .object({
    estimatedDone: isoDateString.nullable().optional(),
    notes: nullableNote.optional(),
  })
  .strict()
  .refine(
    (value) => value.estimatedDone !== undefined || value.notes !== undefined,
    "Provide estimatedDone or notes to update.",
  );

export const updateOrderStatusSchema = z
  .object({
    status: z.enum(ORDER_STATUSES),
    note: nullableNote.optional(),
  })
  .strict();

export const listOrdersSchema = z
  .object({
    scope: z.enum(["active", "history", "all"]).default("all"),
    status: z.enum(ORDER_STATUSES).optional(),
    paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
    customerId: z.string().uuid().optional(),
    search: z.string().trim().max(160).optional(),
    from: isoDateString.optional(),
    to: isoDateString.optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
  })
  .strict()
  .refine(
    (value) => !value.from || !value.to || value.from <= value.to,
    "Parameter 'from' must be earlier than or equal to 'to'.",
  );

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type ListOrdersInput = z.infer<typeof listOrdersSchema>;
